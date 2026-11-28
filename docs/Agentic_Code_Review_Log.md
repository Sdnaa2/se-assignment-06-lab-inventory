# Task #05 — Agentic Code Review Log & Independent Verification

**Review Target:** `code-based-inventory` at commit `557c89c` (`v0.1.1-initial`)  
**Fixed Target:** `code-based-inventory` at commit `026d128` (`v0.2.0-reviewed`)  
**Reviewer Mode:** Read-only `research` subagent (zero write tools, zero network access — strictly no automatic modifications)  
**Review Dimensions:** Correctness, Security, Maintainability, Testing, Failure Handling

---

## 1. Candidate Findings Classification & Verification Table (8 Findings Investigated)

| ID | Category | Severity | File & Line (`v0.1.1-initial`) | Reviewer Claim | Classification | Independent Verification Evidence | Resolution (`v0.2.0-reviewed`) |
| :---: | :--- | :---: | :--- | :--- | :---: | :--- | :--- |
| **F-01** | Security | Critical | `src/validation.ts:19`, `src/ui.ts:54-62` | Reflected DOM XSS: raw `itemCode` echoed into `message` and rendered via `container.innerHTML`. | **Confirmed** | Pre-fix Vitest run (`tests/review_and_security.test.ts:137`) reproduced live DOM injection: `Expected: null, Received: <img onerror="alert(1)" src="x" />`. | **Fixed:** Removed raw input reflection in `src/validation.ts`; replaced `innerHTML` with `createElement`/`textContent`/`replaceChildren` in `src/ui.ts`. |
| **F-01b** | Security | Low | `src/ui.ts:26-33` | Secondary DOM XSS via `tr.innerHTML` in `renderCatalogTable`. | **Unsupported** *(as an active exploit in this app)* | `LAB_CATALOG` is a hardcoded compile-time constant (`EQ-101..EQ-104`); zero user-controlled data reaches `renderCatalogTable` in `main.ts`. | **Hardened (Defense-in-Depth):** Replaced `tr.innerHTML` with safe DOM node construction (`textContent`) and added untrusted-catalog DOM test. |
| **F-02** | Correctness | High | `src/validation.ts:42-56`, `src/catalog.ts:3-5` | Missing upper cap `quantity <= 1000` causes overflow quantities to return `UNAVAILABLE` instead of `INVALID_QUANTITY`. | **Confirmed** | Pre-fix Vitest run (`tests/review_and_security.test.ts:60`) confirmed `quantity: 1001` returned `UNAVAILABLE (EXCEEDS_MAX_PER_REQUEST)` instead of `INVALID_INPUT (INVALID_QUANTITY)`. | **Fixed:** Exported `MAX_QUANTITY = 1000` in `src/catalog.ts` and enforced bounds before policy/lockdown rules in `src/validation.ts`. |
| **F-03** | Correctness | High | `src/validation.ts:42-44, 58-65` | Permissive `Number()` parsing accepts hex (`"0x2"`), scientific (`"1e1"`), signed (`"+2"`), and float-zero (`"7.0"`) strings. | **Confirmed** | Pre-fix Vitest run (`tests/review_and_security.test.ts:82`) confirmed `quantity: "0x2", durationDays: "7.0"` returned `APPROVED`. | **Fixed:** Implemented strict `parseStrictPositiveInt()` requiring `/^\d+$/` + `Number.isSafeInteger()`. |
| **F-04** | Failure Handling | Medium | `src/validation.ts:12, 85` | `null` input throws uncaught `TypeError`; `Boolean("false")` coerces truthy strings into `LAB_LOCKDOWN`. | **Plausible / Unverified** *(in browser UI)* | `null` threw `TypeError` in untyped JS test (`tests/review_and_security.test.ts:100`), whereas `Boolean("false")` is unreachable via HTML `<input type="checkbox">.checked` and strict TypeScript types. | **Hardened:** Added defensive runtime object/array/string guards and strict `raw.labLockdown === true` check in `src/validation.ts`. |
| **F-05** | Maintainability | Medium | `src/catalog.ts:6-39`, `src/types.ts:13-20` | `LAB_CATALOG` and `EquipmentItem` are mutable at compile-time and runtime, weakening AC5 and contradicting `README.md`. | **Confirmed** | Pre-fix Vitest run (`tests/review_and_security.test.ts:115`) returned `Object.isFrozen(LAB_CATALOG) === false`. | **Fixed:** Added `readonly` modifiers in `src/types.ts` and deep `Object.freeze()` in `src/catalog.ts`. |
| **F-06** | Maintainability | Low | `src/main.ts:47, 50-57`, `README.md:22-25` | Unnecessary full catalog rebuild on submit, reset UI logic mixed into `main.ts`, and README symbol drift. | **Confirmed** *(layering & doc drift)* | Verified `main.ts:47` called `refreshCatalog()` on every submit and `README.md` referenced `evaluateCheckoutRequest` / "zero `innerHTML`" inaccurately. | **Fixed:** Rendered catalog once on mount, extracted `renderIdleResult()` to `src/ui.ts`, centralized `DEFAULT_FORM_VALUES`, updated `README.md`. |
| **F-07 / F-08** | Testing | High | `tests/inventory.test.ts:1-102` | Zero DOM/UI test coverage despite `jsdom` setup; incomplete `T9` omitting XSS and AC6 recovery. | **Confirmed** | Verified `tests/inventory.test.ts` imported neither `ui.ts` nor `main.ts`, leaving `F-01` completely undetected by `npm run test`. | **Fixed:** Added `tests/review_and_security.test.ts` (7 DOM/XSS/boundary/DAST regression suites) and expanded `tests/inventory.test.ts` (`17/17` passing). |

---

## 2. Pre-Fix vs. Post-Fix Verification Summary

- **Pre-Fix (`v0.1.1-initial`, commit `557c89c`):** `tests/inventory.test.ts` passed `9/9`, while the new verification suite `tests/review_and_security.test.ts` failed **`7/7`**, directly proving `F-01`, `F-02`, `F-03`, `F-04` (`null` crash), `F-05`, and `F-07/F-08`.
- **Post-Fix (`v0.2.0-reviewed`, commit `026d128`):** Full suite passes **`17/17`** (`2` test files, `2.08s`), `tsc --noEmit` exits `0`, `eslint src tests` exits `0`, and `vite build` succeeds in `199ms`.
- **Git Diff Verification:** `git diff --stat v0.1.1-initial..v0.2.0-reviewed` → `8 files changed, 486 insertions(+), 115 deletions(-)`.
