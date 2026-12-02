package com.mocgia.commerce.inventory;

import com.mocgia.commerce.catalog.CatalogDtos.Availability;
import com.mocgia.commerce.catalog.CatalogDtos.LeadTime;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class InventoryService {
    private final JdbcTemplate jdbc;
    public InventoryService(JdbcTemplate jdbc) { this.jdbc=jdbc; }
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
