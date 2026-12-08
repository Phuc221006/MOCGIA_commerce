package com.mocgia.commerce.admin;

import java.io.Console;
import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ApplicationContext;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.stereotype.Component;

/** Interactive local/demo provisioning; disabled outside local/demo and never mapped to HTTP. */
@Component
@Profile({"local", "demo"})
@ConditionalOnProperty(name = "mg018f.provision-staff", havingValue = "true")
public final class QaStaffProvisioningCli implements CommandLineRunner {
    private final AdminAuthService service;
    private final ApplicationContext context;
    private final PasswordReader reader;
    private final boolean exitAfter;

    public QaStaffProvisioningCli(AdminAuthService service, ApplicationContext context, ObjectProvider<PasswordReader> readers,
            Environment environment) {
        this.service = service;
        this.context = context;
        this.reader = readers.getIfAvailable(ConsolePasswordReader::new);
        this.exitAfter = Boolean.parseBoolean(environment.getProperty("mg018f.provision-staff.exit", "true"));
    }

    @Override
    public void run(String... ignored) {
        System.out.println("MG-018F QA provisioning: creates only the two approved local QA staff accounts.");
        String ownerPassword = reader.read("Password for owner@mocgia.local: ");
        String ownerAgain = reader.read("Repeat password for owner@mocgia.local: ");
        if (!ownerPassword.equals(ownerAgain)) throw new IllegalArgumentException("Passwords do not match.");
        String operationsPassword = reader.read("Password for operations@mocgia.local: ");
        String operationsAgain = reader.read("Repeat password for operations@mocgia.local: ");
        if (!operationsPassword.equals(operationsAgain)) throw new IllegalArgumentException("Passwords do not match.");
        try {
            var created = service.provisionQaStaff(List.of(
                    new AdminAuthService.QaStaff("owner@mocgia.local", "PO Owner QA", "ADMIN", ownerPassword),
                    new AdminAuthService.QaStaff("operations@mocgia.local", "PO Operations QA", "OPERATIONS", operationsPassword)),
                    "MG-018F-ACCESS-002");
            created.forEach(staff -> System.out.println("Provisioned " + staff.email() + " as " + String.join(",", staff.roles()) + "; MFA enrollment required on first login."));
        } finally {
            ownerPassword = null;
            ownerAgain = null;
            operationsPassword = null;
            operationsAgain = null;
            if (exitAfter) SpringApplication.exit(context, () -> 0);
        }
    }

    public interface PasswordReader { String read(String prompt); }

    private static final class ConsolePasswordReader implements PasswordReader {
        @Override public String read(String prompt) {
        Console console = System.console();
        if (console == null) throw new IllegalStateException("An interactive terminal is required; passwords are never accepted as command-line arguments.");
        char[] value = console.readPassword(prompt);
        if (value == null) throw new IllegalStateException("Password input was cancelled.");
        String result = new String(value);
        java.util.Arrays.fill(value, '\0');
        return result;
        }
    }
}
