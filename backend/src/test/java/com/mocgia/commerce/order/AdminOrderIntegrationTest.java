package com.mocgia.commerce.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.test.context.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("local") @Transactional
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+")
class AdminOrderIntegrationTest {
    @Autowired MockMvc mvc; @Autowired ObjectMapper json; @Autowired JdbcTemplate jdbc;
    @Autowired com.mocgia.commerce.admin.AdminDashboardService dashboard;
    @Autowired PlatformTransactionManager transactionManager;
    UUID admin, otherAdmin, warehouse, sku, orderId; String number;

    @DynamicPropertySource static void database(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL"));
        r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo");
        r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
    }

    @BeforeEach void fixture() {
        admin=UUID.randomUUID(); otherAdmin=UUID.randomUUID(); warehouse=jdbc.queryForObject("select id from warehouse order by id limit 1",UUID.class);
        sku=UUID.fromString("30000000-0000-0000-0000-000000000001");
        requiresNew().executeWithoutResult(s->{user(admin,"ADMIN"); user(otherAdmin,"ADMIN");});
        jdbc.update("update inventory_balance set on_hand=9,reserved=0,blocked=0 where sku_id=? and warehouse_id=?",sku,warehouse);
        orderId=UUID.randomUUID(); number="MG-ADMIN-"+UUID.randomUUID().toString().replace("-","").substring(0,12); String hash="a".repeat(64);
        jdbc.update("insert into commerce_order(id,order_number,guest_token_hash,idempotency_scope,idempotency_key,request_hash,shipping_snapshot,subtotal,shipping_fee,total,order_status,payment_status,payment_method,fulfillment_status,created_at,reservation_expires_at) values(?,?,?,?,?,?,'{\"fullName\":\"Demo\",\"phone\":\"0123456789\",\"email\":\"demo@example.com\",\"address\":{\"line1\":\"A\",\"ward\":\"B\",\"province\":\"C\"}}',150000,0,150000,'CONFIRMED','UNPAID','COD','UNFULFILLED',now()-interval '2 days',?)",orderId,number,hash,hash,"admin-order-key",hash,Timestamp.from(Instant.now().plusSeconds(3600)));
        jdbc.update("insert into order_item(id,order_id,sku_id,sku_code,product_name,quantity,unit_price,subtotal) values(?,?,?,?,?,?,?,?)",UUID.randomUUID(),orderId,sku,"SKU-ADMIN","Demo product",1,150000,150000);
        jdbc.update("insert into inventory_reservation(order_id,sku_id,warehouse_id,quantity,status,expires_at) values(?,?,?,?,'CONSUMED',?)",orderId,sku,warehouse,1,Timestamp.from(Instant.now().plusSeconds(3600)));
    }

