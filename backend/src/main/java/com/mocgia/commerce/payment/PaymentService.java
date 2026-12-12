package com.mocgia.commerce.payment;

import com.fasterxml.jackson.annotation.JsonAnySetter;
import com.mocgia.commerce.checkout.CheckoutDtos;
import com.mocgia.commerce.checkout.CheckoutService;
import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.order.OrderDtos.Order;
import com.mocgia.commerce.order.OrderService;
import com.mocgia.commerce.shared.api.ApiException;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;
import org.springframework.core.env.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PaymentService {
    public record EventInput(@NotBlank @Pattern(regexp="SUCCEEDED|FAILED|CANCELLED") String status,
            @NotBlank @Pattern(regexp="[A-Za-z0-9._:-]{8,128}") String eventId,
            @NotBlank @Pattern(regexp="[A-Za-z0-9_-]{43}") String simulationToken) {
        @JsonAnySetter public void unknown(String key,Object value){CheckoutDtos.invalid();}
    }
    private record Attempt(UUID id,UUID order,String status,BigDecimal amount,String currency,Instant expiry) {}
    private final JdbcTemplate jdbc;private final OrderService orders;private final InventoryService inventory;
    private final AuthTokens tokens;private final boolean demo;
    public PaymentService(JdbcTemplate jdbc,OrderService orders,InventoryService inventory,AuthTokens tokens,Environment environment) {
        this.jdbc=jdbc;this.orders=orders;this.inventory=inventory;this.tokens=tokens;
        demo=!environment.acceptsProfiles(Profiles.of("prod")) && environment.acceptsProfiles(Profiles.of("qa","demo"))
                && environment.getProperty("auth.payment-simulator-enabled", Boolean.class, false);
    }
    public void initial(OrderService.Row order){newAttempt(order,"initial");}
    private void newAttempt(OrderService.Row order,String key) {
        UUID id=UUID.randomUUID();jdbc.update("insert into payment_attempt(id,order_id,idempotency_key,provider_reference,status,amount,currency,expires_at,created_at) values (?,?,?,?,'PENDING',?,'VND',?,clock_timestamp())",
            id,order.id(),key,"SIM-"+id,order.total(),Timestamp.from(order.expires()));
    }
    @Transactional public Order retry(String number,UUID customer,String guest,String key) {
        enabled();CheckoutService.validateKey(key);OrderService.Row order=orders.expireLocked(orders.authorized(number,customer,guest));
        if(order.orderStatus().equals("EXPIRED"))return orders.view(order,null);
        if(!order.method().equals("SIMULATOR")||order.paymentStatus().equals("PAID"))throw conflict("PAYMENT_NOT_ELIGIBLE","Đơn hàng không đủ điều kiện thanh toán lại.");
        if(jdbc.queryForObject("select count(*) from payment_attempt where order_id=? and idempotency_key=?",Long.class,order.id(),key)>0)return orders.view(order,null);
        if(jdbc.queryForObject("select count(*) from payment_attempt where order_id=? and status='PENDING'",Long.class,order.id())>0)throw conflict("PAYMENT_PENDING","Lần thanh toán hiện tại vẫn đang chờ xử lý.");
        var lines=jdbc.query("select sku_id,quantity from order_item where order_id=? order by sku_id",(rs,n)->new InventoryService.ReservationLine(rs.getObject(1,UUID.class),rs.getInt(2)),order.id());
        inventory.reserve(order.id(),lines,order.expires());newAttempt(order,key);
        jdbc.update("update commerce_order set payment_status='PENDING',updated_at=now() where id=?",order.id());
        orders.event(order.id(),"PAYMENT_RETRIED","{\"source\":\"DEMO_SIMULATOR\"}");return orders.view(orders.locked(order.id()),null);
    }
    @Transactional public Order event(UUID attemptId,UUID customer,String guest,EventInput input) {
        enabled();if(input==null||!Set.of("SUCCEEDED","FAILED","CANCELLED").contains(input.status())||input.eventId()==null||!input.eventId().matches("[A-Za-z0-9._:-]{8,128}"))throw conflict("INVALID_PAYMENT_EVENT","Sự kiện thanh toán không hợp lệ.");
        Attempt attempt=attempt(attemptId);OrderService.Row order=orders.locked(attempt.order());orders.authorize(order,customer,guest);
        String expected=orders.simulationToken(attempt.id(),order.id(),OrderService.money(attempt.amount()),attempt.currency(),attempt.expiry());
        if(input.simulationToken()==null||!MessageDigest.isEqual(expected.getBytes(StandardCharsets.US_ASCII),input.simulationToken().getBytes(StandardCharsets.US_ASCII)))
            throw new ApiException(HttpStatus.FORBIDDEN,"PAYMENT_EVENT_UNVERIFIED","Không xác minh được sự kiện thanh toán mô phỏng.");
        if(attempt.amount().compareTo(order.total())!=0||!attempt.currency().equals("VND")||!order.method().equals("SIMULATOR"))throw conflict("PAYMENT_AMOUNT_MISMATCH","Thông tin giao dịch không khớp đơn hàng.");
        String payload=tokens.hash(attemptId+":"+input.status()+":"+input.eventId());
        jdbc.query("select pg_advisory_xact_lock(hashtextextended(?,0))",rs->{},"payment-event:"+input.eventId());
        List<String> previous=jdbc.queryForList("select payload_hash from payment_event where provider_event_id=?",String.class,input.eventId());
        if(!previous.isEmpty()) {
            if(!previous.get(0).equals(payload))throw conflict("PAYMENT_EVENT_CONFLICT","Mã sự kiện đã được dùng cho nội dung khác.");
            return orders.view(orders.expireLocked(order),null);
        }
        order=orders.expireLocked(order);if(order.orderStatus().equals("EXPIRED"))return orders.view(order,null);
        attempt=attempt(attemptId);
        if(!attempt.status().equals("PENDING")) {
            if(attempt.status().equals(input.status()))return orders.view(order,null);
            throw conflict("PAYMENT_TRANSITION_INVALID","Lần thanh toán này đã kết thúc.");
        }
        if(order.paymentStatus().equals("PAID"))throw conflict("PAYMENT_ALREADY_PAID","Đơn hàng đã được thanh toán.");
        if(input.status().equals("SUCCEEDED"))inventory.consume(order.id());else inventory.release(order.id());
        jdbc.update("insert into payment_event(id,attempt_id,provider_event_id,payload_hash,status) values (?,?,?,?,?)",UUID.randomUUID(),attemptId,input.eventId(),payload,input.status());
        jdbc.update("update payment_attempt set status=? where id=?",input.status(),attemptId);
        jdbc.update("update commerce_order set payment_status=?,order_status=?,updated_at=now() where id=?",input.status().equals("SUCCEEDED")?"PAID":input.status(),input.status().equals("SUCCEEDED")?"CONFIRMED":"PENDING_PAYMENT",order.id());
        orders.event(order.id(),"PAYMENT_"+input.status(),"{\"source\":\"VERIFIED_DEMO_EVENT\"}");return orders.view(orders.locked(order.id()),null);
    }
    private Attempt attempt(UUID id) {
        return jdbc.query("select * from payment_attempt where id=?",(rs,n)->new Attempt(id,rs.getObject("order_id",UUID.class),rs.getString("status"),rs.getBigDecimal("amount"),rs.getString("currency"),rs.getTimestamp("expires_at").toInstant()),id).stream().findFirst()
            .orElseThrow(()->new ApiException(HttpStatus.NOT_FOUND,"ORDER_NOT_FOUND","Không tìm thấy đơn hàng."));
    }
    private void enabled(){if(!demo)throw new ApiException(HttpStatus.NOT_FOUND,"NOT_FOUND","Không tìm thấy nội dung yêu cầu.");}
    private ApiException conflict(String code,String message){return new ApiException(HttpStatus.CONFLICT,code,message);}
}
