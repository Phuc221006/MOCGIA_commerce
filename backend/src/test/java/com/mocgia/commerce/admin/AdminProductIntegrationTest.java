package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.jwt;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.nio.charset.StandardCharsets;
import java.net.URI;
import java.util.*;
import org.junit.jupiter.api.*;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.test.context.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.mock.web.MockMultipartFile;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("local") @Transactional
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+")
class AdminProductIntegrationTest {
    @Autowired MockMvc mvc; @Autowired ObjectMapper json; @Autowired JdbcTemplate jdbc;
    UUID actor,category,product,sku;

    @DynamicPropertySource static void database(DynamicPropertyRegistry r){
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL")); r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME")); r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo"); r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
    }

    @BeforeEach void fixture(){ actor=UUID.randomUUID(); category=UUID.randomUUID(); jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",actor,"mg018b-"+actor+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","MG-018B Test"); jdbc.update("insert into user_role(user_id,role_code) values(?,?)",actor,"OPERATIONS"); }
    @Test void productLifecycleUploadConflictReadinessAndAudit() throws Exception {
        var req=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        JsonNode cat=body(mvc.perform(post("/api/v1/admin/categories").with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"code\":\"MG018B_"+actor.toString().substring(0,8).toUpperCase()+"\",\"slug\":\"mg018b-"+actor.toString().substring(0,8)+"\",\"name\":\"MG018B\",\"displayOrder\":1}" )).andExpect(status().isCreated()).andReturn()); category=UUID.fromString(cat.path("data").path("id").asText());
        JsonNode p=body(mvc.perform(post("/api/v1/admin/products").with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"slug\":\"mg018b-"+actor.toString().substring(0,8)+"\",\"name\":\"Test product\",\"categoryId\":\""+category+"\"}" )).andExpect(status().isCreated()).andReturn()); product=UUID.fromString(p.path("data").path("id").asText()); long version=p.path("data").path("version").asLong();
        assertThat(body(mvc.perform(get("/api/v1/admin/products?page=0&pageSize=2&search=Test").with(req)).andExpect(status().isOk()).andReturn()).path("data").path("items").isArray()).isTrue();
        mvc.perform(put("/api/v1/admin/products/"+product).with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"slug\":\"mg018b-"+actor.toString().substring(0,8)+"\",\"name\":\"updated\",\"categoryId\":\""+category+"\",\"version\":"+version+"}" )).andExpect(status().isOk());
        mvc.perform(put("/api/v1/admin/products/"+product).with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"slug\":\"mg018b-"+actor.toString().substring(0,8)+"\",\"name\":\"stale\",\"categoryId\":\""+category+"\",\"version\":"+version+"}" )).andExpect(status().isConflict());
        byte[] png=Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="); JsonNode uploaded=body(mvc.perform(multipart("/api/v1/admin/products/"+product+"/media").file(new MockMultipartFile("file","x.png","image/png",png)).param("alt","test").with(req).with(csrf())).andExpect(status().isCreated()).andReturn()); String asset=uploaded.path("data").path("url").asText(); mvc.perform(get(URI.create(asset).getPath())).andExpect(status().isOk());
        sku=UUID.randomUUID(); jdbc.update("insert into sku(id,product_id,sku_code,status,fulfillment_type,width_mm,depth_mm,height_mm,package_width_mm,package_depth_mm,package_height_mm,weight_grams) values(?,?,?,'ACTIVE','stock',1,1,1,1,1,1,1)",sku,product,"MG018B_"+actor.toString().substring(0,8).toUpperCase()); UUID warehouse=jdbc.queryForObject("select id from warehouse limit 1",UUID.class); jdbc.update("insert into inventory_balance(sku_id,warehouse_id,on_hand) values(?,?,1)",sku,warehouse); jdbc.update("insert into sku_price(id,sku_id,amount,effective_from) values(?,?,1000,now()-interval '1 minute')",UUID.randomUUID(),sku);
        mvc.perform(get("/api/v1/admin/products/"+product+"/publish-readiness").with(req)).andExpect(status().isOk()); mvc.perform(post("/api/v1/admin/products/"+product+"/publish").with(req).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type like 'PRODUCT_%'",Integer.class,actor)).isGreaterThan(0);
    }
    private JsonNode body(MvcResult r)throws Exception{return json.readTree(r.getResponse().getContentAsString());}
}
