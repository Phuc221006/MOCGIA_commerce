package com.mocgia.commerce.admin;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.core.annotation.Order;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.NONE, properties = {
        "mg023a.provision-warehouse.enabled=true", "mg023a.provision-warehouse.exit=false"
})
@ActiveProfiles({"prod", "staging"})
@Import(StagingWarehouseProvisioningNoneIntegrationTest.StagingProvisioningTestConfig.class)
@EnabledIfEnvironmentVariable(named = "MG_TEST_PROD_DB_URL", matches = ".+")
class StagingWarehouseProvisioningNoneIntegrationTest {
    private static final String PASSWORD = "IsolatedWarehouse!2026";

    @Autowired JdbcTemplate jdbc;
    @Autowired PasswordEncoder encoder;
    @Autowired Environment environment;
    @Autowired AdminAuthService service;

    @DynamicPropertySource
    static void properties(DynamicPropertyRegistry r) {
        r.add("spring.datasource.url", () -> System.getenv("MG_TEST_PROD_DB_URL"));
        r.add("spring.datasource.username", () -> System.getenv("MG_TEST_DB_USERNAME"));
        r.add("spring.datasource.password", () -> System.getenv("MG_TEST_DB_PASSWORD"));
        r.add("spring.flyway.locations", () -> "classpath:db/migration/schema");
        r.add("auth.jwt-secret", () -> System.getenv("MG_TEST_JWT_SECRET"));
        r.add("auth.allowed-origins", () -> "https://shop.example.com");
        r.add("admin.media-storage-path", () -> java.nio.file.Path.of(System.getProperty("user.dir"), "target", "staging-provisioning-test-media").toAbsolutePath().toString());
        r.add("spring.mail.host", () -> "localhost");
        r.add("spring.mail.username", () -> "test");
        r.add("spring.mail.password", () -> "test");
        r.add("app.mail.enabled", () -> "false");
        r.add("app.mail.from", () -> "no-reply@example.com");
        r.add("app.public-base-url", () -> "https://shop.example.com");
        r.add("mg023a.provision-warehouse.database-name", StagingWarehouseProvisioningNoneIntegrationTest::databaseName);
    }

    @Test
    void nonWebRunnerCreatesOnlyAnAuditedWarehouseAccountWithEncodedPassword() {
        assertThat(environment.getActiveProfiles()).contains("prod", "staging").doesNotContain("local", "demo");
        String email = "warehouse.qa@mocgia.local";
        var users = jdbc.queryForList("select id,password_hash from app_user where email_normalized=?", email);
        assertThat(users).hasSize(1);
        var user = users.getFirst();
        var userId = (java.util.UUID) user.get("id");
        assertThat(encoder.matches(PASSWORD, (String) user.get("password_hash"))).isTrue();
        assertThat(jdbc.queryForList("select role_code from user_role where user_id=?", String.class, userId))
                .containsExactly("WAREHOUSE");
        assertThat(jdbc.queryForObject("select count(*) from staff_mfa where user_id=?", Integer.class, userId)).isZero();
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type='STAFF_PROVISIONED' and outcome='SUCCESS'", Integer.class, userId)).isEqualTo(1);
        assertThatThrownBy(() -> service.provisionStagingWarehouse(PASSWORD, databaseName(), "duplicate-attempt"))
                .isInstanceOf(IllegalStateException.class).hasMessageContaining("Refusing to alter an existing account");
        assertThat(jdbc.queryForObject("select count(*) from security_audit_event where user_id=? and event_type='STAFF_PROVISIONED'", Integer.class, userId)).isEqualTo(1);
    }

    private static String databaseName() {
        String url = System.getenv("MG_TEST_PROD_DB_URL");
        return url.substring(url.lastIndexOf('/') + 1);
    }

    @TestConfiguration(proxyBeanMethods = false)
    static class StagingProvisioningTestConfig {
        @Bean
        @Order(0)
        ApplicationRunner createStagingAdminFixture(AdminAuthService service, JdbcTemplate jdbc) {
            return args -> {
                int activeAdmins = jdbc.queryForObject("select count(*) from app_user u join user_role r on r.user_id=u.id where r.role_code='ADMIN' and u.status='ACTIVE'", Integer.class);
                if (activeAdmins == 0) {
                    service.bootstrap(new AdminDtos.Bootstrap("Isolated Staging Admin", "admin.qa@mocgia.local",
                            "IsolatedAdminPass!2026", "ADMIN"), "test-bootstrap-token", "test-bootstrap-token", "MG-023A-TEST-ADMIN");
                }
            };
        }

        @Bean
        StagingWarehouseProvisioningCli.PasswordReader stagingProvisioningPasswordReader() {
            return prompt -> PASSWORD;
        }
    }
}
