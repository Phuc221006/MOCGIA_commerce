package com.mocgia.commerce.checkout;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.JwtRequestPostProcessor;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles({"local","demo"}) @Transactional
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+")
class AdminCreatedCheckoutIntegrationTest {
    @Autowired MockMvc mvc; @Autowired ObjectMapper json; @Autowired JdbcTemplate jdbc;
    @DynamicPropertySource static void database(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL"));
        r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo");
        r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
    }
    @Test void adminProductCanBePurchasedWithCodAndDemoSimulatorThenArchivedWithoutLosingOrders() throws Exception {
        UUID staff=UUID.randomUUID(),customer=UUID.randomUUID();
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",staff,staff+"@test.example","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Operations test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,'OPERATIONS')",staff);
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",customer,customer+"@test.example","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Customer test");
        JwtRequestPostProcessor admin=jwt().jwt(b->b.subject(staff.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        JwtRequestPostProcessor buyer=jwt().jwt(b->b.subject(customer.toString()).claim("roles",List.of("CUSTOMER")));
        String suffix=staff.toString().substring(0,8),slug="checkout-admin-"+suffix;
        JsonNode category=body(mvc.perform(post("/api/v1/admin/categories").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(java.util.Map.of("code","CHECKOUT_"+suffix.toUpperCase(),"slug","checkout-"+suffix,"name","Checkout test")))).andExpect(status().isCreated()).andReturn());
        UUID categoryId=UUID.fromString(category.path("data").path("id").asText());
        JsonNode product=body(mvc.perform(post("/api/v1/admin/products").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(java.util.Map.of("slug",slug,"name","Admin checkout test","categoryId",categoryId)))).andExpect(status().isCreated()).andReturn());
        UUID productId=UUID.fromString(product.path("data").path("id").asText());
        assertThat(jdbc.queryForObject("select is_demo from product where id=?",Boolean.class,productId)).isFalse();
        JsonNode sku=body(mvc.perform(post("/api/v1/admin/products/"+productId+"/skus").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(java.util.Map.of("skuCode","CHECKOUT_"+suffix.toUpperCase(),"fulfillmentType","stock","widthMm",100,"depthMm",100,"heightMm",100,"packageWidthMm",110,"packageDepthMm",110,"packageHeightMm",110,"weightGrams",1000,"maxPerOrder",2)))).andExpect(status().isOk()).andReturn());
        UUID skuId=UUID.fromString(sku.path("data").path("id").asText());
        UUID warehouseId=jdbc.queryForObject("select id from warehouse where code='MOCGIA-DEFAULT' and active and publicly_sellable",UUID.class);
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,skuId,warehouseId)).isZero();
        UUID warehouseStaffId=UUID.randomUUID();
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",warehouseStaffId,warehouseStaffId+"@test.example","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Warehouse test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,'WAREHOUSE')",warehouseStaffId);
        JwtRequestPostProcessor warehouseOperator=jwt().jwt(b->b.subject(warehouseStaffId.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        mvc.perform(post("/api/v1/admin/inventory/receipts").with(warehouseOperator).with(csrf()).header("Idempotency-Key","checkout-receipt-"+suffix)
                .contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(java.util.Map.of("skuId",skuId,"warehouseId",warehouseId,"quantity",3,"reason","Admin publication QA receipt"))))
                .andExpect(status().isCreated());
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,skuId,warehouseId)).isEqualTo(3L);
        mvc.perform(post("/api/v1/admin/skus/"+skuId+"/activate").with(admin).with(csrf())).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/products/"+productId+"/media").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"url\":\"https://example.com/checkout.png\",\"alt\":\"Checkout image\",\"width\":100,\"height\":100}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/skus/"+skuId+"/prices").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"amount\":\"100000\",\"effectiveFrom\":\"2026-01-01T00:00:00Z\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/products/"+productId+"/publish").with(admin).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select is_demo from product where id=?",Boolean.class,productId)).isFalse();
        mvc.perform(get("/api/v1/products/"+slug)).andExpect(status().isOk()).andExpect(jsonPath("$.data.slug").value(slug));
        mvc.perform(get("/api/v1/products").param("q","Admin checkout test")).andExpect(status().isOk()).andExpect(jsonPath("$.data.items[0].slug").value(slug));

        String cod=order(buyer,skuId,"COD");
        assertThat(jdbc.queryForObject("select payment_status from commerce_order where order_number=?",String.class,cod)).isEqualTo("UNPAID");
        assertThat(jdbc.queryForObject("select sum(on_hand) from inventory_balance where sku_id=?",Long.class,skuId)).isEqualTo(2);
        mvc.perform(post("/api/v1/admin/orders/"+cod+"/fulfillment").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"PREPARING\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/orders/"+cod+"/fulfillment").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"SHIPPING\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/orders/"+cod+"/fulfillment").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"DELIVERED\"}")).andExpect(status().isOk());
        mvc.perform(post("/api/v1/admin/orders/"+cod+"/cod-reconciliation").with(admin).with(csrf()).header("Idempotency-Key","checkout-cod-reconcile-"+suffix)
                .contentType(MediaType.APPLICATION_JSON).content("{\"receivedAmount\":150000,\"note\":\"COD received in staging workflow test\"}"))
                .andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select payment_status from commerce_order where order_number=?",String.class,cod)).isEqualTo("PAID");
        assertThat(jdbc.queryForObject("select fulfillment_status from commerce_order where order_number=?",String.class,cod)).isEqualTo("DELIVERED");
        assertThat(jdbc.queryForObject("select count(*) from cod_reconciliation r join commerce_order o on o.id=r.order_id where o.order_number=?",Integer.class,cod)).isEqualTo(1);
        String simulator=order(buyer,skuId,"SIMULATOR");
        JsonNode attempt=body(mvc.perform(get("/api/v1/orders/"+simulator).with(buyer)).andExpect(status().isOk()).andReturn()).path("data").path("paymentAttempt");
        UUID attemptId=UUID.fromString(attempt.path("id").asText());
        String token=attempt.path("simulationToken").asText();
        mvc.perform(post("/api/v1/demo/payments/"+attemptId+"/events").with(buyer).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(java.util.Map.of("status","CAPTURED","eventId",UUID.randomUUID().toString(),"simulationToken",token)))).andExpect(status().isBadRequest());
        mvc.perform(post("/api/v1/demo/payments/"+attemptId+"/events").with(buyer).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(java.util.Map.of("status","SUCCEEDED","eventId",UUID.randomUUID().toString(),"simulationToken",token)))).andExpect(status().isOk()).andExpect(jsonPath("$.data.paymentStatus").value("PAID"));
        assertThat(jdbc.queryForObject("select sum(on_hand) from inventory_balance where sku_id=?",Long.class,skuId)).isEqualTo(1);
        assertThat(jdbc.queryForObject("select sum(reserved) from inventory_balance where sku_id=?",Long.class,skuId)).isZero();
        mvc.perform(post("/api/v1/admin/products/"+productId+"/archive").with(admin).with(csrf())).andExpect(status().isOk());
        mvc.perform(get("/api/v1/products/"+slug)).andExpect(status().isNotFound());
        mvc.perform(get("/api/v1/orders/"+cod).with(buyer)).andExpect(status().isOk()).andExpect(jsonPath("$.data.items[0].productName").value("Admin checkout test"));
        mvc.perform(get("/api/v1/orders/"+simulator).with(buyer)).andExpect(status().isOk()).andExpect(jsonPath("$.data.paymentStatus").value("PAID"));
        assertThat(body(mvc.perform(get("/api/v1/orders").with(buyer)).andExpect(status().isOk()).andReturn()).path("data").path("items").size()).isEqualTo(2);
    }
    private String order(JwtRequestPostProcessor buyer,UUID skuId,String method) throws Exception {
        mvc.perform(post("/api/v1/cart/items").with(buyer).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(java.util.Map.of("skuId",skuId,"quantity",1)))).andExpect(status().isOk());
        JsonNode quote=body(mvc.perform(post("/api/v1/checkout/quote").with(buyer).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"fullName\":\"Test Buyer\",\"phone\":\"0901234567\",\"email\":\"buyer@example.test\",\"address\":{\"line1\":\"12 Test Road\",\"ward\":\"Ward\",\"province\":\"City\"}}")).andExpect(status().isOk()).andReturn());
        assertThat(quote.path("data").path("items").get(0).path("skuId").asText()).isEqualTo(skuId.toString());
        JsonNode result=body(mvc.perform(post("/api/v1/orders").with(buyer).with(csrf()).header("Idempotency-Key",UUID.randomUUID().toString()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(java.util.Map.of("quoteId",quote.path("data").path("quoteId").asText(),"paymentMethod",method,"termsAccepted",true)))).andExpect(status().isCreated()).andReturn());
        assertThat(result.path("data").path("paymentMethod").asText()).isEqualTo(method);
        return result.path("data").path("orderNumber").asText();
    }
    private JsonNode body(MvcResult r) throws Exception { return json.readTree(r.getResponse().getContentAsString()); }
}
