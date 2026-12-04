package com.mocgia.commerce.admin;

import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import javax.crypto.Mac;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Component;

@Component
public final class MfaCrypto {
    private static final String ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    private final SecureRandom random = new SecureRandom();
    private final SecretKeySpec encryptionKey;

    public MfaCrypto(SecretKey jwtKey) {
        try {
            this.encryptionKey = new SecretKeySpec(MessageDigest.getInstance("SHA-256").digest(jwtKey.getEncoded()), "AES");
        } catch (Exception failure) {
            throw new IllegalStateException("Unable to derive MFA encryption key", failure);
        }
    }

    public String newSecret() {
        byte[] bytes = new byte[20];
        random.nextBytes(bytes);
        return base32(bytes);
    }

    public String encrypt(String plain) {
        try {
            byte[] iv = new byte[12];
            random.nextBytes(iv);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.ENCRYPT_MODE, encryptionKey, new GCMParameterSpec(128, iv));
            byte[] encrypted = cipher.doFinal(plain.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(ByteBuffer.allocate(iv.length + encrypted.length).put(iv).put(encrypted).array());
        } catch (Exception failure) {
            throw new IllegalStateException("Unable to encrypt MFA secret", failure);
        }
    }

    public String decrypt(String encoded) {
        try {
            byte[] value = Base64.getDecoder().decode(encoded);
            byte[] iv = java.util.Arrays.copyOfRange(value, 0, 12);
            byte[] encrypted = java.util.Arrays.copyOfRange(value, 12, value.length);
            Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
            cipher.init(Cipher.DECRYPT_MODE, encryptionKey, new GCMParameterSpec(128, iv));
            return new String(cipher.doFinal(encrypted), StandardCharsets.UTF_8);
        } catch (Exception failure) {
            throw new IllegalStateException("Unable to decrypt MFA secret", failure);
        }
    }

    public boolean verify(String secret, String code, long nowStep, long lastStep) {
        if (code == null || !code.matches("\\d{6}")) return false;
        for (long step = Math.max(0, nowStep - 1); step <= nowStep + 1; step++) {
            if (step <= lastStep) continue;
            if (totp(secret, step).equals(code)) return true;
        }
        return false;
    }

    public long step() { return Instant.now().getEpochSecond() / 30; }

    public String totp(String secret, long step) {
        try {
            byte[] key = decodeBase32(secret);
            byte[] counter = ByteBuffer.allocate(8).putLong(step).array();
            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new javax.crypto.spec.SecretKeySpec(key, "HmacSHA1"));
            byte[] hash = mac.doFinal(counter);
            int offset = hash[hash.length - 1] & 0x0f;
            int binary = ((hash[offset] & 0x7f) << 24) | ((hash[offset + 1] & 0xff) << 16)
                    | ((hash[offset + 2] & 0xff) << 8) | (hash[offset + 3] & 0xff);
            return String.format("%06d", binary % 1_000_000);
        } catch (Exception failure) {
            throw new IllegalStateException("Unable to calculate TOTP", failure);
        }
    }

    public String otpauth(String email, String secret) {
        return "otpauth://totp/MocGia:" + java.net.URLEncoder.encode(email, StandardCharsets.UTF_8)
                + "?secret=" + secret + "&issuer=MocGia&algorithm=SHA1&digits=6&period=30";
    }

    private static String base32(byte[] bytes) {
        StringBuilder result = new StringBuilder();
        int buffer = 0, bits = 0;
        for (byte value : bytes) {
            buffer = (buffer << 8) | (value & 0xff); bits += 8;
            while (bits >= 5) { result.append(ALPHABET.charAt((buffer >> (bits - 5)) & 31)); bits -= 5; }
        }
        if (bits > 0) result.append(ALPHABET.charAt((buffer << (5 - bits)) & 31));
        return result.toString();
    }

    private static byte[] decodeBase32(String value) {
        String normalized = value.replace("=", "").toUpperCase(java.util.Locale.ROOT);
        java.io.ByteArrayOutputStream result = new java.io.ByteArrayOutputStream();
        int buffer = 0, bits = 0;
        for (char character : normalized.toCharArray()) {
            int index = ALPHABET.indexOf(character);
            if (index < 0) throw new IllegalArgumentException("Invalid TOTP secret");
            buffer = (buffer << 5) | index; bits += 5;
            if (bits >= 8) { result.write((buffer >> (bits - 8)) & 0xff); bits -= 8; }
        }
        return result.toByteArray();
    }
}
