package com.mocgia.commerce.cart;

import com.mocgia.commerce.identity.AuthTokens;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.pricing.PricingService;
import com.mocgia.commerce.shared.api.ApiException;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import static com.mocgia.commerce.cart.CartDtos.*;
import static com.mocgia.commerce.cart.CartRepository.*;

@Service
public class CartService {
    private final CartRepository repository;
    private final PricingService pricing;
    private final InventoryService inventory;
    private final AuthTokens tokens;
    private final Clock clock;
    public CartService(CartRepository repository,PricingService pricing,InventoryService inventory,AuthTokens tokens,Clock clock) {
        this.repository=repository;this.pricing=pricing;this.inventory=inventory;this.tokens=tokens;this.clock=clock;
    }
    private record Context(CartRow cart,String newToken) {}
    @Transactional public Result get(UUID customer,String guest) {Context c=context(customer,guest);return result(c,List.of(),false);}
    @Transactional public Result add(UUID customer,String guest,UUID skuId,int quantity) {
        validQuantity(quantity);Context c=context(customer,guest);Sku sku=repository.sku(skuId);
        if(sku==null||!publicSku(sku)) throw error(HttpStatus.NOT_FOUND,"SKU_UNAVAILABLE","Phiên bản sản phẩm không khả dụng.");
        List<Line> lines=repository.lines(c.cart().id());Line existing=lines.stream().filter(l->l.sku().equals(skuId)).findFirst().orElse(null);
        int total=quantity+(existing==null?0:existing.quantity());validateIntent(sku,total);
        if(existing==null) {if(lines.size()>=50)throw error(HttpStatus.BAD_REQUEST,"CART_LIMIT_REACHED","Giỏ hàng đã đạt giới hạn 50 sản phẩm.");repository.insert(c.cart().id(),skuId,total,null);}
        else repository.quantity(c.cart().id(),existing.id(),total);
        return result(c,List.of(),false);
    }
    @Transactional public Result update(UUID customer,String guest,UUID item,int quantity) {
        validQuantity(quantity);Context c=context(customer,guest);Line line=owned(c.cart(),item);
        Sku sku=repository.sku(line.sku());if(sku==null||!publicSku(sku))throw error(HttpStatus.BAD_REQUEST,"SKU_UNAVAILABLE","Phiên bản sản phẩm không khả dụng.");
        validateIntent(sku,quantity);repository.quantity(c.cart().id(),item,quantity);return result(c,List.of(),false);
    }
    @Transactional public Result remove(UUID customer,String guest,UUID item) {
        Context c=context(customer,guest);owned(c.cart(),item);repository.remove(c.cart().id(),item);return result(c,List.of(),false);
    }
    @Transactional public Result clear(UUID customer,String guest) {
        Context c=context(customer,guest);repository.clear(c.cart().id());return result(c,List.of(),false);
    }
    @Transactional public Result merge(UUID customer,String guest) {
        if(customer==null)throw error(HttpStatus.UNAUTHORIZED,"UNAUTHENTICATED","Vui lòng đăng nhập.");
        Context target=context(customer,null);if(guest==null)return result(target,List.of(),true);
        CartRow source=repository.guest(hash(guest));
        if(source==null||!source.status().equals("ACTIVE")||!source.expires().isAfter(clock.instant()))return result(target,List.of(),true);
        List<Line> targetLines=new ArrayList<>(repository.lines(target.cart().id()));List<Line> sourceLines=repository.lines(source.id());
        long distinct=sourceLines.stream().filter(s->targetLines.stream().noneMatch(t->t.sku().equals(s.sku()))).count()+targetLines.size();
        if(distinct>50)throw error(HttpStatus.BAD_REQUEST,"CART_LIMIT_REACHED","Không thể gộp quá 50 sản phẩm. Giỏ khách vẫn được giữ nguyên.");
        List<String> warnings=new ArrayList<>();
        for(Line line:sourceLines) {
            Line existing=targetLines.stream().filter(t->t.sku().equals(line.sku())).findFirst().orElse(null);Sku sku=repository.sku(line.sku());
            int combined=line.quantity()+(existing==null?0:existing.quantity());int max=maximum(sku);int quantity=Math.min(max,combined);
            if(combined!=quantity)warnings.add("QUANTITY_CLAMPED_TO_LIMIT");
            if(existing==null)repository.insert(target.cart().id(),line.sku(),quantity,line.previous());
            else repository.quantity(target.cart().id(),existing.id(),quantity);
        }
        repository.merged(source.id(),target.cart().id());
        return result(target,warnings,true);
    }
    private Context context(UUID customer,String guest) {
        Instant now=clock.instant();CartRow cart;String newToken=null;
        if(customer!=null) {
            repository.lockCustomer(customer);cart=repository.customer(customer);
            if(cart!=null&&!cart.expires().isAfter(now)){repository.expire(cart.id());cart=null;}
            if(cart==null)cart=repository.create(customer,null,now.plus(Duration.ofDays(30)));
        } else {
            cart=guest==null?null:repository.guest(hash(guest));
            if(guest!=null&&cart==null)throw error(HttpStatus.NOT_FOUND,"CART_NOT_FOUND","Không tìm thấy giỏ hàng.");
            if(cart!=null&&(!cart.status().equals("ACTIVE")||!cart.expires().isAfter(now))) {
                if(cart.status().equals("ACTIVE"))repository.expire(cart.id());cart=null;
            }
            if(cart==null){newToken=tokens.create();cart=repository.create(null,tokens.hash(newToken),now.plus(Duration.ofDays(14)));}
            else newToken=guest;
        }
        return new Context(cart,newToken);
    }
    private String hash(String token){if(!token.matches("[A-Za-z0-9_-]{43}"))throw error(HttpStatus.NOT_FOUND,"CART_NOT_FOUND","Không tìm thấy giỏ hàng.");return tokens.hash(token);}
    private Line owned(CartRow cart,UUID item){return repository.lines(cart.id()).stream().filter(l->l.id().equals(item)).findFirst().orElseThrow(()->error(HttpStatus.NOT_FOUND,"CART_ITEM_NOT_FOUND","Không tìm thấy sản phẩm trong giỏ."));}
    private boolean publicSku(Sku sku){return sku.status().equals("ACTIVE")&&sku.productStatus().equals("PUBLISHED")&&sku.published();}
    private int maximum(Sku sku){return sku==null||sku.maxQuantity()==null?10:Math.min(10,sku.maxQuantity());}
    private void validQuantity(int quantity){if(quantity<1||quantity>10)throw error(HttpStatus.BAD_REQUEST,"INVALID_QUANTITY","Số lượng phải từ 1 đến 10.");}
    private void validateIntent(Sku sku,int quantity) {
        if(quantity<1||quantity>maximum(sku))throw error(HttpStatus.BAD_REQUEST,"INVALID_QUANTITY","Số lượng vượt giới hạn sản phẩm.");
        if(pricing.getCurrentPrice(sku.id(),"storefront",clock.instant())==null)throw error(HttpStatus.BAD_REQUEST,"PRICE_UNAVAILABLE","Sản phẩm chưa có giá hiện hành.");
        Long atp=inventory.availableToPromise().get(sku.id());
        if(atp==null||sku.fulfillment().equals("transfer")||(!sku.fulfillment().equals("made_to_order")&&atp<quantity))
            throw error(HttpStatus.BAD_REQUEST,"QUANTITY_UNAVAILABLE","Số lượng hiện tại chưa khả dụng.");
    }
    private Result result(Context context,List<String> initialWarnings,boolean clear) {
        Instant at=clock.instant();var balances=inventory.availableToPromise();var prices=pricing.currentPrices("storefront",at);
        List<Item> items=new ArrayList<>();List<String>warnings=new ArrayList<>(initialWarnings);BigDecimal subtotal=BigDecimal.ZERO;int count=0;boolean ready=true;
        for(Line line:repository.lines(context.cart().id())) {
            Sku sku=repository.sku(line.sku());BigDecimal price=prices.get(line.sku());Long atp=balances.get(line.sku());
            List<String> notices=new ArrayList<>();String state;
            if(sku==null||!sku.productStatus().equals("PUBLISHED")||!sku.published())state="UNAVAILABLE";
            else if(sku.status().equals("DISCONTINUED"))state="DISCONTINUED";
            else if(!sku.status().equals("ACTIVE"))state="UNAVAILABLE";
            else if(price==null)state="PRICE_UNAVAILABLE";
            else if(atp==null||sku.fulfillment().equals("transfer"))state="UNAVAILABLE";
            else if(sku.fulfillment().equals("made_to_order"))state="MADE_TO_ORDER";
            else if(atp==0)state="OUT_OF_STOCK";
            else if(atp<line.quantity())state="QUANTITY_EXCEEDS_AVAILABILITY";
            else if(atp<=3)state="LOW_STOCK";else state="AVAILABLE";
            if(line.quantity()>maximum(sku)){notices.add("QUANTITY_EXCEEDS_LIMIT");ready=false;}
            String old=null;if(price!=null&&line.previous()!=null&&price.compareTo(line.previous())!=0){old=money(line.previous());notices.add("PRICE_UPDATED");warnings.add("PRICE_UPDATED");}
            BigDecimal lineTotal=price==null?null:price.multiply(BigDecimal.valueOf(line.quantity()));if(lineTotal!=null)subtotal=subtotal.add(lineTotal);else warnings.add("SUBTOTAL_INCOMPLETE");
            ready=ready&&Set.of("AVAILABLE","LOW_STOCK","MADE_TO_ORDER").contains(state);count+=line.quantity();
            items.add(new Item(line.id(),line.sku(),sku==null?"":sku.code(),sku==null?"Sản phẩm không khả dụng":sku.name(),sku==null?null:sku.slug(),sku==null?null:sku.image(),sku==null?null:sku.variant(),line.quantity(),maximum(sku),money(price),old,money(lineTotal),state,List.copyOf(notices)));
            repository.seen(line.id(),price);
        }
        repository.touch(context.cart(),at.plus(Duration.ofDays(context.cart().customer()==null?14:30)));
        return new Result(new Cart(List.copyOf(items),money(subtotal),"0",money(subtotal),"VND","Tạm tính trước vận chuyển và lắp đặt",count,ready&&!items.isEmpty(),warnings.stream().distinct().toList()),context.newToken(),clear);
    }
    private String money(BigDecimal value){return value==null?null:value.toBigIntegerExact().toString();}
    private ApiException error(HttpStatus status,String code,String message){return new ApiException(status,code,message);}
}
