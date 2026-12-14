FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw
COPY src/ src/
RUN ./mvnw -B -DskipTests package \
    && set -eux; jar_file="$(find target -maxdepth 1 -type f -name 'commerce-*.jar' ! -name '*-plain.jar' | head -n 1)"; \
       test -n "$jar_file"; cp "$jar_file" /workspace/app.jar

FROM eclipse-temurin:21-jre-jammy AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 10001 mocgia \
    && useradd --system --uid 10001 --gid mocgia --home-dir /app mocgia \
    && mkdir -p /app /var/lib/mocgia/media \
    && chown -R 10001:10001 /app /var/lib/mocgia
WORKDIR /app
COPY --from=build --chown=10001:10001 /workspace/app.jar /app/app.jar
USER 10001:10001
EXPOSE 8080
ENV SERVER_PORT=8080
HEALTHCHECK --interval=20s --timeout=5s --start-period=45s --retries=5 \
    CMD curl --fail --silent http://127.0.0.1:8080/actuator/health || exit 1
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-XX:+ExitOnOutOfMemoryError", "-jar", "/app/app.jar"]
