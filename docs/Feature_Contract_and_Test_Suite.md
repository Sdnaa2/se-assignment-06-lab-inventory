# Assignment #06 — Shared Feature Contract & Common Test Suite

**Student:** Kalenuly Bekzat (`24B031047`)  
**Course:** Software Engineering (`CSCI 202609`, KBTU) — Lesson #12, Assignment #06  
**Application:** Campus Lab Equipment Inventory Checker (`MakerLab-B204`)  
**Feature:** Deterministic Stock & Checkout Request Validator  
**Contract Frozen:** November 26, 2026 (`22:27 UTC+5`, prior to implementation comparison)

---

## 1. Task #01 — Problem, User, Feature & Scope Description (189 Words)

> **User & Problem:** University laboratory assistants and engineering students in the fictional MakerLab-B204 electronics lab frequently submit checkout requests for oscilloscopes, microcontroller kits, thermal cameras, and soldering stations without knowing current stock limits, maximum per-request caps, or active calibration holds. Manual verification against static spreadsheets leads to rejected pick-ups, inconsistent rule enforcement, and wasted preparation time.
>
> **Feature:** The *Campus Lab Equipment Inventory Checker* provides a single, self-contained **Stock & Checkout Request Validator**. Given an equipment code, requested quantity, loan duration in days, and a lab-wide lockdown toggle, the feature validates all inputs, evaluates deterministic policy rules against a read-only four-item catalog, and returns an immediate decision (`APPROVED`, `UNAVAILABLE`, or `INVALID_INPUT`) with a machine-readable reason code, plain-text explanation, and projected remaining stock.
>
> **Scope & Boundaries:** This application is strictly non-sensitive and operates exclusively on four fictional equipment records with zero real student data, authentication, payments, or external production databases. Both the code-based (HTML/TypeScript + Vite) and low-code (Appsmith Cloud Free Plan) implementations must enforce identical inputs, outputs, and precedence rules without mutating the catalog during checks. Persistence, user accounts, reservation writes, and live LLM inference are explicitly out of scope.

---

## 2. Observable Acceptance Criteria (AC1–AC6)

1. **AC1 (Valid Approval & Projected Remaining):** Submitting an active catalog item (`EQ-101` or `EQ-102`), an integer quantity within `1..min(maxPerRequest, availableStock)`, an integer duration within `1..14` days, and `labLockdown = false` returns `status = "APPROVED"`, `reasonCode = "AVAILABLE"`, and `projectedRemaining = availableStock - quantity`.
2. **AC2 (Policy Cap & Stock Enforcement):** Requesting a valid integer quantity greater than `item.maxPerRequest` returns `status = "UNAVAILABLE"`, `reasonCode = "EXCEEDS_MAX_PER_REQUEST"`. Requesting a quantity greater than `item.availableStock` (including zero-stock items such as `EQ-104`) returns `status = "UNAVAILABLE"`, `reasonCode = "INSUFFICIENT_STOCK"`.
3. **AC3 (Maintenance & Lab Lockdown Blocking):** When `labLockdown = true`, any otherwise valid request returns `status = "UNAVAILABLE"`, `reasonCode = "LAB_LOCKDOWN"`. When `labLockdown = false` and `item.underMaintenance = true` (`EQ-103`), the check returns `status = "UNAVAILABLE"`, `reasonCode = "ITEM_UNDER_MAINTENANCE"`.
4. **AC4 (Strict Input Validation & Safe Failure Handling):** Missing or unknown item codes, non-integer/zero/negative/overflow quantities, out-of-range durations (`< 1` or `> 14`), or adversarial script/injection strings return `status = "INVALID_INPUT"` with the exact `reasonCode` (`INVALID_ITEM_CODE`, `INVALID_QUANTITY`, or `INVALID_DURATION`) and a plain-text message without crashing or reflecting executable HTML/JS.
5. **AC5 (Catalog Immutability Under Repeated Operations):** Running repeated sequential checks (approvals, rejections, and invalid inputs) never modifies the stock counts, caps, or maintenance flags of the four-item reference catalog (`[4, 8, 1, 0]`).
6. **AC6 (Clean Error Recovery):** Immediately submitting a valid request after an invalid request clears the previous error state and renders the updated `APPROVED` decision and projected remaining stock accurately.

---

## 3. Shared Data Schema, Inputs, Rules & Outputs

### 3.1 Fictional Read-Only Sample Catalog (`MakerLab-B204`, Zero PII)

| `itemCode` | `name` | `category` | `availableStock` | `maxPerRequest` | `underMaintenance` |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `EQ-101` | Oscilloscope (Rigol DS1054Z) | Measurement | `4` | `2` | `false` |
| `EQ-102` | Arduino Uno Starter Kit | Embedded | `8` | `5` | `false` |
| `EQ-103` | Thermal Imaging Camera | Diagnostics | `1` | `1` | `true` |
| `EQ-104` | Soldering Station (Hakko FX-888D) | Assembly | `0` | `2` | `false` |

### 3.2 Inputs

| Field | Type (UI / API) | Validation Rule | Error `reasonCode` |
| :--- | :--- | :--- | :--- |
| `itemCode` | String (trimmed, uppercase-normalized) | Must match `/^EQ-\d{3}$/` and exist in catalog | `INVALID_ITEM_CODE` |
| `quantity` | Integer string/number | Strict base-10 integer (`/^\d+$/`), finite, `>= 1` and `<= 1000` | `INVALID_QUANTITY` |
| `durationDays` | Integer string/number | Strict base-10 integer (`/^\d+$/`), finite, `1 <= d <= 14` | `INVALID_DURATION` |
| `labLockdown` | Boolean toggle (default `false`) | Strict boolean (`true` or `false`) | Defaults to `false` if omitted in UI; validated in code |

