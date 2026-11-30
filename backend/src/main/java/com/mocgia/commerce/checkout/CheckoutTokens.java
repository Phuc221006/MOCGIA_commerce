package com.mocgia.commerce.checkout;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.mocgia.commerce.shared.api.ApiException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class CheckoutTokens {
    private final SecretKey key;
    private final ObjectMapper json;
    public CheckoutTokens(SecretKey key,ObjectMapper json) { this.key=key;this.json=json; }
    public String sign(String value) {
        try { Mac mac=Mac.getInstance("HmacSHA256");mac.init(key);
            return Base64.getUrlEncoder().withoutPadding().encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch(java.security.GeneralSecurityException e) { throw new IllegalStateException(e); }
    }
    public boolean verifies(String value,String signature) {
        return signature!=null && MessageDigest.isEqual(sign(value).getBytes(StandardCharsets.US_ASCII),signature.getBytes(StandardCharsets.US_ASCII));
    }
    public String quote(CheckoutDtos.QuoteClaims claims) {
        try {String payload=Base64.getUrlEncoder().withoutPadding().encodeToString(json.writeValueAsBytes(claims));
            return payload+"."+sign("quote:"+payload);
        } catch(java.io.IOException e) {throw new IllegalStateException(e);}
    }
    public CheckoutDtos.QuoteClaims quote(String token) {
        try {String[] parts=token.split("\\.",-1);
            if(parts.length!=2||!verifies("quote:"+parts[0],parts[1]))throw new IllegalArgumentException();
            return json.readValue(Base64.getUrlDecoder().decode(parts[0]),CheckoutDtos.QuoteClaims.class);
        } catch(java.io.IOException|IllegalArgumentException e) {
            throw new ApiException(HttpStatus.CONFLICT,"QUOTE_INVALID","Báo giá không hợp lệ. Vui lòng xác nhận lại.");
        }
    }
}
