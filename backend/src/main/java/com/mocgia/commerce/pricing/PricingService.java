package com.mocgia.commerce.pricing;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

@Service
public class PricingService {
    private final JdbcTemplate jdbc;
    public PricingService(JdbcTemplate jdbc) { this.jdbc=jdbc; }
    public BigDecimal getCurrentPrice(UUID skuId, String channel, Instant at) {
        return jdbc.query("select amount from sku_price where sku_id=? and channel=? and effective_from<=? "
                + "and (effective_to is null or effective_to>?)", (rs,row)->rs.getBigDecimal(1),
                skuId,channel,Timestamp.from(at),Timestamp.from(at)).stream().findFirst().orElse(null);
    }
    public Map<UUID,BigDecimal> currentPrices(String channel, Instant at) {
        Map<UUID,BigDecimal> prices=new LinkedHashMap<>();
        jdbc.query("select sku_id,amount from sku_price where channel=? and effective_from<=? "
                + "and (effective_to is null or effective_to>?)", rs->{
                    prices.put(rs.getObject("sku_id",UUID.class),rs.getBigDecimal("amount"));
                },channel,Timestamp.from(at),Timestamp.from(at));
        return prices;
    }
}
