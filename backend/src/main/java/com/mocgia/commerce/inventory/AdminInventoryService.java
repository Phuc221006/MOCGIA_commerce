package com.mocgia.commerce.inventory;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.admin.AdminAuthorization;
import com.mocgia.commerce.shared.api.ApiException;
import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AdminInventoryService {
    private final JdbcTemplate jdbc;
    private final AdminAuthorization auth;
    private final ObjectMapper json;

    public AdminInventoryService(JdbcTemplate jdbc, AdminAuthorization auth, ObjectMapper json) {
        this.jdbc = jdbc; this.auth = auth; this.json = json;
    }

    @Transactional(readOnly = true)
    public InventoryDtos.Page balances(Jwt jwt, UUID warehouse, UUID sku, boolean lowStock, int page, int pageSize) {
        auth.requireInventoryRead(jwt);
        int p = Math.max(page, 0), size = Math.min(Math.max(pageSize, 1), 100);
        StringBuilder where = new StringBuilder(" where 1=1"); List<Object> args = new ArrayList<>();
        if (warehouse != null) { where.append(" and b.warehouse_id=?"); args.add(warehouse); }
        if (sku != null) { where.append(" and b.sku_id=?"); args.add(sku); }
        if (lowStock) where.append(" and b.available_to_promise<=3");
        long total = jdbc.queryForObject("select count(*) from inventory_balance b" + where, Long.class, args.toArray());
        List<Map<String,Object>> rows = jdbc.queryForList("select b.sku_id,b.warehouse_id,s.sku_code,p.name product_name,b.on_hand,b.reserved,b.blocked,b.available_to_promise,b.version,b.updated_at from inventory_balance b join sku s on s.id=b.sku_id join product p on p.id=s.product_id" + where + " order by p.name,s.sku_code,b.warehouse_id limit ? offset ?", append(args, size, p * size).toArray()).stream().map(this::dto).toList();
        return new InventoryDtos.Page(rows, p, size, total, Math.max(1, (int)((total + size - 1) / size)));
    }

    @Transactional(readOnly = true)
    public InventoryDtos.Summary summary(Jwt jwt) {
        auth.requireInventoryRead(jwt);
        Map<String,Object> r = jdbc.queryForMap("select count(*) sku_count,count(distinct warehouse_id) warehouse_count,coalesce(sum(on_hand),0) on_hand,coalesce(sum(reserved),0) reserved,coalesce(sum(blocked),0) blocked,coalesce(sum(available_to_promise),0) atp,count(*) filter(where available_to_promise<=3) low_stock from inventory_balance");
        return new InventoryDtos.Summary(num(r,"sku_count"),num(r,"warehouse_count"),num(r,"on_hand"),num(r,"reserved"),num(r,"blocked"),num(r,"atp"),num(r,"low_stock"));
    }

    @Transactional(readOnly = true)
    public List<Map<String,Object>> transactions(Jwt jwt, UUID warehouse, UUID sku, int limit) {
        auth.requireInventoryRead(jwt); int safe = Math.min(Math.max(limit, 1), 100);
        StringBuilder where = new StringBuilder(" where 1=1"); List<Object> args = new ArrayList<>();
        if (warehouse != null) { where.append(" and l.warehouse_id=?"); args.add(warehouse); }
        if (sku != null) { where.append(" and l.sku_id=?"); args.add(sku); }
        args.add(safe);
        return jdbc.queryForList("select l.id,l.operation_type,l.sku_id,l.warehouse_id,l.quantity_delta,l.on_hand_before,l.on_hand_after,l.reserved_after,l.blocked_after,l.available_to_promise_after,l.reason,l.actor_user_id,l.adjustment_request_id,l.idempotency_key,l.correlation_id,l.created_at from inventory_ledger l" + where + " order by l.created_at desc,l.id desc limit ?", args.toArray()).stream().map(this::dto).toList();
    }

    @Transactional(readOnly = true)
    public List<Map<String,Object>> adjustments(Jwt jwt, String status, int limit) {
        auth.requireInventoryRead(jwt); int safe = Math.min(Math.max(limit, 1), 100);
        StringBuilder where = new StringBuilder(" where 1=1"); List<Object> args = new ArrayList<>();
        if (status != null && !status.isBlank()) { where.append(" and status=?"); args.add(status); }
        args.add(safe);
        return jdbc.queryForList("select id,sku_id,warehouse_id,quantity_delta,reason,estimated_value_vnd,valuation_basis,status,requested_by,approved_by,idempotency_key,correlation_id,created_at,decided_at from inventory_adjustment_request" + where + " order by created_at desc,id desc limit ?", args.toArray()).stream().map(this::dto).toList();
    }

    public Map<String,Object> receive(Jwt jwt, Map<String,Object> in, String correlation, String key) { auth.requireInventoryWrite(jwt); return apply(jwt, in, correlation, key, "RECEIPT", positive(in,"quantity"), text(in,"reason")); }
    public Map<String,Object> issue(Jwt jwt, Map<String,Object> in, String correlation, String key) { auth.requireInventoryWrite(jwt); long quantity = positive(in,"quantity"); return apply(jwt, in, correlation, key, "ISSUE", -quantity, text(in,"reason")); }

    public Map<String,Object> requestAdjustment(Jwt jwt, Map<String,Object> in, String correlation, String key) {
        auth.requireInventoryWrite(jwt); requireKey(key); UUID sku = uuid(in,"skuId"), warehouse = uuid(in,"warehouseId"); long delta = longValue(in,"quantityDelta"); if(delta == 0) throw bad("INVALID_QUANTITY","quantityDelta must not be zero."); String reason = text(in,"reason");
        lockKey(key); List<Map<String,Object>> existing = jdbc.queryForList("select * from inventory_adjustment_request where idempotency_key=?",key); if(!existing.isEmpty()) { Map<String,Object> prior=existing.get(0); if(!Objects.equals(prior.get("sku_id"),sku)||!Objects.equals(prior.get("warehouse_id"),warehouse)||((Number)prior.get("quantity_delta")).longValue()!=delta||!Objects.equals(prior.get("reason"),reason)||!Objects.equals(prior.get("requested_by"),actor(jwt))) throw conflict("IDEMPOTENCY_CONFLICT","Idempotency-Key was already used for different data or actor."); return dto(prior); }
        requireBalance(sku,warehouse); BigDecimal price = currentPrice(sku); BigDecimal value = price == null ? null : price.multiply(BigDecimal.valueOf(Math.abs(delta)));
        UUID id=UUID.randomUUID(); jdbc.update("insert into inventory_adjustment_request(id,sku_id,warehouse_id,quantity_delta,reason,estimated_value_vnd,valuation_basis,status,requested_by,idempotency_key,correlation_id) values(?,?,?,?,?,?,?,'PENDING',?,?,?)",id,sku,warehouse,delta,reason,value,price==null?"UNAVAILABLE":"CURRENT_SELLING_PRICE_PROPOSED",actor(jwt),key,correlation);
        audit(jwt,"INVENTORY_ADJUSTMENT_REQUESTED",id,correlation,Map.of("skuId",sku,"warehouseId",warehouse,"quantityDelta",delta)); return dto(jdbc.queryForMap("select * from inventory_adjustment_request where id=?",id));
    }

    public Map<String,Object> approve(Jwt jwt, UUID id, String correlation) {
        auth.requireInventoryApprove(jwt); Map<String,Object> request=lockRequest(id); if(!"PENDING".equals(request.get("status"))) throw conflict("ADJUSTMENT_NOT_PENDING","Adjustment is already decided."); UUID requester=(UUID)request.get("requested_by"); if(requester.equals(actor(jwt))) throw forbidden("SELF_APPROVAL","The requester cannot approve their own adjustment.");
        UUID sku=(UUID)request.get("sku_id"), warehouse=(UUID)request.get("warehouse_id"); long delta=((Number)request.get("quantity_delta")).longValue(); Map<String,Object> balance=lockBalance(sku,warehouse); long onHand=((Number)balance.get("on_hand")).longValue(), reserved=((Number)balance.get("reserved")).longValue(), blocked=((Number)balance.get("blocked")).longValue(), after=onHand+delta; if(after<reserved+blocked) throw conflict("ATP_NEGATIVE","Adjustment would make ATP negative.");
        updateBalance(sku,warehouse,after); String key="adjustment:"+id; ledger(sku,warehouse,id,"ADJUSTMENT",delta,onHand,after,reserved,blocked,reason(request),actor(jwt),key,correlation); jdbc.update("update inventory_adjustment_request set status='APPROVED',approved_by=?,decided_at=now() where id=?",actor(jwt),id); audit(jwt,"INVENTORY_ADJUSTMENT_APPROVED",id,correlation,Map.of("skuId",sku,"warehouseId",warehouse,"quantityDelta",delta)); return dto(jdbc.queryForMap("select * from inventory_adjustment_request where id=?",id));
    }

    public Map<String,Object> reject(Jwt jwt, UUID id, String correlation) { auth.requireInventoryApprove(jwt); Map<String,Object> r=lockRequest(id); if(!"PENDING".equals(r.get("status"))) throw conflict("ADJUSTMENT_NOT_PENDING","Adjustment is already decided."); if(((UUID)r.get("requested_by")).equals(actor(jwt))) throw forbidden("SELF_APPROVAL","The requester cannot reject their own adjustment."); jdbc.update("update inventory_adjustment_request set status='REJECTED',approved_by=?,decided_at=now() where id=?",actor(jwt),id); audit(jwt,"INVENTORY_ADJUSTMENT_REJECTED",id,correlation,Map.of()); return dto(jdbc.queryForMap("select * from inventory_adjustment_request where id=?",id)); }

    private Map<String,Object> apply(Jwt jwt, Map<String,Object> in, String correlation, String key, String type, long delta, String reason) { requireKey(key); UUID sku=uuid(in,"skuId"), warehouse=uuid(in,"warehouseId"); lockKey(key); List<Map<String,Object>> previous=jdbc.queryForList("select * from inventory_ledger where idempotency_key=?",key); if(!previous.isEmpty()) { Map<String,Object> prior=previous.get(0); if(!Objects.equals(prior.get("sku_id"),sku)||!Objects.equals(prior.get("warehouse_id"),warehouse)||!Objects.equals(prior.get("operation_type"),type)||((Number)prior.get("quantity_delta")).longValue()!=delta||!Objects.equals(prior.get("reason"),reason)||!Objects.equals(prior.get("actor_user_id"),actor(jwt))) throw conflict("IDEMPOTENCY_CONFLICT","Idempotency-Key was already used for different data or actor."); return dto(prior); } Map<String,Object> b=lockBalance(sku,warehouse); long on=((Number)b.get("on_hand")).longValue(), reserved=((Number)b.get("reserved")).longValue(), blocked=((Number)b.get("blocked")).longValue(), after=on+delta; if(after<reserved+blocked) throw conflict("ATP_NEGATIVE","Operation would make ATP negative."); updateBalance(sku,warehouse,after); UUID id=ledger(sku,warehouse,null,type,delta,on,after,reserved,blocked,reason,actor(jwt),key,correlation); audit(jwt,"INVENTORY_"+type,id,correlation,Map.of("skuId",sku,"warehouseId",warehouse,"quantityDelta",delta)); return dto(jdbc.queryForMap("select * from inventory_ledger where id=?",id)); }
    private UUID ledger(UUID sku,UUID warehouse,UUID request,String type,long delta,long before,long after,long reserved,long blocked,String reason,UUID actor,String key,String correlation){UUID id=UUID.randomUUID(); jdbc.update("insert into inventory_ledger(id,sku_id,warehouse_id,adjustment_request_id,operation_type,quantity_delta,on_hand_before,on_hand_after,reserved_after,blocked_after,available_to_promise_after,reason,actor_user_id,idempotency_key,correlation_id) values(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",id,sku,warehouse,request,type,delta,before,after,reserved,blocked,after-reserved-blocked,reason,actor,key,correlation); return id;}
    private Map<String,Object> lockBalance(UUID sku,UUID warehouse){return jdbc.queryForList("select sku_id,warehouse_id,on_hand,reserved,blocked,version from inventory_balance where sku_id=? and warehouse_id=? for update",sku,warehouse).stream().findFirst().orElseThrow(()->notFound("INVENTORY_BALANCE_NOT_FOUND"));}
    private Map<String,Object> lockRequest(UUID id){return jdbc.queryForList("select * from inventory_adjustment_request where id=? for update",id).stream().findFirst().orElseThrow(()->notFound("ADJUSTMENT_NOT_FOUND"));}
    private void requireBalance(UUID sku,UUID warehouse){lockBalance(sku,warehouse);}
    private void updateBalance(UUID sku,UUID warehouse,long after){if(jdbc.update("update inventory_balance set on_hand=?,updated_at=now(),version=version+1 where sku_id=? and warehouse_id=?",after,sku,warehouse)!=1)throw conflict("INVENTORY_UPDATE_FAILED","Inventory balance was not updated.");}
    private BigDecimal currentPrice(UUID sku){return jdbc.query("select amount from sku_price where sku_id=? and effective_from<=now() and (effective_to is null or effective_to>now()) order by effective_from desc limit 1",(rs,n)->rs.getBigDecimal(1),sku).stream().findFirst().orElse(null);}
    private void lockKey(String key){jdbc.query("select pg_advisory_xact_lock(hashtextextended(?,0))",rs->{},"inventory:"+key);}
    private UUID actor(Jwt jwt){return UUID.fromString(jwt.getSubject());}
    private String reason(Map<String,Object> r){return String.valueOf(r.get("reason"));}
    private String text(Map<String,Object> in,String key){Object v=in.get(key);if(v==null||v.toString().isBlank())throw bad("INVALID_REQUEST",key+" is required.");return v.toString();}
    private long positive(Map<String,Object> in,String key){long v=longValue(in,key);if(v<1)throw bad("INVALID_QUANTITY",key+" must be positive.");return v;}
    private long longValue(Map<String,Object> in,String key){try{return Long.parseLong(String.valueOf(in.get(key)));}catch(Exception e){throw bad("INVALID_QUANTITY",key+" must be an integer.");}}
    private UUID uuid(Map<String,Object> in,String key){try{return UUID.fromString(text(in,key));}catch(IllegalArgumentException e){throw bad("INVALID_ID",key+" must be a UUID.");}}
    private void requireKey(String key){if(key==null||key.isBlank()||key.length()>128)throw bad("IDEMPOTENCY_KEY_REQUIRED","Idempotency-Key is required.");}
    private long num(Map<String,Object> r,String key){return ((Number)r.get(key)).longValue();}
    private List<Object> append(List<Object> a,Object... v){List<Object> out=new ArrayList<>(a);out.addAll(List.of(v));return out;}
    private Map<String,Object> dto(Map<String,Object> raw){Map<String,Object> out=new LinkedHashMap<>();raw.forEach((k,v)->out.put(switch(k){case "sku_id"->"skuId";case "warehouse_id"->"warehouseId";case "product_name"->"productName";case "on_hand"->"onHand";case "available_to_promise"->"availableToPromise";case "quantity_delta"->"quantityDelta";case "on_hand_before"->"onHandBefore";case "on_hand_after"->"onHandAfter";case "reserved_after"->"reservedAfter";case "blocked_after"->"blockedAfter";case "available_to_promise_after"->"availableToPromiseAfter";case "operation_type"->"operationType";case "actor_user_id"->"actorUserId";case "adjustment_request_id"->"adjustmentRequestId";case "idempotency_key"->"idempotencyKey";case "correlation_id"->"correlationId";case "estimated_value_vnd"->"estimatedValueVnd";case "valuation_basis"->"valuationBasis";case "requested_by"->"requestedBy";case "approved_by"->"approvedBy";case "created_at"->"createdAt";case "decided_at"->"decidedAt";default->k;},v));return out;}
    private ApiException bad(String c,String m){return new ApiException(HttpStatus.BAD_REQUEST,c,m);} private ApiException conflict(String c,String m){return new ApiException(HttpStatus.CONFLICT,c,m);} private ApiException forbidden(String c,String m){return new ApiException(HttpStatus.FORBIDDEN,c,m);} private ApiException notFound(String c){return new ApiException(HttpStatus.NOT_FOUND,c,"Inventory resource was not found.");}
    private Map<String,Object> auditDetails(Map<String,Object> m){try{return m;}catch(Exception e){return Map.of();}}
    private void audit(Jwt jwt,String action,UUID id,String correlation,Map<String,Object> details){try{Map<String,Object> d=new LinkedHashMap<>(details);d.put("resourceId",id.toString());jdbc.update("insert into security_audit_event(id,user_id,event_type,outcome,correlation_id,details) values(?,?,?,?,?,cast(? as jsonb))",UUID.randomUUID(),actor(jwt),action,"SUCCESS",correlation,json.writeValueAsString(d));}catch(Exception e){throw new IllegalStateException("Audit write failed",e);}}
}
