# MG-018F-ACCESS-003 — CLI Startup Blocker Fix

## Result

`SecurityFilterChain` is now conditional on a servlet web application context. `PasswordEncoder`, JWT, JDBC, Flyway, and the provisioning service remain available to a non-web `local,demo` context. Repository search found no other application `@Bean` requiring `HttpSecurity`; servlet controllers/handlers are not instantiated as web infrastructure in `WebApplicationType.NONE`.

The provisioning helper now validates and selects JDK 21 before running the executable backend JAR directly. Default path: `C:\Program Files\Java\jdk-21.0.10`; use `-Jdk21Home` for another approved JDK 21 installation. Java 24 is rejected. The helper preserves and restores `JAVA_HOME` and does not restart the existing runtime. Direct `java -jar` is required because the Maven wrapper subprocess does not reliably attach the Windows interactive console.

## Evidence

- Independent DB: `mg018f_access003_qa2`, PostgreSQL 17.12.
- Spring Boot startup: `WebApplicationType.NONE`, profiles `local,demo`, real `mg018f.provision-staff=true` flag.
- Runtime: Java 21.0.10; Flyway V1, V2, V4, V5, V7, V8 applied; Hibernate initialized.
- Provisioning integration: `1/1 PASS`, 0 failures/errors/skips.
- Database assertions: both approved emails created; BCrypt hashes valid and match test-only environment credentials; roles ADMIN/OPERATIONS correct; `staff_mfa` rows = 0; `STAFF_PROVISIONED` audit events = 2.
- Web regression on independent `mg018f_web_qa`: `AdminProductIntegrationTest` 4/4 and `AuthFlowIntegrationTest` 2/2 PASS, 0 failures/errors/skips, JDK 21.0.10. This confirms the servlet security chain still initializes and Admin/storefront auth behavior remains functional.
- `mg018b_qa4` check before PO retry: `owner@mocgia.local` and `operations@mocgia.local` count = 0. Existing QA accounts were not modified.
- Live listeners unchanged: backend PID 60444 on 8083 and Admin frontend PID 67428 on 3006.

The first web regression attempt against the provisioning-only schema database correctly failed Flyway validation because V3/V6 demo migrations were not present; it was not a code regression. A fresh schema+demo database was used for the successful web regression.

No PO password was generated or stored. Test-only passwords were supplied through environment variables and are not present in source, reports, or Git.

## Provisioning helper follow-up

`scripts/provision-qa-staff.ps1` now performs a TCP PostgreSQL preflight, sets `SPRING_FLYWAY_LOCATIONS` to `classpath:db/migration/schema,classpath:db/migration/demo`, and backs up/restores that environment variable in `finally` along with the other runtime variables.

The main PowerShell helper was executed against independent `mg018f_script_direct_qa`. It validated and applied V1–V8, displayed the password prompts, accepted four interactive password entries, created both test accounts, verified BCrypt/roles/MFA-unenrolled/audit invariants, and exited with code 0. `mg018b_qa4` remained unchanged.

## Retry command

From the repository root:

```powershell
.\scripts\provision-qa-staff.ps1
```

The helper prompts for both passwords and exits after successful provisioning. It uses `mg018b_qa4` by default, reads only the existing local DB password file when needed, and requires JDK 21.
