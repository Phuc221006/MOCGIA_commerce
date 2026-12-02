package com.mocgia.commerce.catalog;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;
import com.mocgia.commerce.pricing.PricingService;
import com.mocgia.commerce.inventory.InventoryService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("local")
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+")
@Transactional
class CatalogIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired CatalogService catalog;
    @Autowired PricingService pricing;
    @Autowired InventoryService inventory;
    @DynamicPropertySource static void database(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL"));r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME"));r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo");
    }
    @Test void hidesDraftAndArchivedProducts() throws Exception {
        mvc.perform(get("/api/v1/products/don-mo")).andExpect(status().isNotFound()).andExpect(jsonPath("$.error.code").value("PRODUCT_NOT_FOUND"));
        jdbc.update("update product set status='ARCHIVED' where slug='sofa-an'");
        mvc.perform(get("/api/v1/products/sofa-an")).andExpect(status().isNotFound());
        assertThat(catalog.list(new LinkedMultiValueMap<>()).data().items()).noneMatch(p->p.slug().equals("don-mo")||p.slug().equals("sofa-an"));
    }
    @Test void enforcesSameSkuFilterConjunctionAndCategoryDescendants() {
        var query=new LinkedMultiValueMap<String,String>();query.add("q","nang");query.add("color","be");query.add("minPrice","19500000");
        assertThat(catalog.list(query).data().items()).isEmpty();
        query.remove("color");assertThat(catalog.list(query).data().items()).hasSize(1);
        query.clear();query.add("category","10000000-0000-0000-0000-000000000001");
        assertThat(catalog.list(query).data().pagination().totalItems()).isGreaterThan(1);
    }
    @Test void resolvesExactSkuAndNeverSubstitutesUnavailableSelection() throws Exception {
        mvc.perform(get("/api/v1/products/giuong-yen").param("sku","30000000-0000-0000-0000-000000000008"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.selectedSkuId").value("30000000-0000-0000-0000-000000000008"))
            .andExpect(jsonPath("$.data.skus[1].optionValueIds.size").value("180"));
        mvc.perform(get("/api/v1/products/giuong-yen").param("sku","unavailable"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.selectedSkuId").isEmpty()).andExpect(jsonPath("$.data.selectionNotice").value("SKU_UNAVAILABLE"));
    }
    @Test void returnsUnavailablePriceRatherThanZeroAndOmitsRawInventory() throws Exception {
        var result=mvc.perform(get("/api/v1/products/ghe-thu-gian-moc").param("sku","30000000-0000-0000-0000-000000000006"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.skus[1].price").isEmpty()).andExpect(jsonPath("$.data.skus[1].priceStatus").value("unavailable")).andReturn();
        assertThat(result.getResponse().getContentAsString()).doesNotContain("on_hand","reserved","blocked","available_to_promise");
    }
    @Test void boundsPaginationAndRejectsManipulatedPricesAndUnknownQuery() throws Exception {
        for(String[] pair:new String[][]{{"foo","bar"},{"page","abc"},{"page","-1"},{"pageSize","0"},{"pageSize","49"},{"minPrice","-100"},{"price","1"}})
            mvc.perform(get("/api/v1/products").param(pair[0],pair[1])).andExpect(status().isBadRequest()).andExpect(jsonPath("$.error.code").value("INVALID_QUERY")).andExpect(jsonPath("$.error.field_errors[0].field").value(pair[0])).andExpect(jsonPath("$.error.correlation_id").isNotEmpty());
        mvc.perform(get("/api/v1/products").param("page","9999")).andExpect(status().isOk()).andExpect(jsonPath("$.data.items").isEmpty()).andExpect(jsonPath("$.data.pagination.totalItems").value(30));
    }
    @Test void servesThirtyPublishedProductsWithCoversAndCatalogQueries() throws Exception {
        mvc.perform(get("/api/v1/products").param("pageSize","24"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.items.length()").value(24))
            .andExpect(jsonPath("$.data.pagination.totalItems").value(30)).andExpect(jsonPath("$.data.pagination.totalPages").value(2))
            .andExpect(jsonPath("$.data.items[0].image.url").value(org.hamcrest.Matchers.startsWith("https://")));
        mvc.perform(get("/api/v1/products").param("page","2").param("pageSize","24"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.items.length()").value(6));
        mvc.perform(get("/api/v1/products").param("q","sofa").param("sort","price_asc"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.pagination.totalItems").value(6));
        mvc.perform(get("/api/v1/products").param("category","10000000-0000-0000-0000-000000000002"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.pagination.totalItems").value(5));
        mvc.perform(get("/api/v1/products/sofa-lua"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.media[0].url").value(org.hamcrest.Matchers.startsWith("https://")));
    }
    @Test void readsEffectivePricesAtHalfOpenBoundaryAndPreservesHistory() {
        UUID sku=UUID.fromString("30000000-0000-0000-0000-000000000009");
        assertThat(pricing.getCurrentPrice(sku,"storefront",Instant.parse("2024-12-31T23:59:59Z"))).isEqualByComparingTo("12200000");
        assertThat(pricing.getCurrentPrice(sku,"storefront",Instant.parse("2025-01-01T00:00:00Z"))).isEqualByComparingTo("12800000");
        assertThat(jdbc.queryForObject("select count(*) from sku_price where sku_id=?",Integer.class,sku)).isEqualTo(2);
    }
    @Test void calculatesAtpAndBrowsingDoesNotMutateInventory() throws Exception {
        UUID sku=UUID.fromString("30000000-0000-0000-0000-000000000001");
        assertThat(inventory.availableToPromise().get(sku)).isEqualTo(5L);
        var before=jdbc.queryForList("select * from inventory_balance order by sku_id,warehouse_id");
        mvc.perform(get("/api/v1/products")).andExpect(status().isOk());mvc.perform(get("/api/v1/products/ghe-sofa-nang")).andExpect(status().isOk());
        assertThat(jdbc.queryForList("select * from inventory_balance order by sku_id,warehouse_id")).isEqualTo(before);
        assertThat(inventory.availability("stock",5L,null,null,Instant.now()).status()).isEqualTo("in_stock");
        assertThat(inventory.availability("stock",2L,null,null,Instant.now()).status()).isEqualTo("low_stock");
    }
    @Test void rejectsDuplicateSkuAndInvalidAtpAtDatabaseBoundary() {
        assertSqlRejected("insert into sku(id,product_id,sku_code,fulfillment_type) values ('"+UUID.randomUUID()+"','20000000-0000-0000-0000-000000000001','MG-NANG-BE','stock')");
        assertSqlRejected("update inventory_balance set reserved=11 where sku_id='30000000-0000-0000-0000-000000000001'");
    }
    @Test void excludesDiscontinuedSkuFromResolutionAndOptionMatrix() throws Exception {
        jdbc.update("update sku set status='DISCONTINUED' where id='30000000-0000-0000-0000-000000000002'");
        mvc.perform(get("/api/v1/products/ghe-sofa-nang").param("sku","30000000-0000-0000-0000-000000000002"))
            .andExpect(status().isOk()).andExpect(jsonPath("$.data.selectedSkuId").isEmpty())
            .andExpect(jsonPath("$.data.selectionNotice").value("SKU_UNAVAILABLE")).andExpect(jsonPath("$.data.skus.length()").value(1));
    }
    @Test void rejectsOverlappingPricesAndHistoryMutation() {
        assertSqlRejected("insert into sku_price(id,sku_id,amount,effective_from,effective_to) values ('"+UUID.randomUUID()+"','30000000-0000-0000-0000-000000000009',1,'2024-06-01','2025-06-01')");
        assertSqlRejected("update sku_price set amount=1 where id='70000000-0000-0000-0000-000000000099'");
    }
    @Test void rejectsDuplicateReorderedVariantTupleWithoutOrphans() {
        UUID id=UUID.randomUUID();
        jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<Void>) connection->{
            var save=connection.setSavepoint();
            try(var statement=connection.createStatement()) {
                statement.execute("insert into sku(id,product_id,sku_code,fulfillment_type) values ('"+id+"','20000000-0000-0000-0000-000000000001','TEST-"+id.toString().toUpperCase()+"','stock')");
                statement.execute("insert into sku_option_value(sku_id,product_id,attribute_id,value_id) select '"+id+"',product_id,attribute_id,value_id from sku_option_value where sku_id='30000000-0000-0000-0000-000000000001' order by attribute_id desc");
                assertThatThrownBy(()->statement.execute("set constraints all immediate")).isInstanceOf(java.sql.SQLException.class);
            } finally {connection.rollback(save);}
            return null;
        });
        assertThat(jdbc.queryForObject("select count(*) from sku where id=?",Integer.class,id)).isZero();
    }
    private void assertSqlRejected(String sql) {
        jdbc.execute((org.springframework.jdbc.core.ConnectionCallback<Void>) connection->{
            var save=connection.setSavepoint();try(var statement=connection.createStatement()) {
                assertThatThrownBy(()->statement.execute(sql)).isInstanceOf(java.sql.SQLException.class);
            } finally {connection.rollback(save);}return null;
        });
    }
}
