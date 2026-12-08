package com.mocgia.commerce.admin;

import com.mocgia.commerce.identity.AuthDtos;
import java.util.List;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/dashboard")
public class AdminDashboardController {
    private final AdminDashboardService service;
    public AdminDashboardController(AdminDashboardService service) { this.service = service; }
    @GetMapping("/summary") public AuthDtos.Envelope<AdminDashboardDtos.Summary> summary(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) String from,@RequestParam(required=false) String to){return new AuthDtos.Envelope<>(service.summary(jwt,from,to));}
    @GetMapping("/sales-trend") public AuthDtos.Envelope<AdminDashboardDtos.SalesTrend> salesTrend(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) String from,@RequestParam(required=false) String to){return new AuthDtos.Envelope<>(service.salesTrend(jwt,from,to));}
    @GetMapping("/order-status") public AuthDtos.Envelope<AdminDashboardDtos.OrderStatus> orderStatus(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) String from,@RequestParam(required=false) String to){return new AuthDtos.Envelope<>(service.orderStatus(jwt,from,to));}
    @GetMapping("/top-products") public AuthDtos.Envelope<List<AdminDashboardDtos.TopProduct>> topProducts(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) String from,@RequestParam(required=false) String to,@RequestParam(defaultValue="10") int limit){return new AuthDtos.Envelope<>(service.topProducts(jwt,from,to,limit));}
    @GetMapping("/recent-orders") public AuthDtos.Envelope<List<AdminDashboardDtos.RecentOrder>> recentOrders(@AuthenticationPrincipal Jwt jwt,@RequestParam(defaultValue="20") int limit){return new AuthDtos.Envelope<>(service.recentOrders(jwt,limit));}
    @GetMapping("/inventory-alerts") public AuthDtos.Envelope<List<AdminDashboardDtos.InventoryAlert>> inventoryAlerts(@AuthenticationPrincipal Jwt jwt,@RequestParam(defaultValue="50") int limit){return new AuthDtos.Envelope<>(service.inventoryAlerts(jwt,limit));}
}