    @Test void orderLifecycleAndCodReconciliationAreAudited() throws Exception {
        var token=jwt().jwt(b->b.subject(admin.toString()).claim("roles",List.of("ADMIN")).claim("admin_mfa",true));
        mvc.perform(get("/api/v1/admin/orders").with(token)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/orders").queryParam("q",number.substring(0,8)).queryParam("status","CONFIRMED").queryParam("fulfillmentStatus","UNFULFILLED").with(token)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/orders/"+number).with(token)).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type='ORDER_PII_ACCESSED'",Long.class,admin)).isEqualTo(1);
        assertThat(jdbc.queryForObject("select details::text from security_audit_event where user_id=? and event_type='ORDER_PII_ACCESSED' order by created_at desc limit 1",String.class,admin)).doesNotContain("email").doesNotContain("phone");
        mvc.perform(post("/api/v1/admin/orders/"+number+"/fulfillment").with(token).with(csrf()).contentType("application/json").content("{\"status\":\"PREPARING\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/orders/"+number+"/fulfillment").with(token).with(csrf()).contentType("application/json").content("{\"status\":\"SHIPPING\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/orders/"+number+"/fulfillment").with(token).with(csrf()).contentType("application/json").content("{\"status\":\"DELIVERED\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cod-reconciliation").with(token).with(csrf()).header("Idempotency-Key","cod-1").contentType("application/json").content("{\"receivedAmount\":150000,\"note\":\"cash received\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cod-reconciliation").with(token).with(csrf()).header("Idempotency-Key","cod-1").contentType("application/json").content("{\"receivedAmount\":150000,\"note\":\"cash received\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cod-reconciliation").with(token).with(csrf()).header("Idempotency-Key","cod-1").contentType("application/json").content("{\"receivedAmount\":150000,\"note\":\"replay\"}")).andExpect(status().isConflict());
        var otherToken=jwt().jwt(b->b.subject(otherAdmin.toString()).claim("roles",List.of("ADMIN")).claim("admin_mfa",true));
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cod-reconciliation").with(otherToken).with(csrf()).header("Idempotency-Key","cod-1").contentType("application/json").content("{\"receivedAmount\":150000,\"note\":\"cash received\"}")).andExpect(status().isConflict());
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cod-reconciliation").with(token).with(csrf()).header("Idempotency-Key","cod-1").contentType("application/json").content("{\"receivedAmount\":1,\"note\":\"wrong\"}")).andExpect(status().isConflict());
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cod-reconciliation").with(token).with(csrf()).header("Idempotency-Key","cod-2").contentType("application/json").content("{\"receivedAmount\":150000}")).andExpect(status().isBadRequest());
        assertThat(jdbc.queryForObject("select payment_status from commerce_order where id=?",String.class,orderId)).isEqualTo("PAID");
        assertThat(jdbc.queryForObject("select count(*) from cod_reconciliation where order_id=?",Long.class,orderId)).isEqualTo(1);
        assertThat(jdbc.queryForObject("select count(*) from order_event where order_id=? and event_type='COD_RECONCILED'",Long.class,orderId)).isEqualTo(1);
        String today=LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh")).toString();
        var dashboardData=dashboard.summary(adminJwt(),today,today);
        assertThat(dashboardData.capturedRealMoney().amount()).isEqualByComparingTo("150000");
        String detailBody = mvc.perform(get("/api/v1/admin/orders/"+number).with(token)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        JsonNode detailEvents = json.readTree(detailBody).path("data").path("events");
        assertThat(detailEvents.isArray()).isTrue();
        assertThat(detailEvents.size()).isGreaterThanOrEqualTo(4);
    }

    @Test void cancelDoesNotRestockAlreadyConsumedCodAndEnforcesRbac() throws Exception {
        var token=jwt().jwt(b->b.subject(admin.toString()).claim("roles",List.of("ADMIN")).claim("admin_mfa",true));
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cancel").with(token).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select order_status from commerce_order where id=?",String.class,orderId)).isEqualTo("CANCELLED");
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,sku,warehouse)).isEqualTo(10);
        assertThat(jdbc.queryForObject("select status from inventory_reservation where order_id=?",String.class,orderId)).isEqualTo("RELEASED");
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cancel").with(token).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,sku,warehouse)).isEqualTo(10);
        var customer=jwt().jwt(b->b.subject(UUID.randomUUID().toString()).claim("roles",List.of("CUSTOMER")));
        mvc.perform(get("/api/v1/admin/orders").with(customer)).andExpect(status().isForbidden());
        var warehouseToken=jwt().jwt(b->b.subject(UUID.randomUUID().toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_mfa",true));
        mvc.perform(post("/api/v1/admin/orders/"+number+"/cancel").with(warehouseToken).with(csrf())).andExpect(status().isForbidden());
    }

    private org.springframework.security.oauth2.jwt.Jwt adminJwt(){return org.springframework.security.oauth2.jwt.Jwt.withTokenValue("test").subject(admin.toString()).claim("roles",List.of("ADMIN")).claim("admin_mfa",true).header("alg","none").build();}
    private TransactionTemplate requiresNew(){var template=new TransactionTemplate(transactionManager); template.setPropagationBehavior(TransactionTemplate.PROPAGATION_REQUIRES_NEW); return template;}
    private void user(UUID id,String role){jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",id,"mg021-"+id+"@example.com","$2a$10$7EqJtqqYhPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","MG-021");jdbc.update("insert into user_role(user_id,role_code) values(?,?)",id,role);}
}
