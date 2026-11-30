package com.mocgia.commerce.catalog;

import com.mocgia.commerce.shared.api.ApiError;
import com.mocgia.commerce.shared.api.ApiException;
import java.math.BigDecimal;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.util.MultiValueMap;

public record CatalogQuery(String q, String sort, int page, int pageSize, Map<String,List<String>> facets,
        Map<String,BigDecimal> numbers) {
    static final List<String> FACETS=List.of("category","room","style","material","color","availability");
    private static final Set<String> NUMBERS=Set.of("minPrice","maxPrice","minWidthMm","maxWidthMm","minDepthMm","maxDepthMm","minHeightMm","maxHeightMm","minRating");
    private static final Set<String> SORTS=Set.of("relevance","bestselling","newest","price_asc","price_desc","rating");
    public static CatalogQuery parse(MultiValueMap<String,String> input) {
        Set<String> allowed=new HashSet<>(FACETS); allowed.addAll(NUMBERS); allowed.addAll(List.of("q","sort","page","pageSize"));
        for (String key:input.keySet()) {
            if (!allowed.contains(key)) throw invalid(key);
            if (!FACETS.contains(key) && input.get(key).size()!=1) throw invalid(key);
        }
        String q=value(input,"q","").strip();
        if (q.codePointCount(0,q.length())>120) throw invalid("q");
        String sort=value(input,"sort","relevance"); if (!SORTS.contains(sort)) throw invalid("sort");
        int page=integer(input,"page",1,Integer.MAX_VALUE,1), size=integer(input,"pageSize",1,48,24);
        Map<String,BigDecimal> numbers=new LinkedHashMap<>();
        for (String key:NUMBERS) if (input.containsKey(key)) {
            String raw=input.getFirst(key); if(raw==null || !raw.matches("[0-9]{1,19}")) throw invalid(key);
            BigDecimal number=new BigDecimal(raw);
            if (!key.contains("Price") && (number.signum()<1 || number.compareTo(BigDecimal.valueOf(Integer.MAX_VALUE))>0)) throw invalid(key);
            if (key.equals("minRating") && number.compareTo(BigDecimal.valueOf(5))>0) throw invalid(key);
            numbers.put(key,number);
        }
        for (String axis:List.of("Price","WidthMm","DepthMm","HeightMm")) {
            var min=numbers.get("min"+axis); var max=numbers.get("max"+axis);
            if(min!=null && max!=null && min.compareTo(max)>0) throw invalid("max"+axis);
        }
        Map<String,List<String>> facets=new LinkedHashMap<>();
        for(String key:FACETS) {
            List<String> values=input.getOrDefault(key,List.of());
            if(values.size()>20 || values.stream().anyMatch(v->v==null||v.isBlank()||v.length()>128)) throw invalid(key);
            List<String> distinct=values.stream().distinct().toList();
            if(key.equals("availability") && (distinct.size()>5 || !Set.of("in_stock","low_stock","made_to_order","out_of_stock","unavailable").containsAll(distinct))) throw invalid(key);
            facets.put(key,distinct);
        }
        return new CatalogQuery(q,sort,page,size,Collections.unmodifiableMap(facets),Collections.unmodifiableMap(numbers));
    }
    static String detailSku(String slug, MultiValueMap<String,String> input) {
        if(!slug.matches("[a-z0-9][a-z0-9-]{0,159}")) throw invalid("slug");
        if(input.keySet().stream().anyMatch(k->!k.equals("sku"))) throw invalid(input.keySet().stream().filter(k->!k.equals("sku")).findFirst().orElse("sku"));
        if(!input.containsKey("sku")) return null;
        List<String> values=input.get("sku");
        if(values.size()!=1 || values.get(0)==null || !values.get(0).matches("[A-Za-z0-9][A-Za-z0-9_-]{0,127}")) throw invalid("sku");
        return values.get(0);
    }
    private static String value(MultiValueMap<String,String> input,String key,String fallback) { return input.containsKey(key)?input.getFirst(key):fallback; }
    private static int integer(MultiValueMap<String,String> input,String key,int min,int max,int fallback) {
        if(!input.containsKey(key)) return fallback;
        String raw=input.getFirst(key);
        if(raw==null || !raw.matches("[0-9]{1,10}")) throw invalid(key);
        try { long value=Long.parseLong(raw); if(value<min||value>max) throw invalid(key); return (int)value; }
        catch(NumberFormatException e) { throw invalid(key); }
    }
    public boolean accepts(String key,String value) { return facets.get(key).isEmpty()||facets.get(key).contains(value); }
    public boolean range(String axis,BigDecimal value) {
        BigDecimal min=numbers.get("min"+axis),max=numbers.get("max"+axis);
        return (min==null&&max==null) || (value!=null&&(min==null||value.compareTo(min)>=0)&&(max==null||value.compareTo(max)<=0));
    }
    public static ApiException invalid(String field) { return new ApiException(HttpStatus.BAD_REQUEST,"INVALID_QUERY","Tham số tìm kiếm không hợp lệ.",List.of(new ApiError.FieldError(field,"INVALID_VALUE"))); }
}
