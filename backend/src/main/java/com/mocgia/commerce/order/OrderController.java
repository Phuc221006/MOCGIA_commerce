package com.mocgia.commerce.order;

import com.mocgia.commerce.checkout.CheckoutService;
import com.mocgia.commerce.identity.AuthRateLimit;
import com.mocgia.commerce.shared.api.ApiException;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import static com.mocgia.commerce.checkout.CheckoutController.*;
import static com.mocgia.commerce.checkout.CheckoutDtos.*;
import static com.mocgia.commerce.order.OrderDtos.*;

@RestController
@RequestMapping("/api/v1/orders")
public class OrderController {
    private final CheckoutService checkout;private final OrderService orders;private final AuthRateLimit limits;private final boolean production;
    public OrderController(CheckoutService checkout,OrderService orders,AuthRateLimit limits,Environment environment){this.checkout=checkout;this.orders=orders;this.limits=limits;this.production=environment.acceptsProfiles(Profiles.of("prod"));}
    @PostMapping public ResponseEntity<Envelope<Order>> create(@AuthenticationPrincipal Jwt jwt,@RequestHeader(value="Idempotency-Key",required=false) String key,
            @Valid @RequestBody CreateInput input,HttpServletRequest request,HttpServletResponse response) {
        response.setHeader("Cache-Control","no-store");limits.check("CHECKOUT:"+request.getRemoteAddr(),60);
        if (production && "SIMULATOR".equals(input.paymentMethod())) throw new ApiException(HttpStatus.BAD_REQUEST,"PAYMENT_METHOD_UNAVAILABLE","Payment simulator is unavailable.");
        Created created=checkout.create(user(jwt),guest(request),key,input);return ResponseEntity.status(created.replay()?200:201).body(new Envelope<>(created.order()));
    }
    @GetMapping("/{number}") public Envelope<Order> get(@AuthenticationPrincipal Jwt jwt,@PathVariable String number,
            @RequestHeader(value="X-Guest-Order-Token",required=false) String guest,HttpServletRequest request,HttpServletResponse response) {
        limits.check("ORDER_LOOKUP:"+request.getRemoteAddr(),30);
        response.setHeader("Cache-Control","no-store");return new Envelope<>(orders.get(number,user(jwt),guest));
    }
    @GetMapping public Envelope<History> history(@AuthenticationPrincipal Jwt jwt,@RequestParam(defaultValue="1") int page,
            @RequestParam(defaultValue="20") int size,HttpServletResponse response) {
        response.setHeader("Cache-Control","no-store");return new Envelope<>(orders.history(user(jwt),page,size));
    }
}
