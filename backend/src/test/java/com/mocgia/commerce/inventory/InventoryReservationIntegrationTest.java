package com.mocgia.commerce.inventory;

import static org.assertj.core.api.Assertions.*;

import com.mocgia.commerce.MocGiaCommerceApplication;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes=MocGiaCommerceApplication.class)
@ActiveProfiles("local")
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+")
@Transactional
class InventoryReservationIntegrationTest {
    private static final UUID SKU=UUID.fromString("30000000-0000-0000-0000-000000000001");
    @Autowired InventoryService inventory;
    @Autowired JdbcTemplate jdbc;
    @DynamicPropertySource static void database(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL"));
        r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo");
    }
    @Test void reserveReplayReleaseAndReacquireChangeStockExactlyOnce() {
        UUID order=order();Instant expires=Instant.now().plusSeconds(600);long before=available();
        inventory.reserve(order,lines(2),expires);inventory.reserve(order,lines(2),expires);
        assertThat(available()).isEqualTo(before-2);
        inventory.release(order);inventory.release(order);assertThat(available()).isEqualTo(before);
        inventory.reserve(order,lines(2),expires);assertThat(available()).isEqualTo(before-2);
        assertThat(jdbc.queryForObject("select sum(quantity) from inventory_reservation where order_id=? and status='ACTIVE'",Long.class,order)).isEqualTo(2);
    }
    @Test void consumeIsIdempotentAndReleaseCannotRestoreConsumedStock() {
        UUID order=order();long before=available(),onHand=onHand();
        inventory.reserve(order,lines(2),Instant.now().plusSeconds(600));inventory.consume(order);inventory.consume(order);inventory.release(order);
        assertThat(available()).isEqualTo(before-2);assertThat(onHand()).isEqualTo(onHand-2);
        assertThat(jdbc.queryForObject("select status from inventory_reservation where order_id=?",String.class,order)).isEqualTo("CONSUMED");
    }
    @Test void stockShortageAndChangedReplayAreRejected() {
        UUID order=order();inventory.reserve(order,lines(2),Instant.now().plusSeconds(600));
        assertThatThrownBy(()->inventory.reserve(order,lines(1),Instant.now().plusSeconds(600))).hasMessageContaining("thay đổi");
        assertThatThrownBy(()->inventory.reserve(order(10),lines(10),Instant.now().plusSeconds(600))).hasMessageContaining("khả dụng");
        assertThat(jdbc.queryForObject("select min(available_to_promise) from inventory_balance",Long.class)).isGreaterThanOrEqualTo(0);
    }
    @Test void expiredReservationCannotConsumeOrReacquire() {
        UUID order=order(1);long before=available();
        inventory.reserve(order,lines(1),Instant.now().plusSeconds(600));
        jdbc.update("update inventory_reservation set created_at=now()-interval '2 minutes',expires_at=now()-interval '1 minute' where order_id=?",order);
        assertThatThrownBy(()->inventory.consume(order)).hasMessageContaining("đã hết");
        inventory.release(order);inventory.release(order);assertThat(available()).isEqualTo(before);
        assertThat(jdbc.queryForObject("select status from inventory_reservation where order_id=?",String.class,order)).isEqualTo("EXPIRED");
        assertThatThrownBy(()->inventory.reserve(order,lines(1),Instant.now().plusSeconds(600))).hasMessageContaining("Không thể");
    }
    @Test void databaseProtectsSnapshot() {
        UUID order=order();
        assertThatThrownBy(()->jdbc.update("update commerce_order set total=0 where id=?",order)).hasMessageContaining("snapshot");
    }
    private List<InventoryService.ReservationLine> lines(int quantity) {return List.of(new InventoryService.ReservationLine(SKU,quantity));}
    private long available() {return jdbc.queryForObject("select sum(available_to_promise) from inventory_balance where sku_id=?",Long.class,SKU);}
    private long onHand() {return jdbc.queryForObject("select sum(on_hand) from inventory_balance where sku_id=?",Long.class,SKU);}
    private UUID order() {return order(2);}
    private UUID order(int quantity) {
        UUID id=UUID.randomUUID();String hash=id.toString().replace("-","").repeat(2);Instant expiry=Instant.now().plusSeconds(900);
        jdbc.update("insert into commerce_order(id,order_number,guest_token_hash,idempotency_scope,idempotency_key,request_hash,shipping_snapshot,subtotal,shipping_fee,total,order_status,payment_status,payment_method,reservation_expires_at) values (?,?,?,?,?,?,'{}',1,0,1,'PENDING_PAYMENT','PENDING','SIMULATOR',?)",
            id,"T-"+id,hash,hash,id.toString(),hash,Timestamp.from(expiry));
        jdbc.update("insert into order_item(id,order_id,sku_id,sku_code,product_name,quantity,unit_price,subtotal) values (?,?,?,'TEST-SKU','Test snapshot',?,1,?)",UUID.randomUUID(),id,SKU,quantity,quantity);
        return id;
    }
}
