package com.mocgia.commerce.admin;

import com.mocgia.commerce.identity.AuthController;
import com.mocgia.commerce.identity.AuthDtos;
import java.util.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.MediaType;
import org.springframework.core.io.Resource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.ResponseEntity;

@RestController @RequestMapping("/api/v1/admin")
public class AdminProductController {
    private final AdminProductService s; private final AdminMediaStorage mediaStorage; public AdminProductController(AdminProductService s,AdminMediaStorage mediaStorage){this.s=s;this.mediaStorage=mediaStorage;}
    @GetMapping("/categories") public AuthDtos.Envelope<?> categories(@AuthenticationPrincipal Jwt j,@RequestParam(name="q",required=false)String q,@RequestParam(name="search",required=false)String search,@RequestParam(defaultValue="false")boolean includeArchived){return new AuthDtos.Envelope<>(s.categories(j,q!=null?q:search,includeArchived));}
    @GetMapping("/categories/{id}") public AuthDtos.Envelope<?> category(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.category(j,id));}
    @PostMapping("/categories") @ResponseStatus(HttpStatus.CREATED) public AuthDtos.Envelope<?> createCategory(@AuthenticationPrincipal Jwt j,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.createCategory(j,in,AuthController.correlation(r)));}
    @PutMapping("/categories/{id}") public AuthDtos.Envelope<?> updateCategory(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.updateCategory(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/categories/{id}/reorder") public AuthDtos.Envelope<?> reorderCategory(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){s.reorderCategory(j,id,in,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","UPDATED"));}
    @PostMapping("/categories/{id}/archive") public AuthDtos.Envelope<?> archiveCategory(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.archiveCategory(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","ARCHIVED"));}
    @DeleteMapping("/categories/{id}") public AuthDtos.Envelope<?> deleteCategory(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.deleteCategory(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","DELETED"));}
    @GetMapping("/products") public AuthDtos.Envelope<?> products(@AuthenticationPrincipal Jwt j,@RequestParam(defaultValue="0")int page,@RequestParam(defaultValue="20")int pageSize,@RequestParam(name="q",required=false)String q,@RequestParam(name="search",required=false)String search,@RequestParam(defaultValue="")String status,@RequestParam(required=false)UUID categoryId){return new AuthDtos.Envelope<>(s.products(j,page,pageSize,q!=null?q:search,status,categoryId));}
    @GetMapping("/products/{id}") public AuthDtos.Envelope<?> product(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.product(j,id));}
    @PostMapping("/products") @ResponseStatus(HttpStatus.CREATED) public AuthDtos.Envelope<?> createProduct(@AuthenticationPrincipal Jwt j,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.createProduct(j,in,AuthController.correlation(r)));}
    @PutMapping("/products/{id}") public AuthDtos.Envelope<?> updateProduct(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.updateProduct(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/products/{id}/publish") public AuthDtos.Envelope<?> publish(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.publish(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","PUBLISHED"));}
    @GetMapping("/products/{id}/publish-readiness") public AuthDtos.Envelope<?> readiness(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.publishReadiness(j,id));}
    @PostMapping("/products/{id}/archive") public AuthDtos.Envelope<?> archive(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.archiveProduct(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","ARCHIVED"));}
    @DeleteMapping("/products/{id}") public AuthDtos.Envelope<?> deleteProduct(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.deleteProduct(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","DELETED"));}
    @GetMapping("/products/{id}/skus") public AuthDtos.Envelope<?> skus(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.skus(j,id));}
    @PostMapping("/products/{id}/skus") public AuthDtos.Envelope<?> createSku(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.createSku(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/skus/{id}/activate") public AuthDtos.Envelope<?> activate(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.skuStatus(j,id,"ACTIVE",AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","ACTIVE"));}
    @PutMapping("/skus/{id}") public AuthDtos.Envelope<?> updateSku(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.updateSku(j,id,in,AuthController.correlation(r)));}
    @PostMapping("/skus/{id}/discontinue") public AuthDtos.Envelope<?> discontinue(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.skuStatus(j,id,"DISCONTINUED",AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","DISCONTINUED"));}
    @GetMapping("/products/{id}/media") public AuthDtos.Envelope<?> media(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.media(j,id));}
    @PostMapping("/products/{id}/media") public AuthDtos.Envelope<?> addMedia(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.addMedia(j,id,in,AuthController.correlation(r)));}
    @PostMapping(value="/products/{id}/media",consumes=MediaType.MULTIPART_FORM_DATA_VALUE) @ResponseStatus(HttpStatus.CREATED) public AuthDtos.Envelope<?> uploadMedia(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestPart("file") MultipartFile file,@RequestParam String alt,@RequestParam(required=false) UUID skuId,HttpServletRequest r){return new AuthDtos.Envelope<>(s.addUploadedMedia(j,id,skuId,alt,mediaStorage.save(file),AuthController.correlation(r)));}
    @GetMapping("/media/assets/{filename:.+}") public ResponseEntity<Resource> asset(@PathVariable String filename){return ResponseEntity.ok().contentType(MediaType.parseMediaType(filename.endsWith(".png")?"image/png":filename.endsWith(".webp")?"image/webp":"image/jpeg")).body(new FileSystemResource(mediaStorage.path(filename)));}
    @PostMapping("/media/{id}/cover") public AuthDtos.Envelope<?> cover(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.coverMedia(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","COVER"));}
    @PostMapping("/media/{id}/reorder") public AuthDtos.Envelope<?> reorderMedia(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){s.reorderMedia(j,id,in,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","UPDATED"));}
    @PutMapping("/products/{id}/media/reorder") public AuthDtos.Envelope<?> reorderMediaList(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){Object value=in.get("orderedIds"); if(!(value instanceof List<?> list)) throw new com.mocgia.commerce.shared.api.ApiException(HttpStatus.BAD_REQUEST,"MEDIA_ORDER_INVALID","orderedIds is required."); List<UUID> ordered=list.stream().map(String::valueOf).map(UUID::fromString).toList(); s.reorderMediaList(j,id,ordered,AuthController.correlation(r)); return new AuthDtos.Envelope<>(s.media(j,id)); }
    @PutMapping("/media/{id}") public AuthDtos.Envelope<?> updateMedia(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.updateMedia(j,id,in,AuthController.correlation(r)));}
    @GetMapping("/attributes") public AuthDtos.Envelope<?> attributes(@AuthenticationPrincipal Jwt j){return new AuthDtos.Envelope<>(s.attributes(j));}
    @DeleteMapping("/media/{id}") public AuthDtos.Envelope<?> removeMedia(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,HttpServletRequest r){s.removeMedia(j,id,AuthController.correlation(r));return new AuthDtos.Envelope<>(Map.of("status","REMOVED"));}
    @GetMapping("/skus/{id}/prices") public AuthDtos.Envelope<?> prices(@AuthenticationPrincipal Jwt j,@PathVariable UUID id){return new AuthDtos.Envelope<>(s.prices(j,id));}
    @PostMapping("/skus/{id}/prices") public AuthDtos.Envelope<?> addPrice(@AuthenticationPrincipal Jwt j,@PathVariable UUID id,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(s.addPrice(j,id,in,AuthController.correlation(r)));}
}
