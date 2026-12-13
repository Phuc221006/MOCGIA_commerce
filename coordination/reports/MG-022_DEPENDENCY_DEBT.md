# MG-022 Dependency Security Debt

Status: OPEN — production public exposure is blocked until each CRITICAL/HIGH item is fixed or demonstrated not applicable. Scan snapshot: resolved runtime tree on baseline Spring Boot 3.5.16.

| Severity | Advisory | CVE | Runtime component | Affected version | Fixed versions reported by OSV |
|---|---|---|---|---|---|
| HIGH | GHSA-7hhh-6rmp-j9qf | CVE-2026-89425 | com.fasterxml.jackson.core:jackson-core | 2.21.4 | 2.18.11,2.21.7,2.22.3,3.1.7,3.2.3 |
| HIGH | GHSA-p6pp-m3f8-5c89 | CVE-2026-89407 | com.fasterxml.jackson.core:jackson-core | 2.21.4 | 2.18.11,2.21.7,2.22.3,3.1.7,3.2.2 |
| MODERATE | GHSA-5gvw-p9qm-jgwh | CVE-2026-59889 | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.9,2.21.5,2.22.1,3.1.5,3.2.1 |
| MODERATE | GHSA-5jmj-h7xm-6q6v | CVE-2026-54515 | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.9,2.21.5,2.22.1,3.1.4 |
| HIGH | GHSA-cxp5-3px4-pw24 | CVE-2026-91777 | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.11,2.21.7,2.22.3,3.1.7,3.2.3 |
| MODERATE | GHSA-gx83-3vf8-gh7j | CVE-2026-83557 | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.10,2.21.6,2.22.2,3.1.6,3.2.2 |
| MODERATE | GHSA-mhm7-754m-9p8w | Not assigned in OSV | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.9,2.21.5 |
| HIGH | GHSA-q4xh-88c3-wmh7 | CVE-2026-68497 | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.10,2.21.6,2.22.2,3.1.6,3.2.2 |
| MODERATE | GHSA-vvgp-rfg2-7rr6 | CVE-2026-77310 | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.9,2.21.5,2.22.1,3.1.5,3.2.1 |
| MODERATE | GHSA-wjgm-6hv5-3cvf | CVE-2026-19032 | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.10,2.21.6,2.22.2,3.1.6,3.2.2 |
| HIGH | GHSA-wv8q-qhhj-9h54 | CVE-2026-91776 | com.fasterxml.jackson.core:jackson-databind | 2.21.4 | 2.18.11,2.21.7,2.22.3,3.1.7,3.2.3 |
| MODERATE | GHSA-j288-q9x7-2f5v | CVE-2025-48924 | org.apache.commons:commons-lang3 | 3.17.0 | 3.18.0 |
| MODERATE | GHSA-qv9r-c865-cp47 | CVE-2026-49844 | org.apache.logging.log4j:log4j-api | 2.24.3 | 2.25.5,2.26.1 |
| MODERATE | GHSA-5v3h-fjv2-54fg | BIT-tomcat-2026-55956, CVE-2026-55956 | org.apache.tomcat.embed:tomcat-embed-core | 10.1.55 | 10.1.56,11.0.23,9.0.119 |
| CRITICAL | GHSA-9xv2-5v5q-p794 | BIT-tomcat-2026-65905, CVE-2026-65905 | org.apache.tomcat.embed:tomcat-embed-core | 10.1.55 | 10.1.58,11.0.25,9.0.121 |
| CRITICAL | GHSA-f525-44xv-f2qj | BIT-tomcat-2026-65637, CVE-2026-65637 | org.apache.tomcat.embed:tomcat-embed-core | 10.1.55 | 10.1.59,11.0.25,9.0.121 |
| CRITICAL | GHSA-gcx9-497g-6cp6 | BIT-tomcat-2026-65182, CVE-2026-65182 | org.apache.tomcat.embed:tomcat-embed-core | 10.1.55 | 10.1.58,11.0.25,9.0.121 |
| CRITICAL | GHSA-h3x4-894j-xpx5 | BIT-tomcat-2026-68525, CVE-2026-68525 | org.apache.tomcat.embed:tomcat-embed-core | 10.1.55 | 10.1.58,11.0.25,9.0.121 |
| HIGH | GHSA-h792-v28v-ppgr | BIT-tomcat-2026-53404, CVE-2026-53404 | org.apache.tomcat.embed:tomcat-embed-core | 10.1.55 | 10.1.56,11.0.23,9.0.119 |
| CRITICAL | GHSA-mqg3-r7h5-24x4 | BIT-tomcat-2026-55276, CVE-2026-55276 | org.apache.tomcat.embed:tomcat-embed-core | 10.1.55 | 10.1.56,11.0.23,9.0.119 |
| HIGH | GHSA-j92g-9f8w-j867 | BIT-postgresql-jdbc-driver-2026-54291, CVE-2026-54291 | org.postgresql:postgresql | 42.7.11 | 42.7.12 |
| MODERATE | GHSA-549f-4rpc-3rw9 | CVE-2026-59281 | org.springframework:spring-web | 6.2.19 | 7.0.9 |
| CRITICAL | GHSA-j9f9-w8pj-32f8 | CVE-2026-47890 | org.springframework:spring-webmvc | 6.2.19 | 7.0.9 |
| CRITICAL | GHSA-pc63-qcmh-9cmg | CVE-2026-47884 | org.springframework:spring-webmvc | 6.2.19 | 7.0.9 |

Critical entries include five Tomcat advisories and two Spring WebMVC advisories in the collected OSV result. Their exact CVE aliases/fixed versions are listed above. Tomcat patched releases are available within the 10.1 line (10.1.59 covers the collected set). The two Spring WebMVC advisories reported fixed at Spring Framework 7.0.9; no compatible Spring 6.2 fix was confirmed in this review. A Spring Boot 4 migration was deferred; impact includes Spring Framework 7/Jakarta changes, springdoc compatibility, security configuration, and a broad regression cycle.

Resolution policy: upgrade to compatible patched versions, verify Maven Central availability and resolved tree, then run full backend regression with zero configuration skips and frontend lint/build. No findings are suppressed.
