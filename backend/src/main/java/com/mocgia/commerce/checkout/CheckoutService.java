package com.mocgia.commerce.checkout;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.order.OrderDtos.Created;
import com.mocgia.commerce.order.OrderService;
import com.mocgia.commerce.payment.PaymentService;
import com.mocgia.commerce.pricing.PricingService;
import com.mocgia.commerce.shared.api.ApiException;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import org.springframework.core.env.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.mocgia.commerce.checkout.CheckoutDtos.*;

@Service
public class CheckoutService {
    private static final BigDecimal FEE=BigDecimal.valueOf(50000);
    private final JdbcTemplate jdbc;private final AuthTokens tokens;private final CheckoutTokens signatures;
    private final ObjectMapper json;private final PricingService prices;private final InventoryService inventory;
    private final OrderService orders;private final PaymentService payments;private final Clock clock;private final boolean demo;
    public CheckoutService(JdbcTemplate jdbc,AuthTokens tokens,CheckoutTokens signatures,ObjectMapper json,PricingService prices,
            InventoryService inventory,OrderService orders,PaymentService payments,Clock clock,Environment environment) {
        this.jdbc=jdbc;this.tokens=tokens;this.signatures=signatures;this.json=json;this.prices=prices;this.inventory=inventory;
        this.orders=orders;this.payments=payments;this.clock=clock;demo=environment.acceptsProfiles(Profiles.of("qa","demo"));
    }
    @Transactional public Quote quote(UUID customer,String guest,QuoteInput input) {
        String scope=scope(customer,guest);UUID cart=cart(customer,guest);Shipping shipping=shipping(customer,input);
        List<Item> items=items(cart);String fingerprint=fingerprint(items);BigDecimal subtotal=subtotal(items);
        Instant expires=clock.instant().plus(Duration.ofMinutes(5));
        return new Quote(signatures.quote(new QuoteClaims(cart,scope,fingerprint,shipping,expires)),fingerprint,items,
            OrderService.money(subtotal),OrderService.money(FEE),OrderService.money(subtotal.add(FEE)),"VND",expires,"Phí giao hàng demo");
    }
    @Transactional public Created create(UUID customer,String guest,String key,CreateInput input) {
        validateKey(key);if(!input.termsAccepted())throw bad("TERMS_REQUIRED","Vui lòng đồng ý điều khoản mua hàng.");
        if(!Set.of("COD","SIMULATOR").contains(input.paymentMethod()))throw bad("INVALID_PAYMENT_METHOD","Phương thức thanh toán không hợp lệ.");
        if(input.paymentMethod().equals("SIMULATOR")&&!demo)throw bad("PAYMENT_METHOD_UNAVAILABLE","Thanh toán mô phỏng chưa được bật.");
        String scope=scope(customer,guest),requestHash=tokens.hash(encode(input));
        jdbc.query("select pg_advisory_xact_lock(hashtextextended(?,0))",rs->{},"checkout:"+scope);
        OrderService.Row existing=orders.replay(scope,key);
        if(existing!=null) {
            if(!requestHash.equals(existing.requestHash()))throw conflict("IDEMPOTENCY_CONFLICT","Mã yêu cầu đã được dùng cho nội dung khác.");
            if(customer==null&&!cart(null,guest).equals(signatures.quote(input.quoteId()).cartId()))throw conflict("CART_CHANGED","Giỏ hàng đã thay đổi.");
            return new Created(orders.view(orders.expireLocked(existing),customer==null?signatures.sign("guest-order:"+existing.id()):null),true);
        }
        QuoteClaims quote=signatures.quote(input.quoteId());
        if(!scope.equals(quote.scope())||!quote.expiresAt().isAfter(clock.instant()))throw conflict("QUOTE_EXPIRED","Báo giá đã hết hạn. Vui lòng xác nhận lại.");
        UUID cart=cart(customer,guest);if(!cart.equals(quote.cartId()))throw conflict("QUOTE_CHANGED","Giỏ hàng đã thay đổi. Vui lòng xác nhận lại.");
        List<Item> items=items(cart);
        if(!fingerprint(items).equals(quote.fingerprint()))throw conflict("QUOTE_CHANGED","Giá hoặc giỏ hàng đã thay đổi. Vui lòng xác nhận lại.");
        UUID id=UUID.randomUUID();String number="MG-"+UUID.randomUUID().toString().replace("-","").substring(0,20).toUpperCase(Locale.ROOT);
        String guestToken=customer==null?signatures.sign("guest-order:"+id):null;BigDecimal subtotal=subtotal(items);Instant now=clock.instant(),expiry=now.plus(Duration.ofMinutes(15));
        jdbc.update("insert into commerce_order(id,order_number,customer_id,cart_id,guest_token_hash,idempotency_scope,idempotency_key,request_hash,shipping_snapshot,subtotal,shipping_fee,total,order_status,payment_status,payment_method,reservation_expires_at,created_at) values (?,?,?,?,?,?,?,?,?::jsonb,?,?,?,?,?,?,?,?)",
            id,number,customer,cart,guestToken==null?null:tokens.hash(guestToken),scope,key,requestHash,encode(quote.shipping()),subtotal,FEE,subtotal.add(FEE),
            input.paymentMethod().equals("COD")?"CONFIRMED":"PENDING_PAYMENT",input.paymentMethod().equals("COD")?"UNPAID":"PENDING",input.paymentMethod(),Timestamp.from(expiry),Timestamp.from(now));
        for(Item item:items)jdbc.update("insert into order_item(id,order_id,sku_id,sku_code,product_name,variant,image_url,quantity,unit_price,subtotal) values (?,?,?,?,?,?,?,?,?,?)",
            UUID.randomUUID(),id,item.skuId(),item.skuCode(),item.productName(),item.variant(),item.imageUrl(),item.quantity(),new BigDecimal(item.unitPrice()),new BigDecimal(item.subtotal()));
        inventory.reserve(id,items.stream().map(i->new InventoryService.ReservationLine(i.skuId(),i.quantity())).toList(),expiry);
        if(input.paymentMethod().equals("COD")) inventory.consume(id);
        else payments.initial(orders.locked(id));
        orders.event(id,"ORDER_CREATED",encode(Map.of("source","CHECKOUT","termsVersion","demo-2026-12-01","termsAcceptedAt",now.toString())));
        jdbc.update("delete from cart_item where cart_id=?",cart);
        return new Created(orders.view(orders.locked(id),guestToken),false);
    }
    private String scope(UUID customer,String guest) {
        if(customer!=null)return tokens.hash("customer:"+customer);
        if(guest==null||!guest.matches("[A-Za-z0-9_-]{43}"))throw conflict("CART_EMPTY","Giỏ hàng không có sản phẩm.");
        return tokens.hash("guest:"+guest);
    }
    private UUID cart(UUID customer,String guest) {
        List<UUID> ids=customer!=null?jdbc.queryForList("select id from cart where customer_id=? and status='ACTIVE' and expires_at>? for update",UUID.class,customer,Timestamp.from(clock.instant())):
            jdbc.queryForList("select id from cart where guest_token_hash=? and status='ACTIVE' and expires_at>? for update",UUID.class,tokens.hash(guest),Timestamp.from(clock.instant()));
        return ids.stream().findFirst().orElseThrow(()->conflict("CART_EMPTY","Giỏ hàng không có sản phẩm."));
    }
    private Shipping shipping(UUID customer,QuoteInput input) {
        if(input.fullName()==null||input.fullName().isBlank()||input.fullName().length()>120||input.email()==null||!input.email().matches("[^\\s@]+@[^\\s@]+\\.[^\\s@]+")||input.email().length()>254||input.phone()==null||!input.phone().matches("[+0-9() .-]{8,30}")||input.phone().replaceAll("\\D","").length()<8)
            throw bad("INVALID_CONTACT","Vui lòng kiểm tra họ tên, email và số điện thoại.");
        Address address=input.address();
        if(input.addressId()!=null) {
            if(customer==null||address!=null)throw bad("INVALID_ADDRESS","Địa chỉ đã lưu không hợp lệ.");
            address=jdbc.query("select line1,ward,province from address where id=? and user_id=?",(rs,n)->new Address(rs.getString(1),rs.getString(2),rs.getString(3)),input.addressId(),customer).stream().findFirst().orElseThrow(()->bad("INVALID_ADDRESS","Địa chỉ đã lưu không hợp lệ."));
        }
        if(address==null||!validText(address.line1(),250)||(address.ward()!=null&&!validText(address.ward(),120))||!validText(address.province(),120))throw bad("INVALID_ADDRESS","Vui lòng nhập địa chỉ đầy đủ.");
        return new Shipping(input.fullName().trim(),input.phone().trim(),input.email().trim(),new Address(address.line1().trim(),address.ward()==null?null:address.ward().trim(),address.province().trim()));
    }
    private boolean validText(String value,int max){return value!=null&&!value.isBlank()&&value.length()<=max;}
    private List<Item> items(UUID cart) {
        Instant now=clock.instant();Map<UUID,BigDecimal> current=prices.currentPrices("storefront",now);Map<UUID,Long> stock=inventory.availableToPromise();
        List<Item> items=jdbc.query("select ci.sku_id,ci.quantity,s.sku_code,s.status,s.fulfillment_type,s.max_per_order,p.name,p.is_demo,p.status product_status,p.published_at,c.status category_status,"
            +"(select m.url from product_media m where m.product_id=p.id and (m.sku_id=s.id or m.sku_id is null) order by (m.sku_id is not null) desc,m.display_order,m.id limit 1) image,"
            +"(select string_agg(a.label||': '||v.label,' · ' order by a.display_order,a.code) from sku_option_value o join product_attribute a on a.id=o.attribute_id join product_attribute_value v on v.id=o.value_id where o.sku_id=s.id) variant "
            +"from cart_item ci join sku s on s.id=ci.sku_id join product p on p.id=s.product_id join category c on c.id=p.category_id where ci.cart_id=? order by ci.sku_id for share of s,p,c",(rs,n)->{
                UUID sku=rs.getObject("sku_id",UUID.class);int quantity=rs.getInt("quantity");Integer maximum=rs.getObject("max_per_order",Integer.class);BigDecimal price=current.get(sku);Timestamp published=rs.getTimestamp("published_at");
                if(!rs.getBoolean("is_demo")||!rs.getString("status").equals("ACTIVE")||!rs.getString("product_status").equals("PUBLISHED")||!rs.getString("category_status").equals("ACTIVE")||published==null||published.toInstant().isAfter(now)||!rs.getString("fulfillment_type").equals("stock")||quantity<1||quantity>Math.min(10,maximum==null?10:maximum)||price==null||stock.getOrDefault(sku,0L)<quantity)
                    throw conflict("CHECKOUT_UNAVAILABLE","Sản phẩm, giá hoặc số lượng không còn khả dụng cho demo.");
                return new Item(sku,rs.getString("sku_code"),rs.getString("name"),rs.getString("variant"),rs.getString("image"),quantity,OrderService.money(price),OrderService.money(price.multiply(BigDecimal.valueOf(quantity))));
            },cart);
        if(items.isEmpty())throw conflict("CART_EMPTY","Giỏ hàng không có sản phẩm.");return items;
    }
    private String fingerprint(List<Item> items){return tokens.hash(encode(items));}
    private BigDecimal subtotal(List<Item> items){return items.stream().map(i->new BigDecimal(i.subtotal())).reduce(BigDecimal.ZERO,BigDecimal::add);}
    private String encode(Object value){try{return json.writeValueAsString(value);}catch(java.io.IOException e){throw new IllegalStateException(e);}}
    public static void validateKey(String key){if(key==null||!key.matches("[A-Za-z0-9._:-]{8,128}"))throw new ApiException(HttpStatus.BAD_REQUEST,"IDEMPOTENCY_KEY_REQUIRED","Cần mã yêu cầu hợp lệ từ 8 đến 128 ký tự.");}
    private ApiException bad(String code,String message){return new ApiException(HttpStatus.BAD_REQUEST,code,message);}
    private ApiException conflict(String code,String message){return new ApiException(HttpStatus.CONFLICT,code,message);}
}
