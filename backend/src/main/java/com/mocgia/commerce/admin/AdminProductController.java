package com.mocgia.commerce.admin;

import com.mocgia.commerce.identity.AuthController;
import com.mocgia.commerce.identity.AuthDtos;
import java.util.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController @RequestMapping("/api/v1/admin")
public class AdminProductController {
    private final AdminProductService s; public AdminProductController(AdminProductService s){this.s=s;}
    @GetMapping("/categories") public AuthDtos.Envelope<?> categories(@AuthenticationPrincipal Jwt j,@RequestParam(defaultValue="")String search,@RequestParam(defaultValue="false")boolean includeArchived){return new AuthDtos.Envelope<>(s.categories(j,search,includeArchived));}
    @GetMapping("/categories/{id}") public AuthDtos.Envelope<?> category(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.category(j,id));}
    @PostMapping("/categories") @ResponseStatus(HttpStatus.CREATED) public AuthDtos.Envelope<?> createCategory(@AuthenticationPrincipal Jwt j,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.createCategory(j,in,AuthController.correlation(r)));}
    @PutMapping("/categories/{id}") public AuthDtos.Envelope<?> updateCategory(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.updateCategory(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/categories/{id}/reorder") public AuthDtos.Envelope<?> reorderCategory(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){s.reorderCategory(j,id,in,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","UPDATED"));}
    @PostMapping("/categories/{id}/archive") public AuthDtos.Envelope<?> archiveCategory(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.archiveCategory(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","ARCHIVED"));}
    @GetMapping("/products") public AuthDtos.Envelope<?> products(@AuthenticationPrincipal Jwt j,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="20")int pageSize,@RequestParam(defaultValue="")String search,@RequestParam(defaultValue="")String status){return new AuthDtos.Envelope<>(s.products(j,page,pageSize,search,status));}
    @GetMapping("/products/{id}") public AuthDtos.Envelope<?> product(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.product(j,id));}
    @PostMapping("/products") @ResponseStatus(HttpStatus.CREATED) public AuthDtos.Envelope<?> createProduct(@AuthenticationPrincipal Jwt j,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.createProduct(j,in,AuthController.correlation(r)));}
    @PutMapping("/products/{id}") public AuthDtos.Envelope<?> updateProduct(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.updateProduct(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/products/{id}/publish") public AuthDtos.Envelope<?> publish(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.publish(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","PUBLISHED"));}
    @PostMapping("/products/{id}/archive") public AuthDtos.Envelope<?> archive(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.archiveProduct(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","ARCHIVED"));}
    @GetMapping("/products/{id}/skus") public AuthDtos.Envelope<?> skus(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.skus(j,id));}
    @PostMapping("/products/{id}/skus") public AuthDtos.Envelope<?> createSku(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.createSku(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/skus/{id}/activate") public AuthDtos.Envelope<?> activate(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.skuStatus(j,id,"ACTIVE",AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","ACTIVE"));}
    @PutMapping("/skus/{id}") public AuthDtos.Envelope<?> updateSku(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.updateSku(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/skus/{id}/discontinue") public AuthDtos.Envelope<?> discontinue(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.skuStatus(j,id,"DISCONTINUED",AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","DISCONTINUED"));}
    @GetMapping("/products/{id}/media") public AuthDtos.Envelope<?> media(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.media(j,id));}
    @PostMapping("/products/{id}/media") public AuthDtos.Envelope<?> addMedia(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.addMedia(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/media/{id}/cover") public AuthDtos.Envelope<?> cover(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.coverMedia(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","COVER"));}
    @PostMapping("/media/{id}/reorder") public AuthDtos.Envelope<?> reorderMedia(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){s.reorderMedia(j,id,in,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","UPDATED"));}
    @DeleteMapping("/media/{id}") public AuthDtos.Envelope<?> removeMedia(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.removeMedia(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","REMOVED"));}
    @GetMapping("/skus/{id}/prices") public AuthDtos.Envelope<?> prices(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.prices(j,id));}
    @PostMapping("/skus/{id}/prices") public AuthDtos.Envelope<?> addPrice(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.addPrice(j,id,in,AuthController.correlation(r)));}
}
