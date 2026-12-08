# Project: PharmD NAPLEX Prep Hub (Class of 2029)
A personal NAPLEX study and practice web app built on the attached NAPLEX Study Plan PDF (Dec 2026 – Jul 2029).

## Coding & Design Rules
- Stack: Next.js (App Router), Tailwind CSS, TypeScript, and browser `localStorage` so progress saves automatically without needing an external database.
- Beginner-friendly: Always write complete, working files. Explain any terminal commands needed.
- Clinical accuracy: Never invent drug facts. Ground all flashcards and questions strictly in the attached PDF and user-provided notes.
  - **Exception: pre-term starter content.** When the user explicitly asks for starter cards/questions before a course's material is available, content may use standard consensus reference values (Lexicomp, FDA OTC Drug Facts labeling, USP definitions, standard calculations/pharmaceutics texts). Such content must:
    - Use the source tag `Guideline-Aligned Starter (Verify w/ Syllabus)` (`STARTER_SOURCE` in `lib/starterCardHelpers.ts`) and set `needsVerification: true` (shows the "Verify vs. notes" badge until the user edits and saves the item).
    - Stick to well-established values; no speculative or guideline-dependent claims stated as fact.
    - Live in `lib/starterDecks.ts` (T2) and its sibling files `lib/starterDecksT3.ts` … `lib/starterDecksT6.ts`, separate from PDF-grounded data in `lib/plan.ts` and `lib/roadmap.ts`.
    - T2 decks start Active (in the due queue); T3–T6 start "Paused / Upcoming" until activated (`lib/starterLoad.ts`).
  - The Study Buddy and other app UI must never generate clinical facts; they show only the user's plan, progress data, and quoted PDF text.

## Core Features to Build
1. **NABP Domain Tags (D1–D5):** D1 (Foundational - 25%), D2 (Med Use Process - 25%), D3 (Assessment & Treatment - 40%), D4 (Professional Practice - 5%), D5 (Management - 5%).
2. **Spaced-Repetition Flashcards:**
   - Schedule: Day 1 -> Day 3 -> Day 7 -> Day 14 -> Day 30 -> Monthly. Wrong answers reset to Day 1.
   - 7-Part Drug Card Template: Class, Mechanism, Top Adverse Effects, Key Interaction, Monitoring, Counseling Point, Exam Trap/Mnemonic.
3. **Practice Questions & 4-Way Error Log:**
   - Every missed question requires picking a reason: `Knowledge`, `Calc`, `Misread` (missed FIRST/BEST/NOT), or `Trap`.
   - Include a Friday Review view showing the most frequent error type.
4. **Daily Study Tracker & Quick Recall Drawer:**
   - Template A (School Terms: Mon–Sun tasks), plus an **Exam Week Maintenance Mode** toggle (pauses new cards; limits daily work to 10 min due cards + 10 mixed questions).
   - Slide-out Quick Recall Sheet with SICKFACES.COM, CRAP GPS, Antidotes, Warfarin bridge rule, CrCl formula, and Trap words from Page 12 of the PDF.
