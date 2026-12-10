package com.mocgia.commerce.admin;

import com.mocgia.commerce.shared.api.ApiException;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.*;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.math.RoundingMode;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminDashboardService {
    private static final ZoneId ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final String CURRENCY = "VND";
    private final JdbcTemplate jdbc;
    private final AdminAuthorization authorization;

    public AdminDashboardService(JdbcTemplate jdbc, AdminAuthorization authorization) {
        this.jdbc = jdbc; this.authorization = authorization;
    }

    public AdminDashboardDtos.Summary summary(Jwt jwt, String from, String to) {
        authorization.requireDashboard(jwt, "SUMMARY");
        Range range = range(from, to);
        Map<String, Object> row = jdbc.queryForMap("""
            select count(*) filter (where order_status='CONFIRMED') order_count,
                   coalesce(sum(total) filter (where order_status='CONFIRMED'),0) ordered_gmv,
                   coalesce(sum(total) filter (where order_status='CONFIRMED' and payment_method='COD' and payment_status='UNPAID'),0) outstanding_cod,
                   coalesce(sum(total) filter (where order_status='CONFIRMED' and payment_method='SIMULATOR' and payment_status='PAID'),0) simulated_paid
            from commerce_order where created_at >= ? and created_at < ?""", range.from(), range.to());
        long count = ((Number) row.get("order_count")).longValue();
        BigDecimal gmv = money(row.get("ordered_gmv"));
        BigDecimal capturedCod = jdbc.queryForObject("""
            select coalesce(sum(o.total),0) from commerce_order o
            join cod_reconciliation cr on cr.order_id=o.id
            where o.order_status='CONFIRMED' and o.payment_method='COD' and o.payment_status='PAID'
              and cr.created_at >= ? and cr.created_at < ?""", BigDecimal.class, range.from(), range.to());
        return new AdminDashboardDtos.Summary(range.dto(), amount(gmv),
            amount(money(capturedCod)),
            amount(money(row.get("outstanding_cod"))), amount(money(row.get("simulated_paid"))),
            new AdminDashboardDtos.CountMetric(count, true, null),
            amount(averageOrderValue(gmv, count)),
            new AdminDashboardDtos.CountMetric(jdbc.queryForObject("select count(*) from product where status='PUBLISHED'", Long.class), true, null));
    }

    public AdminDashboardDtos.SalesTrend salesTrend(Jwt jwt, String from, String to) {
        authorization.requireDashboard(jwt, "SALES_TREND");
        Range range = range(from, to);
        List<AdminDashboardDtos.SalesPoint> points = jdbc.query("""
            select (created_at at time zone 'Asia/Ho_Chi_Minh')::date report_date,
                   coalesce(sum(total) filter (where order_status='CONFIRMED'),0) ordered_gmv,
                   coalesce(sum(total) filter (where order_status='CONFIRMED' and payment_method='SIMULATOR' and payment_status='PAID'),0) simulated_paid,
                   count(*) filter (where order_status='CONFIRMED') order_count
            from commerce_order where created_at >= ? and created_at < ?
            group by report_date order by report_date""", (rs,n) -> new AdminDashboardDtos.SalesPoint(
                rs.getDate("report_date").toLocalDate().toString(), money(rs.getObject("ordered_gmv")),
                money(rs.getObject("simulated_paid")), rs.getLong("order_count")), range.from(), range.to());
        return new AdminDashboardDtos.SalesTrend(range.dto(), points);
    }

    public AdminDashboardDtos.OrderStatus orderStatus(Jwt jwt, String from, String to) {
        authorization.requireDashboard(jwt, "ORDER_STATUS");
        Range range = range(from, to);
        Map<String, Long> counts = new HashMap<>();
        jdbc.query("select order_status,count(*) count from commerce_order where created_at >= ? and created_at < ? group by order_status",
            (org.springframework.jdbc.core.RowCallbackHandler) rs -> counts.put(rs.getString("order_status"), rs.getLong("count")), range.from(), range.to());
        List<AdminDashboardDtos.StatusCount> statuses = List.of("PENDING_PAYMENT", "CONFIRMED", "EXPIRED", "CANCELLED").stream()
            .map(s -> new AdminDashboardDtos.StatusCount(s, counts.getOrDefault(s, 0L))).toList();
        return new AdminDashboardDtos.OrderStatus(range.dto(), statuses);
    }

    public List<AdminDashboardDtos.TopProduct> topProducts(Jwt jwt, String from, String to, int limit) {
        authorization.requireDashboard(jwt, "TOP_PRODUCTS");
        Range range = range(from, to); int safeLimit = limit(limit);
        return jdbc.query("""
            select s.product_id, oi.product_name, sum(oi.quantity) units, sum(oi.subtotal) ordered_gmv
            from commerce_order o join order_item oi on oi.order_id=o.id join sku s on s.id=oi.sku_id
            where o.created_at >= ? and o.created_at < ? and o.order_status='CONFIRMED'
            group by s.product_id, oi.product_name order by units desc, ordered_gmv desc, s.product_id limit ?""",
            (rs,n) -> new AdminDashboardDtos.TopProduct(rs.getObject("product_id", UUID.class), rs.getString("product_name"),
                rs.getLong("units"), money(rs.getObject("ordered_gmv"))), range.from(), range.to(), safeLimit);
    }

    public List<AdminDashboardDtos.RecentOrder> recentOrders(Jwt jwt, int limit) {
        authorization.requireDashboard(jwt, "RECENT_ORDERS");
        return jdbc.query("select order_number,order_status,payment_status,payment_method,total,currency,created_at from commerce_order order by created_at desc,id desc limit ?",
            (rs,n) -> new AdminDashboardDtos.RecentOrder(rs.getString("order_number"), rs.getString("order_status"),
                rs.getString("payment_status"), rs.getString("payment_method"), money(rs.getObject("total")),
                rs.getString("currency"), rs.getTimestamp("created_at").toInstant().toString()), limit(limit));
    }

    public List<AdminDashboardDtos.InventoryAlert> inventoryAlerts(Jwt jwt, int limit) {
        authorization.requireDashboard(jwt, "INVENTORY_ALERTS");
        return jdbc.query("""
            select s.id sku_id,p.id product_id,s.sku_code,p.name product_name,s.fulfillment_type,
                   sum(b.available_to_promise) available_to_promise
            from inventory_balance b join sku s on s.id=b.sku_id join product p on p.id=s.product_id
            join warehouse w on w.id=b.warehouse_id
            where s.status='ACTIVE' and p.status='PUBLISHED' and w.active and w.publicly_sellable
            group by s.id,p.id,s.sku_code,p.name,s.fulfillment_type
            having sum(b.available_to_promise) <= 3
            order by available_to_promise asc, s.sku_code limit ?""",
            (rs,n) -> new AdminDashboardDtos.InventoryAlert(rs.getObject("sku_id", UUID.class), rs.getObject("product_id", UUID.class),
                rs.getString("sku_code"), rs.getString("product_name"), rs.getString("fulfillment_type"), rs.getLong("available_to_promise")), limit(limit));
    }

    private int limit(int value) { if (value < 1 || value > 100) throw bad("DASHBOARD_LIMIT_INVALID", "limit must be between 1 and 100."); return value; }
    static BigDecimal averageOrderValue(BigDecimal gmv, long count) {
        return count == 0 ? BigDecimal.ZERO : gmv.divide(BigDecimal.valueOf(count), 0, RoundingMode.HALF_UP);
    }
    private AdminDashboardDtos.AmountMetric amount(BigDecimal value) { return new AdminDashboardDtos.AmountMetric(value, CURRENCY, true, null); }
    private AdminDashboardDtos.AmountMetric unsupported(String reason) { return new AdminDashboardDtos.AmountMetric(null, CURRENCY, false, reason); }
    private BigDecimal money(Object value) { return value == null ? BigDecimal.ZERO : new BigDecimal(value.toString()); }

    private Range range(String from, String to) {
        LocalDate today = LocalDate.now(ZONE);
        try {
            LocalDate start = from == null || from.isBlank() ? today.minusDays(29) : LocalDate.parse(from);
            LocalDate end = to == null || to.isBlank() ? today.plusDays(1) : LocalDate.parse(to).plusDays(1);
            if (!end.isAfter(start) || start.plusDays(366).isBefore(end.minusDays(1))) throw bad("DASHBOARD_DATE_RANGE_INVALID", "Date range must be 1-367 calendar days.");
            return new Range(Timestamp.from(start.atStartOfDay(ZONE).toInstant()), Timestamp.from(end.atStartOfDay(ZONE).toInstant()),
                new AdminDashboardDtos.Period(start.toString(), end.minusDays(1).toString(), ZONE.getId()));
        } catch (DateTimeParseException e) { throw bad("DASHBOARD_DATE_RANGE_INVALID", "from and to must be ISO dates (YYYY-MM-DD)."); }
    }
    private ApiException bad(String code, String message) { return new ApiException(HttpStatus.BAD_REQUEST, code, message); }
    private record Range(Timestamp from, Timestamp to, AdminDashboardDtos.Period dto) {}
}