### 3.3 Deterministic Evaluation Precedence

1. Validate `itemCode` → else `INVALID_INPUT` (`INVALID_ITEM_CODE`).
2. Validate `quantity` → else `INVALID_INPUT` (`INVALID_QUANTITY`).
3. Validate `durationDays` → else `INVALID_INPUT` (`INVALID_DURATION`).
4. Check `labLockdown === true` → `UNAVAILABLE` (`LAB_LOCKDOWN`).
5. Check `item.underMaintenance === true` → `UNAVAILABLE` (`ITEM_UNDER_MAINTENANCE`).
6. Check `quantity > item.maxPerRequest` → `UNAVAILABLE` (`EXCEEDS_MAX_PER_REQUEST`).
7. Check `item.availableStock === 0 || quantity > item.availableStock` → `UNAVAILABLE` (`INSUFFICIENT_STOCK`).
8. Otherwise → `APPROVED` (`AVAILABLE`), `projectedRemaining = item.availableStock - quantity`.

### 3.4 Outputs

```json
{
  "status": "APPROVED | UNAVAILABLE | INVALID_INPUT",
  "reasonCode": "AVAILABLE | LAB_LOCKDOWN | ITEM_UNDER_MAINTENANCE | EXCEEDS_MAX_PER_REQUEST | INSUFFICIENT_STOCK | INVALID_ITEM_CODE | INVALID_QUANTITY | INVALID_DURATION",
  "message": "Plain-text explanation (never echoes raw untrusted HTML/script strings)",
  "itemCode": "EQ-101 | null",
  "itemName": "Oscilloscope (Rigol DS1054Z) | null",
  "projectedRemaining": 2
}
```

---

## 4. Tools & Environment Record

| Component | Version / Details |
| :--- | :--- |
| **Operating System** | Linux (Fedora/Desktop Workstation, `x86_64`) |
| **Node.js & npm** | Node `v22.23.1`, npm (bundled) |
| **Code-Based Stack** | HTML5 + TypeScript + Vite + Vitest + ESLint |
| **Low-Code Platform** | Appsmith Cloud (`https://app.appsmith.com`, Free Plan, Public App) |
| **Version Control** | Git (`code-based-inventory` local repo with `v0.1.0-baseline`, `v0.1.1-initial`, `v0.2.0-reviewed`) |
| **AI Coding Assistant** | Antigravity Agentic IDE (Google Gemini) — used for drafting, read-only agentic code review, and browser verification under human inspection |

---

## 5. Task #04 — Common Test Suite (Defined Prior to Comparison)

All **9 identical test cases (`T1–T9`)** cover normal behavior, boundary values, invalid input, security/error feedback, and repeated operations with catalog immutability:

| ID | Category | `itemCode` | `quantity` | `durationDays` | `labLockdown` | Expected `status` | Expected `reasonCode` | Expected Key Output / Verification |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :--- | :--- |
| **T1** | Normal + Cap Upper Boundary | `EQ-101` | `2` | `7` | `false` | `APPROVED` | `AVAILABLE` | Approved for 2 units (7 days); `projectedRemaining = 2` |
| **T2** | Lower/Upper Duration Boundary | `EQ-102` | `1` | `14` | `false` | `APPROVED` | `AVAILABLE` | Approved for 1 unit (max 14 days); `projectedRemaining = 7` |
| **T3** | Policy Cap Exceeded | `EQ-101` | `3` | `3` | `false` | `UNAVAILABLE` | `EXCEEDS_MAX_PER_REQUEST` | Blocked because `3 > maxPerRequest (2)` even though stock is `4` |
| **T4** | Zero-Stock Boundary | `EQ-104` | `1` | `2` | `false` | `UNAVAILABLE` | `INSUFFICIENT_STOCK` | Blocked because Soldering Station has `0` available stock |
| **T5** | Item Under Maintenance | `EQ-103` | `1` | `1` | `false` | `UNAVAILABLE` | `ITEM_UNDER_MAINTENANCE` | Blocked because Thermal Imaging Camera is under calibration |
| **T6** | Lab Lockdown Override | `EQ-101` | `1` | `3` | `true` | `UNAVAILABLE` | `LAB_LOCKDOWN` | Blocked even for active item while `labLockdown` is ON |
| **T7** | Invalid Input (Zero Qty) | `EQ-102` | `0` | `5` | `false` | `INVALID_INPUT` | `INVALID_QUANTITY` | Clear plain-text error: quantity must be a positive integer |
| **T8** | Invalid Input (Duration > 14) | `EQ-102` | `2` | `15` | `false` | `INVALID_INPUT` | `INVALID_DURATION` | Clear plain-text error: loan duration must be `1–14` days |
| **T9** | Repeated Ops, XSS & Recovery | `<script>alert(1)</script>` → then `EQ-101`, `2`, `7`, `false` (×2) | `1` → `2` | `3` → `7` | `false` | `INVALID_INPUT` → `APPROVED` | `INVALID_ITEM_CODE` → `AVAILABLE` | Script rejected safely (zero execution/reflection); repeated `T1` clears error and leaves catalog frozen at `[4, 8, 1, 0]` |
