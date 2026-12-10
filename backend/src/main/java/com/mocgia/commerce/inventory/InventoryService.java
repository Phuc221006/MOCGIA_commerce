package com.mocgia.commerce.inventory;

import com.mocgia.commerce.catalog.CatalogDtos.Availability;
import com.mocgia.commerce.catalog.CatalogDtos.LeadTime;
import com.mocgia.commerce.shared.api.ApiException;
import java.sql.Timestamp;
import java.time.Clock;
import java.time.Instant;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InventoryService {
    private final JdbcTemplate jdbc;
    private final Clock clock;
    public InventoryService(JdbcTemplate jdbc,Clock clock) { this.jdbc=jdbc;this.clock=clock; }
    public record ReservationLine(UUID skuId,int quantity) {}
    private record Hold(UUID sku,UUID warehouse,int quantity,String status,Instant expires) {}
    private record Balance(UUID warehouse,long available) {}

    @Transactional
    public void reserve(UUID orderId,List<ReservationLine> lines,Instant expiresAt) {
        Instant orderExpiry=lockOrder(orderId);
        if(expiresAt!=null&&expiresAt.isAfter(orderExpiry))expiresAt=orderExpiry;
        if(expiresAt==null||!expiresAt.isAfter(clock.instant()))throw conflict("RESERVATION_EXPIRED","Thời gian giữ hàng đã hết.");
        if(lines==null||lines.isEmpty()||lines.size()>50)throw conflict("INVALID_RESERVATION","Danh sách giữ hàng không hợp lệ.");
        Map<UUID,Integer> requested=new TreeMap<>(Comparator.comparing(UUID::toString));
        for(ReservationLine line:lines) {
            if(line==null||line.skuId()==null||line.quantity()<1||line.quantity()>10||requested.put(line.skuId(),line.quantity())!=null)
                throw conflict("INVALID_RESERVATION","Số lượng giữ hàng không hợp lệ.");
        }
        List<Hold> existing=holds(orderId);
        if(!existing.isEmpty()) {
            Map<UUID,Integer> previous=new HashMap<>();
            existing.forEach(h->previous.merge(h.sku(),h.quantity(),Integer::sum));
            if(!requested.equals(previous))throw conflict("RESERVATION_CONFLICT","Nội dung giữ hàng đã thay đổi.");
            if(existing.stream().allMatch(h->h.status().equals("ACTIVE")||h.status().equals("CONSUMED")))return;
            if(existing.stream().anyMatch(h->!h.status().equals("RELEASED")))throw conflict("RESERVATION_EXPIRED","Không thể giữ lại hàng cho đơn này.");
        }
        Map<UUID,Integer> snapshot=new HashMap<>();
        jdbc.query("select sku_id,quantity from order_item where order_id=?",rs->{snapshot.put(rs.getObject("sku_id",UUID.class),rs.getInt("quantity"));},orderId);
        if(!requested.equals(snapshot))throw conflict("RESERVATION_CONFLICT","Số lượng giữ hàng không khớp đơn hàng.");
        for(var line:requested.entrySet()) {
            Boolean saleable=jdbc.queryForObject("select exists(select 1 from sku s join product p on p.id=s.product_id where s.id=? and s.status='ACTIVE' and s.fulfillment_type='stock' and p.status='PUBLISHED')",Boolean.class,line.getKey());
            if(!Boolean.TRUE.equals(saleable))throw conflict("STOCK_UNAVAILABLE","Sản phẩm chưa có sẵn để giao trong bản demo.");
            List<Balance> balances=jdbc.query("select b.warehouse_id,b.available_to_promise from inventory_balance b join warehouse w on w.id=b.warehouse_id where b.sku_id=? and w.active and w.publicly_sellable order by b.warehouse_id for update of b",
                (rs,n)->new Balance(rs.getObject("warehouse_id",UUID.class),rs.getLong("available_to_promise")),line.getKey());
            // Retry keeps the original warehouse allocation so the reservation history remains attributable.
            if(!existing.isEmpty())balances=balances.stream().map(b->new Balance(b.warehouse(),Math.min(b.available(),existing.stream()
                .filter(h->h.sku().equals(line.getKey())&&h.warehouse().equals(b.warehouse())).mapToInt(Hold::quantity).sum()))).toList();
            long available=balances.stream().mapToLong(Balance::available).sum();
            if(available<line.getValue())throw conflict("STOCK_UNAVAILABLE","Số lượng sản phẩm khả dụng đã thay đổi.");
            int remaining=line.getValue();
            for(Balance balance:balances) {
                int quantity=(int)Math.min(remaining,balance.available());
                if(quantity==0)continue;
                jdbc.update("update inventory_balance set reserved=reserved+?,updated_at=?,version=version+1 where sku_id=? and warehouse_id=?",quantity,Timestamp.from(clock.instant()),line.getKey(),balance.warehouse());
                jdbc.update("insert into inventory_reservation(order_id,sku_id,warehouse_id,quantity,status,expires_at) values (?,?,?,?,'ACTIVE',?) on conflict(order_id,sku_id,warehouse_id) do update set quantity=excluded.quantity,status='ACTIVE',expires_at=excluded.expires_at,updated_at=now()",
                    orderId,line.getKey(),balance.warehouse(),quantity,Timestamp.from(expiresAt));
                remaining-=quantity;if(remaining==0)break;
            }
        }
    }

    @Transactional
    public void release(UUID orderId) { settle(orderId,false); }

    @Transactional
    public void cancel(UUID orderId) {
        lockOrder(orderId);
        List<Hold> holds = jdbc.query("select sku_id,warehouse_id,quantity,status,expires_at from inventory_reservation where order_id=? order by sku_id,warehouse_id for update",
            (rs,n)->new Hold(rs.getObject("sku_id",UUID.class),rs.getObject("warehouse_id",UUID.class),rs.getInt("quantity"),rs.getString("status"),rs.getTimestamp("expires_at").toInstant()), orderId);
        for (Hold hold : holds) {
            if (hold.status().equals("ACTIVE")) {
                int changed = jdbc.update("update inventory_balance set reserved=reserved-?,updated_at=?,version=version+1 where sku_id=? and warehouse_id=? and reserved>=?",
                    hold.quantity(), Timestamp.from(clock.instant()), hold.sku(), hold.warehouse(), hold.quantity());
                if (changed != 1) throw conflict("INVENTORY_INCONSISTENT", "Dữ liệu giữ hàng cần được kiểm tra.");
            } else if (hold.status().equals("CONSUMED")) {
                int changed = jdbc.update("update inventory_balance set on_hand=on_hand+?,updated_at=?,version=version+1 where sku_id=? and warehouse_id=?",
                    hold.quantity(), Timestamp.from(clock.instant()), hold.sku(), hold.warehouse());
                if (changed != 1) throw conflict("INVENTORY_INCONSISTENT", "Dữ liệu tồn kho cần được kiểm tra.");
            } else {
                continue;
            }
            int reservationChanged = jdbc.update("update inventory_reservation set status='RELEASED',updated_at=? where order_id=? and sku_id=? and warehouse_id=? and status=?",
                Timestamp.from(clock.instant()), orderId, hold.sku(), hold.warehouse(), hold.status());
            if (reservationChanged != 1) throw conflict("INVENTORY_INCONSISTENT", "Trạng thái giữ hàng đã thay đổi.");
        }
    }

    @Transactional
    public void consume(UUID orderId) { settle(orderId,true); }

    private void settle(UUID orderId,boolean consume) {
        lockOrder(orderId);List<Hold> holds=holds(orderId);
        if(holds.isEmpty())throw conflict("RESERVATION_NOT_FOUND","Không tìm thấy dữ liệu giữ hàng.");
        if(consume&&holds.stream().allMatch(h->h.status().equals("CONSUMED")))return;
        if(consume&&holds.stream().anyMatch(h->!h.status().equals("ACTIVE")||!h.expires().isAfter(clock.instant())))
            throw conflict("RESERVATION_EXPIRED","Thời gian giữ hàng đã hết.");
        for(Hold hold:holds) {
            if(!hold.status().equals("ACTIVE"))continue;
            String status=consume?"CONSUMED":hold.expires().isAfter(clock.instant())?"RELEASED":"EXPIRED";
            int changed=jdbc.update("update inventory_balance set reserved=reserved-?,on_hand=on_hand-?,updated_at=?,version=version+1 where sku_id=? and warehouse_id=? and reserved>=?",
                hold.quantity(),consume?hold.quantity():0,Timestamp.from(clock.instant()),hold.sku(),hold.warehouse(),hold.quantity());
            if(changed!=1)throw conflict("INVENTORY_INCONSISTENT","Dữ liệu giữ hàng cần được kiểm tra.");
            jdbc.update("update inventory_reservation set status=?,updated_at=? where order_id=? and sku_id=? and warehouse_id=?",status,Timestamp.from(clock.instant()),orderId,hold.sku(),hold.warehouse());
        }
    }

    private Instant lockOrder(UUID orderId) {
        List<Instant> orders=jdbc.query("select reservation_expires_at from commerce_order where id=? for update",(rs,n)->rs.getTimestamp(1).toInstant(),orderId);
        if(orders.isEmpty())throw conflict("ORDER_NOT_FOUND","Không tìm thấy đơn hàng.");
        return orders.get(0);
    }
    private List<Hold> holds(UUID orderId) {
        return jdbc.query("select sku_id,warehouse_id,quantity,status,expires_at from inventory_reservation where order_id=? order by sku_id,warehouse_id",
            (rs,n)->new Hold(rs.getObject("sku_id",UUID.class),rs.getObject("warehouse_id",UUID.class),rs.getInt("quantity"),rs.getString("status"),rs.getTimestamp("expires_at").toInstant()),orderId);
    }
    private ApiException conflict(String code,String message) { return new ApiException(HttpStatus.CONFLICT,code,message); }
    public Map<UUID,Long> availableToPromise() {
        Map<UUID,Long> balances=new HashMap<>();
        jdbc.query("select b.sku_id,sum(b.available_to_promise) atp from inventory_balance b join warehouse w on w.id=b.warehouse_id "
                + "where w.active and w.publicly_sellable group by b.sku_id", rs->{
                    balances.put(rs.getObject("sku_id",UUID.class),rs.getLong("atp"));
                });
        return balances;
    }
    public Availability availability(String fulfillment, Long atp, Integer leadMin, Integer leadMax, Instant at) {
        String status;
        if ("transfer".equals(fulfillment) || atp==null) status="unavailable";
        else if (atp>3) status="in_stock";
        else if (atp>0) status="low_stock";
        else if ("made_to_order".equals(fulfillment)) status="made_to_order";
        else status="out_of_stock";
        String label=switch(status) {
            case "in_stock" -> "Có sẵn";
            case "low_stock" -> "Số lượng có sẵn hạn chế";
            case "made_to_order" -> "Đặt làm";
            case "out_of_stock" -> "Tạm hết hàng";
            default -> "Chưa khả dụng";
        };
        LeadTime lead="made_to_order".equals(status)&&leadMin!=null&&leadMax!=null ? new LeadTime(leadMin,leadMax):null;
        return new Availability(status,label,at,null,lead);
    }
}
