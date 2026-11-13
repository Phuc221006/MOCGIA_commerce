# Mộc Gia Commerce backend

MG-013 foundation: Java 21, Spring Boot 3.5.16, Maven, PostgreSQL, JPA/Hibernate, Flyway, Jakarta Validation and springdoc OpenAPI 2.10.0. Catalog, pricing and inventory are packages in one application. SRS v1.0 remains pending approval.

## Local commands

Use JDK 21. From `backend/`, run `./mvnw test` or `./mvnw verify` (Windows: `.\mvnw.cmd test` / `.\mvnw.cmd verify`). The wrapper downloads its pinned Maven distribution on first use. Tests requiring PostgreSQL use Testcontainers and need a running Docker-compatible daemon.

Supply `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` through environment variables. `.env.example` documents the names; Spring Boot does not automatically load a `.env` file. The default `local` profile uses PostgreSQL at `localhost:5432/mocgia`; the `prod` profile requires all connection values. Never commit real credentials.

For a development database, set `DB_PASSWORD` in your shell, then run `docker compose up -d postgres` from `backend/`. The compose file pins PostgreSQL major 17, binds it to loopback, checks readiness and keeps data in a named volume. `POSTGRES_PORT` can override port 5432; update `DB_URL` accordingly. `docker compose down` stops the development service while retaining its data. The compose service is for local development; Testcontainers uses separate disposable databases.

Run `.\mvnw.cmd spring-boot:run` after the reviewed migrations and local database setup are available. Hibernate validates the Flyway-managed schema and never creates tables. OpenAPI is available locally at `/v3/api-docs` and `/swagger-ui.html`; it is disabled by default in `prod` unless `OPENAPI_ENABLED=true` is set.

This foundation contains no Catalog endpoints, entities, migrations or seed data yet. Those depend on the coordinator's API/schema review handoff. It does not contain Cart, Checkout, Payment, Orders, Authentication or Admin implementations.

## Error contract

Errors use `{ "error": { "code", "message", "field_errors", "correlation_id" } }`. Field errors are omitted when empty. A server-generated correlation ID is returned as `X-Correlation-Id`; rejected input, stack traces and internal exception details are excluded from public responses.

## Sources checked

- [Spring Boot 3.5 requirements](https://docs.spring.io/spring-boot/3.5/system-requirements.html)
- [Spring Boot externalized configuration](https://docs.spring.io/spring-boot/3.5/reference/features/external-config.html)
- [springdoc v2 for Spring Boot 3](https://springdoc.org/v2/getting-started.html)
- [PostgreSQL supported versions](https://www.postgresql.org/support/versioning/)
