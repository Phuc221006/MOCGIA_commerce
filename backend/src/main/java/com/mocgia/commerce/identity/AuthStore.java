package com.mocgia.commerce.identity;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AuthStore {
    private final JdbcTemplate jdbc;
    public AuthStore(JdbcTemplate jdbc) { this.jdbc = jdbc; }
    /**
     * Exposes the template through a method so callers never read the field directly from a
     * persistence-exception-translation proxy, whose inherited field would be null.
     */
    JdbcTemplate jdbc() { return jdbc; }
    public record Account(UUID id, String email, String hash, boolean verified, String status, long version,
            String name, String phone, java.time.LocalDate birthDate, int failed, Instant lockedUntil) {}
    private Account account(ResultSet rs, int row) throws SQLException {
        var locked = rs.getTimestamp("locked_until");
        return new Account(rs.getObject("id", UUID.class), rs.getString("email"), rs.getString("password_hash"),
                rs.getBoolean("email_verified"), rs.getString("status"), rs.getLong("session_version"), rs.getString("full_name"),
                rs.getString("phone"), rs.getObject("birth_date", java.time.LocalDate.class), rs.getInt("failed_login_attempts"),
                locked == null ? null : locked.toInstant());
    }
    Account byEmail(String email, boolean lock) {
        return jdbc.query("select * from app_user where email_normalized=?" + (lock ? " for update" : ""), this::account,
                email.strip().toLowerCase(java.util.Locale.ROOT)).stream().findFirst().orElse(null);
    }
    Account byId(UUID id, boolean lock) {
        return jdbc.query("select * from app_user where id=?" + (lock ? " for update" : ""), this::account, id).stream().findFirst().orElse(null);
    }
    AuthDtos.User user(Account a) {
        List<String> roles = jdbc.queryForList("select role_code from user_role where user_id=? order by role_code", String.class, a.id());
        return new AuthDtos.User(a.id(), a.email(), a.verified(), a.name(), a.phone(), a.birthDate(), roles);
    }
    void audit(UUID user, String type, String outcome, String correlation) {
        jdbc.update("insert into security_audit_event(id,user_id,event_type,outcome,correlation_id) values (?,?,?,?,?)",
                UUID.randomUUID(), user, type, outcome, correlation);
    }
    boolean activeSession(UUID user, UUID family, long version) {
        return Boolean.TRUE.equals(jdbc.queryForObject("select exists(select 1 from app_user u join refresh_token t on t.user_id=u.id "
                + "where u.id=? and u.status='ACTIVE' and u.email_verified and u.session_version=? and t.family_id=? "
                + "and t.revoked_at is null and t.expires_at>now())", Boolean.class, user, version, family));
    }
    AuthDtos.Address address(ResultSet rs, int row) throws SQLException {
        return new AuthDtos.Address(rs.getObject("id",UUID.class),rs.getString("label"),rs.getString("recipient_name"),
                rs.getString("phone"),rs.getString("line1"),rs.getString("line2"),rs.getString("ward"),rs.getString("district"),
                rs.getString("province"),rs.getString("postal_code"),rs.getBoolean("is_default"));
    }
}
