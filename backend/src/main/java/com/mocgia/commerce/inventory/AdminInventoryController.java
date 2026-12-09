package com.mocgia.commerce.inventory;

import com.mocgia.commerce.identity.AuthController;
import com.mocgia.commerce.identity.AuthDtos;
import java.util.*;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/inventory")
public class AdminInventoryController {
    private final AdminInventoryService service;
    public AdminInventoryController(AdminInventoryService service) { this.service = service; }
    @GetMapping("/balances") public AuthDtos.Envelope<?> balances(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) UUID warehouseId,@RequestParam(required=false) UUID skuId,@RequestParam(defaultValue="false") boolean lowStock,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int pageSize){return new AuthDtos.Envelope<>(service.balances(jwt,warehouseId,skuId,lowStock,page,pageSize));}
    @GetMapping("/summary") public AuthDtos.Envelope<?> summary(@AuthenticationPrincipal Jwt jwt){return new AuthDtos.Envelope<>(service.summary(jwt));}
    @GetMapping("/transactions") public AuthDtos.Envelope<?> transactions(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) UUID warehouseId,@RequestParam(required=false) UUID skuId,@RequestParam(defaultValue="50") int limit){return new AuthDtos.Envelope<>(service.transactions(jwt,warehouseId,skuId,limit));}
    @GetMapping("/adjustments") public AuthDtos.Envelope<?> adjustments(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) String status,@RequestParam(defaultValue="50") int limit){return new AuthDtos.Envelope<>(service.adjustments(jwt,status,limit));}
    @PostMapping("/receipts") @ResponseStatus(HttpStatus.CREATED) public AuthDtos.Envelope<?> receive(@AuthenticationPrincipal Jwt jwt,@RequestHeader("Idempotency-Key") String key,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(service.receive(jwt,in,AuthController.correlation(r),key));}
    @PostMapping("/issues") public AuthDtos.Envelope<?> issue(@AuthenticationPrincipal Jwt jwt,@RequestHeader("Idempotency-Key") String key,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(service.issue(jwt,in,AuthController.correlation(r),key));}
    @PostMapping("/adjustments") @ResponseStatus(HttpStatus.CREATED) public AuthDtos.Envelope<?> adjustment(@AuthenticationPrincipal Jwt jwt,@RequestHeader("Idempotency-Key") String key,@RequestBody Map<String,Object> in,HttpServletRequest r){return new AuthDtos.Envelope<>(service.requestAdjustment(jwt,in,AuthController.correlation(r),key));}
    @PostMapping("/adjustments/{id}/approve") public AuthDtos.Envelope<?> approve(@AuthenticationPrincipal Jwt jwt,@PathVariable UUID id,HttpServletRequest r){return new AuthDtos.Envelope<>(service.approve(jwt,id,AuthController.correlation(r)));}
    @PostMapping("/adjustments/{id}/reject") public AuthDtos.Envelope<?> reject(@AuthenticationPrincipal Jwt jwt,@PathVariable UUID id,HttpServletRequest r){return new AuthDtos.Envelope<>(service.reject(jwt,id,AuthController.correlation(r)));}
}
