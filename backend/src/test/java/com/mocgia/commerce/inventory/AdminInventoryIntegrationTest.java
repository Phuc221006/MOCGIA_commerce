package com.mocgia.commerce.inventory;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("local") @Transactional
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+")
class AdminInventoryIntegrationTest {
    @Autowired MockMvc mvc; @Autowired ObjectMapper json; @Autowired JdbcTemplate jdbc;
    UUID warehouse, sku, maker, checker;

    @DynamicPropertySource static void database(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL"));
        r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo");
        r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
    }

    @BeforeEach void fixture() {
        maker=UUID.randomUUID(); checker=UUID.randomUUID(); warehouse=jdbc.queryForObject("select id from warehouse order by id limit 1",UUID.class); sku=UUID.fromString("30000000-0000-0000-0000-000000000001");
        user(maker,"WAREHOUSE"); user(checker,"ADMIN");
        jdbc.update("update inventory_balance set on_hand=10,reserved=0,blocked=0 where sku_id=? and warehouse_id=?",sku,warehouse);
    }

    @Test void receiptIssueAndDuplicateAreAtomic() throws Exception {
        var token=jwt().jwt(b->b.subject(maker.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_mfa",true));
        String body="{\"skuId\":\""+sku+"\",\"warehouseId\":\""+warehouse+"\",\"quantity\":5,\"reason\":\"receipt\"}";
        mvc.perform(post("/api/v1/admin/inventory/receipts").with(token).with(csrf()).header("Idempotency-Key","receipt-1").contentType("application/json").content(body)).andExpect(status().isCreated());
        mvc.perform(post("/api/v1/admin/inventory/receipts").with(token).with(csrf()).header("Idempotency-Key","receipt-1").contentType("application/json").content(body)).andExpect(status().isCreated());
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,sku,warehouse)).isEqualTo(15);
        String issue="{\"skuId\":\""+sku+"\",\"warehouseId\":\""+warehouse+"\",\"quantity\":4,\"reason\":\"manual issue\"}";
        mvc.perform(post("/api/v1/admin/inventory/issues").with(token).with(csrf()).header("Idempotency-Key","issue-1").contentType("application/json").content(issue)).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,sku,warehouse)).isEqualTo(11);
        assertThat(jdbc.queryForObject("select count(*) from inventory_ledger where idempotency_key in ('receipt-1','issue-1')",Long.class)).isEqualTo(2);
    }

    @Test void adjustmentNeedsDifferentAdminApprovalAndPreservesAtp() throws Exception {
        var makerToken=jwt().jwt(b->b.subject(maker.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_mfa",true));
        String body="{\"skuId\":\""+sku+"\",\"warehouseId\":\""+warehouse+"\",\"quantityDelta\":-3,\"reason\":\"count correction\"}";
        JsonNode request=json.readTree(mvc.perform(post("/api/v1/admin/inventory/adjustments").with(makerToken).with(csrf()).header("Idempotency-Key","adjust-1").contentType("application/json").content(body)).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString());
        UUID id=UUID.fromString(request.path("data").path("id").asText());
        var selfAdmin=jwt().jwt(b->b.subject(maker.toString()).claim("roles",List.of("ADMIN")).claim("admin_mfa",true));
        mvc.perform(post("/api/v1/admin/inventory/adjustments/"+id+"/approve").with(selfAdmin).with(csrf())).andExpect(status().isForbidden());
        var admin=jwt().jwt(b->b.subject(checker.toString()).claim("roles",List.of("ADMIN")).claim("admin_mfa",true));
        mvc.perform(post("/api/v1/admin/inventory/adjustments/"+id+"/approve").with(admin).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,sku,warehouse)).isEqualTo(7);
        assertThat(jdbc.queryForObject("select count(*) from inventory_ledger where adjustment_request_id=?",Long.class,id)).isEqualTo(1);
        assertThat(jdbc.queryForObject("select min(available_to_promise) from inventory_balance",Long.class)).isGreaterThanOrEqualTo(0);
    }

    @Test void rolesAreEnforcedAndIssueCannotExceedAtp() throws Exception {
        var operations=jwt().jwt(b->b.subject(checker.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true));
        mvc.perform(get("/api/v1/admin/inventory/summary").with(operations)).andExpect(status().isOk());
        String body="{\"skuId\":\""+sku+"\",\"warehouseId\":\""+warehouse+"\",\"quantity\":11,\"reason\":\"too much\"}";
        mvc.perform(post("/api/v1/admin/inventory/issues").with(operations).with(csrf()).header("Idempotency-Key","bad-issue").contentType("application/json").content(body)).andExpect(status().isForbidden());
        var warehouseToken=jwt().jwt(b->b.subject(maker.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_mfa",true));
        mvc.perform(post("/api/v1/admin/inventory/issues").with(warehouseToken).with(csrf()).header("Idempotency-Key","bad-issue").contentType("application/json").content(body)).andExpect(status().isConflict());
    }

    @Test void transactionAndAdjustmentFiltersAreOptionalAndCombinable() throws Exception {
        var token=jwt().jwt(b->b.subject(maker.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_mfa",true));
        String receipt="{\"skuId\":\""+sku+"\",\"warehouseId\":\""+warehouse+"\",\"quantity\":2,\"reason\":\"filter fixture\"}";
        mvc.perform(post("/api/v1/admin/inventory/receipts").with(token).with(csrf()).header("Idempotency-Key","filter-receipt").contentType("application/json").content(receipt)).andExpect(status().isCreated());
        String adjustment="{\"skuId\":\""+sku+"\",\"warehouseId\":\""+warehouse+"\",\"quantityDelta\":-1,\"reason\":\"filter adjustment\"}";
        mvc.perform(post("/api/v1/admin/inventory/adjustments").with(token).with(csrf()).header("Idempotency-Key","filter-adjustment").contentType("application/json").content(adjustment)).andExpect(status().isCreated());
        mvc.perform(get("/api/v1/admin/inventory/transactions").with(token)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/inventory/transactions").queryParam("warehouseId",warehouse.toString()).with(token)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/inventory/transactions").queryParam("skuId",sku.toString()).with(token)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/inventory/transactions").queryParam("warehouseId",warehouse.toString()).queryParam("skuId",sku.toString()).with(token)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/inventory/adjustments").with(token)).andExpect(status().isOk());
        mvc.perform(get("/api/v1/admin/inventory/adjustments").queryParam("status","PENDING").with(token)).andExpect(status().isOk());
    }

    @Test void idempotencyKeyCannotCrossPayloadOrActor() throws Exception {
        var makerToken=jwt().jwt(b->b.subject(maker.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_mfa",true));
        String first="{\"skuId\":\""+sku+"\",\"warehouseId\":\""+warehouse+"\",\"quantity\":2,\"reason\":\"first\"}";
        mvc.perform(post("/api/v1/admin/inventory/receipts").with(makerToken).with(csrf()).header("Idempotency-Key","same-key").contentType("application/json").content(first)).andExpect(status().isCreated());
        String changed="{\"skuId\":\""+sku+"\",\"warehouseId\":\""+warehouse+"\",\"quantity\":3,\"reason\":\"changed\"}";
        mvc.perform(post("/api/v1/admin/inventory/receipts").with(makerToken).with(csrf()).header("Idempotency-Key","same-key").contentType("application/json").content(changed)).andExpect(status().isConflict());
        UUID other=UUID.randomUUID(); user(other,"WAREHOUSE");
        var otherToken=jwt().jwt(b->b.subject(other.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_mfa",true));
        mvc.perform(post("/api/v1/admin/inventory/receipts").with(otherToken).with(csrf()).header("Idempotency-Key","same-key").contentType("application/json").content(first)).andExpect(status().isConflict());
        assertThat(jdbc.queryForObject("select count(*) from inventory_ledger where idempotency_key='same-key'",Long.class)).isEqualTo(1);
    }

    private void user(UUID id,String role){jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",id,"mg020c-"+id+"@example.com","$2a$10$7EqJtqqYhPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","MG-020C");jdbc.update("insert into user_role(user_id,role_code) values(?,?)",id,role);}
}
