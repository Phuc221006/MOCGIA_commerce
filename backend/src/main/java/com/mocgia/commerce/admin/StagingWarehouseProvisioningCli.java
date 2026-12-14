package com.mocgia.commerce.admin;

import java.io.Console;
import java.util.Arrays;
import java.util.UUID;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnNotWebApplication;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

/** One-time, interactive staging staff provisioning. This runner has no HTTP mapping. */
@Component
@Profile("staging")
@ConditionalOnNotWebApplication
@ConditionalOnProperty(name = "mg023a.provision-warehouse.enabled", havingValue = "true")
public final class StagingWarehouseProvisioningCli implements CommandLineRunner {
    private final AdminAuthService service;
    private final ApplicationContext context;
    private final PasswordReader reader;
    private final String allowedDatabase;
    private final boolean exitAfter;

    public StagingWarehouseProvisioningCli(AdminAuthService service, ApplicationContext context,
            ObjectProvider<PasswordReader> readers, Environment environment) {
        this.service = service;
        this.context = context;
        this.reader = readers.getIfAvailable(ConsolePasswordReader::new);
        this.allowedDatabase = environment.getProperty("mg023a.provision-warehouse.database-name", "mocgia_staging");
        this.exitAfter = environment.getProperty("mg023a.provision-warehouse.exit", Boolean.class, true);
    }

    @Override
    public void run(String... ignored) {
        String email = "warehouse.qa@mocgia.local";
        System.out.println("Provision one WAREHOUSE QA account in the isolated staging database: " + email);
        String password = reader.read("New password: ");
        String confirmation = reader.read("Repeat password: ");
        try {
            if (!password.equals(confirmation)) throw new IllegalArgumentException("Passwords do not match.");
            AdminDtos.Staff staff = service.provisionStagingWarehouse(password, allowedDatabase,
                    "MG-023A-STAGING-WAREHOUSE-" + UUID.randomUUID());
            System.out.println("Provisioned " + staff.email() + " with role WAREHOUSE. Audit event recorded.");
        } finally {
            password = null;
            confirmation = null;
            if (exitAfter) SpringApplication.exit(context, () -> 0);
        }
    }

    public interface PasswordReader {
        String read(String prompt);
    }

    private static final class ConsolePasswordReader implements PasswordReader {
        @Override
        public String read(String prompt) {
            Console console = System.console();
            if (console == null) throw new IllegalStateException("Run provisioning from an interactive terminal; passwords are never accepted as arguments.");
            char[] value = console.readPassword(prompt);
            if (value == null) throw new IllegalStateException("Password input was cancelled.");
            try {
                return new String(value);
            } finally {
                Arrays.fill(value, '\0');
            }
        }
    }
}
