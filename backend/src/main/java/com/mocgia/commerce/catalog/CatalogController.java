package com.mocgia.commerce.catalog;

import com.mocgia.commerce.catalog.CatalogDtos.*;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.util.MultiValueMap;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/products")
public class CatalogController {
    private final CatalogService service;
    public CatalogController(CatalogService service) {this.service=service;}
    @GetMapping
    public ResponseEntity<Envelope<Listing>> list(@RequestParam MultiValueMap<String,String> query) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.list(query));
    }
    @GetMapping("/{slug}")
    public ResponseEntity<Envelope<Detail>> detail(@PathVariable String slug,@RequestParam MultiValueMap<String,String> query) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.detail(slug,query));
    }
}
