package com.mocgia.commerce.checkout;

import static org.assertj.core.api.Assertions.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.Instant;
import java.util.UUID;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.Test;

class CheckoutTokensTest {
    @Test void signedQuoteRejectsTamperedPayloadAndSignatureIsPurposeBound() {
        var json=new ObjectMapper().findAndRegisterModules();var tokens=new CheckoutTokens(new SecretKeySpec(new byte[32],"HmacSHA256"),json);
        var claims=new CheckoutDtos.QuoteClaims(UUID.randomUUID(),"scope","fingerprint",new CheckoutDtos.Shipping("Demo","0901234567","demo@example.test",new CheckoutDtos.Address("Line","Ward","Province")),Instant.now().plusSeconds(300));
        String quote=tokens.quote(claims);assertThat(tokens.quote(quote)).isEqualTo(claims);
        assertThatThrownBy(()->tokens.quote("A"+quote)).isInstanceOf(com.mocgia.commerce.shared.api.ApiException.class);
        assertThat(tokens.verifies("payment:1",tokens.sign("quote:1"))).isFalse();
    }
}
