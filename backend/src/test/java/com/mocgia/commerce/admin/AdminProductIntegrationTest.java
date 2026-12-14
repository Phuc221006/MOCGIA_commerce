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
import java.util.concurrent.*;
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
import org.springframework.transaction.annotation.Propagation;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.mock.web.MockMultipartFile;

@SpringBootTest @AutoConfigureMockMvc @ActiveProfiles("local") @Transactional
@EnabledIfEnvironmentVariable(named="MG_TEST_DB_URL",matches=".+")
class AdminProductIntegrationTest {
    @Autowired MockMvc mvc; @Autowired ObjectMapper json; @Autowired JdbcTemplate jdbc; @Autowired AdminProductService service; @Autowired AdminMediaStorage mediaStorage;
    UUID actor,category,product,sku;
    final List<String> uploadedMediaFixtures=new ArrayList<>();

    @DynamicPropertySource static void database(DynamicPropertyRegistry r){
        r.add("spring.datasource.url",()->System.getenv("MG_TEST_DB_URL")); r.add("spring.datasource.username",()->System.getenv("MG_TEST_DB_USERNAME")); r.add("spring.datasource.password",()->System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("spring.flyway.locations",()->"classpath:db/migration/schema,classpath:db/migration/demo"); r.add("auth.jwt-secret",()->System.getenv("MG_TEST_JWT_SECRET"));
    }

    @BeforeEach void fixture(){ actor=UUID.randomUUID(); category=UUID.randomUUID(); jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",actor,"mg018b-"+actor+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","MG-018B Test"); jdbc.update("insert into user_role(user_id,role_code) values(?,?)",actor,"OPERATIONS"); }
    @AfterEach void cleanupUploadedMediaFixtures(){ uploadedMediaFixtures.forEach(mediaStorage::deleteManagedAsset); uploadedMediaFixtures.clear(); }
    private String trackUploadedMedia(JsonNode upload){ String url=upload.path("data").path("url").asText(); String filename=url.substring(url.lastIndexOf('/')+1); uploadedMediaFixtures.add(filename); return url; }
    @Test void adminCanDeleteOnlyAnEmptyLeafCategoryAndAuditIt() throws Exception {
        UUID adminId=UUID.randomUUID(); String suffix=actor.toString().replace("-","").substring(0,8);
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",adminId,"admin-category-delete-"+suffix+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Admin category delete test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,?)",adminId,"ADMIN");
        UUID candidate=UUID.randomUUID(); String code="QADEL"+suffix.toUpperCase();
        jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",candidate,code,"qa-del-"+suffix,"Empty leaf category");
        var admin=jwt().jwt(b->b.subject(adminId.toString()).claim("roles",List.of("ADMIN")).claim("admin_pre_auth",false));
        var operations=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_pre_auth",false));
        var customer=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("CUSTOMER")));
        var preAuth=jwt().jwt(b->b.subject(adminId.toString()).claim("roles",List.of("ADMIN")).claim("admin_pre_auth",true));
        mvc.perform(delete("/api/v1/admin/categories/"+candidate).with(operations).with(csrf())).andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/admin/categories/"+candidate).with(customer).with(csrf())).andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/admin/categories/"+candidate).with(preAuth).with(csrf())).andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("select count(*) from category where id=?",Integer.class,candidate)).isEqualTo(1);

        mvc.perform(delete("/api/v1/admin/categories/"+candidate).with(admin).with(csrf()))
                .andExpect(status().isOk()).andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content().json("{\"data\":{\"status\":\"DELETED\"}}"));
        assertThat(jdbc.queryForObject("select count(*) from category where id=?",Integer.class,candidate)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type='CATEGORY_DELETED' and details->>'resource_id'=?",Integer.class,adminId,candidate.toString())).isEqualTo(1);
        JsonNode refreshed=body(mvc.perform(get("/api/v1/admin/categories?q="+code).with(admin)).andExpect(status().isOk()).andReturn());
        assertThat(refreshed.path("data")).isEmpty();
        mvc.perform(delete("/api/v1/admin/categories/"+candidate).with(admin).with(csrf())).andExpect(status().isNotFound());
    }

    @Test void categoryDeleteNeverCascadesProductsOrChildCategories() throws Exception {
        UUID adminId=UUID.randomUUID(); String suffix=actor.toString().replace("-","").substring(0,8);
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",adminId,"admin-category-guard-"+suffix+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Admin category guard test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,?)",adminId,"ADMIN");
        UUID parent=UUID.randomUUID(), child=UUID.randomUUID(), productId=UUID.randomUUID();
        jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",parent,"QAP"+suffix,"qa-parent-"+suffix,"QA parent");
        jdbc.update("insert into category(id,code,slug,name,parent_id) values(?,?,?,?,?)",child,"QAC"+suffix,"qa-child-"+suffix,"QA child",parent);
        UUID productCategory=UUID.randomUUID();
        jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",productCategory,"QAPRO"+suffix,"qa-product-cat-"+suffix,"QA product category");
        jdbc.update("insert into product(id,slug,name,category_id,status) values(?,?,?,?,'ARCHIVED')",productId,"qa-product-"+suffix,"QA archived product",productCategory);
        var admin=jwt().jwt(b->b.subject(adminId.toString()).claim("roles",List.of("ADMIN")).claim("admin_pre_auth",false));
        String parentBody=mvc.perform(delete("/api/v1/admin/categories/"+parent).with(admin).with(csrf())).andExpect(status().isConflict()).andReturn().getResponse().getContentAsString();
        assertThat(parentBody).contains("CATEGORY_DELETE_IN_USE");
        String productBody=mvc.perform(delete("/api/v1/admin/categories/"+productCategory).with(admin).with(csrf())).andExpect(status().isConflict()).andReturn().getResponse().getContentAsString();
        assertThat(productBody).contains("CATEGORY_DELETE_IN_USE");
        assertThat(jdbc.queryForObject("select count(*) from category where id in (?,?)",Integer.class,parent,child)).isEqualTo(2);
        assertThat(jdbc.queryForObject("select count(*) from product where id=? and category_id=?",Integer.class,productId,productCategory)).isEqualTo(1);
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where event_type='CATEGORY_DELETED' and details->>'resource_id' in (?,?)",Integer.class,parent.toString(),productCategory.toString())).isZero();
    }

    @Test void attributesSupportsNullableSwatchAndPreservesRbac() throws Exception {
        UUID nullable=UUID.randomUUID(), colored=UUID.randomUUID(), empty=UUID.randomUUID();
        String suffix=actor.toString().replace("-","").substring(0,8);
        jdbc.update("insert into product_attribute(id,code,label,display_order) values(?,?,?,?)",nullable,"attr_null_"+suffix,"Nullable",1);
        jdbc.update("insert into product_attribute(id,code,label,display_order) values(?,?,?,?)",colored,"attr_color_"+suffix,"Color",2);
        jdbc.update("insert into product_attribute(id,code,label,display_order) values(?,?,?,?)",empty,"attr_empty_"+suffix,"Empty",3);
        jdbc.update("insert into product_attribute_value(id,attribute_id,code,label,swatch) values(?,?,?,?,?)",UUID.randomUUID(),nullable,"plain","Plain",null);
        jdbc.update("insert into product_attribute_value(id,attribute_id,code,label,swatch) values(?,?,?,?,?)",UUID.randomUUID(),colored,"red","Red","#ff0000");
        var operations=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        JsonNode response=body(mvc.perform(get("/api/v1/admin/attributes").with(operations)).andExpect(status().isOk()).andReturn());
        JsonNode attrs=response.path("data");
        assertThat(attrs).anyMatch(a->a.path("code").asText().equals("attr_null_"+suffix)&&a.path("values").get(0).has("swatch")&&a.path("values").get(0).get("swatch").isNull());
        assertThat(attrs).anyMatch(a->a.path("code").asText().equals("attr_color_"+suffix)&&a.path("values").get(0).path("swatch").asText().equals("#ff0000"));
        assertThat(attrs).anyMatch(a->a.path("code").asText().equals("attr_empty_"+suffix)&&a.path("values").isEmpty());
        mvc.perform(get("/api/v1/admin/attributes")).andExpect(status().isUnauthorized());
        var customer=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("CUSTOMER")));
        mvc.perform(get("/api/v1/admin/attributes").with(customer)).andExpect(status().isForbidden());
    }
    @Test void productLifecycleUploadConflictReadinessAndAudit() throws Exception {
        var req=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        JsonNode cat=body(mvc.perform(post("/api/v1/admin/categories").with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"code\":\"MG018B_"+actor.toString().substring(0,8).toUpperCase()+"\",\"slug\":\"mg018b-"+actor.toString().substring(0,8)+"\",\"name\":\"MG018B\",\"displayOrder\":1}" )).andExpect(status().isCreated()).andReturn()); category=UUID.fromString(cat.path("data").path("id").asText());
        JsonNode p=body(mvc.perform(post("/api/v1/admin/products").with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"slug\":\"mg018b-"+actor.toString().substring(0,8)+"\",\"name\":\"Test product\",\"categoryId\":\""+category+"\"}" )).andExpect(status().isCreated()).andReturn()); product=UUID.fromString(p.path("data").path("id").asText()); long version=p.path("data").path("version").asLong();
        assertThat(body(mvc.perform(get("/api/v1/admin/products?page=0&pageSize=2&search=Test").with(req)).andExpect(status().isOk()).andReturn()).path("data").path("items").isArray()).isTrue();
        JsonNode filtered=body(mvc.perform(get("/api/v1/admin/products?page=0&pageSize=20&categoryId="+category).with(req)).andExpect(status().isOk()).andReturn()); assertThat(filtered.path("data").path("total").asInt()).isEqualTo(1); assertThat(filtered.path("data").path("items").get(0).path("id").asText()).isEqualTo(product.toString());
        UUID attribute=UUID.randomUUID(); jdbc.update("insert into product_attribute(id,code,label) values(?,?,?)",attribute,"a"+actor.toString().substring(0,8),"Material");
        Map<String,Object> metadata=new LinkedHashMap<>(Map.of("slug","mg018b-"+actor.toString().substring(0,8),"name","updated","categoryId",category.toString(),"version",version,"roomIds",List.of("living-room"),"styleIds",List.of("modern"),"warranty","24 months","careInstructions",List.of("Keep dry"),"requiredAttributeIds",List.of(attribute.toString())));
        JsonNode updated=body(mvc.perform(put("/api/v1/admin/products/"+product).with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(metadata))).andExpect(status().isOk()).andReturn()); assertThat(updated.path("data").path("roomIds").get(0).asText()).isEqualTo("living-room"); assertThat(updated.path("data").path("warranty").asText()).isEqualTo("24 months"); assertThat(updated.path("data").path("requiredAttributeIds").get(0).asText()).isEqualTo(attribute.toString());
        mvc.perform(put("/api/v1/admin/products/"+product).with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"slug\":\"mg018b-"+actor.toString().substring(0,8)+"\",\"name\":\"stale\",\"categoryId\":\""+category+"\",\"version\":"+version+"}" )).andExpect(status().isConflict());
        byte[] png=Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="); JsonNode uploaded=body(mvc.perform(multipart("/api/v1/admin/products/"+product+"/media").file(new MockMultipartFile("file","x.png","image/png",png)).param("alt","test").with(req).with(csrf())).andExpect(status().isCreated()).andReturn()); String asset=trackUploadedMedia(uploaded); mvc.perform(get(URI.create(asset).getPath())).andExpect(status().isOk());
        sku=UUID.randomUUID(); jdbc.update("insert into sku(id,product_id,sku_code,status,fulfillment_type,width_mm,depth_mm,height_mm,package_width_mm,package_depth_mm,package_height_mm,weight_grams) values(?,?,?,'ACTIVE','stock',1,1,1,1,1,1,1)",sku,product,"MG018B_"+actor.toString().substring(0,8).toUpperCase()); UUID warehouse=jdbc.queryForObject("select id from warehouse limit 1",UUID.class); jdbc.update("insert into inventory_balance(sku_id,warehouse_id,on_hand) values(?,?,1)",sku,warehouse); jdbc.update("insert into sku_price(id,sku_id,amount,effective_from) values(?,?,1000,now()-interval '1 minute')",UUID.randomUUID(),sku);
        mvc.perform(get("/api/v1/admin/products/"+product+"/publish-readiness").with(req)).andExpect(status().isOk()); mvc.perform(post("/api/v1/admin/products/"+product+"/publish").with(req).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type like 'PRODUCT_%'",Integer.class,actor)).isGreaterThan(0);
        JsonNode publicBeforeArchive=body(mvc.perform(get("/api/v1/products?q=updated")).andExpect(status().isOk()).andReturn());
        assertThat(publicBeforeArchive.path("data").path("items").toString()).contains(product.toString());
        mvc.perform(post("/api/v1/admin/products/"+product+"/archive").with(req).with(csrf())).andExpect(status().isOk());
        JsonNode publicAfterArchive=body(mvc.perform(get("/api/v1/products?q=updated")).andExpect(status().isOk()).andReturn());
        assertThat(publicAfterArchive.path("data").path("items").toString()).doesNotContain(product.toString());
    }

    @Test void productStatusFiltersSearchAndPaginationReturnExpectedRows() throws Exception {
        String suffix=actor.toString().replace("-","").substring(0,8);
        var operations=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        JsonNode createdCategory=body(mvc.perform(post("/api/v1/admin/categories").with(operations).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"code\":\"F"+suffix.toUpperCase()+"\",\"slug\":\"filter-fixture-"+suffix+"\",\"name\":\"Filter fixture\"}"))
                .andExpect(status().isCreated()).andReturn());
        UUID filterCategory=UUID.fromString(createdCategory.path("data").path("id").asText());
        int index=0;
        for(String state:List.of("DRAFT","PUBLISHED","ARCHIVED","DRAFT")) {
            UUID id=UUID.randomUUID(); String slug="filter-fixture-"+suffix+"-"+index++;
            jdbc.update("insert into product(id,slug,name,category_id,status) values(?,?,?,?,'DRAFT')",id,slug,"Status filter fixture "+suffix,filterCategory);
            if("PUBLISHED".equals(state)) {
                UUID fixtureSku=UUID.randomUUID();
                String skuCode="FILTER_"+suffix.toUpperCase()+"_"+index;
                jdbc.update("insert into sku(id,product_id,sku_code,status,fulfillment_type,width_mm,depth_mm,height_mm,package_width_mm,package_depth_mm,package_height_mm,weight_grams) values(?,?,?,'ACTIVE','stock',1,1,1,1,1,1,1)",fixtureSku,id,skuCode);
                UUID warehouse=jdbc.queryForObject("select id from warehouse where active and publicly_sellable order by id limit 1",UUID.class);
                jdbc.update("insert into inventory_balance(sku_id,warehouse_id,on_hand) values(?,?,1)",fixtureSku,warehouse);
                jdbc.update("insert into sku_price(id,sku_id,amount,effective_from) values(?,?,1000,now()-interval '1 minute')",UUID.randomUUID(),fixtureSku);
                jdbc.update("update product set status='PUBLISHED' where id=?",id);
            } else if("ARCHIVED".equals(state)) {
                jdbc.update("update product set status='ARCHIVED' where id=?",id);
            }
        }
        String q="filter-fixture-"+suffix;
        assertProductFilterCount(operations,"NON_ARCHIVED",q,3);
        assertProductFilterCount(operations,"ALL",q,4);
        assertProductFilterCount(operations,"ARCHIVED",q,1);
        assertProductFilterCount(operations,"DRAFT",q,2);
        assertProductFilterCount(operations,"PUBLISHED",q,1);

        JsonNode first=body(mvc.perform(get("/api/v1/admin/products?page=0&pageSize=2&q="+q+"&status=ALL").with(operations)).andExpect(status().isOk()).andReturn());
        JsonNode second=body(mvc.perform(get("/api/v1/admin/products?page=1&pageSize=2&search="+q+"&status=ALL").with(operations)).andExpect(status().isOk()).andReturn());
        assertThat(first.path("data").path("total").asInt()).isEqualTo(4);
        assertThat(first.path("data").path("page").asInt()).isZero();
        assertThat(first.path("data").path("pageSize").asInt()).isEqualTo(2);
        assertThat(first.path("data").path("totalPages").asInt()).isEqualTo(2);
        assertThat(first.path("data").path("items").size()).isEqualTo(2);
        assertThat(second.path("data").path("items").size()).isEqualTo(2);
        Set<String> firstIds=new HashSet<>(); first.path("data").path("items").forEach(item->firstIds.add(item.path("id").asText()));
        second.path("data").path("items").forEach(item->assertThat(firstIds).doesNotContain(item.path("id").asText()));
    }

    private void assertProductFilterCount(org.springframework.test.web.servlet.request.RequestPostProcessor staff,String status,String q,int expected) throws Exception {
        JsonNode response=body(mvc.perform(get("/api/v1/admin/products?page=0&pageSize=20&q="+q+"&status="+status).with(staff)).andExpect(status().isOk()).andReturn());
        assertThat(response.path("data").path("total").asInt()).as("status filter %s",status).isEqualTo(expected);
        assertThat(response.path("data").path("items").size()).isEqualTo(expected);
    }

    @Test void creatingSkuInitializesZeroBalanceInDefaultWarehouseAndStockReceiptUsesInventoryApi() throws Exception {
        String suffix=actor.toString().replace("-","").substring(0,8);
        JsonNode categoryResponse=body(mvc.perform(post("/api/v1/admin/categories").with(jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_pre_auth",false))).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"code\":\"WH"+suffix.toUpperCase()+"\",\"slug\":\"wh-"+suffix+"\",\"name\":\"Warehouse test\"}"))
                .andExpect(status().isCreated()).andReturn());
        UUID categoryId=UUID.fromString(categoryResponse.path("data").path("id").asText());
        var operations=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_pre_auth",false));
        JsonNode productResponse=body(mvc.perform(post("/api/v1/admin/products").with(operations).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"slug\":\"warehouse-test-"+suffix+"\",\"name\":\"Warehouse test product\",\"categoryId\":\""+categoryId+"\"}"))
                .andExpect(status().isCreated()).andReturn());
        UUID productId=UUID.fromString(productResponse.path("data").path("id").asText());
        JsonNode skuResponse=body(mvc.perform(post("/api/v1/admin/products/"+productId+"/skus").with(operations).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"skuCode\":\"WH-"+suffix.toUpperCase()+"\",\"fulfillmentType\":\"stock\"}"))
                .andExpect(status().isOk()).andReturn());
        UUID skuId=UUID.fromString(skuResponse.path("data").path("id").asText());
        UUID warehouseId=jdbc.queryForObject("select id from warehouse where code='MOCGIA-DEFAULT' and active",UUID.class);
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,skuId,warehouseId)).isZero();
        UUID warehouseActor=UUID.randomUUID();
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",warehouseActor,"warehouse-"+suffix+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Warehouse test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,?)",warehouseActor,"WAREHOUSE");
        var warehouseStaff=jwt().jwt(b->b.subject(warehouseActor.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_pre_auth",false));
        mvc.perform(post("/api/v1/admin/inventory/receipts").with(warehouseStaff).with(csrf()).header("Idempotency-Key","mg023a-receipt-"+suffix)
                .contentType(MediaType.APPLICATION_JSON).content("{\"skuId\":\""+skuId+"\",\"warehouseId\":\""+warehouseId+"\",\"quantity\":7,\"reason\":\"MG-023A default warehouse receipt test\"}"))
                .andExpect(status().isCreated());
        assertThat(jdbc.queryForObject("select on_hand from inventory_balance where sku_id=? and warehouse_id=?",Long.class,skuId,warehouseId)).isEqualTo(7L);
        assertThat(jdbc.queryForObject("select count(*) from inventory_ledger where sku_id=? and warehouse_id=? and operation_type='RECEIPT'",Integer.class,skuId,warehouseId)).isEqualTo(1);
    }

    @Test void adminCanManageAndDeleteEligibleDraftWhileOperationsCannotDelete() throws Exception {
        UUID adminId=UUID.randomUUID();
        String suffix=actor.toString().replace("-","").substring(0,8);
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",adminId,"admin-delete-"+suffix+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Admin delete test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,?)",adminId,"ADMIN");
        category=UUID.randomUUID();
        jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",category,"D"+suffix.toUpperCase(),"delete-test-"+suffix,"Delete test");
        var admin=jwt().jwt(b->b.subject(adminId.toString()).claim("roles",List.of("ADMIN")).claim("admin_mfa",false).claim("admin_pre_auth",false));
        var operations=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",false).claim("admin_pre_auth",false));
        var customer=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("CUSTOMER")).claim("admin_pre_auth",false));
        var preAuthAdmin=jwt().jwt(b->b.subject(adminId.toString()).claim("roles",List.of("ADMIN")).claim("admin_pre_auth",true));

        JsonNode permissions=body(mvc.perform(get("/api/v1/admin/auth/permissions").with(admin)).andExpect(status().isOk()).andReturn());
        assertThat(permissions.path("data").path("permissions").toString()).contains("admin:catalog:write","admin:catalog:delete");
        JsonNode created=body(mvc.perform(post("/api/v1/admin/products").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"slug\":\"delete-test-"+suffix+"\",\"name\":\"Draft to delete\",\"categoryId\":\""+category+"\"}"))
                .andExpect(status().isCreated()).andReturn());
        product=UUID.fromString(created.path("data").path("id").asText());
        long version=created.path("data").path("version").asLong();
        mvc.perform(put("/api/v1/admin/products/"+product).with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"slug\":\"delete-test-"+suffix+"\",\"name\":\"Edited draft\",\"categoryId\":\""+category+"\",\"version\":"+version+"}"))
                .andExpect(status().isOk());
        UUID attribute=UUID.randomUUID();
        jdbc.update("insert into product_attribute(id,code,label) values(?,?,?)",attribute,"delete_attr_"+suffix,"Optional test attribute");
        jdbc.update("insert into product_attribute_assignment(product_id,attribute_id) values(?,?)",product,attribute);
        UUID media=UUID.randomUUID();
        jdbc.update("insert into product_media(id,product_id,url,alt,width,height) values(?,?,?,'draft media',1,1)",media,product,"https://example.com/draft-"+suffix+".png");
        int ordersBefore=jdbc.queryForObject("select count(*) from order_item",Integer.class);
        int ledgerBefore=jdbc.queryForObject("select count(*) from inventory_ledger",Integer.class);
        mvc.perform(delete("/api/v1/admin/products/"+product).with(operations).with(csrf())).andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/admin/products/"+product).with(customer).with(csrf())).andExpect(status().isForbidden());
        mvc.perform(delete("/api/v1/admin/products/"+product).with(preAuthAdmin).with(csrf())).andExpect(status().isForbidden());
        assertThat(jdbc.queryForObject("select count(*) from product where id=?",Integer.class,product)).isEqualTo(1);
        MvcResult deletion=mvc.perform(delete("/api/v1/admin/products/"+product).with(admin).with(csrf())).andReturn();
        assertThat(deletion.getResponse().getStatus()).withFailMessage("delete response: %s",deletion.getResponse().getContentAsString()).isEqualTo(200);
        assertThat(jdbc.queryForObject("select count(*) from product where id=?",Integer.class,product)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from product_media where id=?",Integer.class,media)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from product_attribute_assignment where product_id=?",Integer.class,product)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type='PRODUCT_DELETED' and details->>'resource_id'=?",Integer.class,adminId,product.toString())).isEqualTo(1);
        assertThat(jdbc.queryForObject("select count(*) from order_item",Integer.class)).isEqualTo(ordersBefore);
        assertThat(jdbc.queryForObject("select count(*) from inventory_ledger",Integer.class)).isEqualTo(ledgerBefore);
        JsonNode listing=body(mvc.perform(get("/api/v1/admin/products?page=0&pageSize=20&categoryId="+category).with(admin)).andExpect(status().isOk()).andReturn());
        assertThat(listing.path("data").path("total").asInt()).isZero();
    }

    @Test void publishedProductsAndProductsWithInventoryHistoryCannotBeDeleted() throws Exception {
        UUID adminId=UUID.randomUUID();
        String suffix=actor.toString().replace("-","").substring(0,8);
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",adminId,"admin-protect-"+suffix+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Admin delete test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,?)",adminId,"ADMIN");
        category=UUID.randomUUID();
        jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",category,"P"+suffix.toUpperCase(),"protected-test-"+suffix,"Protected test");
        var admin=jwt().jwt(b->b.subject(adminId.toString()).claim("roles",List.of("ADMIN")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        UUID publishedSku=UUID.randomUUID(),warehouse=jdbc.queryForObject("select id from warehouse where active and publicly_sellable limit 1",UUID.class);
        JsonNode created=body(mvc.perform(post("/api/v1/admin/products").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"slug\":\"published-"+suffix+"\",\"name\":\"Published test\",\"categoryId\":\""+category+"\"}"))
                .andExpect(status().isCreated()).andReturn());
        UUID published=UUID.fromString(created.path("data").path("id").asText());
        jdbc.update("insert into sku(id,product_id,sku_code,status,fulfillment_type,width_mm,depth_mm,height_mm,package_width_mm,package_depth_mm,package_height_mm,weight_grams) values(?,?,?,'ACTIVE','stock',1,1,1,1,1,1,1)",publishedSku,published,"PUB"+suffix.toUpperCase());
        jdbc.update("insert into product_media(id,product_id,url,alt,width,height) values(?,?,?,'published test',1,1)",UUID.randomUUID(),published,"https://example.com/published-"+suffix+".png");
        jdbc.update("insert into inventory_balance(sku_id,warehouse_id,on_hand) values(?,?,1)",publishedSku,warehouse);
        jdbc.update("insert into sku_price(id,sku_id,amount,effective_from) values(?,?,1000,now()-interval '1 minute')",UUID.randomUUID(),publishedSku);
        mvc.perform(post("/api/v1/admin/products/"+published+"/publish").with(admin).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select status from product where id=?",String.class,published)).isEqualTo("PUBLISHED");
        MvcResult publishedDelete=mvc.perform(delete("/api/v1/admin/products/"+published).with(admin).with(csrf())).andExpect(status().isConflict()).andReturn();
        assertThat(publishedDelete.getResponse().getContentAsString()).contains("PRODUCT_DELETE_NOT_ELIGIBLE","ngừng bán");
        assertThat(jdbc.queryForObject("select count(*) from product where id=?",Integer.class,published)).isEqualTo(1);

        product=UUID.randomUUID(); sku=UUID.randomUUID();
        jdbc.update("insert into product(id,slug,name,category_id) values(?,?,?,?)",product,"history-test-"+suffix,"Inventory history test",category);
        jdbc.update("insert into sku(id,product_id,sku_code,fulfillment_type) values(?,?,?,'stock')",sku,product,"H"+suffix.toUpperCase());
        jdbc.update("insert into inventory_balance(sku_id,warehouse_id,on_hand) values(?,?,1)",sku,warehouse);
        jdbc.update("insert into inventory_ledger(id,sku_id,warehouse_id,operation_type,quantity_delta,on_hand_before,on_hand_after,reserved_after,blocked_after,available_to_promise_after,reason,actor_user_id,idempotency_key,correlation_id) values(?,?,?,'RECEIPT',1,0,1,0,0,1,'Test receipt',?,?,?)",UUID.randomUUID(),sku,warehouse,actor,"admin-delete-ledger-"+suffix,"delete-test-"+suffix);
        MvcResult historyDelete=mvc.perform(delete("/api/v1/admin/products/"+product).with(admin).with(csrf())).andExpect(status().isConflict()).andReturn();
        assertThat(historyDelete.getResponse().getContentAsString()).contains("PRODUCT_DELETE_HAS_HISTORY","ngừng bán");
        assertThat(jdbc.queryForObject("select count(*) from product where id=?",Integer.class,product)).isEqualTo(1);
        assertThat(jdbc.queryForObject("select count(*) from sku where id=?",Integer.class,sku)).isEqualTo(1);
        assertThat(jdbc.queryForObject("select count(*) from inventory_ledger where sku_id=?",Integer.class,sku)).isEqualTo(1);
    }

    @Test void deletingOneDraftRetainsManagedMediaSharedByAnotherProduct() throws Exception {
        UUID adminId=UUID.randomUUID(); String suffix=actor.toString().replace("-","").substring(0,8);
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",adminId,"admin-media-"+suffix+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Admin media test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,?)",adminId,"ADMIN");
        category=UUID.randomUUID(); jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",category,"M"+suffix.toUpperCase(),"shared-media-"+suffix,"Shared media");
        var admin=jwt().jwt(b->b.subject(adminId.toString()).claim("roles",List.of("ADMIN")).claim("admin_pre_auth",false));
        JsonNode first=body(mvc.perform(post("/api/v1/admin/products").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"slug\":\"shared-media-a-"+suffix+"\",\"name\":\"Shared media A\",\"categoryId\":\""+category+"\"}"))
                .andExpect(status().isCreated()).andReturn());
        UUID firstId=UUID.fromString(first.path("data").path("id").asText());
        byte[] png=Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");
        JsonNode upload=body(mvc.perform(multipart("/api/v1/admin/products/"+firstId+"/media").file(new MockMultipartFile("file","shared.png","image/png",png)).param("alt","shared cover").with(admin).with(csrf()))
                .andExpect(status().isCreated()).andReturn());
        String sharedUrl=upload.path("data").path("url").asText(); String filename=sharedUrl.substring(sharedUrl.lastIndexOf('/')+1);
        trackUploadedMedia(upload);
        JsonNode second=body(mvc.perform(post("/api/v1/admin/products").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                    .content("{\"slug\":\"shared-media-b-"+suffix+"\",\"name\":\"Shared media B\",\"categoryId\":\""+category+"\"}"))
                    .andExpect(status().isCreated()).andReturn());
        UUID secondId=UUID.fromString(second.path("data").path("id").asText());
        jdbc.update("insert into product_media(id,product_id,url,alt,width,height,display_order) values(?,?,?,'shared cover',1,1,0)",UUID.randomUUID(),secondId,sharedUrl);

        mvc.perform(delete("/api/v1/admin/products/"+firstId).with(admin).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select count(*) from product_media where product_id=? and url=?",Integer.class,secondId,sharedUrl)).isEqualTo(1);
        MvcResult retained=mvc.perform(get("/api/v1/admin/media/assets/"+filename)).andExpect(status().isOk()).andReturn();
        assertThat(retained.getResponse().getContentAsByteArray()).containsExactly(png);
    }

    @Test void adminCanCreatePriceAndPublishProductWhileOtherRolesKeepTheirPricingLimits() throws Exception {
        UUID adminId=UUID.randomUUID(); String suffix=actor.toString().replace("-","").substring(0,8);
        jdbc.update("insert into app_user(id,email,password_hash,email_verified,full_name) values(?,?,?,true,?)",adminId,"admin-price-"+suffix+"@example.com","$2a$10$7EqJtq98hPqEX7fNZaFWoO5G5hVj3J7L3DqY8H2yQW2Q0xYx8jQ7u","Admin pricing test");
        jdbc.update("insert into user_role(user_id,role_code) values(?,?)",adminId,"ADMIN");
        category=UUID.randomUUID(); jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",category,"R"+suffix.toUpperCase(),"admin-pricing-"+suffix,"Admin pricing");
        var admin=jwt().jwt(b->b.subject(adminId.toString()).claim("roles",List.of("ADMIN")).claim("admin_pre_auth",false));
        var operations=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_pre_auth",false));
        var warehouse=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("WAREHOUSE")).claim("admin_pre_auth",false));
        JsonNode permissions=body(mvc.perform(get("/api/v1/admin/auth/permissions").with(admin)).andExpect(status().isOk()).andReturn());
        assertThat(permissions.path("data").path("permissions").toString()).contains("admin:pricing:read","admin:pricing:write","admin:catalog:write","admin:catalog:delete");
        JsonNode operationsPermissions=body(mvc.perform(get("/api/v1/admin/auth/permissions").with(operations)).andExpect(status().isOk()).andReturn());
        assertThat(operationsPermissions.path("data").path("permissions").toString()).contains("admin:pricing:write").doesNotContain("admin:catalog:delete");
        JsonNode created=body(mvc.perform(post("/api/v1/admin/products").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"slug\":\"admin-pricing-"+suffix+"\",\"name\":\"Admin managed product\",\"categoryId\":\""+category+"\"}"))
                .andExpect(status().isCreated()).andReturn());
        product=UUID.fromString(created.path("data").path("id").asText());
        String skuCode="ADM"+suffix.toUpperCase();
        JsonNode createdSku=body(mvc.perform(post("/api/v1/admin/products/"+product+"/skus").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"skuCode\":\""+skuCode+"\",\"fulfillmentType\":\"stock\",\"widthMm\":100,\"depthMm\":100,\"heightMm\":100,\"packageWidthMm\":110,\"packageDepthMm\":110,\"packageHeightMm\":110,\"weightGrams\":1000}"))
                .andExpect(status().isOk()).andReturn());
        sku=UUID.fromString(createdSku.path("data").path("id").asText());
        mvc.perform(post("/api/v1/admin/skus/"+sku+"/activate").with(admin).with(csrf())).andExpect(status().isOk());
        String priceRequest=json.writeValueAsString(Map.of("amount",18500000,"effectiveFrom",java.time.Instant.now().minusSeconds(60).toString()));
        JsonNode price=body(mvc.perform(post("/api/v1/admin/skus/"+sku+"/prices").with(admin).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(priceRequest)).andExpect(status().isOk()).andReturn());
        assertThat(price.path("data").path("amount").decimalValue()).isEqualByComparingTo("18500000");
        assertThat(body(mvc.perform(get("/api/v1/admin/skus/"+sku+"/prices").with(admin)).andExpect(status().isOk()).andReturn()).path("data").size()).isEqualTo(1);
        mvc.perform(get("/api/v1/admin/skus/"+sku+"/prices").with(warehouse)).andExpect(status().isForbidden());
        mvc.perform(post("/api/v1/admin/skus/"+sku+"/prices").with(warehouse).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(priceRequest)).andExpect(status().isForbidden());
        JsonNode operationsSku=body(mvc.perform(post("/api/v1/admin/products/"+product+"/skus").with(operations).with(csrf()).contentType(MediaType.APPLICATION_JSON)
                .content("{\"skuCode\":\"OPS"+suffix.toUpperCase()+"\",\"fulfillmentType\":\"stock\"}"))
                .andExpect(status().isOk()).andReturn());
        UUID operationsSkuId=UUID.fromString(operationsSku.path("data").path("id").asText());
        mvc.perform(post("/api/v1/admin/skus/"+operationsSkuId+"/prices").with(operations).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(priceRequest)).andExpect(status().isOk());

        byte[] png=Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");
        JsonNode media=body(mvc.perform(multipart("/api/v1/admin/products/"+product+"/media").file(new MockMultipartFile("file","admin.png","image/png",png)).param("alt","Admin product image").with(admin).with(csrf())).andExpect(status().isCreated()).andReturn());
        trackUploadedMedia(media);
        UUID warehouseId=jdbc.queryForObject("select id from warehouse where active and publicly_sellable limit 1",UUID.class);
        jdbc.update("insert into inventory_balance(sku_id,warehouse_id,on_hand) values(?,?,2)",sku,warehouseId);
        mvc.perform(post("/api/v1/admin/products/"+product+"/publish").with(admin).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select status from product where id=?",String.class,product)).isEqualTo("PUBLISHED");
        assertThat(media.path("data").path("url").asText()).contains("/api/v1/admin/media/assets/");
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type='PRICE_CHANGED'",Integer.class,adminId)).isEqualTo(1);
    }
    @Test void mediaCoverReorderAndSkuGroups() throws Exception {
        product=UUID.randomUUID(); sku=UUID.randomUUID();
        jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",UUID.randomUUID(),"C"+actor.toString().substring(0,8).toUpperCase(),"c-"+actor.toString().substring(0,8),"Media test");
        category=jdbc.queryForObject("select id from category where code=?",UUID.class,"C"+actor.toString().substring(0,8).toUpperCase());
        jdbc.update("insert into product(id,slug,name,category_id) values(?,?,?,?)",product,"media-"+actor,"Media test",category);
        jdbc.update("insert into sku(id,product_id,sku_code,fulfillment_type) values(?,?,?,'stock')",sku,product,"M"+actor.toString().replace("-","").substring(0,16).toUpperCase());
        var req=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        byte[] png=Base64.getDecoder().decode("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=");
        List<UUID> productIds=new ArrayList<>(), skuIds=new ArrayList<>();
        for(int i=0;i<3;i++){ JsonNode item=body(mvc.perform(multipart("/api/v1/admin/products/"+product+"/media").file(new MockMultipartFile("file","x.png","image/png",png)).param("alt","product "+i).with(req).with(csrf())).andExpect(status().isCreated()).andReturn()); trackUploadedMedia(item); productIds.add(UUID.fromString(item.path("data").path("id").asText())); }
        for(int i=0;i<2;i++){ JsonNode item=body(mvc.perform(multipart("/api/v1/admin/products/"+product+"/media").file(new MockMultipartFile("file","x.png","image/png",png)).param("alt","sku "+i).param("skuId",sku.toString()).with(req).with(csrf())).andExpect(status().isCreated()).andReturn()); trackUploadedMedia(item); skuIds.add(UUID.fromString(item.path("data").path("id").asText())); }
        mvc.perform(post("/api/v1/admin/media/"+productIds.get(2)+"/cover").with(req).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select display_order from product_media where id=?",Integer.class,productIds.get(2))).isZero();
        mvc.perform(post("/api/v1/admin/media/"+skuIds.get(1)+"/reorder").with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("{\"displayOrder\":0}")).andExpect(status().isOk());
        List<UUID> ordered=List.of(skuIds.get(0),productIds.get(1),productIds.get(0),skuIds.get(1),productIds.get(2));
        mvc.perform(put("/api/v1/admin/products/"+product+"/media/reorder").with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("orderedIds",ordered)))).andExpect(status().isOk());
        assertThat(jdbc.query("select id from product_media where product_id=? and sku_id is null order by display_order",(rs,n)->rs.getObject(1,UUID.class),product)).containsExactly(productIds.get(1),productIds.get(0),productIds.get(2));
        assertThat(jdbc.query("select id from product_media where sku_id=? order by display_order",(rs,n)->rs.getObject(1,UUID.class),sku)).containsExactly(skuIds.get(0),skuIds.get(1));
        assertThat(jdbc.queryForObject("select min(display_order) from product_media where product_id=?",Integer.class,product)).isZero();
        mvc.perform(put("/api/v1/admin/products/"+product+"/media/reorder").with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("orderedIds",List.of(productIds.get(0),productIds.get(0)))))).andExpect(status().isBadRequest());
        mvc.perform(put("/api/v1/admin/products/"+product+"/media/reorder").with(req).with(csrf()).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(Map.of("orderedIds",List.of(UUID.randomUUID()))))).andExpect(status().isBadRequest());
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type='MEDIA_CHANGED'",Integer.class,actor)).isGreaterThanOrEqualTo(7);
    }
    @Test void skuActivationRejectsIncompleteDataAndKeepsDraft() throws Exception {
        category=UUID.randomUUID(); product=UUID.randomUUID(); sku=UUID.randomUUID(); UUID attribute=UUID.randomUUID();
        jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",category,"C"+actor.toString().substring(0,8).toUpperCase(),"c-"+actor.toString().substring(0,8),"SKU test");
        jdbc.update("insert into product(id,slug,name,category_id) values(?,?,?,?)",product,"sku-"+actor,"SKU test",category);
        jdbc.update("insert into product_attribute(id,code,label) values(?,?,?)",attribute,"a"+actor.toString().substring(0,8),"Required");
        jdbc.update("insert into product_attribute_assignment(product_id,attribute_id) values(?,?)",product,attribute);
        jdbc.update("insert into sku(id,product_id,sku_code,fulfillment_type) values(?,?,?,'stock')",sku,product,"S"+actor.toString().replace("-","").substring(0,16).toUpperCase());
        var req=jwt().jwt(b->b.subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true).claim("admin_pre_auth",false));
        MvcResult rejected=mvc.perform(post("/api/v1/admin/skus/"+sku+"/activate").with(req).with(csrf())).andExpect(status().isConflict()).andReturn();
        assertThat(rejected.getResponse().getContentAsString()).contains("SKU_NOT_READY");
        assertThat(jdbc.queryForObject("select status from sku where id=?",String.class,sku)).isEqualTo("DRAFT");
        jdbc.update("update sku set width_mm=1,depth_mm=1,height_mm=1,package_width_mm=1,package_depth_mm=1,package_height_mm=1,weight_grams=1 where id=?",sku);
        mvc.perform(post("/api/v1/admin/skus/"+sku+"/activate").with(req).with(csrf())).andExpect(status().isConflict());
        UUID value=UUID.randomUUID(); jdbc.update("insert into product_attribute_value(id,attribute_id,code,label) values(?,?,?,?)",value,attribute,"v","Value");
        jdbc.update("insert into sku_option_value(sku_id,product_id,attribute_id,value_id) values(?,?,?,?)",sku,product,attribute,value);
        mvc.perform(post("/api/v1/admin/skus/"+sku+"/activate").with(req).with(csrf())).andExpect(status().isOk());
        assertThat(jdbc.queryForObject("select status from sku where id=?",String.class,sku)).isEqualTo("ACTIVE");
    }
    @Test @Transactional(propagation=Propagation.NOT_SUPPORTED) void concurrentMediaReorderSerializesWithoutCollisions() throws Exception {
        category=UUID.randomUUID(); product=UUID.randomUUID();
        List<UUID> ids=List.of(UUID.randomUUID(),UUID.randomUUID(),UUID.randomUUID());
        try {
            jdbc.update("insert into category(id,code,slug,name) values(?,?,?,?)",category,"C"+actor.toString().substring(0,8).toUpperCase(),"c-"+actor.toString().substring(0,8),"Concurrent media");
            jdbc.update("insert into product(id,slug,name,category_id) values(?,?,?,?)",product,"concurrent-"+actor,"Concurrent media",category);
            for(int i=0;i<ids.size();i++) jdbc.update("insert into product_media(id,product_id,url,alt,width,height,display_order) values(?,?,?,'test',1,1,?)",ids.get(i),product,"https://example.com/"+ids.get(i)+".png",i);
            Jwt token=Jwt.withTokenValue("test").header("alg","none").subject(actor.toString()).claim("roles",List.of("OPERATIONS")).claim("admin_mfa",true).build();
            CountDownLatch start=new CountDownLatch(1);
            try(ExecutorService workers=Executors.newFixedThreadPool(2)) {
                Future<?> first=workers.submit(()->{ await(start); service.reorderMediaList(token,product,List.of(ids.get(2),ids.get(1),ids.get(0)),"concurrent-a"); });
                Future<?> second=workers.submit(()->{ await(start); service.reorderMediaList(token,product,List.of(ids.get(1),ids.get(0),ids.get(2)),"concurrent-b"); });
                start.countDown(); first.get(20,TimeUnit.SECONDS); second.get(20,TimeUnit.SECONDS);
            }
            List<UUID> result=jdbc.query("select id from product_media where product_id=? order by display_order",(rs,n)->rs.getObject(1,UUID.class),product);
            assertThat(result).isIn(List.of(ids.get(2),ids.get(1),ids.get(0)),List.of(ids.get(1),ids.get(0),ids.get(2)));
            assertThat(jdbc.queryForList("select display_order from product_media where product_id=? order by display_order",Integer.class,product)).containsExactly(0,1,2);
            assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type='MEDIA_CHANGED'",Integer.class,actor)).isEqualTo(2);
        } finally {
            if(product!=null) jdbc.update("delete from product_media where product_id=?",product);
            if(product!=null) jdbc.update("delete from product where id=?",product);
            if(category!=null) jdbc.update("delete from category where id=?",category);
        }
    }
    private static void await(CountDownLatch latch){ try { latch.await(); } catch(InterruptedException e){ Thread.currentThread().interrupt(); throw new IllegalStateException(e); } }
    private JsonNode body(MvcResult r)throws Exception{return json.readTree(r.getResponse().getContentAsString());}
}
