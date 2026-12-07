package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;

import com.mocgia.commerce.MocGiaCommerceApplication;
import java.util.Iterator;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;

@SpringBootTest(classes = MocGiaCommerceApplication.class, webEnvironment = WebEnvironment.NONE,
        properties = {"spring.main.web-application-type=none", "mg018f.provision-staff=true", "mg018f.provision-staff.exit=false"})
@ActiveProfiles({"local", "demo"})
@Import(QaStaffProvisioningNoneIntegrationTest.Passwords.class)
@EnabledIfEnvironmentVariable(named = "MG_TEST_DB_URL", matches = ".+")
class QaStaffProvisioningNoneIntegrationTest {
    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;

    @DynamicPropertySource
    static void database(DynamicPropertyRegistry registry) {
        registry.add("spring.datasource.url", () -> System.getenv("MG_TEST_DB_URL"));
        registry.add("spring.datasource.username", () -> System.getenv("MG_TEST_DB_USERNAME"));
        registry.add("spring.datasource.password", () -> System.getenv("MG_TEST_DB_PASSWORD"));
        registry.add("spring.flyway.locations", () -> "classpath:db/migration/schema,classpath:db/migration/demo");
        registry.add("auth.jwt-secret", () -> System.getenv("MG_TEST_JWT_SECRET"));
    }

    @Test
    void noneContextProvisionsBcryptRolesAuditAndLeavesMfaUnenrolled() {
        assertThat(jdbc.queryForObject("select count(*) from app_user where email_normalized in ('owner@mocgia.local','operations@mocgia.local')", Integer.class)).isEqualTo(2);
        assertThat(jdbc.queryForObject("select count(*) from user_role where user_id in (select id from app_user where email_normalized in ('owner@mocgia.local','operations@mocgia.local'))", Integer.class)).isEqualTo(2);
        assertThat(jdbc.queryForObject("select count(*) from staff_mfa where user_id in (select id from app_user where email_normalized in ('owner@mocgia.local','operations@mocgia.local'))", Integer.class)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where event_type='STAFF_PROVISIONED' and user_id in (select id from app_user where email_normalized in ('owner@mocgia.local','operations@mocgia.local'))", Integer.class)).isEqualTo(2);
        String ownerHash = jdbc.queryForObject("select password_hash from app_user where email_normalized='owner@mocgia.local'", String.class);
        String operationsHash = jdbc.queryForObject("select password_hash from app_user where email_normalized='operations@mocgia.local'", String.class);
        assertThat(encoder.matches(System.getenv("MG_TEST_OWNER_PASSWORD"), ownerHash)).isTrue();
        assertThat(encoder.matches(System.getenv("MG_TEST_OPERATIONS_PASSWORD"), operationsHash)).isTrue();
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class Passwords {
        @Bean QaStaffProvisioningCli.PasswordReader passwordReader() {
            Iterator<String> values = List.of(System.getenv("MG_TEST_OWNER_PASSWORD"), System.getenv("MG_TEST_OWNER_PASSWORD"),
                    System.getenv("MG_TEST_OPERATIONS_PASSWORD"), System.getenv("MG_TEST_OPERATIONS_PASSWORD")).iterator();
            return prompt -> values.next();
        }
    }
}
