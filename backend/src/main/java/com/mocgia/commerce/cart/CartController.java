package com.mocgia.commerce.cart;

import com.fasterxml.jackson.databind.JsonNode;
import com.mocgia.commerce.identity.AuthRateLimit;
import com.mocgia.commerce.shared.api.ApiException;
import jakarta.servlet.http.*;
import java.time.Duration;
import java.util.*;
import org.springframework.core.env.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import static com.mocgia.commerce.cart.CartDtos.*;

@RestController
@RequestMapping("/api/v1/cart")
public class CartController {
    private final CartService service;private final AuthRateLimit limits;private final boolean secure;
    public CartController(CartService service,AuthRateLimit limits,Environment environment){this.service=service;this.limits=limits;secure=!environment.acceptsProfiles(Profiles.of("local"));}
    @GetMapping public Envelope<Cart> get(@AuthenticationPrincipal Jwt jwt,HttpServletRequest request,HttpServletResponse response){return respond(service.get(user(jwt),token(request)),response);}
    @PostMapping("/items") public Envelope<Cart> add(@AuthenticationPrincipal Jwt jwt,@RequestBody JsonNode body,HttpServletRequest request,HttpServletResponse response){
        rate(request);fields(body,Set.of("skuId","quantity"));UUID sku=uuid(body.path("skuId").asText());return respond(service.add(user(jwt),token(request),sku,quantity(body)),response);
    }
    @PatchMapping("/items/{id}") public Envelope<Cart> update(@AuthenticationPrincipal Jwt jwt,@PathVariable UUID id,@RequestBody JsonNode body,HttpServletRequest request,HttpServletResponse response){rate(request);fields(body,Set.of("quantity"));return respond(service.update(user(jwt),token(request),id,quantity(body)),response);}
    @DeleteMapping("/items/{id}") public Envelope<Cart> remove(@AuthenticationPrincipal Jwt jwt,@PathVariable UUID id,HttpServletRequest request,HttpServletResponse response){rate(request);return respond(service.remove(user(jwt),token(request),id),response);}
    @DeleteMapping public Envelope<Cart> clear(@AuthenticationPrincipal Jwt jwt,HttpServletRequest request,HttpServletResponse response){rate(request);return respond(service.clear(user(jwt),token(request)),response);}
    @PostMapping("/merge") public Envelope<Cart> merge(@AuthenticationPrincipal Jwt jwt,HttpServletRequest request,HttpServletResponse response){rate(request);return respond(service.merge(user(jwt),token(request)),response);}
    private void rate(HttpServletRequest request){limits.check("CART_MUTATION:"+request.getRemoteAddr(),60);}
    private UUID user(Jwt jwt){return jwt==null?null:UUID.fromString(jwt.getSubject());}
    private String token(HttpServletRequest request){if(request.getCookies()!=null)for(Cookie c:request.getCookies())if(c.getName().equals("MG_CART"))return c.getValue();return null;}
    private Envelope<Cart> respond(Result result,HttpServletResponse response){
        response.setHeader("Cache-Control","no-store");if(result.newGuestToken()!=null||result.clearGuestToken()){String value=result.clearGuestToken()?"":result.newGuestToken();response.addHeader("Set-Cookie",ResponseCookie.from("MG_CART",value).httpOnly(true).secure(secure).sameSite("Lax").path("/api/v1").maxAge(result.clearGuestToken()?Duration.ZERO:Duration.ofDays(14)).build().toString());response.addHeader("Set-Cookie",ResponseCookie.from("MG_CART","").httpOnly(true).secure(secure).sameSite("Lax").path("/api/v1/cart").maxAge(Duration.ZERO).build().toString());}return new Envelope<>(result.cart());
    }
    private void fields(JsonNode body,Set<String> allowed){if(!body.isObject())throw invalid();body.fieldNames().forEachRemaining(k->{if(!allowed.contains(k))throw invalid();});}
    private int quantity(JsonNode body){JsonNode n=body.path("quantity");if(!n.isIntegralNumber()||!n.canConvertToInt())throw invalid();return n.intValue();}
    private UUID uuid(String value){try{return UUID.fromString(value);}catch(IllegalArgumentException e){throw invalid();}}
    private ApiException invalid(){return new ApiException(HttpStatus.BAD_REQUEST,"INVALID_CART_REQUEST","Chỉ gửi mã SKU và số lượng nguyên hợp lệ.");}
}
