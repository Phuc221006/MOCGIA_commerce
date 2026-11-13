# Proposed architecture decisions
Owner: Lead / integration owner. Task MG-005. Date 2026-11-12.
All records below are PROPOSED. Approver: User/Product Owner with technical, security and business reviewers as applicable. Approval date: none. Review milestone: before scaffolding/implementation. SRS v1.0 remains pending approval.

## ADR-001 Application stack and topology
Context: SRS sections 1.3, 5.2-5.4, 9, NFR-MNT-01 and NFR-SEO-01 require two responsive web experiences, reliable transactions and clear module boundaries. No official stack is selected. The reference drawing names PostgreSQL and Redis; that is not approval.

Options: (A) TypeScript Next.js storefront/admin + NestJS modular backend + PostgreSQL; (B) Next.js with ASP.NET Core + PostgreSQL; (C) Next.js with Spring Boot + PostgreSQL; (D) defer selection until a team-capability workshop.
Recommendation: A, contingent on team skill and operational validation. Next.js supports server-rendered public pages and interactive components; NestJS modules can express application boundaries; PostgreSQL provides transactional locks and constraints. This is an engineering recommendation, not a claim that the frameworks enforce business invariants automatically.
Versions, package manager, ORM/query layer and hosting remain open until compatibility/security review. No latest-version pin or cost estimate is implied.
Consequences: shared language simplifies DTO/tooling work but requires disciplined transactions, runtime validation and isolation between web UI and domain logic. B/C are credible choices if team experience supports them. User approval is required before implementation.

## ADR-002 Integration providers (existing decision ID preserved)
Context: Appendix Q-03/06/09/21/23, SRS section 9.1.
Options: provider APIs/sandboxes; controlled manual operations where permitted; simulators for development only.
Recommendation: adapters for payment, logistics, messaging, storage and invoice providers; select actual vendors with Finance/Ops/Legal. PSP handles card data. No vendor, country of hosting, fee, contract or sandbox readiness assumed.
Impact: payment signatures, refund semantics, quote rules, status mapping, retention and UAT.
Due: before relevant integration sprint; vendor/data residency review before hosting decision.

## ADR-003 Module ownership and transactions
Context: sections 3-5, DR-01..10, NFR-REL-03..08.
Options: modular monolith with shared transactional database; early microservices; unstructured monolith.
Recommend modular monolith with Identity, Catalog, Pricing/Promotion, Inventory, Cart/Checkout, Order, Payment, Fulfillment, After Sales, CMS/Search, Notification, Reporting/Audit. Checkout orchestrates module-owned commands inside one database transaction. No unrelated module mutates another module's tables. Shared transaction is the explicit integration boundary, not uncontrolled repository access.
Order/payment/inventory state transitions validate preconditions under database locks. Locking, sorted stock keys, atomic counters and constraints protect stock; Redis is never the authority for ATP or money. Outbox committed with domain data; durable inbox/deduplication protects consumers. External calls run outside database transactions. Read projections can lag and are rebuilt with checkpoints.

## ADR-004 Jobs, media and search
Options: database-backed durable jobs first, Redis-backed queue, managed broker; PostgreSQL search/facets versus dedicated search engine.
Recommend durable database outbox/inbox and worker in the same codebase. Queue transport selection remains open pending operations/reliability benchmark; Redis may provide cache/session acceleration and is non-authoritative. Private object storage, signed uploads, scan/quarantine and selective CDN publication. Public media derivative generation is async.
Search implementation selected after representative Vietnamese query/facet benchmark against NFR-PERF-04 and target catalog; PostgreSQL-based search is a candidate, dedicated index is an alternative. Do not drop facet/count/sort behavior to fit a technology.
Impact: restore/replay, DLQ ownership, indexing TTL and provider/data residency policy; no infrastructure provisioned.

## ADR-005 Money, status and API representation
Recommend exact decimal strings in API with currency VND, exact decimal or integer database money; centralized scale/rounding/maximum rules to be specified with Finance. This differs from numeric conceptual SRS example and must be reviewed in the contract.
Persist order, payment, fulfillment, installation, return and refund states independently, plus immutable transition history. A customer-readable aggregate timeline does not replace domain states. Proposed allowed_actions are computed by server authorization/policy, not inferred by UI.
UTC storage/ISO timestamps; Asia/Ho_Chi_Minh display; UUID internal identifiers, nonenumerable public order numbers.
Dependencies: data proposal, API outline, Finance rules and OpenAPI review.

## Official technical references checked 2026-11-12
These sources verify capabilities only; recommendation fit is our inference.
- [Next.js server and client components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
- [NestJS modules](https://docs.nestjs.com/modules)
- [PostgreSQL explicit locking](https://www.postgresql.org/docs/current/explicit-locking.html)
- [PostgreSQL constraints](https://www.postgresql.org/docs/current/ddl-constraints.html)

