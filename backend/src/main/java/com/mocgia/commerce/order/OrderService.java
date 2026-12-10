package com.mocgia.commerce.order;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.checkout.CheckoutDtos.*;
import com.mocgia.commerce.checkout.CheckoutTokens;
import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.shared.api.ApiException;
import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.*;
import org.springframework.core.env.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.mocgia.commerce.order.OrderDtos.*;

@Service
public class OrderService {
    public record Row(UUID id,String number,UUID customer,String guestHash,String requestHash,String shipping,
            BigDecimal subtotal,BigDecimal fee,BigDecimal total,String orderStatus,String paymentStatus,
            String fulfillmentStatus,String method,Instant expires,Instant created) {}
    private final JdbcTemplate jdbc;private final ObjectMapper json;private final InventoryService inventory;
    private final AuthTokens tokens;private final CheckoutTokens signatures;private final Clock clock;private final boolean demo;
    public OrderService(JdbcTemplate jdbc,ObjectMapper json,InventoryService inventory,AuthTokens tokens,
            CheckoutTokens signatures,Clock clock,Environment environment) {
        this.jdbc=jdbc;this.json=json;this.inventory=inventory;this.tokens=tokens;this.signatures=signatures;this.clock=clock;
        demo=environment.acceptsProfiles(Profiles.of("qa","demo"));
    }
    private Row row(ResultSet rs,int n)throws SQLException {
        return new Row(rs.getObject("id",UUID.class),rs.getString("order_number"),rs.getObject("customer_id",UUID.class),
            rs.getString("guest_token_hash"),rs.getString("request_hash"),rs.getString("shipping_snapshot"),rs.getBigDecimal("subtotal"),
            rs.getBigDecimal("shipping_fee"),rs.getBigDecimal("total"),rs.getString("order_status"),rs.getString("payment_status"),
            rs.getString("fulfillment_status"),rs.getString("payment_method"),rs.getTimestamp("reservation_expires_at").toInstant(),rs.getTimestamp("created_at").toInstant());
    }
    public Row locked(UUID id) {return jdbc.query("select * from commerce_order where id=? for update",this::row,id).stream().findFirst().orElseThrow(this::missing);}
    public Row authorized(String number,UUID customer,String guest) {
        Row order=jdbc.query("select * from commerce_order where order_number=? for update",this::row,number).stream().findFirst().orElseThrow(this::missing);
        authorize(order,customer,guest);return order;
    }
    public void authorize(Row order,UUID customer,String guest) {
        if(order.customer()!=null ? !order.customer().equals(customer) : guest==null||!guest.matches("[A-Za-z0-9_-]{43}")||!tokens.hash(guest).equals(order.guestHash()))throw missing();
    }
    public Row replay(String scope,String key) {return jdbc.query("select * from commerce_order where idempotency_scope=? and idempotency_key=? for update",this::row,scope,key).stream().findFirst().orElse(null);}
    @Transactional public Order get(String number,UUID customer,String guest) {Row order=authorized(number,customer,guest);return view(expireLocked(order),null);}
    @Transactional public History history(UUID customer,int page,int size) {
        if(customer==null)throw new ApiException(HttpStatus.UNAUTHORIZED,"UNAUTHENTICATED","Vui lòng đăng nhập.");
        if(page<1||size<1||size>50)throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_QUERY","Trang không hợp lệ.");
        List<Row> rows=jdbc.query("select * from commerce_order where customer_id=? order by created_at desc,id desc limit ? offset ? for update",this::row,customer,size,(long)(page-1)*size);
        List<Order> orders=rows.stream().map(o->view(expireLocked(o),null)).toList();
        return new History(orders,page,size,jdbc.queryForObject("select count(*) from commerce_order where customer_id=?",Long.class,customer));
    }
    public Row expireLocked(Row order) {
        if(order.orderStatus().equals("PENDING_PAYMENT")&&!order.paymentStatus().equals("PAID")&&!order.expires().isAfter(clock.instant())) {
            inventory.release(order.id());
            jdbc.update("update payment_attempt set status='EXPIRED' where order_id=? and status='PENDING'",order.id());
            jdbc.update("update commerce_order set order_status='EXPIRED',payment_status=case when payment_status='PENDING' then 'CANCELLED' else payment_status end,updated_at=now() where id=?",order.id());
            event(order.id(),"RESERVATION_EXPIRED","{}");return locked(order.id());
        }return order;
    }
    @Transactional public void expireReservations() {
        List<UUID> ids=jdbc.queryForList("select id from commerce_order where order_status='PENDING_PAYMENT' and payment_status<>'PAID' and reservation_expires_at<=? order by id for update skip locked",UUID.class,Timestamp.from(clock.instant()));
        for(UUID id:ids)expireLocked(locked(id));
    }
    public Order view(Row order,String guestToken) {
        List<Item> items=jdbc.query("select * from order_item where order_id=? order by sku_id",(rs,n)->new Item(rs.getObject("sku_id",UUID.class),rs.getString("sku_code"),rs.getString("product_name"),rs.getString("variant"),rs.getString("image_url"),rs.getInt("quantity"),money(rs.getBigDecimal("unit_price")),money(rs.getBigDecimal("subtotal"))),order.id());
        Attempt attempt=jdbc.query("select * from payment_attempt where order_id=? order by created_at desc,id desc limit 1",(rs,n)->{
            UUID id=rs.getObject("id",UUID.class);String state=rs.getString("status");Instant expires=rs.getTimestamp("expires_at").toInstant();
            String amount=money(rs.getBigDecimal("amount"));String currency=rs.getString("currency");
            return new Attempt(id,rs.getString("provider_reference"),state,amount,currency,expires,demo&&state.equals("PENDING")?simulationToken(id,order.id(),amount,currency,expires):null);
        },order.id()).stream().findFirst().orElse(null);
        try {return new Order(order.number(),order.orderStatus(),order.paymentStatus(),order.method(),items,json.readValue(order.shipping(),Shipping.class),money(order.subtotal()),money(order.fee()),money(order.total()),"VND","Phí giao hàng demo",order.expires(),order.created(),order.fulfillmentStatus(),"NOT_REQUIRED","NONE","NONE",attempt,guestToken);
        }catch(java.io.IOException e){throw new IllegalStateException(e);}
    }
    public String simulationToken(UUID attempt,UUID order,String amount,String currency,Instant expiry) {return signatures.sign("simulation:"+attempt+":"+order+":"+amount+":"+currency+":"+expiry);}
    public void event(UUID order,String type,String details) {jdbc.update("insert into order_event(id,order_id,event_type,details) values (?,?,?,?::jsonb)",UUID.randomUUID(),order,type,details);}
    public static String money(BigDecimal value){return value.toBigIntegerExact().toString();}
    private ApiException missing(){return new ApiException(HttpStatus.NOT_FOUND,"ORDER_NOT_FOUND","Không tìm thấy đơn hàng.");}
}
