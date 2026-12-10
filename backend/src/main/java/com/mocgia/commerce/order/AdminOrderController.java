package com.mocgia.commerce.order;

import com.mocgia.commerce.identity.AuthController;
import com.mocgia.commerce.identity.AuthDtos;
import jakarta.servlet.http.HttpServletRequest;
import java.util.Map;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/orders")
public class AdminOrderController {
    private final AdminOrderService service;
    public AdminOrderController(AdminOrderService service) { this.service = service; }
    @GetMapping public AuthDtos.Envelope<AdminOrderDtos.Page> list(@AuthenticationPrincipal Jwt jwt,@RequestParam(required=false) String q,@RequestParam(required=false) String status,@RequestParam(required=false) String fulfillmentStatus,@RequestParam(defaultValue="0") int page,@RequestParam(defaultValue="20") int pageSize){return new AuthDtos.Envelope<>(service.list(jwt,q,status,fulfillmentStatus,page,pageSize));}
    @GetMapping("/{number}") public AuthDtos.Envelope<AdminOrderDtos.Detail> detail(@AuthenticationPrincipal Jwt jwt,@PathVariable String number){return new AuthDtos.Envelope<>(service.detail(jwt,number));}
    @PostMapping("/{number}/fulfillment") public AuthDtos.Envelope<AdminOrderDtos.Detail> fulfillment(@AuthenticationPrincipal Jwt jwt,@PathVariable String number,@RequestBody Map<String,Object> body,HttpServletRequest request){return new AuthDtos.Envelope<>(service.fulfillment(jwt,number,String.valueOf(body.get("status")),AuthController.correlation(request)));}
    @PostMapping("/{number}/cancel") public AuthDtos.Envelope<AdminOrderDtos.Detail> cancel(@AuthenticationPrincipal Jwt jwt,@PathVariable String number,HttpServletRequest request){return new AuthDtos.Envelope<>(service.cancel(jwt,number,AuthController.correlation(request)));}
    @PostMapping("/{number}/cod-reconciliation") public AuthDtos.Envelope<AdminOrderDtos.Detail> reconcile(@AuthenticationPrincipal Jwt jwt,@PathVariable String number,@RequestHeader("Idempotency-Key") String key,@RequestBody Map<String,Object> body,HttpServletRequest request){return new AuthDtos.Envelope<>(service.reconcileCod(jwt,number,body,key,AuthController.correlation(request)));}
}
