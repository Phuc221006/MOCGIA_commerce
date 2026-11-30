package com.mocgia.commerce.checkout;

import com.fasterxml.jackson.annotation.JsonAnySetter;
import com.mocgia.commerce.shared.api.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;

public final class CheckoutDtos {
    private CheckoutDtos() {}
    public record Envelope<T>(T data) {}
    public record Address(@NotBlank @Size(max=250) String line1, @NotBlank @Size(max=120) String ward,
                          @NotBlank @Size(max=120) String province) {
        @JsonAnySetter public void unknown(String key,Object value) { invalid(); }
    }
    public record QuoteInput(@NotBlank @Size(max=120) String fullName,
            @NotBlank @Pattern(regexp="[+0-9() .-]{8,30}") String phone,
            @NotBlank @Email @Size(max=254) String email, @Valid Address address, UUID addressId) {
        @JsonAnySetter public void unknown(String key,Object value) { invalid(); }
    }
    public record CreateInput(@NotBlank @Size(max=20000) String quoteId,
            @NotBlank @Pattern(regexp="COD|SIMULATOR") String paymentMethod, @AssertTrue boolean termsAccepted) {
        @JsonAnySetter public void unknown(String key,Object value) { invalid(); }
    }
    public record Shipping(String fullName,String phone,String email,Address address) {}
    public record Item(UUID skuId,String skuCode,String productName,String variant,String imageUrl,int quantity,
                       String unitPrice,String subtotal) {}
    public record Quote(String quoteId,String cartFingerprint,List<Item> items,String subtotal,String shippingFee,
                        String total,String currency,Instant expiresAt,String shippingLabel) {}
    public record QuoteClaims(UUID cartId,String scope,String fingerprint,Shipping shipping,Instant expiresAt) {}
    public static void invalid() { throw new ApiException(HttpStatus.BAD_REQUEST,"INVALID_REQUEST","Thông tin gửi lên không hợp lệ."); }
}
