package com.mocgia.commerce.catalog;

import static com.mocgia.commerce.catalog.CatalogDtos.*;
import static com.mocgia.commerce.catalog.CatalogRepository.*;
import com.mocgia.commerce.inventory.InventoryService;
import com.mocgia.commerce.pricing.PricingService;
import com.mocgia.commerce.shared.api.ApiException;
import java.math.BigDecimal;
import java.text.Normalizer;
import java.time.Clock;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.MultiValueMap;

@Service
public class CatalogService {
    private final CatalogRepository repository;
    private final PricingService pricing;
    private final InventoryService inventory;
    private final Clock clock;
    public CatalogService(CatalogRepository repository,PricingService pricing,InventoryService inventory,Clock clock) {
        this.repository=repository; this.pricing=pricing; this.inventory=inventory; this.clock=clock;
    }
    record Snapshot(Instant at,List<CategoryRow> categories,List<ProductRow> products,List<SkuRow> skus,List<ValueRow> options,List<MediaRow> media,Map<UUID,BigDecimal> prices,Map<UUID,Long> balances) {}
    record Match(ProductRow product,List<SkuRow> skus) {}
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Envelope<Listing> list(MultiValueMap<String,String> input) {
        CatalogQuery query=CatalogQuery.parse(input);
        Snapshot data=snapshot(); validateTaxonomy(query,data);
        List<Match> matches=new ArrayList<>();
        for(ProductRow product:data.products()) {
            CategoryRow category=category(data,product.category()); if(category==null) continue;
            if(!categoryMatches(query,product.category(),data.categories())) continue;
            if(!matchesAny(query.facets().get("room"),product.rooms())||!matchesAny(query.facets().get("style"),product.styles())) continue;
            BigDecimal minimumRating=query.numbers().get("minRating");
            if(minimumRating!=null&&(product.rating()==null||product.rating().compareTo(minimumRating)<0)) continue;
            String searchable=normalize(product.name()+" "+product.description()+" "+category.name()+" "+data.options().stream().filter(o->o.product().equals(product.id())).map(o->o.valueLabel()+" "+o.value()).collect(Collectors.joining(" "))
                    +" "+data.skus().stream().filter(s->s.product().equals(product.id())).map(SkuRow::code).collect(Collectors.joining(" ")));
            if(!searchable.contains(normalize(query.q()))) continue;
            List<SkuRow> matching=data.skus().stream().filter(s->s.product().equals(product.id())).filter(s->skuMatches(query,s,data)).toList();
            if(!matching.isEmpty()) matches.add(new Match(product,matching));
        }
        matches.sort(comparator(query.sort(),data));
        long offset=(long)(query.page()-1)*query.pageSize();
        List<Card> items=offset>=matches.size()?List.of():matches.subList((int)offset,Math.min(matches.size(),(int)Math.min(Integer.MAX_VALUE,offset+query.pageSize()))).stream().map(m->card(m,data)).toList();
        Map<String,Map<String,String>> ranges=new LinkedHashMap<>();
        for(String axis:List.of("Price","WidthMm","DepthMm","HeightMm")) {
            Map<String,String> range=new LinkedHashMap<>();
            if(query.numbers().containsKey("min"+axis)) range.put("min",query.numbers().get("min"+axis).toPlainString());
            if(query.numbers().containsKey("max"+axis)) range.put("max",query.numbers().get("max"+axis).toPlainString());
            if(!range.isEmpty()) ranges.put(axis.substring(0,1).toLowerCase(Locale.ROOT)+axis.substring(1),range);
        }
        Listing result=new Listing(items,facets(matches,data),new Pagination(query.page(),query.pageSize(),matches.size(),(matches.size()+query.pageSize()-1)/query.pageSize()),new AppliedQuery(query.q(),query.sort(),query.facets(),ranges));
        return new Envelope<>(result,meta(data,data.products().stream().anyMatch(ProductRow::demo)));
    }
    @Transactional(readOnly=true,isolation=Isolation.REPEATABLE_READ)
    public Envelope<Detail> detail(String slug,MultiValueMap<String,String> input) {
        String requested=CatalogQuery.detailSku(slug,input);
        Snapshot data=snapshot();
        ProductRow product=data.products().stream().filter(p->p.slug().equals(slug)).findFirst().orElseThrow(()->new ApiException(HttpStatus.NOT_FOUND,"PRODUCT_NOT_FOUND","Không tìm thấy sản phẩm."));
        CategoryRow category=category(data,product.category());
        List<SkuRow> skus=data.skus().stream().filter(s->s.product().equals(product.id())).toList();
        if(category==null||skus.isEmpty()) throw new ApiException(HttpStatus.NOT_FOUND,"PRODUCT_NOT_FOUND","Không tìm thấy sản phẩm.");
        String defaultId=product.defaultSku()!=null&&skus.stream().anyMatch(s->s.id().equals(product.defaultSku()))?product.defaultSku().toString():null;
        String selected=requested==null?defaultId:skus.stream().filter(s->s.id().toString().equals(requested)).map(s->s.id().toString()).findFirst().orElse(null);
        Map<String,Option> options=new LinkedHashMap<>();
        for(ValueRow option:data.options()) if(option.product().equals(product.id())) {
            Option previous=options.get(option.attribute()); List<OptionValue> values=new ArrayList<>(previous==null?List.of():previous.values());
            if(values.stream().noneMatch(v->v.id().equals(option.value()))) values.add(new OptionValue(option.value(),option.valueLabel(),option.swatch()));
            options.put(option.attribute(),new Option(option.attribute(),option.attributeLabel(),values));
        }
        Detail result=new Detail(product.id().toString(),product.slug(),product.name(),product.description(),new Category(category.id().toString(),category.name(),category.slug()),product.rooms(),product.styles(),
                new Seo(product.name()+" | Mộc Gia",product.description(),"/products/"+product.slug()),productMedia(product.id(),data),List.copyOf(options.values()),skus.stream().map(s->sku(s,data)).toList(),defaultId,selected,
                requested!=null&&selected==null?"SKU_UNAVAILABLE":null,product.warranty(),product.care().isEmpty()?null:product.care(),null,rating(product),List.of());
        return new Envelope<>(result,meta(data,product.demo()));
    }
    private Snapshot snapshot() {
        try {
            Instant at=clock.instant();
            // shortcut: scan the bounded foundation catalog; replace with indexed SQL projection before large-catalog rollout.
            return new Snapshot(at,repository.categories(),repository.products(),repository.skus(),repository.options(),repository.media(),pricing.currentPrices("storefront",at),inventory.availableToPromise());
        } catch(DataAccessException failure) { throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,"CATALOG_UNAVAILABLE","Không thể tải danh mục. Vui lòng thử lại."); }
    }
    private Meta meta(Snapshot data,boolean demo) {return new Meta("0.3.0",demo?"demo":"live",data.at(),null);}
    private CategoryRow category(Snapshot data,UUID id) {return data.categories().stream().filter(c->c.id().equals(id)).findFirst().orElse(null);}
    private boolean matchesAny(List<String> wanted,List<String> actual) {return wanted.isEmpty()||actual.stream().anyMatch(wanted::contains);}
    private boolean categoryMatches(CatalogQuery q,UUID id,List<CategoryRow> categories) {
        Set<UUID> seen=new HashSet<>(); UUID current=id;
        while(current!=null&&seen.add(current)) {
            if(q.accepts("category",current.toString())) return true;
            UUID node=current; current=categories.stream().filter(c->c.id().equals(node)).map(CategoryRow::parent).filter(Objects::nonNull).findFirst().orElse(null);
        }
        return q.facets().get("category").isEmpty();
    }
    private boolean skuMatches(CatalogQuery q,SkuRow sku,Snapshot data) {
        return q.accepts("material",value(sku,"material",data))&&q.accepts("color",value(sku,"color",data))
                &&q.accepts("availability",availability(sku,data).status())&&q.range("Price",data.prices().get(sku.id()))
                &&q.range("WidthMm",BigDecimal.valueOf(sku.width()))&&q.range("DepthMm",BigDecimal.valueOf(sku.depth()))&&q.range("HeightMm",BigDecimal.valueOf(sku.height()));
    }
    private void validateTaxonomy(CatalogQuery q,Snapshot data) {
        Map<String,Set<String>> known=new HashMap<>();
        known.put("category",data.categories().stream().map(c->c.id().toString()).collect(Collectors.toSet()));
        known.put("room",data.products().stream().flatMap(p->p.rooms().stream()).collect(Collectors.toSet()));
        known.put("style",data.products().stream().flatMap(p->p.styles().stream()).collect(Collectors.toSet()));
        for(String key:List.of("material","color")) known.put(key,data.options().stream().filter(v->v.attribute().equals(key)).map(ValueRow::value).collect(Collectors.toSet()));
        for(var facet:known.entrySet()) if(!facet.getValue().containsAll(q.facets().get(facet.getKey()))) throw CatalogQuery.invalid(facet.getKey());
    }
    private String value(SkuRow sku,String attribute,Snapshot data) {return data.options().stream().filter(v->v.sku().equals(sku.id())&&v.attribute().equals(attribute)).map(ValueRow::value).findFirst().orElse("");}
    private String label(SkuRow sku,String attribute,Snapshot data) {return data.options().stream().filter(v->v.sku().equals(sku.id())&&v.attribute().equals(attribute)).map(ValueRow::valueLabel).findFirst().orElse("");}
    private Availability availability(SkuRow sku,Snapshot data) {return inventory.availability(sku.fulfillment(),data.balances().get(sku.id()),sku.leadMin(),sku.leadMax(),data.at());}
    private Money money(BigDecimal amount) {return amount==null?null:new Money(amount.toBigIntegerExact().toString(),"VND");}
    private BigDecimal minimum(Match match,Snapshot data) {return match.skus().stream().map(s->data.prices().get(s.id())).filter(Objects::nonNull).min(BigDecimal::compareTo).orElse(null);}
    private Comparator<Match> comparator(String sort,Snapshot data) {
        Comparator<Match> result=switch(sort) {
            case "price_asc" -> Comparator.comparing(m->minimum(m,data),Comparator.nullsLast(Comparator.naturalOrder()));
            case "price_desc" -> Comparator.comparing(m->minimum(m,data),Comparator.nullsLast(Comparator.reverseOrder()));
            case "newest" -> Comparator.comparing((Match m)->m.product().published(),Comparator.reverseOrder());
            case "rating" -> Comparator.comparing((Match m)->m.product().rating(),Comparator.nullsLast(Comparator.reverseOrder()));
            default -> Comparator.comparingInt(m->m.product().rank());
        };
        return result.thenComparing(m->m.product().id().toString());
    }
    private Card card(Match match,Snapshot data) {
        ProductRow product=match.product(); CategoryRow category=category(data,product.category());
        SkuRow representative=match.skus().stream().min(Comparator.comparing((SkuRow s)->data.prices().get(s.id()),Comparator.nullsLast(Comparator.naturalOrder())).thenComparing(s->s.id().toString())).orElseThrow();
        BigDecimal min=minimum(match,data),max=match.skus().stream().map(s->data.prices().get(s.id())).filter(Objects::nonNull).max(BigDecimal::compareTo).orElse(null);
        List<Media> media=media(representative,data);
        return new Card(product.id().toString(),product.slug(),product.name(),category.id().toString(),category.name(),product.rooms(),product.styles(),product.description(),value(representative,"material",data),label(representative,"material",data),
                value(representative,"color",data),label(representative,"color",data),media.isEmpty()?null:media.get(0),representative.id().toString(),min==null?null:new PriceRange(money(min),money(max)),min==null?"unavailable":"current",availability(representative,data),rating(product));
    }
    private Rating rating(ProductRow product) {return product.rating()==null?null:new Rating(product.rating(),product.ratingCount());}
    private List<Media> productMedia(UUID product,Snapshot data) {return data.media().stream().filter(m->m.product().equals(product)&&m.sku()==null).map(MediaRow::media).toList();}
    private List<Media> media(SkuRow sku,Snapshot data) {
        List<Media> override=data.media().stream().filter(m->sku.id().equals(m.sku())).map(MediaRow::media).toList();
        return override.isEmpty()?productMedia(sku.product(),data):override;
    }
    private ProductSku sku(SkuRow sku,Snapshot data) {
        Map<String,String> options=new LinkedHashMap<>(); data.options().stream().filter(v->v.sku().equals(sku.id())).forEach(v->options.put(v.attribute(),v.value()));
        Money price=money(data.prices().get(sku.id()));
        return new ProductSku(sku.id().toString(),sku.code(),options,price,price==null?"unavailable":"current",media(sku,data),new Dimensions(sku.width(),sku.depth(),sku.height()),new Dimensions(sku.packageWidth(),sku.packageDepth(),sku.packageHeight()),sku.weight(),
                value(sku,"material",data),label(sku,"material",data),value(sku,"color",data),label(sku,"color",data),sku.fulfillment(),availability(sku,data),sku.maxPerOrder()==null?null:new QuantityPolicy(1,sku.maxPerOrder()),null,"made_to_order".equals(sku.fulfillment()));
    }
    private List<Facet> facets(List<Match> matches,Snapshot data) {
        Map<String,String> labels=Map.of("category","Danh mục","room","Không gian","style","Phong cách","material","Chất liệu","color","Màu sắc","availability","Tình trạng");
        List<Facet> result=new ArrayList<>();
        for(String key:CatalogQuery.FACETS) {
            Map<String,Set<UUID>> counts=new TreeMap<>(); Map<String,String> names=new HashMap<>();
            for(Match match:matches) {
                ProductRow product=match.product();
                if(key.equals("category")) {CategoryRow c=category(data,product.category()); add(counts,names,c.id().toString(),c.name(),product.id());}
                else if(key.equals("room")||key.equals("style")) for(String v:key.equals("room")?product.rooms():product.styles()) add(counts,names,v,v,product.id());
                else for(SkuRow sku:match.skus()) {
                    String id=key.equals("availability")?availability(sku,data).status():value(sku,key,data);
                    String label=key.equals("availability")?availability(sku,data).label():label(sku,key,data);
                    if(!id.isEmpty()) add(counts,names,id,label,product.id());
                }
            }
            result.add(new Facet(key,labels.get(key),counts.entrySet().stream().map(e->new FacetValue(e.getKey(),names.get(e.getKey()),e.getValue().size())).toList(),null));
        }
        List<SkuRow> skus=matches.stream().flatMap(m->m.skus().stream()).toList();
        List<BigDecimal> amounts=skus.stream().map(s->data.prices().get(s.id())).filter(Objects::nonNull).toList();
        Map<String,Object> range=new LinkedHashMap<>(); range.put("min",amounts.stream().min(BigDecimal::compareTo).map(v->v.toBigIntegerExact().toString()).orElse(null));range.put("max",amounts.stream().max(BigDecimal::compareTo).map(v->v.toBigIntegerExact().toString()).orElse(null));range.put("unit","VND");
        result.add(new Facet("price","Giá",null,range));
        for(String axis:List.of("width","depth","height")) {
            java.util.function.ToIntFunction<SkuRow> dimension=switch(axis) {case "width" -> SkuRow::width;case "depth" -> SkuRow::depth;default -> SkuRow::height;};
            Map<String,Object> dimensionRange=new LinkedHashMap<>();
            dimensionRange.put("min",skus.stream().mapToInt(dimension).min().stream().boxed().findFirst().orElse(null));
            dimensionRange.put("max",skus.stream().mapToInt(dimension).max().stream().boxed().findFirst().orElse(null));dimensionRange.put("unit","mm");
            result.add(new Facet(axis+"Mm",axis+" (mm)",null,dimensionRange));
        }
        List<BigDecimal> ratings=matches.stream().map(m->m.product().rating()).filter(Objects::nonNull).toList();
        Map<String,Object> ratingRange=new LinkedHashMap<>();ratingRange.put("min",ratings.stream().min(BigDecimal::compareTo).orElse(null));ratingRange.put("max",ratings.stream().max(BigDecimal::compareTo).orElse(null));ratingRange.put("unit","rating");
        result.add(new Facet("rating","Đánh giá",null,ratingRange));
        return result;
    }
    private void add(Map<String,Set<UUID>> counts,Map<String,String> names,String id,String label,UUID product) {counts.computeIfAbsent(id,k->new HashSet<>()).add(product);names.put(id,label);}
    static String normalize(String input) {return Normalizer.normalize(input,Normalizer.Form.NFD).replaceAll("\\p{M}","").replace('đ','d').replace('Đ','D').toLowerCase(Locale.ROOT);}
}
