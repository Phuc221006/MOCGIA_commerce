package com.mocgia.commerce.order;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.admin.AdminAuthorization;
import com.mocgia.commerce.checkout.CheckoutDtos.Item;
import com.mocgia.commerce.checkout.CheckoutDtos.Shipping;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.shared.api.ApiException;
import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import static com.mocgia.commerce.order.OrderService.money;

@Service
@Transactional
public class AdminOrderService {
    private final JdbcTemplate jdbc;
    private final ObjectMapper json;
    private final InventoryService inventory;
    private final AdminAuthorization auth;
    private final AdminOrderAuditService orderAudit;

    public AdminOrderService(JdbcTemplate jdbc, ObjectMapper json, InventoryService inventory, AdminAuthorization auth, AdminOrderAuditService orderAudit) {
        this.jdbc = jdbc; this.json = json; this.inventory = inventory; this.auth = auth; this.orderAudit = orderAudit;
    }

    @Transactional(readOnly = true)
    public AdminOrderDtos.Page list(Jwt jwt, String query, String status, String fulfillment, int page, int size) {
        auth.requireOrderRead(jwt);
        int p = Math.max(page, 0), s = Math.min(Math.max(size, 1), 100);
        StringBuilder where = new StringBuilder(" where 1=1"); List<Object> args = new ArrayList<>();
        if (query != null && !query.isBlank()) { where.append(" and o.order_number ilike ?"); args.add("%" + query.trim() + "%"); }
        if (status != null && !status.isBlank()) { where.append(" and o.order_status=?"); args.add(status); }
        if (fulfillment != null && !fulfillment.isBlank()) { where.append(" and o.fulfillment_status=?"); args.add(fulfillment); }
        long total = jdbc.queryForObject("select count(*) from commerce_order o" + where, Long.class, args.toArray());
        List<Object> pageArgs = new ArrayList<>(args); pageArgs.add(s); pageArgs.add((long) p * s);
        List<AdminOrderDtos.Summary> items = jdbc.query("select o.order_number,o.order_status,o.payment_status,o.payment_method,o.fulfillment_status,o.total,o.currency,o.created_at from commerce_order o" + where + " order by o.created_at desc,o.id desc limit ? offset ?", (rs,n) -> summary(rs), pageArgs.toArray());
        return new AdminOrderDtos.Page(items, p, s, total, Math.max(1, (int) ((total + s - 1) / s)));
    }

    @Transactional(readOnly = true)
    public AdminOrderDtos.Detail detail(Jwt jwt, String number) {
        auth.requireOrderRead(jwt);
        Map<String,Object> order = find(number);
        orderAudit.recordDetailAccess(jwt, uuid(order, "id"), number);
        return detail(order);
    }

    public AdminOrderDtos.Detail fulfillment(Jwt jwt, String number, String target, String correlation) {
        auth.requireOrderWrite(jwt);
        Map<String,Object> order = lock(number); String current = String.valueOf(order.get("fulfillment_status"));
        if (Objects.equals(current, target)) return detail(order);
        if (!"CONFIRMED".equals(order.get("order_status"))) throw conflict("ORDER_STATUS_INVALID", "Only confirmed orders can be prepared or delivered.");
        if (!Set.of("PREPARING", "SHIPPING", "DELIVERED").contains(target)) throw bad("FULFILLMENT_STATUS_INVALID", "Unsupported fulfillment status.");
        boolean allowed = ("UNFULFILLED".equals(current) && "PREPARING".equals(target))
                || ("PREPARING".equals(current) && "SHIPPING".equals(target))
                || ("SHIPPING".equals(current) && "DELIVERED".equals(target));
        if (!allowed) throw conflict("FULFILLMENT_TRANSITION_INVALID", "Fulfillment status transition is not allowed.");
        jdbc.update("update commerce_order set fulfillment_status=?,updated_at=now() where id=?", target, order.get("id"));
        event(uuid(order, "id"), "FULFILLMENT_" + target, correlation, Map.of("from", current, "to", target));
        return detail(lock(number));
    }

