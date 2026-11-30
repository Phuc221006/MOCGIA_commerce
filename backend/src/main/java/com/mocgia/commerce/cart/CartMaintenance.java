package com.mocgia.commerce.cart;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component @EnableScheduling
public class CartMaintenance {
    private final JdbcTemplate jdbc;
    public CartMaintenance(JdbcTemplate jdbc){this.jdbc=jdbc;}
    @Scheduled(fixedDelay=3600000,initialDelay=3600000) @Transactional
    public void cleanup() {
        jdbc.update("update cart set status='EXPIRED',updated_at=now(),version=version+1 where status='ACTIVE' and expires_at<now()");
        jdbc.update("delete from cart where status='MERGED' and expires_at<now()-interval '30 days'");
        jdbc.update("delete from cart c where c.status='EXPIRED' and c.expires_at<now()-interval '30 days' and not exists(select 1 from cart source where source.merged_into_cart_id=c.id)");
    }
}
