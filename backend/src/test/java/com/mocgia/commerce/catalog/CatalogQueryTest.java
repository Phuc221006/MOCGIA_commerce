package com.mocgia.commerce.catalog;

import static org.assertj.core.api.Assertions.*;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.util.LinkedMultiValueMap;

class CatalogQueryTest {
    @Test void validatesPaginationAndUnknownInputsWithoutCoercion() {
        for(String pair:List.of("foo=bar","page=abc","page=-1","page=0","pageSize=0","pageSize=49","minPrice=-100","maxPrice=1e3")) {
            var q=new LinkedMultiValueMap<String,String>(); var parts=pair.split("=",2);q.add(parts[0],parts[1]);
            assertThatThrownBy(()->CatalogQuery.parse(q)).isInstanceOf(com.mocgia.commerce.shared.api.ApiException.class);
        }
        assertThat(CatalogQuery.parse(new LinkedMultiValueMap<>()).pageSize()).isEqualTo(24);
    }
    @Test void preservesExactMoneyAndRejectsDuplicatesAndInvalidRanges() {
        var q=new LinkedMultiValueMap<String,String>();q.add("minPrice","9999999999999999999");
        assertThat(CatalogQuery.parse(q).numbers().get("minPrice").toPlainString()).isEqualTo("9999999999999999999");
        q.add("maxPrice","100");assertThatThrownBy(()->CatalogQuery.parse(q)).isInstanceOf(com.mocgia.commerce.shared.api.ApiException.class);
        q.clear();q.add("page","1");q.add("page","2");assertThatThrownBy(()->CatalogQuery.parse(q)).isInstanceOf(com.mocgia.commerce.shared.api.ApiException.class);
    }
    @Test void rejectsMalformedSkuButPreservesSyntacticallyValidUnknownSelection() {
        var q=new LinkedMultiValueMap<String,String>();q.add("sku","unknown-sku");
        assertThat(CatalogQuery.detailSku("sofa-an",q)).isEqualTo("unknown-sku");
        q.add("sku","another");assertThatThrownBy(()->CatalogQuery.detailSku("sofa-an",q)).isInstanceOf(com.mocgia.commerce.shared.api.ApiException.class);
        assertThat(CatalogService.normalize("Ghế Đỏ")).isEqualTo("ghe do");
    }
}
