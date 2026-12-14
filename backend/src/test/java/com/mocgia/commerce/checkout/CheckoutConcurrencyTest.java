package com.mocgia.commerce.checkout;

import static org.assertj.core.api.Assertions.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.MocGiaCommerceApplication;
import com.mocgia.commerce.cart.CartService;
import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.order.OrderDtos.Created;
import com.mocgia.commerce.order.OrderService;
import com.mocgia.commerce.shared.api.ApiException;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Timeout;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.env.MockEnvironment;
import org.springframework.test.context.*;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import static com.mocgia.commerce.checkout.CheckoutDtos.*;

@SpringBootTest(classes=MocGiaCommerceApplication.class) @AutoConfigureMockMvc @ActiveProfiles({"local","demo"})
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+")
class CheckoutConcurrencyTest {
    @Autowired CheckoutService checkout;@Autowired CartService carts;@Autowired OrderService orders;@Autowired InventoryService inventory;
    @Autowired JdbcTemplate jdbc;@Autowired ObjectMapper json;@Autowired AuthTokens tokens;@Autowired CheckoutTokens signatures;
    @Autowired PlatformTransactionManager transactions;
    private static final UUID SKU=UUID.fromString("30000000-0000-0000-0000-000000000001");
    @DynamicPropertySource static void database(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL"));r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo");
    }
    @Test @Timeout(45) void twoOwnersCompetingForLastAvailableStockCreateOnlyOneOrderAndRestoreTestHold() throws Exception {
        long available=inventory.availableToPromise().get(SKU);assertThat(available).isBetween(1L,10L);
        var before=jdbc.queryForList("select on_hand,reserved,blocked from inventory_balance where sku_id=? order by warehouse_id",SKU);
        List<String> guests=new ArrayList<>();List<CreateInput> inputs=new ArrayList<>();List<String> keys=List.of(UUID.randomUUID().toString(),UUID.randomUUID().toString());
        for(int i=0;i<2;i++) {
            String guest=carts.get(null,null).newGuestToken();carts.add(null,guest,SKU,(int)available);guests.add(guest);
            Quote quote=checkout.quote(null,guest,new QuoteInput("Khách Race","0901234567","race@example.test",new Address("12 Đường Demo","Phường Demo","Hồ Chí Minh"),null));
            inputs.add(new CreateInput(quote.quoteId(),"SIMULATOR",true));
        }
        ExecutorService executor=Executors.newFixedThreadPool(2);CountDownLatch ready=new CountDownLatch(2),start=new CountDownLatch(1);
        Queue<Created> created=new ConcurrentLinkedQueue<>();List<Future<Object>> futures=new ArrayList<>();
        try {
            for(int i=0;i<2;i++){final int owner=i;futures.add(executor.submit(()->{ready.countDown();if(!start.await(5,TimeUnit.SECONDS))throw new IllegalStateException("Race did not start");
                try{Created result=checkout.create(null,guests.get(owner),keys.get(owner),inputs.get(owner));created.add(result);return result;}catch(ApiException failure){return failure;}
            }));}
            assertThat(ready.await(5,TimeUnit.SECONDS)).isTrue();start.countDown();List<Object> results=new ArrayList<>();for(Future<Object> future:futures)results.add(future.get(20,TimeUnit.SECONDS));
            assertThat(results.stream().filter(Created.class::isInstance).count()).isEqualTo(1);
            assertThat(results.stream().filter(ApiException.class::isInstance).count()).isEqualTo(1);
            assertThat(jdbc.queryForObject("select count(*) from commerce_order where idempotency_key in (?,?)",Long.class,keys.get(0),keys.get(1))).isEqualTo(1);
            assertThat(jdbc.queryForObject("select min(available_to_promise) from inventory_balance",Long.class)).isGreaterThanOrEqualTo(0);
            assertThat(inventory.availableToPromise().get(SKU)).isZero();
        } finally {
            start.countDown();executor.shutdownNow();assertThat(executor.awaitTermination(10,TimeUnit.SECONDS)).isTrue();
            OrderService later=new OrderService(jdbc,json,inventory,tokens,signatures,Clock.fixed(Instant.now().plusSeconds(1000),ZoneOffset.UTC),new MockEnvironment());
            for(Created result:created)new TransactionTemplate(transactions).executeWithoutResult(status->later.expireLocked(orders.authorized(result.order().orderNumber(),null,result.order().guestAccessToken())));
        }
        assertThat(jdbc.queryForList("select on_hand,reserved,blocked from inventory_balance where sku_id=? order by warehouse_id",SKU)).isEqualTo(before);
    }

    @Test @Timeout(45) void twoOwnersCompetingForLastAvailableStockWithCodCannotOversell() throws Exception {
        long available=inventory.availableToPromise().get(SKU);assertThat(available).isBetween(1L,10L);
        var before=jdbc.queryForList("select warehouse_id,on_hand,reserved,blocked from inventory_balance where sku_id=? order by warehouse_id",SKU);
        List<String> guests=new ArrayList<>();List<CreateInput> inputs=new ArrayList<>();List<String> keys=List.of(UUID.randomUUID().toString(),UUID.randomUUID().toString());
        Queue<Created> created=new ConcurrentLinkedQueue<>();
        try {
            for(int i=0;i<2;i++) {
                String guest=carts.get(null,null).newGuestToken();carts.add(null,guest,SKU,(int)available);guests.add(guest);
                Quote quote=checkout.quote(null,guest,new QuoteInput("Khách COD Race","0901234567","cod-race@example.test",new Address("12 Đường Demo","Phường Demo","Hồ Chí Minh"),null));
                inputs.add(new CreateInput(quote.quoteId(),"COD",true));
            }
            ExecutorService executor=Executors.newFixedThreadPool(2);CountDownLatch ready=new CountDownLatch(2),start=new CountDownLatch(1);List<Future<Object>> futures=new ArrayList<>();
            try {
                for(int i=0;i<2;i++){final int owner=i;futures.add(executor.submit(()->{ready.countDown();if(!start.await(5,TimeUnit.SECONDS))throw new IllegalStateException("COD race did not start");try{Created result=checkout.create(null,guests.get(owner),keys.get(owner),inputs.get(owner));created.add(result);return result;}catch(ApiException failure){return failure;}}));}
                assertThat(ready.await(5,TimeUnit.SECONDS)).isTrue();start.countDown();List<Object> results=new ArrayList<>();for(Future<Object> future:futures)results.add(future.get(20,TimeUnit.SECONDS));
                assertThat(results.stream().filter(Created.class::isInstance).count()).isEqualTo(1);assertThat(results.stream().filter(ApiException.class::isInstance).count()).isEqualTo(1);
                assertThat(created.peek().order().paymentMethod()).isEqualTo("COD");assertThat(created.peek().order().orderStatus()).isEqualTo("CONFIRMED");assertThat(created.peek().order().paymentStatus()).isEqualTo("UNPAID");
                assertThat(jdbc.queryForObject("select min(available_to_promise) from inventory_balance",Long.class)).isGreaterThanOrEqualTo(0);
                long onHandBefore=before.stream().mapToLong(row->((Number)row.get("on_hand")).longValue()).sum();
                long reservedBefore=before.stream().mapToLong(row->((Number)row.get("reserved")).longValue()).sum();
                assertThat(jdbc.queryForObject("select sum(on_hand) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(onHandBefore-available);
                assertThat(jdbc.queryForObject("select sum(reserved) from inventory_balance where sku_id=?",Long.class,SKU)).isEqualTo(reservedBefore);
            } finally {start.countDown();executor.shutdownNow();assertThat(executor.awaitTermination(10,TimeUnit.SECONDS)).isTrue();}
        } finally {
            for(var row:before)jdbc.update("update inventory_balance set on_hand=?,reserved=?,blocked=?,version=version+1 where sku_id=? and warehouse_id=?",row.get("on_hand"),row.get("reserved"),row.get("blocked"),SKU,row.get("warehouse_id"));
        }
    }
}
