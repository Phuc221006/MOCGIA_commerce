package com.mocgia.commerce.checkout;

import com.mocgia.commerce.identity.AuthRateLimit;
import jakarta.servlet.http.*;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import static com.mocgia.commerce.checkout.CheckoutDtos.*;

@RestController
@RequestMapping("/api/v1/checkout")
public class CheckoutController {
    private final CheckoutService service;private final AuthRateLimit limits;
    public CheckoutController(CheckoutService service,AuthRateLimit limits){this.service=service;this.limits=limits;}
    @PostMapping("/quote") public Envelope<Quote> quote(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody QuoteInput input,HttpServletRequest request,HttpServletResponse response) {
        response.setHeader("Cache-Control","no-store");limits.check("CHECKOUT:"+request.getRemoteAddr(),60);
        return new Envelope<>(service.quote(user(jwt),guest(request),input));
    }
    public static UUID user(Jwt jwt){return jwt==null?null:UUID.fromString(jwt.getSubject());}
    public static String guest(HttpServletRequest request){if(request.getCookies()!=null)for(Cookie cookie:request.getCookies())if(cookie.getName().equals("MG_CART"))return cookie.getValue();return null;}
}