    public AdminOrderDtos.Detail cancel(Jwt jwt, String number, String correlation) {
        auth.requireOrderWrite(jwt);
        Map<String,Object> order = lock(number); String status = String.valueOf(order.get("order_status"));
        if ("CANCELLED".equals(status)) return detail(order);
        if (!Set.of("PENDING_PAYMENT", "CONFIRMED").contains(status)) throw conflict("ORDER_CANCEL_INVALID", "Order cannot be cancelled in its current state.");
        if ("PAID".equals(order.get("payment_status"))) throw conflict("REFUND_REQUIRED", "Paid orders require a separate refund process.");
        String fulfillment = String.valueOf(order.get("fulfillment_status"));
        if (!Set.of("UNFULFILLED", "PREPARING").contains(fulfillment)) throw conflict("ORDER_CANCEL_INVALID", "Order cannot be cancelled after shipping.");
        inventory.cancel(uuid(order, "id"));
        String payment = "PENDING".equals(order.get("payment_status")) ? "CANCELLED" : String.valueOf(order.get("payment_status"));
        jdbc.update("update commerce_order set order_status='CANCELLED',payment_status=?,fulfillment_status='CANCELLED',updated_at=now() where id=?", payment, order.get("id"));
        event(uuid(order, "id"), "ORDER_CANCELLED", correlation, Map.of("fulfillmentStatus", fulfillment));
        audit(jwt, "ORDER_CANCELLED", uuid(order, "id"), correlation, Map.of("orderNumber", number));
        return detail(lock(number));
    }

    public AdminOrderDtos.Detail reconcileCod(Jwt jwt, String number, Map<String,Object> input, String key, String correlation) {
        auth.requireCodReconcile(jwt);
        if (key == null || key.isBlank() || key.length() > 128) throw bad("IDEMPOTENCY_KEY_REQUIRED", "Idempotency-Key is required.");
        if (input == null) throw bad("INVALID_PAYLOAD", "Reconciliation payload is required.");
        Object amountValue = input.get("receivedAmount");
        BigDecimal received;
        try { received = new BigDecimal(String.valueOf(amountValue)); } catch (Exception e) { throw bad("INVALID_AMOUNT", "receivedAmount must be a valid amount."); }
        Object noteValue = input.get("note");
        if (!(noteValue instanceof String note) || note.isBlank() || note.length() > 500) throw bad("INVALID_NOTE", "note is required.");
        UUID actor = actor(jwt);
        lockKey(key); Map<String,Object> existing = jdbc.queryForList("select order_id,received_amount from cod_reconciliation where idempotency_key=?", key).stream().findFirst().orElse(null);
        Map<String,Object> order = lock(number);
        if (existing != null) {
            Map<String,Object> existingFull = jdbc.queryForMap("select order_id,received_amount,actor_user_id,note from cod_reconciliation where idempotency_key=?", key);
            if (!Objects.equals(existingFull.get("order_id"), order.get("id"))
                    || received.compareTo((BigDecimal) existingFull.get("received_amount")) != 0
                    || !Objects.equals(existingFull.get("actor_user_id"), actor)
                    || !Objects.equals(existingFull.get("note"), note))
                throw conflict("IDEMPOTENCY_CONFLICT", "Idempotency-Key was already used for different reconciliation data or actor.");
            return detail(order);
        }
        if (!"COD".equals(order.get("payment_method"))) throw conflict("COD_ONLY", "Only COD orders can be reconciled.");
        if (!"CONFIRMED".equals(order.get("order_status")) || !"DELIVERED".equals(order.get("fulfillment_status"))) throw conflict("COD_NOT_DELIVERED", "COD can be reconciled only after delivery.");
        if ("PAID".equals(order.get("payment_status"))) throw conflict("COD_ALREADY_RECONCILED", "COD is already reconciled.");
        BigDecimal total = (BigDecimal) order.get("total"); if (received.compareTo(total) != 0) throw conflict("COD_AMOUNT_MISMATCH", "Received amount must equal the order total.");
        UUID id = UUID.randomUUID(), orderId = uuid(order, "id");
        jdbc.update("insert into cod_reconciliation(id,order_id,idempotency_key,received_amount,actor_user_id,note) values(?,?,?,?,?,?)", id, orderId, key, received, actor, note);
        jdbc.update("update commerce_order set payment_status='PAID',updated_at=now() where id=?", orderId);
        event(orderId, "COD_RECONCILED", correlation, Map.of("receivedAmount", received, "note", note));
        audit(jwt, "COD_RECONCILED", orderId, correlation, Map.of("orderNumber", number, "receivedAmount", received));
        return detail(lock(number));
    }

