package com.mocgia.commerce.cart;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class CartRepository {
    private final JdbcTemplate jdbc;
    public CartRepository(JdbcTemplate jdbc) {this.jdbc=jdbc;}
    record CartRow(UUID id,UUID customer,String hash,String status,Instant expires,UUID mergedInto) {}
    record Line(UUID id,UUID sku,int quantity,BigDecimal previous) {}
    record Sku(UUID id,String code,String status,String productStatus,boolean published,String name,String slug,
            String fulfillment,Integer maxQuantity,String image,String variant) {}
    private CartRow cart(ResultSet rs,int row)throws SQLException {
        return new CartRow(rs.getObject("id",UUID.class),rs.getObject("customer_id",UUID.class),rs.getString("guest_token_hash"),
                rs.getString("status"),rs.getTimestamp("expires_at").toInstant(),rs.getObject("merged_into_cart_id",UUID.class));
    }
    void lockCustomer(UUID id) {jdbc.queryForObject("select id from app_user where id=? for update",UUID.class,id);}
    CartRow customer(UUID id) {return jdbc.query("select * from cart where customer_id=? and status='ACTIVE' for update",this::cart,id).stream().findFirst().orElse(null);}
    CartRow guest(String hash) {return jdbc.query("select * from cart where guest_token_hash=? for update",this::cart,hash).stream().findFirst().orElse(null);}
    CartRow create(UUID customer,String hash,Instant expires) {
        UUID id=UUID.randomUUID();jdbc.update("insert into cart(id,customer_id,guest_token_hash,expires_at) values (?,?,?,?)",id,customer,hash,java.sql.Timestamp.from(expires));
        return new CartRow(id,customer,hash,"ACTIVE",expires,null);
    }
    void expire(UUID id) {jdbc.update("update cart set status='EXPIRED',updated_at=now(),version=version+1 where id=?",id);}
    void touch(CartRow cart,Instant expires) {jdbc.update("update cart set updated_at=now(),expires_at=?,version=version+1 where id=?",java.sql.Timestamp.from(expires),cart.id());}
    List<Line> lines(UUID cart) {return jdbc.query("select * from cart_item where cart_id=? order by created_at,id",(rs,row)->new Line(rs.getObject("id",UUID.class),rs.getObject("sku_id",UUID.class),rs.getInt("quantity"),rs.getBigDecimal("last_seen_unit_price")),cart);}
    void quantity(UUID cart,UUID item,int quantity) {jdbc.update("update cart_item set quantity=?,updated_at=now() where cart_id=? and id=?",quantity,cart,item);}
    void insert(UUID cart,UUID sku,int quantity,BigDecimal previous) {jdbc.update("insert into cart_item(id,cart_id,sku_id,quantity,last_seen_unit_price) values (?,?,?,?,?)",UUID.randomUUID(),cart,sku,quantity,previous);}
    void seen(UUID item,BigDecimal price) {jdbc.update("update cart_item set last_seen_unit_price=? where id=?",price,item);}
    void remove(UUID cart,UUID item) {jdbc.update("delete from cart_item where cart_id=? and id=?",cart,item);}
    void clear(UUID cart) {jdbc.update("delete from cart_item where cart_id=?",cart);}
    void merged(UUID guest,UUID target) {jdbc.update("update cart set status='MERGED',merged_into_cart_id=?,updated_at=now(),version=version+1 where id=?",target,guest);}
    Sku sku(UUID id) {
        return jdbc.query("select s.*,p.status product_status,(p.published_at<=current_timestamp and c.status='ACTIVE') public_now,p.name,p.slug,"
                +"(select m.url from product_media m where m.product_id=p.id and (m.sku_id=s.id or m.sku_id is null) order by (m.sku_id is not null) desc,m.display_order,m.id limit 1) image,"
                +"(select string_agg(a.label||': '||v.label,' · ' order by a.display_order,a.code) from sku_option_value o join product_attribute a on a.id=o.attribute_id join product_attribute_value v on v.id=o.value_id where o.sku_id=s.id) variant "
                +"from sku s join product p on p.id=s.product_id join category c on c.id=p.category_id where s.id=?",(rs,row)->new Sku(id,rs.getString("sku_code"),rs.getString("status"),rs.getString("product_status"),rs.getBoolean("public_now"),rs.getString("name"),rs.getString("slug"),rs.getString("fulfillment_type"),rs.getObject("max_per_order",Integer.class),rs.getString("image"),rs.getString("variant")),id).stream().findFirst().orElse(null);
    }
}
