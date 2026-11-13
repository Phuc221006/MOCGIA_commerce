# Local homepage prototype preview runbook

Task MG-006. This is a local-only, buildless HTML/CSS/JS prototype review. It is not a storefront scaffold, API integration, deployment, or stack selection. SRS v1.0 remains pending approval.

## Ownership and input

- Prototype owner: UI/UX agent, `docs/design/homepage-prototype/`.
- Browser test owner: QA agent, `docs/quality/`.
- Preview operator: DevOps agent if QA requests help; avoid starting a duplicate listener.
- Entry point: `docs/design/homepage-prototype/index.html` with colocated assets.
- Browser environment: use the connected real browser or Windows CUA browser tool. If native Windows automation is used, first read the installed `computer-use` skill's `docs/guidance.md` and `docs/confirmations.md`.

## Start and verify

Once the prototype exists and QA requests a local server, use Python standard library only; no dependency installation is needed. From the repository root, run a retained PowerShell session:

```powershell
python -m http.server 4173 --bind 127.0.0.1 --directory docs/design/homepage-prototype
```

Use `http://127.0.0.1:4173/` in the same host's browser. Before testing, request that URL and confirm HTTP 200; also check CSS/JS requests return 200. If the port is occupied, inspect the owner and select another local port rather than terminating an unknown process. The static server deliberately exposes only the prototype folder and binds loopback. Python serves `/` as `index.html` and uses the correct MIME type for colocated CSS, JavaScript and images.

If remote execution and browser are on different hosts, loopback will not reach the browser. Use an approved forwarding/preview mechanism if already available; otherwise report that browser QA is blocked instead of publishing or adding hosting config.

## Execution record (2026-11-12)

The prototype server was started with the command above on loopback port 4173. HTTP checks returned 200 for `/`, `/styles.css`, and `/prototype.js`. QA then reported native Computer Use approval timed out and a physical Escape user stop; the parent instructed that no alternate browser path be attempted. No visual, mobile, accessibility, interaction, or performance review and no screenshots are claimed. The owned Python server was stopped after the HTTP checks.

## QA matrix

Record actual browser name/version, viewport width/height, zoom, OS if visible, URL and date. At minimum inspect desktop and narrow mobile (320 or 360px, plus 390px if supported). Include tablet width when feasible.

- Initial load, images, fonts and console/network errors.
- Navigation, search, visible CTA/link targets, mobile menu open/close and Escape/focus restoration.
- Keyboard-only navigation, visible focus, heading/landmark structure and form labels.
- Reflow at 320px and 200% zoom; horizontal scrolling and text clipping.
- `prefers-reduced-motion: reduce` and JavaScript disabled; content remains available.
- Capture screenshots for desktop and mobile and file any defects to the UI/UX owner. Retest each fixed defect.
- Mark contrast tooling, assistive technology, Core Web Vitals and other measurements as untested unless actually measured; a prototype review does not establish release readiness.

## Stop

QA closes the browser tab and DevOps stops only the Python process started for this review. Do not deploy, add a hosting manifest, install a package, or leave the listener running. Report command, port, HTTP status, browser evidence path, teardown and any blocked verification.

## Task report

TASK: MG-006 local preview support for MG-007/MG-009.
SRS REFS: FE-01; NFR-A11Y-01..05 and NFR-UX-01..04 as referenced by `docs/design/UX_DISCOVERY.md`.
FILES CHANGED: `docs/operations/PROTOTYPE_RUNBOOK.md`.
TESTS: HTTP health check: HTML/CSS/JS all 200; QA browser inspection blocked by explicit user stop, no screenshots. Python preview server stopped.
DEPENDENCIES: QA request, UI/UX prototype, local browser access.
RISKS: Real-browser QA remains outstanding; remote-to-local browser reachability and measured accessibility/performance tooling are unverified.
STATUS: Local health check complete; browser QA blocked by user stop; server stopped.




