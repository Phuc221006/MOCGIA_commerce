package com.mocgia.commerce.order;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class OrderMaintenance {
    private final OrderService orders;
    public OrderMaintenance(OrderService orders){this.orders=orders;}
    @Scheduled(fixedDelay=30000,initialDelay=30000) public void expire(){orders.expireReservations();}
}
