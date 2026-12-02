package com.mocgia.commerce.cart;

import static org.assertj.core.api.Assertions.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.MocGiaCommerceApplication;
import jakarta.servlet.http.Cookie;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(classes=MocGiaCommerceApplication.class) @AutoConfigureMockMvc @ActiveProfiles("local")
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+") @Transactional
class CartIntegrationTest {
    @Autowired CartService service;@Autowired CartMaintenance maintenance;@Autowired JdbcTemplate jdbc;@Autowired MockMvc mvc;@Autowired ObjectMapper json;@Autowired AuthTokens tokens;
    private static final UUID A=UUID.fromString("30000000-0000-0000-0000-000000000001");
    private static final UUID B=UUID.fromString("30000000-0000-0000-0000-000000000004");
    @DynamicPropertySource static void database(DynamicPropertyRegistry r){r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL"));r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME"));r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo");}
    @Test void createsOpaqueGuestCartAndAddsCombinesUpdatesRemovesAndClears() {
        var first=service.get(null,null);assertThat(first.cart().items()).isEmpty();String token=first.newGuestToken();assertThat(token).hasSize(43);
        assertThat(jdbc.queryForObject("select guest_token_hash from cart where guest_token_hash=?",String.class,tokens.hash(token))).isEqualTo(tokens.hash(token));
        var one=service.add(null,token,A,1);assertThat(one.cart().subtotal()).isEqualTo("18900000");
        var two=service.add(null,token,A,1);assertThat(two.cart().items()).hasSize(1);assertThat(two.cart().items().get(0).quantity()).isEqualTo(2);
        var updated=service.update(null,token,two.cart().items().get(0).id(),3);assertThat(updated.cart().subtotal()).isEqualTo("56700000");
        assertThat(service.remove(null,token,updated.cart().items().get(0).id()).cart().items()).isEmpty();
        service.add(null,token,A,1);assertThat(service.clear(null,token).cart().subtotal()).isEqualTo("0");
    }
    @Test void repricesFromDatabaseAndReportsChangedPrice() {
        String token=service.get(null,null).newGuestToken();service.add(null,token,A,1);Instant start=Instant.now().minusSeconds(1);
        jdbc.update("update sku_price set effective_to=? where sku_id=? and effective_to is null",Timestamp.from(start),A);
        jdbc.update("insert into sku_price(id,sku_id,amount,effective_from) values (?,?,?,?)",UUID.randomUUID(),A,19000000,Timestamp.from(start));
        var repriced=service.get(null,token).cart();assertThat(repriced.estimatedTotal()).isEqualTo("19000000");assertThat(repriced.items().get(0).previousUnitPrice()).isEqualTo("18900000");assertThat(repriced.warnings()).contains("PRICE_UPDATED");
        assertThat(service.get(null,token).cart().warnings()).doesNotContain("PRICE_UPDATED");
    }
    @Test void retainsUnavailableDiscontinuedAndUnpricedItems() {
        String token=service.get(null,null).newGuestToken();service.add(null,token,A,1);
        jdbc.update("update sku_price set effective_to=? where sku_id=? and effective_to is null",Timestamp.from(Instant.now().minusSeconds(1)),A);
        assertThat(service.get(null,token).cart().items().get(0).availability()).isEqualTo("PRICE_UNAVAILABLE");
        jdbc.update("update sku set status='DISCONTINUED' where id=?",A);
        assertThat(service.get(null,token).cart().items().get(0).availability()).isEqualTo("DISCONTINUED");
        jdbc.update("update product set status='ARCHIVED' where id=(select product_id from sku where id=?)",A);
        assertThat(service.get(null,token).cart().items().get(0).availability()).isEqualTo("UNAVAILABLE");
    }
    @Test void cartNeverChangesInventoryAndRevalidatesAvailability() {
        var before=jdbc.queryForList("select * from inventory_balance order by sku_id");String token=service.get(null,null).newGuestToken();
        for(int i=0;i<10;i++){var item=service.add(null,token,A,1).cart().items().get(0);service.update(null,token,item.id(),2);service.remove(null,token,item.id());}
        assertThat(jdbc.queryForList("select * from inventory_balance order by sku_id")).isEqualTo(before);
        service.add(null,token,A,1);jdbc.update("update inventory_balance set on_hand=0,reserved=0,blocked=0 where sku_id=?",A);
        var cart=service.get(null,token).cart();assertThat(cart.items()).hasSize(1);assertThat(cart.items().get(0).availability()).isEqualTo("OUT_OF_STOCK");assertThat(cart.canCheckout()).isFalse();
    }
    @Test void rejectsInvalidQuantitySkuAndCurrentAvailability() {
        String token=service.get(null,null).newGuestToken();
        for(int n:new int[]{-1,0,11,Integer.MAX_VALUE})assertThatThrownBy(()->service.add(null,token,A,n)).isInstanceOf(com.mocgia.commerce.shared.api.ApiException.class);
        assertThatThrownBy(()->service.add(null,token,UUID.randomUUID(),1)).isInstanceOf(com.mocgia.commerce.shared.api.ApiException.class);
        assertThatThrownBy(()->service.add(null,token,A,6)).hasMessageContaining("khả dụng");
        assertThatThrownBy(()->service.add(null,token,UUID.fromString("30000000-0000-0000-0000-000000000006"),1)).hasMessageContaining("giá");
        assertThatThrownBy(()->service.add(null,token,UUID.fromString("30000000-0000-0000-0000-000000000012"),1)).isInstanceOf(com.mocgia.commerce.shared.api.ApiException.class);
    }
    @Test void isolatesGuestsAndAuthenticatedOwners() {
        String a=service.get(null,null).newGuestToken(),b=service.get(null,null).newGuestToken();UUID item=service.add(null,a,A,1).cart().items().get(0).id();
        assertThat(service.get(null,b).cart().items()).isEmpty();assertThatThrownBy(()->service.remove(null,b,item)).hasMessageContaining("Không tìm thấy");
        UUID userA=user(),userB=user();UUID owned=service.add(userA,null,A,1).cart().items().get(0).id();
        assertThat(service.get(userB,null).cart().items()).isEmpty();assertThatThrownBy(()->service.update(userB,null,owned,2)).hasMessageContaining("Không tìm thấy");
        assertThatThrownBy(()->service.get(null,tokens.create())).hasMessageContaining("Không tìm thấy");
    }
    @Test void mergesSameSkuDeterministicallyAndReplayDoesNotDuplicate() {
        UUID user=user();service.add(user,null,A,2);String token=service.get(null,null).newGuestToken();service.add(null,token,A,1);service.add(null,token,B,2);
        var merged=service.merge(user,token);assertThat(merged.cart().items()).hasSize(2);assertThat(merged.cart().items().stream().filter(i->i.skuId().equals(A)).findFirst().orElseThrow().quantity()).isEqualTo(3);assertThat(merged.clearGuestToken()).isTrue();
        assertThat(service.merge(user,token).cart().items()).isEqualTo(merged.cart().items());
        assertThat(service.merge(user(),token).cart().items()).isEmpty();
    }
    @Test void mergePreservesUnavailableAndCapsConfiguredQuantity() {
        UUID user=user();String token=service.get(null,null).newGuestToken();service.add(user,null,A,4);service.add(null,token,A,4);
        jdbc.update("update sku set max_per_order=3 where id=?",A);jdbc.update("update inventory_balance set on_hand=0,reserved=0,blocked=0 where sku_id=?",A);
        var merged=service.merge(user,token).cart();assertThat(merged.items().get(0).quantity()).isEqualTo(3);assertThat(merged.items().get(0).availability()).isEqualTo("OUT_OF_STOCK");assertThat(merged.warnings()).contains("QUANTITY_CLAMPED_TO_LIMIT");
    }
    @Test void expiresDormantCartAndKeepsAuthenticatedCartPersistent() {
        UUID user=user();service.add(user,null,A,1);assertThat(service.get(user,null).cart().items()).hasSize(1);
        String token=service.get(null,null).newGuestToken();service.add(null,token,A,1);
        jdbc.update("update cart set created_at=now()-interval '20 days',expires_at=now()-interval '1 day' where guest_token_hash=?",tokens.hash(token));
        var renewed=service.get(null,token);assertThat(renewed.cart().items()).isEmpty();assertThat(renewed.newGuestToken()).isNotBlank();
    }
    @Test void apiEnforcesCsrfRejectsPriceTamperingAndFractionalQuantity() throws Exception {
        mvc.perform(post("/api/v1/cart/items").contentType("application/json").content("{\"skuId\":\""+A+"\",\"quantity\":1}")).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/cart/items").with(csrf()).contentType("application/json").content("{\"skuId\":\""+A+"\",\"quantity\":1,\"price\":1}")).andExpect(status().isBadRequest());
        for(String quantity:new String[]{"1.5","\"1\"","1e0","999999999999999999999"})mvc.perform(post("/api/v1/cart/items").with(csrf()).contentType("application/json").content("{\"skuId\":\""+A+"\",\"quantity\":"+quantity+"}")).andExpect(status().isBadRequest());
        var response=mvc.perform(post("/api/v1/cart/items").with(csrf()).contentType("application/json").content("{\"skuId\":\""+A+"\",\"quantity\":1}")).andExpect(status().isOk()).andExpect(jsonPath("$.data.items[0].currentUnitPrice").value("18900000")).andReturn();
        String cookie=response.getResponse().getHeader("Set-Cookie");assertThat(cookie).contains("MG_CART=","HttpOnly","SameSite=Lax","Path=/api/v1/cart");assertThat(response.getResponse().getContentAsString()).doesNotContain("on_hand","reserved","blocked","guest_token_hash");
    }
    @Test void mergeRequiresAuthentication() throws Exception {mvc.perform(post("/api/v1/cart/merge").with(csrf())).andExpect(status().isUnauthorized());}
    @Test void cleanupExpiresAndPurgesOnlyDormantCarts() {
        String expired=service.get(null,null).newGuestToken(),active=service.get(null,null).newGuestToken();
        jdbc.update("update cart set created_at=now()-interval '60 days',expires_at=now()-interval '31 days' where guest_token_hash=?",tokens.hash(expired));
        maintenance.cleanup();assertThat(jdbc.queryForObject("select count(*) from cart where guest_token_hash=?",Integer.class,tokens.hash(expired))).isZero();
        assertThat(service.get(null,active).cart().items()).isEmpty();
    }
    private UUID user(){UUID id=UUID.randomUUID();jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values (?,?,?,?,?)",id,id+"@cart.test","$2a$12$JfOqGE.D7d6zMrlV3IqZfO4nGheZ6EJHEzZ4gF4mXYfG6uZMLQv.O",true,"Cart Test");return id;}
}
