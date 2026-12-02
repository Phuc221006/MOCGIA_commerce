package com.mocgia.commerce.payment;

import com.mocgia.commerce.checkout.CheckoutDtos.Envelope;
import com.mocgia.commerce.identity.AuthRateLimit;
import com.mocgia.commerce.order.OrderDtos.Order;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.context.annotation.Profile;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import static com.mocgia.commerce.checkout.CheckoutController.user;

@RestController
@Profile({"qa","demo"})
@RequestMapping("/api/v1/demo/payments")
public class DemoPaymentController {
    private final PaymentService payments;private final AuthRateLimit limits;
    public DemoPaymentController(PaymentService payments,AuthRateLimit limits){this.payments=payments;this.limits=limits;}
    @PostMapping("/{attemptId}/events") public Envelope<Order> event(@AuthenticationPrincipal Jwt jwt,@PathVariable UUID attemptId,
            @RequestHeader(value="X-Guest-Order-Token",required=false) String guest,@Valid @RequestBody PaymentService.EventInput input,
            HttpServletRequest request,HttpServletResponse response) {
        response.setHeader("Cache-Control","no-store");limits.check("PAYMENT:"+request.getRemoteAddr(),60);
        return new Envelope<>(payments.event(attemptId,user(jwt),guest,input));
    }
}
