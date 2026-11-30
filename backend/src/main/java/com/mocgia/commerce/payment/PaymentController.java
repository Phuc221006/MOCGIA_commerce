package com.mocgia.commerce.payment;

import com.mocgia.commerce.checkout.CheckoutDtos.Envelope;
import com.mocgia.commerce.identity.AuthRateLimit;
import com.mocgia.commerce.order.OrderDtos.Order;
import jakarta.servlet.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import static com.mocgia.commerce.checkout.CheckoutController.user;

@RestController
@RequestMapping("/api/v1/orders/{number}/payments")
public class PaymentController {
    private final PaymentService payments;private final AuthRateLimit limits;
    public PaymentController(PaymentService payments,AuthRateLimit limits){this.payments=payments;this.limits=limits;}
    @PostMapping public Envelope<Order> retry(@AuthenticationPrincipal Jwt jwt,@PathVariable String number,
            @RequestHeader(value="X-Guest-Order-Token",required=false) String guest,
            @RequestHeader(value="Idempotency-Key",required=false) String key,HttpServletRequest request,HttpServletResponse response) {
        response.setHeader("Cache-Control","no-store");limits.check("PAYMENT:"+request.getRemoteAddr(),60);
        return new Envelope<>(payments.retry(number,user(jwt),guest,key));
    }
}
