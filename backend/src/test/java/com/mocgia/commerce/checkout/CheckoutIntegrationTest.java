package com.mocgia.commerce.checkout;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.MocGiaCommerceApplication;
import com.mocgia.commerce.cart.CartService;
import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.order.OrderDtos.*;
import com.mocgia.commerce.order.OrderService;
import com.mocgia.commerce.payment.PaymentService;
import com.mocgia.commerce.shared.api.ApiException;
import jakarta.servlet.http.Cookie;
import java.sql.Timestamp;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.test.context.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import static com.mocgia.commerce.checkout.CheckoutDtos.*;

@SpringBootTest(classes=MocGiaCommerceApplication.class) @AutoConfigureMockMvc @ActiveProfiles({"local","demo"})
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+") @Transactional
class CheckoutIntegrationTest {
    @Autowired CheckoutService checkout;@Autowired CartService carts;@Autowired OrderService orders;
    @Autowired PaymentService payments;@Autowired JdbcTemplate jdbc;@Autowired MockMvc mvc;@Autowired ObjectMapper json;
    @Autowired InventoryService inventory;@Autowired AuthTokens authTokens;@Autowired CheckoutTokens signatures;
    private static final UUID SKU=UUID.fromString("30000000-0000-0000-0000-000000000001");
    private long reservedBefore,onHandBefore;
    @BeforeEach void inventoryBaseline(){reservedBefore=jdbc.queryForObject("select sum(reserved) from inventory_balance where sku_id=?",Long.class,SKU);onHandBefore=jdbc.queryForObject("select sum(on_hand) from inventory_balance where sku_id=?",Long.class,SKU);}
    @DynamicPropertySource static void database(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL"));r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo");
    }
    private QuoteInput contact(){return new QuoteInput("Khách Demo","0901234567","guest@example.test",new Address("12 Đường Mộc","Phường Demo","Hồ Chí Minh"),null);}
    private String guest(){String token=carts.get(null,null).newGuestToken();carts.add(null,token,SKU,1);return token;}
    private Created create(String guest,String method){return checkout.create(null,guest,UUID.randomUUID().toString(),new CreateInput(checkout.quote(null,guest,contact()).quoteId(),method,true));}
    private PaymentService.EventInput event(Order order,String status){return new PaymentService.EventInput(status,UUID.randomUUID().toString(),order.paymentAttempt().simulationToken());}
    @Test void quoteAndCodPersistServerAmountsSnapshotsAndIndependentStates() {
        String guest=guest();Quote quote=checkout.quote(null,guest,contact());assertThat(quote.total()).isEqualTo("18950000");assertThat(quote.shippingFee()).isEqualTo("50000");
        Order order=checkout.create(null,guest,"cod-checkout-1",new CreateInput(quote.quoteId(),"COD",true)).order();
        assertThat(order.orderStatus()).isEqualTo("CONFIRMED");assertThat(order.paymentStatus()).isEqualTo("UNPAID");assertThat(order.fulfillmentStatus()).isEqualTo("UNFULFILLED");assertThat(order.paymentAttempt()).isNull();
        assertThat(order.guestAccessToken()).hasSize(43);assertThat(order.shipping().address().line1()).isEqualTo("12 Đường Mộc");assertThat(order.items().get(0).unitPrice()).isEqualTo("18900000");
        assertThat(carts.get(null,guest).cart().items()).isEmpty();
        assertThat(jdbc.queryForObject("select sum(reserved) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(reservedBefore);
        assertThat(jdbc.queryForObject("select sum(on_hand) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(onHandBefore-1);
        assertThat(jdbc.queryForObject("select count(*) from order_event where event_type='ORDER_CREATED' and order_id=(select id from commerce_order where order_number=?)",Long.class,order.orderNumber())).isEqualTo(1);
    }
    @Test void checkoutReplayReturnsSameOrderAndCapabilityButChangedPayloadConflicts() {
        String guest=guest();CreateInput input=new CreateInput(checkout.quote(null,guest,contact()).quoteId(),"SIMULATOR",true);
        Created first=checkout.create(null,guest,"replay-key-1",input),second=checkout.create(null,guest,"replay-key-1",input);
        assertThat(first.replay()).isFalse();assertThat(second.replay()).isTrue();assertThat(second.order().orderNumber()).isEqualTo(first.order().orderNumber());assertThat(second.order().guestAccessToken()).isEqualTo(first.order().guestAccessToken());
        assertThat(jdbc.queryForObject("select count(*) from commerce_order where idempotency_key='replay-key-1'",Long.class)).isEqualTo(1);
        assertThatThrownBy(()->checkout.create(null,guest,"replay-key-1",new CreateInput(input.quoteId(),"COD",true))).isInstanceOf(ApiException.class).extracting(e->((ApiException)e).code()).isEqualTo("IDEMPOTENCY_CONFLICT");
    }
    @Test void quoteCannotBeTamperedAndChangedCartOrPriceRequiresReconfirmation() {
        String guest=guest();Quote quote=checkout.quote(null,guest,contact());
        assertThatThrownBy(()->checkout.create(null,guest,"tampered-key",new CreateInput("bad."+quote.quoteId(),"COD",true))).isInstanceOf(ApiException.class);
        carts.add(null,guest,SKU,1);
        assertThatThrownBy(()->checkout.create(null,guest,"changed-cart-key",new CreateInput(quote.quoteId(),"COD",true))).extracting(e->((ApiException)e).code()).isEqualTo("QUOTE_CHANGED");
        Quote current=checkout.quote(null,guest,contact());Instant start=Instant.now().minusSeconds(1);
        jdbc.update("update sku_price set effective_to=? where sku_id=? and effective_to is null",Timestamp.from(start),SKU);
        jdbc.update("insert into sku_price(id,sku_id,amount,effective_from) values (?,?,?,?)",UUID.randomUUID(),SKU,19000000,Timestamp.from(start));
        assertThatThrownBy(()->checkout.create(null,guest,"changed-price-key",new CreateInput(current.quoteId(),"COD",true))).extracting(e->((ApiException)e).code()).isEqualTo("QUOTE_CHANGED");
        assertThat(jdbc.queryForObject("select count(*) from commerce_order where idempotency_key in ('tampered-key','changed-cart-key','changed-price-key')",Long.class)).isZero();
    }
    @Test void guestsAndAuthenticatedCustomersCannotReadOtherOrders() {
        String guest=guest();Order order=create(guest,"COD").order();
        assertThat(orders.get(order.orderNumber(),null,order.guestAccessToken()).orderNumber()).isEqualTo(order.orderNumber());
        for(String token:new String[]{guest,"wrong"})assertThatThrownBy(()->orders.get(order.orderNumber(),null,token)).extracting(e->((ApiException)e).code()).isEqualTo("ORDER_NOT_FOUND");
        UUID user=user();assertThatThrownBy(()->orders.get(order.orderNumber(),user,null)).extracting(e->((ApiException)e).code()).isEqualTo("ORDER_NOT_FOUND");
        assertThatThrownBy(()->orders.history(null,1,20)).extracting(e->((ApiException)e).status().value()).isEqualTo(401);
        carts.add(user,null,SKU,1);Quote quote=checkout.quote(user,null,contact());Order auth=checkout.create(user,null,"auth-order-key",new CreateInput(quote.quoteId(),"COD",true)).order();
        assertThat(auth.guestAccessToken()).isNull();assertThat(orders.history(user,1,20).items()).extracting(Order::orderNumber).containsExactly(auth.orderNumber());
        assertThatThrownBy(()->orders.get(auth.orderNumber(),user(),null)).extracting(e->((ApiException)e).code()).isEqualTo("ORDER_NOT_FOUND");
    }
    @Test void savedAddressIsOwnedAndCopiedBeforeLaterAddressChanges() {
        UUID user=user(),address=UUID.randomUUID();jdbc.update("insert into address(id,user_id,recipient_name,phone,line1,ward,district,province) values (?,?,?,?,?,?,?,?)",address,user,"Khách Demo","0901234567","Địa chỉ đã lưu","Phường Cũ","Quận Demo","Hồ Chí Minh");
        carts.add(user,null,SKU,1);QuoteInput input=new QuoteInput("Khách Demo","0901234567","guest@example.test",null,address);
        Quote quote=checkout.quote(user,null,input);Order order=checkout.create(user,null,"saved-address-key",new CreateInput(quote.quoteId(),"COD",true)).order();
        jdbc.update("update address set line1='Địa chỉ mới' where id=?",address);assertThat(orders.get(order.orderNumber(),user,null).shipping().address().line1()).isEqualTo("Địa chỉ đã lưu");
        UUID other=user();carts.add(other,null,SKU,1);assertThatThrownBy(()->checkout.quote(other,null,input)).extracting(e->((ApiException)e).code()).isEqualTo("INVALID_ADDRESS");
    }
    @Test void verifiedSuccessAndRepeatedEventsConsumeExactlyOnce() {
        String guest=guest();Order order=create(guest,"SIMULATOR").order();var attempt=order.paymentAttempt();var event=event(order,"SUCCEEDED");
        assertThat(order.paymentStatus()).isEqualTo("PENDING");Order paid=payments.event(attempt.id(),null,order.guestAccessToken(),event);
        assertThat(paid.paymentStatus()).isEqualTo("PAID");assertThat(paid.orderStatus()).isEqualTo("CONFIRMED");
        for(int i=0;i<100;i++)assertThat(payments.event(attempt.id(),null,order.guestAccessToken(),event).paymentStatus()).isEqualTo("PAID");
        assertThat(jdbc.queryForObject("select sum(reserved) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(reservedBefore);assertThat(jdbc.queryForObject("select sum(on_hand) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(onHandBefore-1);
        assertThat(jdbc.queryForObject("select count(*) from payment_event where provider_event_id=?",Long.class,event.eventId())).isEqualTo(1);
        assertThatThrownBy(()->payments.event(attempt.id(),null,order.guestAccessToken(),new PaymentService.EventInput("FAILED",event.eventId(),attempt.simulationToken()))).extracting(e->((ApiException)e).code()).isEqualTo("PAYMENT_EVENT_CONFLICT");
    }
    @Test void failedCancelledAndRetryHaveSeparateAttemptsAndReleaseThenReacquire() {
        String guest=guest();Order order=create(guest,"SIMULATOR").order();String token=order.guestAccessToken();var first=order.paymentAttempt();
        Order failed=payments.event(first.id(),null,token,event(order,"FAILED"));assertThat(failed.paymentStatus()).isEqualTo("FAILED");assertThat(jdbc.queryForObject("select sum(reserved) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(reservedBefore);
        Order retry=payments.retry(order.orderNumber(),null,token,"retry-attempt-1");assertThat(retry.paymentAttempt().id()).isNotEqualTo(first.id());assertThat(retry.paymentStatus()).isEqualTo("PENDING");
        assertThat(payments.retry(order.orderNumber(),null,token,"retry-attempt-1").paymentAttempt().id()).isEqualTo(retry.paymentAttempt().id());
        Order cancelled=payments.event(retry.paymentAttempt().id(),null,token,event(retry,"CANCELLED"));assertThat(cancelled.paymentStatus()).isEqualTo("CANCELLED");
        Order next=payments.retry(order.orderNumber(),null,token,"retry-attempt-2");assertThat(payments.event(next.paymentAttempt().id(),null,token,event(next,"SUCCEEDED")).paymentStatus()).isEqualTo("PAID");
        assertThat(jdbc.queryForObject("select count(*) from payment_attempt where order_id=(select id from commerce_order where order_number=?)",Long.class,order.orderNumber())).isEqualTo(3);
    }
    @Test void forgedOrWrongOwnerEventsCannotPayAndTerminalAttemptCannotRegress() {
        String guest=guest();Order order=create(guest,"SIMULATOR").order();var attempt=order.paymentAttempt();
        assertThatThrownBy(()->payments.event(attempt.id(),null,order.guestAccessToken(),new PaymentService.EventInput("SUCCEEDED","forged-event-1","A".repeat(43)))).extracting(e->((ApiException)e).code()).isEqualTo("PAYMENT_EVENT_UNVERIFIED");
        assertThatThrownBy(()->payments.event(attempt.id(),null,guest,event(order,"SUCCEEDED"))).extracting(e->((ApiException)e).code()).isEqualTo("ORDER_NOT_FOUND");
        payments.event(attempt.id(),null,order.guestAccessToken(),event(order,"FAILED"));
        assertThatThrownBy(()->payments.event(attempt.id(),null,order.guestAccessToken(),event(order,"SUCCEEDED"))).extracting(e->((ApiException)e).code()).isEqualTo("PAYMENT_TRANSITION_INVALID");
        assertThat(jdbc.queryForObject("select payment_status from commerce_order where order_number=?",String.class,order.orderNumber())).isEqualTo("FAILED");
    }
    @Test void stockCannotBecomeNegativeAndUnavailableCartLeavesNoOrder() {
        jdbc.update("update inventory_balance set on_hand=0,reserved=0,blocked=0 where sku_id=?",SKU);
        jdbc.update("update inventory_balance set on_hand=1 where sku_id=? and warehouse_id=(select id from warehouse where code='MOCGIA-DEFAULT')",SKU);
        String first=guest(),second=guest();Quote quoted=checkout.quote(null,second,contact());
        create(first,"COD");assertThatThrownBy(()->checkout.create(null,second,"stock-loser-key",new CreateInput(quoted.quoteId(),"COD",true))).extracting(e->((ApiException)e).code()).isEqualTo("CHECKOUT_UNAVAILABLE");
        assertThat(jdbc.queryForObject("select count(*) from inventory_balance where on_hand-reserved-blocked<0",Long.class)).isZero();assertThat(jdbc.queryForObject("select count(*) from commerce_order where idempotency_key='stock-loser-key'",Long.class)).isZero();
    }
    @Test void expiryReleasesExactlyOnceAndLateSuccessCannotConsumeReleasedStock() {
        String guest=guest();Order order=create(guest,"SIMULATOR").order();var attempt=order.paymentAttempt();
        OrderService later=new OrderService(jdbc,json,inventory,authTokens,signatures,Clock.fixed(Instant.now().plusSeconds(1000),ZoneOffset.UTC),new MockEnvironment());
        later.expireReservations();later.expireReservations();
        assertThat(orders.get(order.orderNumber(),null,order.guestAccessToken()).orderStatus()).isEqualTo("EXPIRED");
        assertThat(payments.event(attempt.id(),null,order.guestAccessToken(),event(order,"SUCCEEDED")).orderStatus()).isEqualTo("EXPIRED");
        assertThat(jdbc.queryForObject("select sum(reserved) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(reservedBefore);
        assertThat(jdbc.queryForObject("select sum(on_hand) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(onHandBefore);
        assertThat(jdbc.queryForObject("select count(*) from payment_event where attempt_id=?",Long.class,attempt.id())).isZero();
    }
    @Test void apiRequiresCsrfTermsAndIdempotencyAndRejectsPriceOrEventTampering() throws Exception {
        String guest=guest();Cookie cookie=new Cookie("MG_CART",guest);String contact=json.writeValueAsString(contact());
        mvc.perform(post("/api/v1/checkout/quote").cookie(cookie).contentType("application/json").content(contact)).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/checkout/quote").with(csrf()).cookie(cookie).contentType("application/json").content(contact.substring(0,contact.length()-1)+",\"total\":1}")).andExpect(status().isBadRequest());
        String quote=checkout.quote(null,guest,contact()).quoteId();String body=json.writeValueAsString(new CreateInput(quote,"COD",true));
        mvc.perform(post("/api/v1/orders").with(csrf()).cookie(cookie).contentType("application/json").content(body)).andExpect(status().isBadRequest());
        mvc.perform(post("/api/v1/orders").with(csrf()).cookie(cookie).header("Idempotency-Key","terms-api-key").contentType("application/json").content(json.writeValueAsString(new CreateInput(quote,"COD",false)))).andExpect(status().isBadRequest());
        mvc.perform(post("/api/v1/orders").with(csrf()).cookie(cookie).header("Idempotency-Key","create-api-key").contentType("application/json").content(body)).andExpect(status().isCreated()).andExpect(jsonPath("$.data.paymentStatus").value("UNPAID")).andExpect(header().string("Cache-Control","no-store"));
        mvc.perform(post("/api/v1/orders").with(csrf()).cookie(cookie).header("Idempotency-Key","create-api-key").contentType("application/json").content(body)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/orders")).andExpect(status().isUnauthorized());
    }
    private UUID user(){UUID id=UUID.randomUUID();jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values (?,?,?,?,?)",id,id+"@checkout.test","$2a$12$JfOqGE.D7d6zMrlV3IqZfO4nGheZ6EJHEzZ4gF4mXYfG6uZMLQv.O",true,"Checkout Test");return id;}
}
