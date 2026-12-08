# MG-018G Functional Matrix

Classification is based on source and test evidence: `IMPLEMENTED_PASS`, `IMPLEMENTED_BUG`, `PARTIAL`, `NOT_IMPLEMENTED`, `EXPECTED_PERMISSION_DENIAL`, `BLOCKED`.

| Area | Function | Source/evidence | Status |
|---|---|---|---|
| Identity | Register, verify email, login, refresh, logout | `AuthController`, `AuthService`, AuthFlow/AuthController tests | IMPLEMENTED_PASS |
| Identity | Profile and address ownership | `AccountController`, `AuthService`, AuthFlow tests | IMPLEMENTED_PASS |
| Identity | Customer token to Admin API | `AuthSecurity`, `AdminAuthIntegrationTest` | EXPECTED_PERMISSION_DENIAL |
| Staff | Staff login and pre-auth challenge | `AdminAuthController`, `AdminAuthService` | IMPLEMENTED_PASS |
| Staff | TOTP enrollment/verification/recovery single-use | `AdminAuthService`, AdminAuthIntegrationTest | IMPLEMENTED_PASS |
| Staff | Pre-auth refresh rejection | `AdminAuthService:135`, new regression | IMPLEMENTED_PASS (fixed MG-018G-01) |
| Staff | Role/permission enforcement | `AdminAuthorization`, admin integration tests | IMPLEMENTED_PASS |
| Staff | Staff provisioning CLI | `QaStaffProvisioningCli`, PowerShell helper, NONE test | IMPLEMENTED_PASS |
| Staff | Audit read/events | `AdminAuditController`, audit writes, admin tests | IMPLEMENTED_PASS |
| Category | List/detail/create/update/reorder/archive | `AdminProductController/Service`, product tests | IMPLEMENTED_PASS |
| Category | Duplicate/parent/cycle/in-use validation | `AdminProductService`, product tests | IMPLEMENTED_PASS |
| Product | List/search/zero-based pagination/detail | `AdminProductController/Service`, product tests | IMPLEMENTED_PASS |
| Product | Draft/update/version conflict | `AdminProductService`, product tests | IMPLEMENTED_PASS |
| Product | Attribute discovery including nullable swatch and empty values | `AdminProductService.attributes`, `AdminProductIntegrationTest` | IMPLEMENTED_PASS |
| Product | Publish readiness/publish/archive | V8 service and checkout integration test | IMPLEMENTED_PASS |
| SKU | Create/update/activate/discontinue | V8 service and product tests | IMPLEMENTED_PASS |
| SKU | Attributes/dimensions/weight/variant validation | V8 service and product tests | IMPLEMENTED_PASS |
| Media | Managed JPG/PNG/WebP upload and public asset read | `AdminMediaStorage`, product tests, runtime | IMPLEMENTED_PASS |
| Media | Cover/reorder/product-SKU grouping/remove | `AdminProductService`, product tests | IMPLEMENTED_PASS |
| Pricing | Current prices/history/VND/interval overlap | V8 service and product tests | IMPLEMENTED_PASS |
| Catalog | Public listing/PDP/filter/pagination/media | `CatalogController/Service`, CatalogIntegrationTest | IMPLEMENTED_PASS |
| Cart | Guest/customer add/update/remove/merge | `CartController/Service`, CartIntegrationTest | IMPLEMENTED_PASS |
| Checkout | Quote, server price, idempotent order | `CheckoutController`, `OrderService`, checkout tests | IMPLEMENTED_PASS |
| Payment | COD unpaid order and retry boundary | `PaymentService`, CheckoutIntegrationTest | IMPLEMENTED_PASS |
| Payment | Simulator QA/demo-only success/failure/idempotency | `DemoPaymentController`, payment/checkout tests | IMPLEMENTED_PASS |
| Inventory | Reservation, expiry, concurrency, no oversell | `InventoryService`, concurrency/reservation tests | IMPLEMENTED_PASS |
| Orders | History, ownership, immutable snapshots | `OrderController/Service`, checkout tests | IMPLEMENTED_PASS |
| Dashboard | MG-019 business metrics API | No controller/service contract found | NOT_IMPLEMENTED |
| Operations | Stock adjustment/Maker-Checker execution | Explicitly deferred to MG-020 | NOT_IMPLEMENTED |
| Payments | Real PSP/gateway | Simulator only by policy | NOT_IMPLEMENTED |

## Test summary

Full JDK 21/PostgreSQL QA run: 99 tests, 99 passed, 0 failures, 0 errors, 0 skipped on isolated `mg018g_final_qa3`; focused AdminProductIntegrationTest: 5/5. Frontend lint/build and authenticated Admin browser E2E evidence passed. No new defect was observed after the nullable-swatch fix.
