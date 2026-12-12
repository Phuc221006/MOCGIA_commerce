package com.mocgia.commerce.identity;

import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Service;

/** Sends production account emails; local/demo deliberately keeps development tokens in-process only. */
@Service
public final class EmailService {
    private final JavaMailSender sender;
    private final boolean enabled;
    private final String from;
    private final String baseUrl;

    public EmailService(ObjectProvider<JavaMailSender> sender,
            @Value("${app.mail.enabled:false}") boolean enabled,
            @Value("${app.mail.from:no-reply@mocgia.local}") String from,
            @Value("${app.public-base-url:http://localhost:3000}") String baseUrl) {
        this.sender = sender.getIfAvailable();
        this.enabled = enabled;
        this.from = from;
        this.baseUrl = baseUrl.replaceAll("/$", "");
    }

    public void sendVerification(String recipient, String token) {
        send(recipient, "Xác nhận email Mộc Gia", "Vui lòng xác nhận tài khoản: " + baseUrl + "/verify-email?token=" + token);
    }

    public void sendPasswordReset(String recipient, String token) {
        send(recipient, "Đặt lại mật khẩu Mộc Gia", "Vui lòng đặt lại mật khẩu: " + baseUrl + "/reset-password?token=" + token);
    }

    private void send(String recipient, String subject, String body) {
        if (!enabled || sender == null) throw new IllegalStateException("Email delivery is not configured.");
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(from);
        message.setTo(recipient);
        message.setSubject(subject);
        message.setText(new String(body.getBytes(StandardCharsets.UTF_8), StandardCharsets.UTF_8));
        sender.send(message);
    }
}
