# Task #06 — Security Assessment Report

**Application:** Campus Lab Equipment Inventory Checker (`MakerLab-B204`)  
**Scope:** Authorized local checks on `code-based-inventory` (`v0.2.0-reviewed`, commit `026d128`) and our own Appsmith Cloud Free Plan application (`Lab Inventory Checker`) + exported JSON DSL. **Zero unauthorized scanning of external/third-party systems was performed.**

---

## 1. Lightweight Threat Model (Diagram: `diagrams/threat_model.puml`)

| Threat Model Element | Concrete Details for `MakerLab-B204` Inventory Checker |
| :--- | :--- |
| **Assets** | (1) Integrity of deterministic checkout policy rules (`maxPerRequest`, `underMaintenance`, `labLockdown`, stock bounds); (2) Immutability of the 4-item reference catalog (`AC5`); (3) Browser DOM integrity (no arbitrary JS execution / XSS); (4) Repository & workspace hygiene (zero secrets, API keys, tokens, or PII). |
| **Trust Boundaries** | **TB-1:** Untrusted user browser input (`itemCode`, `quantity`, `durationDays`, `labLockdown`) → Validation layer. **TB-2:** Client browser execution → Static bundle / Appsmith Cloud runtime. **TB-3:** Third-party supply chain (`npm` packages / Appsmith platform). **TB-4:** AI coding & browser agents ↔ Local workspace & external web pages. |
| **Attack Surfaces** | Text inputs (`#item-code`, `#quantity`, `#duration-days` / Appsmith Input widgets), DOM result output renderer, `devDependencies` supply chain (`package-lock.json`), Appsmith public sharing link (`isPublic`), and AI agent tool execution / prompt-injection channels. |
| **Likely Misuse Scenarios** | (1) Reflected DOM XSS via crafted equipment code (`<img src=x onerror=...>`, `<script>alert(1)</script>`); (2) Numeric parsing bypass (`"0x2"`, `"1e309"`, `1001`, `-5`) to circumvent caps or crash evaluators; (3) Accidental or malicious catalog mutation across repeated requests; (4) Publicly sharing a low-code app that later gets connected to real student/lab DBs; (5) Indirect prompt injection embedded in external web pages or third-party repositories read by an AI agent. |

---

## 2. SAST, DAST & SCA Explained and Applied

### 2.1 SAST — Static Application Security Testing (Source Inspection Without Execution)
- **What it is:** Inspecting source code, types, ASTs, and configuration files statically to catch unsafe sinks (`innerHTML`, `eval`), weak input parsing, type errors, and hardcoded secrets before runtime.
- **Applied to Code-Based (`v0.2.0-reviewed`):**
  - `tsc --noEmit` → **`0` errors** (strict mode + `readonly` catalog DTOs).
  - `eslint src tests` (`no-eval`, `no-implied-eval`, `no-new-func`) → **`0` errors**.
  - Regex dangerous sink & secret scan across `src/` and `index.html` (`innerHTML`, `outerHTML`, `dangerouslySetInnerHTML`, `eval(`, `new Function`, `document.write`, `javascript:`, `localStorage`, `sessionStorage`, `document.cookie`, `API_KEY`, `SECRET`, `TOKEN`, `ghp_`, `gho_`, `sk-`) → **`0` matches** (after fixing `F-01` which caught `innerHTML` in `v0.1.1-initial`).
  - `git ls-files` hygiene check → **`0`** `.env`, `.pem`, `.key`, or credential files tracked.
- **Applied to Low-Code (`low-code-appsmith/InventoryEngine.js` & Exported `Lab_Inventory_Checker.json`):**
  - Programmatic JSON AST & regex audit of the full `69,874`-byte exported DSL: `datasourceList: []` (`0` external DB/API connectors), `customJSLibList: []` (`0` third-party JS libraries), `actionList: ['parseStrictPositiveInt', 'evaluate', 'runCheck']` (`3` local JSObject actions, `4,985`-char body), **`0` dangerous sinks** (`innerHTML`, `eval`, `new Function`, `fetch`, `XMLHttpRequest`, `document.cookie`, `window.open`), **`0` secret/email/token matches**, and **`0` Appsmith editor linter/Debug errors**.

