# Campus Lab Equipment Inventory Checker (`MakerLab-B204`)

**Student:** Kalenuly Bekzat (`24B031047`)  
**Course:** Software Engineering (`CSCI 202609`, KBTU) — Assignment #06  
**Feature:** Deterministic Stock & Checkout Request Validator (Code-Based Track)

## Build, Run & Verification Instructions

```bash
cd code-based-inventory
npm install
npm run test        # Run Vitest unit, contract (T1–T9), DOM, and DAST tests
npm run typecheck   # TypeScript strict static check (tsc --noEmit)
npm run lint        # ESLint SAST check
npm run build       # Production static bundle (dist/)
npm run dev         # Start local development server
npm run preview     # Preview production build at http://127.0.0.1:4176
npm audit           # SCA dependency audit
```

## Architecture (Separated Layers — `v0.2.0-reviewed`)
- `src/types.ts` — Readonly TypeScript DTOs (`EquipmentItem`, `RawCheckoutInput`, `ValidatedCheckoutRequest`, `CheckResult`).
- `src/catalog.ts` — Deep-frozen synthetic 4-item MakerLab-B204 catalog (`Object.freeze`) and policy bounds (`MAX_QUANTITY = 1000`, `MAX_DURATION_DAYS = 14`).
- `src/validation.ts` — Strict input parser (`parseStrictPositiveInt`, `validateCheckoutInput`) enforcing `/^EQ-\d{3}$/` and `/^\d+$/` with zero untrusted input reflection.
- `src/inventory.ts` — Pure deterministic checkout rule engine (`evaluateValidatedRequest`, `checkEquipmentAvailability`).
- `src/ui.ts` — Safe DOM rendering layer (`renderCatalogTable`, `renderCheckResult`, `renderIdleResult`) strictly using `createElement`, `textContent`, and `replaceChildren` (zero `innerHTML`).
- `src/main.ts` — Application wiring and event handlers (`mountApp`).
