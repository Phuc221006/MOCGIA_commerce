package com.mocgia.commerce.identity;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import static com.mocgia.commerce.identity.AuthDtos.*;

@RestController
@RequestMapping("/api/v1/account")
public class AccountController {
    private final AuthService service;
    public AccountController(AuthService service) { this.service=service; }
    @GetMapping({"/profile","/me"})
    public Envelope<User> profile(@AuthenticationPrincipal Jwt jwt) { return new Envelope<>(service.profile(id(jwt))); }
    @PatchMapping("/profile")
    public Envelope<User> update(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ProfileUpdate input,HttpServletRequest request) {
        return new Envelope<>(service.updateProfile(id(jwt),input,AuthController.correlation(request)));
    }
    @GetMapping("/addresses")
    public Envelope<List<Address>> addresses(@AuthenticationPrincipal Jwt jwt) { return new Envelope<>(service.addresses(id(jwt))); }
    @PostMapping("/addresses") @ResponseStatus(HttpStatus.CREATED)
    public Envelope<Address> create(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody AddressInput input,HttpServletRequest request) {
        return new Envelope<>(service.saveAddress(id(jwt),null,input,AuthController.correlation(request)));
    }
    @PatchMapping("/addresses/{addressId}")
    public Envelope<Address> edit(@AuthenticationPrincipal Jwt jwt,@PathVariable UUID addressId,
            @Valid @RequestBody AddressInput input,HttpServletRequest request) {
        return new Envelope<>(service.saveAddress(id(jwt),addressId,input,AuthController.correlation(request)));
    }
    @DeleteMapping("/addresses/{addressId}")
    public Envelope<Message> delete(@AuthenticationPrincipal Jwt jwt,@PathVariable UUID addressId,HttpServletRequest request) {
        service.deleteAddress(id(jwt),addressId,AuthController.correlation(request));
        return new Envelope<>(new Message("Address deleted."));
    }
    private UUID id(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
