# Software Engineering — Assignment #06 Verification & Submission Guide

**Student:** Kalenuly Bekzat (`24B031047`) | **Group:** CSS (`Wed 08:00–09:00`)  
**Application:** Campus Lab Equipment Inventory Checker (`MakerLab-B204`)  
**Deadline:** **November 30, 2026, `23:59:59`**  
**Submission Email:** `kibo.kz.contact.01@gmail.com` *(NEVER send or CC `z.aldamuratov@kbtu.kz`!)*

---

## Step 0: Quick 3-Minute Independent Verification (Before Sending Email)

Run these commands to personally inspect the Git history, pre-fix vs. post-fix diff, tests, and SCA output before you attach and send:

```bash
cd "/home/Bekzat/Projects/5th semester/Software Engineering/Assignments/Assignment_06/code-based-inventory"
git log --oneline --decorate
git diff --stat v0.1.1-initial..v0.2.0-reviewed
npm run test && npm run typecheck && npm run lint && npm run build
npm audit
```

Also open the live Low-Code app in your browser to inspect it personally:
- **Appsmith Cloud Live Public URL:** https://app.appsmith.com/app/lab-inventory-checker/page1-6b08703ccb5c8687d9437042

---

## Deliverables Checklist (Slides 29–35)

| Requirement | Ready File |
| :--- | :--- |
| **Main Report (PDF, DOCX, HTML — all 8 tasks + screenshots)** | `A6_Kalenuly_Bekzat_Report.pdf` (also `.docx` & `.html`) |
| **AI-Use Record & Evidence Appendix (Slide 29)** | `AI_Evidence.pdf` (also `.docx` & `.html`) |
| **Clean Source, Diagrams, Docs & Export Archive** | `A6_Kalenuly_Bekzat_Artifacts.zip` *(contains `code-based-inventory/` source without `node_modules`, `low-code-appsmith/Lab_Inventory_Checker.json` + `InventoryEngine.js`, `diagrams/*.puml`, `docs/*.md`, `screenshots/*.png`)* |
| **Low-Code JSON Export (Standalone)** | `low-code-appsmith/Lab_Inventory_Checker.json` (`69,874` bytes) |
| **PlantUML Diagrams** | `diagrams/architecture_comparison.puml` & `diagrams/threat_model.puml` |

> **Tip for Pixel-Perfect PDF (Optional):** `A6_Kalenuly_Bekzat_Report.pdf` and `AI_Evidence.pdf` were generated via LibreOffice headless and are ready to attach directly. If you prefer Chrome/Firefox CSS rendering, open `A6_Kalenuly_Bekzat_Report.html` in a browser &rarr; `Ctrl + P` &rarr; **Save as PDF** (with Background graphics enabled).

---

## Ready-to-Send Gmail Template

- **To:** `kibo.kz.contact.01@gmail.com`
- **CC / BCC:** *(LEAVE EMPTY — Slide 34 strictly forbids sending or CC'ing `z.aldamuratov@kbtu.kz`!)*
- **Subject:** `Software Engineering - Assignment #06 - Kalenuly Bekzat`
- **Attachments:**
  1. `A6_Kalenuly_Bekzat_Report.pdf`
  2. `AI_Evidence.pdf`
  3. `A6_Kalenuly_Bekzat_Artifacts.zip` *(or attach `Lab_Inventory_Checker.json` alongside if preferred)*

```text
Subject: Software Engineering - Assignment #06 - Kalenuly Bekzat

Dear Teaching Assistant / Software Engineering Course Team,

Please find attached my completed Assignment #06 submission for Software Engineering (CSCI 202609).

Student & Submission Details:
- Full Name: Kalenuly Bekzat
- Student ID: 24B031047
- Group: CSS (Wednesday, 08:00–09:00)
- Assignment: Assignment #06 (AI-Enabled Software Engineering, Agentic Code Review, Security & Code-Based vs. Low-Code Evaluation)
- Chosen Application: Campus Lab Equipment Inventory Checker (MakerLab-B204 — Stock & Checkout Request Validator; 100% synthetic data, zero PII/secrets)
- AI Assistant Used: Antigravity Agentic IDE (Google Gemini) — fully documented in AI_Evidence.pdf
- Live Low-Code Demo (Appsmith Cloud — Free Plan, Public): https://app.appsmith.com/app/lab-inventory-checker/page1-6b08703ccb5c8687d9437042
- Release Decision: Ready with conditions (Code-Based HTML/TypeScript + Vite recommended over Appsmith Free Plan based on measured evidence)

Attached Files:
1. A6_Kalenuly_Bekzat_Report.pdf — Complete report covering Tasks #01–#08, embedded live screenshots of both tracks, 9-case test table (T1–T9), read-only agentic code review log (8 findings investigated, 6 confirmed & fixed), threat model & SAST/DAST/SCA security checklist, measured comparison matrix, release decision, and AI-use reflection.
2. AI_Evidence.pdf — Chronological AI-use record with prompts, outputs used, defects caught, changes made, and reproducible verification sources.
3. A6_Kalenuly_Bekzat_Artifacts.zip — Full code-based source repository (excluding node_modules), Appsmith exported JSON (Lab_Inventory_Checker.json) & JSObject, PlantUML diagrams, markdown logs, and all 11 verification screenshots.

Best regards,
Kalenuly Bekzat (24B031047)
```