### 2.2 DAST — Dynamic Application Security Testing (Safe Runtime Checks on Our Own App)
- **What it is:** Sending safe, authorized adversarial and boundary inputs to the running application (or isolated DOM harness) to observe actual runtime behavior, error handling, and whether payloads reflect or execute.
- **Applied Checks (Automated Vitest + Live Browser Verification on Both Tracks):**
  - **XSS Payloads:** `<script>alert(1)</script>`, `<img src=x onerror="window.__xss=true">`, `<svg onload="alert(1)">`, `javascript:alert(1)` → All rejected with `INVALID_INPUT` (`INVALID_ITEM_CODE`), **zero reflection in message**, **zero injected DOM elements**, **zero script execution**.
  - **SQLi / Command / Prototype Pollution Probes:** `' OR '1'='1`, `60; DROP TABLE inventory;--`, `__proto__`, `constructor` → All rejected cleanly (`INVALID_ITEM_CODE` / `INVALID_QUANTITY`).
  - **Numeric / DoS Edge Cases:** `0x2`, `1e1`, `1e309`, `NaN`, `Infinity`, `1001`, `9999999999`, `10,000`-char `'A'` string → All rejected cleanly with deterministic `reasonCode` and zero UI freeze.
  - **Catalog Immutability (AC5):** Verified `[4, 8, 1, 0]` remains bit-for-bit identical after all DAST payloads.

### 2.3 SCA — Software Composition Analysis (Dependency & Platform Patch Review)
- **What it is:** Auditing third-party libraries, lockfiles, and platform dependencies for known vulnerabilities (CVEs/GHSAs) and clarifying who owns patching them.
- **Applied to Code-Based (`npm audit`):**
  - **Production runtime dependencies (`dependencies`):** **`0` packages (`0` production CVEs shipped in `dist/`)**.
  - **Development / test tooling (`devDependencies`):** `npm audit` reported **`3` advisories** (`1` Moderate, `2` Critical) — `@vitest/mocker <=4.1.11` (`GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8`) and `tinypool <=2.1.1` (`GHSA-5gmw-xhrv-c9v3`, `GHSA-85c8-ppgw-ccpr`), transitive via `vitest@3.2.7`. Remediation requires a breaking major upgrade (`vitest@5.1.2` via `npm audit fix --force`) + full regression test verification. **Ownership:** Development team.
- **Applied to Low-Code (Appsmith Cloud Free Plan):**
  - **Platform runtime:** Patched automatically by Appsmith Cloud (**vendor responsibility**).
  - **Custom JS libraries (`customJSLibList`):** **`0`** external JS libraries imported; custom JSObject validation remains the **developer's responsibility**.

---

## 3. Permissions, Public Sharing & Secrets Inspection

- **Code-Based Track:** Static client-side HTML/JS bundle with zero backend calls, zero cookies/localStorage, zero `.env` files, and zero API keys.
- **Low-Code Track (Appsmith):** `isPublic: true` is used strictly so the instructor/TA can view the live demo without paid per-user seats. This is safe **only** because the catalog is 100% synthetic with `0` external datasources (`datasourceList: []`) and `0` PII. Connecting real university databases while keeping public sharing enabled would constitute OWASP **Broken Access Control (A01)**; granular per-app RBAC in Appsmith requires the paid Business tier.

---

## 4. Agent Tool Permissions & Prompt-Injection Exposure Review

| Control Area | Observation & Risk | Mitigation Applied in Assignment #06 |
| :--- | :--- | :--- |
| **Least-Privilege Review Agent** | Giving an AI reviewer write/shell access risks unapproved automatic edits during code review (violating Task #05). | Used a strictly **read-only `research` subagent** (no file-write tools, no shell, no network) for Task #05, forcing human/coordinator verification before applying any change. |
| **Coding & Terminal Scope** | Agent shell access can inadvertently run destructive commands or scan unauthorized hosts. | Restricted all commands to `/home/Bekzat/Projects/5th semester/.../Assignment_06` and local `127.0.0.1:4176`; zero external vulnerability scanning. |
| **Browser Agent Origin & Untrusted Data** | Browser automation interacting with external platforms (Appsmith Cloud) faces **indirect prompt-injection** risk if untrusted page content embeds instructions. | Treated all browser observations as untrusted data, restricted navigation exclusively to `127.0.0.1:4176` and `app.appsmith.com`, and never exposed production credentials or secrets. |
| **Human-in-the-Loop Gate** | AI coding assistants can introduce subtle vulnerabilities (as proven in `v0.1.1-initial` where `innerHTML` + raw reflection caused `F-01`). | Enforced independent TDD reproduction tests, `git diff` review, SAST/DAST/SCA gates, and explicit human approval before final submission. |
