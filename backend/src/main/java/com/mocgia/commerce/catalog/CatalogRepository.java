package com.mocgia.commerce.catalog;

import com.mocgia.commerce.catalog.CatalogDtos.Media;
import java.math.BigDecimal;
import java.sql.*;
import java.time.Instant;
import java.util.*;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CatalogRepository {
    private final JdbcTemplate jdbc;
    public CatalogRepository(JdbcTemplate jdbc) { this.jdbc=jdbc; }
    record CategoryRow(UUID id,String code,String name,String slug,UUID parent) {}
    record ProductRow(UUID id,String slug,String name,String description,UUID category,List<String> rooms,List<String> styles,
            int rank,Instant published,UUID defaultSku,BigDecimal rating,int ratingCount,boolean demo,String warranty,List<String> care) {}
    record SkuRow(UUID id,UUID product,String code,String fulfillment,int width,int depth,int height,int packageWidth,
            int packageDepth,int packageHeight,int weight,Integer leadMin,Integer leadMax,Integer maxPerOrder) {}
    record ValueRow(UUID product,UUID sku,String attribute,String attributeLabel,String value,String valueLabel,String swatch,int order) {}
    record MediaRow(UUID product,UUID sku,Media media) {}
    List<CategoryRow> categories() {
        return jdbc.query("select * from category where status='ACTIVE' order by display_order,id",(rs,row)->new CategoryRow(uuid(rs,"id"),rs.getString("code"),rs.getString("name"),rs.getString("slug"),uuid(rs,"parent_id")));
    }
    List<ProductRow> products() {
        return jdbc.query("select * from product where status='PUBLISHED' and published_at<=current_timestamp order by id",(rs,row)->new ProductRow(
                uuid(rs,"id"),rs.getString("slug"),rs.getString("name"),rs.getString("description"),uuid(rs,"category_id"),strings(rs,"room_ids"),strings(rs,"style_ids"),
                rs.getInt("display_rank"),rs.getTimestamp("published_at").toInstant(),uuid(rs,"default_sku_id"),rs.getBigDecimal("rating_average"),rs.getInt("rating_count"),rs.getBoolean("is_demo"),rs.getString("warranty"),strings(rs,"care_instructions")));
    }
    List<SkuRow> skus() {
        return jdbc.query("select s.* from sku s join product p on p.id=s.product_id where s.status='ACTIVE' and p.status='PUBLISHED' and p.published_at<=current_timestamp order by s.id",(rs,row)->new SkuRow(
                uuid(rs,"id"),uuid(rs,"product_id"),rs.getString("sku_code"),rs.getString("fulfillment_type"),rs.getInt("width_mm"),rs.getInt("depth_mm"),rs.getInt("height_mm"),
                rs.getInt("package_width_mm"),rs.getInt("package_depth_mm"),rs.getInt("package_height_mm"),rs.getInt("weight_grams"),nullableInt(rs,"lead_time_min_days"),nullableInt(rs,"lead_time_max_days"),nullableInt(rs,"max_per_order")));
    }
    List<ValueRow> options() {
        return jdbc.query("select v.product_id,v.sku_id,a.code attribute_code,a.label attribute_label,av.code value_code,av.label value_label,av.swatch,a.display_order "
                + "from sku_option_value v join product_attribute a on a.id=v.attribute_id join product_attribute_value av on av.id=v.value_id "
                + "join sku s on s.id=v.sku_id join product p on p.id=s.product_id where s.status='ACTIVE' and p.status='PUBLISHED' and p.published_at<=current_timestamp "
                + "order by a.display_order,a.code,av.code",(rs,row)->new ValueRow(uuid(rs,"product_id"),uuid(rs,"sku_id"),rs.getString("attribute_code"),rs.getString("attribute_label"),rs.getString("value_code"),rs.getString("value_label"),rs.getString("swatch"),rs.getInt("display_order")));
    }
    List<MediaRow> media() {
        return jdbc.query("select m.* from product_media m join product p on p.id=m.product_id where p.status='PUBLISHED' and p.published_at<=current_timestamp order by m.display_order,m.id",(rs,row)->new MediaRow(
                uuid(rs,"product_id"),uuid(rs,"sku_id"),new Media(uuid(rs,"id").toString(),rs.getString("url"),rs.getString("alt"),rs.getInt("width"),rs.getInt("height"),rs.getInt("display_order"))));
    }
    private static UUID uuid(ResultSet rs,String key)throws SQLException {return rs.getObject(key,UUID.class);}
    private static Integer nullableInt(ResultSet rs,String key)throws SQLException {return rs.getObject(key,Integer.class);}
    private static List<String> strings(ResultSet rs,String key)throws SQLException {
        Array value=rs.getArray(key); return value==null?List.of():List.of((String[])value.getArray());
    }
}