    private AdminOrderDtos.Summary summary(ResultSet rs) throws SQLException {
        return new AdminOrderDtos.Summary(rs.getString("order_number"), rs.getString("order_status"), rs.getString("payment_status"), rs.getString("payment_method"), rs.getString("fulfillment_status"), money(rs.getBigDecimal("total")), rs.getString("currency"), rs.getTimestamp("created_at").toInstant());
    }
    private AdminOrderDtos.Detail detail(Map<String,Object> o) {
        try {
            UUID id = uuid(o, "id");
            List<Item> items = jdbc.query("select * from order_item where order_id=? order by sku_id", (rs,n) -> new Item(rs.getObject("sku_id",UUID.class),rs.getString("sku_code"),rs.getString("product_name"),rs.getString("variant"),rs.getString("image_url"),rs.getInt("quantity"),money(rs.getBigDecimal("unit_price")),money(rs.getBigDecimal("subtotal"))), id);
            Shipping shipping = json.readValue(String.valueOf(o.get("shipping_snapshot")), Shipping.class);
            List<AdminOrderDtos.Event> events = jdbc.query(
                    "select event_type,details,created_at from order_event where order_id=? order by created_at desc,id desc",
                    (rs, n) -> new AdminOrderDtos.Event(rs.getString("event_type"), readDetails(rs.getString("details")), rs.getTimestamp("created_at").toInstant()),
                    id);
            return new AdminOrderDtos.Detail(String.valueOf(o.get("order_number")),String.valueOf(o.get("order_status")),String.valueOf(o.get("payment_status")),String.valueOf(o.get("payment_method")),String.valueOf(o.get("fulfillment_status")),items,shipping,money((BigDecimal)o.get("subtotal")),money((BigDecimal)o.get("shipping_fee")),money((BigDecimal)o.get("total")),String.valueOf(o.get("currency")),((Timestamp)o.get("reservation_expires_at")).toInstant(),((Timestamp)o.get("created_at")).toInstant(),events);
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
    private Map<String,Object> readDetails(String raw) {
        if (raw == null || raw.isBlank()) return Map.of();
        try { return json.readValue(raw, new com.fasterxml.jackson.core.type.TypeReference<Map<String, Object>>() {}); }
        catch (Exception e) { return Map.of(); }
    }
    private Map<String,Object> find(String number) { return jdbc.queryForList("select * from commerce_order where order_number=?", number).stream().findFirst().orElseThrow(this::missing); }
    private Map<String,Object> lock(String number) { return jdbc.queryForList("select * from commerce_order where order_number=? for update", number).stream().findFirst().orElseThrow(this::missing); }
    private void lockKey(String key) { jdbc.query("select pg_advisory_xact_lock(hashtextextended(?,0))", rs -> {}, "cod:" + key); }
    private UUID uuid(Map<String,Object> row,String key) { return (UUID) row.get(key); }
    private UUID actor(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
    private void event(UUID id,String type,String correlation,Map<String,Object> details) { try { Map<String,Object> body=new LinkedHashMap<>(details); body.put("source","ADMIN"); jdbc.update("insert into order_event(id,order_id,event_type,details) values (?,?,?,cast(? as jsonb))",UUID.randomUUID(),id,type,json.writeValueAsString(body)); } catch(Exception e) { throw new IllegalStateException(e); } }
    private void audit(Jwt jwt,String action,UUID id,String correlation,Map<String,Object> details) { try { Map<String,Object> body=new LinkedHashMap<>(details); body.put("resourceId",id.toString()); jdbc.update("insert into security_audit_event(id,user_id,event_type,outcome,correlation_id,details) values(?,?,?,?,?,cast(? as jsonb))",UUID.randomUUID(),actor(jwt),action,"SUCCESS",correlation,json.writeValueAsString(body)); } catch(Exception e) { throw new IllegalStateException(e); } }
    private ApiException bad(String c,String m){return new ApiException(HttpStatus.BAD_REQUEST,c,m);} private ApiException conflict(String c,String m){return new ApiException(HttpStatus.CONFLICT,c,m);} private ApiException missing(){return new ApiException(HttpStatus.NOT_FOUND,"ORDER_NOT_FOUND","Order was not found.");}
}
