import { addDays } from "./dates";
import type { Domain, Weekday } from "./types";

/**
 * Week-by-week content from the NAPLEX Study Plan, pages 4–12. Text is quoted as written in the PDF.
 */

export type WeekTag = Domain | "All" | "Weak";
export type TemplateId = "A" | "B" | "C" | "D";

export interface RoadmapWeek {
  id: string;
  /** "Wk 5", "Sep 4", "Week 3" */
  label: string;
  /** Monday the week starts, when the plan gives a date. */
  start?: string;
  focus: string;
  tags: WeekTag[];
  /** Sprint weeks only: the Mon–Sun grid. */
  days?: Record<Weekday, string>;
}

export interface RoadmapSection {
  id: string;
  title: string;
  /** First Monday of the section. */
  start: string;
  subtitle: string;
  kind: "term" | "p4" | "sprint";
  /** Template the plan uses for this section (P4 switches from B to C on Feb 5, 2029). */
  template: TemplateId;
  weeks: RoadmapWeek[];
  notes: string[];
}

const TERM_EXTRA =
  "Extra: Skills/exam weeks, IPPE weeks, break weeks (about 4 to 5 in total, in between): maintenance only. Due cards 10 min a day, 10 mixed questions a day. Do not add new cards.";
const TERM_ORDER =
  "Order the weeks to match your syllabus. The checkpoint at week 13 is a 40 to 80 question mixed block, then error-log fixes.";

function termWeeks(prefix: string, rows: [string, WeekTag[]][]): RoadmapWeek[] {
  return rows.map(([focus, tags], i) => ({ id: `${prefix}-w${i + 1}`, label: `Wk ${i + 1}`, focus, tags }));
}

function datedWeeks(prefix: string, rows: [string, string, WeekTag[]][]): RoadmapWeek[] {
  return rows.map(([start, focus, tags]) => {
    const [, m, d] = start.split("-").map(Number);
    const month = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1];
    return { id: `${prefix}-${start}`, label: `${month} ${d}`, start, focus, tags };
  });
}

export const ROADMAP: RoadmapSection[] = [
  {
    id: "t2",
    title: "Spring 2027 (Trimester 2)",
    start: "2026-12-14",
    subtitle: "Term starts Dec 14, 2026. Courses: PMD 604, 606, 608, 610, 612, 624 (OTC), 626 (Calculations), 628",
    kind: "term",
    template: "A",
    notes: [TERM_EXTRA, TERM_ORDER],
    weeks: termWeeks("t2", [
      ["Set up the deck, tags D1 to D5, and the error log. Cards: CrCl, IBW, AdjBW, BSA, corrected calcium, ANC.", ["D1"]],
      ["Concentrations: % w/v, ratio strength (1:1000), ppm, C1V1 = C2V2 dilutions.", ["D1"]],
      ["mEq, mmol, osmolarity. Alligation. 10 practice problems.", ["D1"]],
      ["IV flow and drip rates, infusion times, days supply, quantity to dispense.", ["D1", "D2"]],
      ["Weight-based and BSA dosing, unit conversions. Calc checkpoint #1: 20 mixed problems.", ["D1"]],
      ["Dosage forms and routes. Storage and stability. Bioavailability and excipients.", ["D1", "D2"]],
      ["Ionization, pH and pKa, Henderson-Hasselbalch (as taught). Solubility and dissolution.", ["D1"]],
      ["OTC I: pain and fever (acetaminophen and NSAID limits), cough and cold, allergy.", ["D3"]],
      ["OTC II: heartburn, diarrhea, constipation, smoking cessation, sleep aids.", ["D3"]],
      ["OTC III: skin, eye, ear, women's health. Red-flag symptoms that mean refer.", ["D3"]],
      ["OTC IV: supplements, herbals, and interactions. Pregnancy, children, older adults.", ["D3", "D4"]],
      ["Communication and counseling model. Bioethics cases. Teach-back practice.", ["D4"]],
      ["Consolidate: 40 mixed questions (calcs, OTC, pharmaceutics). Fix weak cards.", ["All"]],
    ]),
  },
  {
    id: "t3",
    title: "Summer 2027 (Trimester 3)",
    start: "2027-04-19",
    subtitle: "Term starts Apr 19, 2027. Courses: PMD 703 Renal/F&E, 705 CV/Pulm, 713 PGx, 714 Management",
    kind: "term",
    template: "A",
    notes: [TERM_EXTRA, TERM_ORDER],
    weeks: termWeeks("t3", [
      ["AKI and CKD. Nephrotoxic drugs. Renal dose adjustment using CrCl.", ["D3"]],
      ["CKD complications (anemia, mineral and bone), dialysis dosing.", ["D3"]],
      ["Fluids and electrolytes I: sodium and potassium. Choosing IV fluids.", ["D3", "D1"]],
      ["Fluids and electrolytes II: calcium, magnesium, phosphate, acid-base. IV incompatibilities.", ["D3", "D2"]],
      ["Hypertension: first-line choices, compelling indications, adverse effects by class.", ["D3"]],
      ["Heart failure: guideline-directed therapy, drugs to avoid.", ["D3"]],
      ["Lipids: statin intensity, add-on therapy, interactions, monitoring.", ["D3"]],
      ["CAD and ACS: antiplatelets, nitrates, beta blockers, key interactions.", ["D3"]],
      ["AF and VTE: anticoagulants, monitoring, reversal agents, warfarin interactions.", ["D3"]],
      ["Asthma and COPD: stepwise therapy, inhaler technique, rescue vs controller.", ["D3"]],
      [
        "Pharmacogenomics: CYP2C19 and clopidogrel, CYP2D6 and codeine/tamoxifen, HLA-B*5701, HLA-B*1502, TPMT, DPYD, G6PD.",
        ["D1", "D3"],
      ],
      ["Pharmacy management: budgeting, inventory, personnel, quality improvement.", ["D5"]],
      ["Consolidate: 60 mixed questions (renal, CV, pulm, PGx). Fix weak cards.", ["All"]],
    ]),
  },
  {
    id: "t4",
    title: "Fall 2027 (Trimester 4)",
    start: "2027-08-16",
    subtitle: "Term starts Aug 16, 2027. Courses: PMD 702 Micro/Immuno, 704 Neuro/Psych, 706 Endo/Gyn, 708 EBM I, 709 Compounding",
    kind: "term",
    template: "A",
    notes: [TERM_EXTRA, TERM_ORDER],
    weeks: termWeeks("t4", [
      ["Microbiology and immunology basics: gram stain classification, bug-drug pairs. Vaccine types.", ["D1", "D3"]],
      ["Immunization schedule highlights, contraindications, and special populations.", ["D2", "D4"]],
      ["Evidence-based medicine I: study designs, bias, sensitivity and specificity.", ["D1"]],
      ["Biostatistics: confidence intervals, p-values, RR, OR, HR, NNT, NNH, choosing tests.", ["D1"]],
      ["Epilepsy: drug choice by seizure type, ADRs, interactions, pregnancy.", ["D3"]],
      ["Parkinson, migraine, dementia, MS. Drugs that worsen each.", ["D3"]],
      ["Depression and bipolar disorder: antidepressant ADRs and switching, lithium.", ["D3"]],
      ["Antipsychotics (EPS, metabolic monitoring), anxiety, ADHD, sleep.", ["D3"]],
      ["Diabetes: insulin types, GLP-1 RA, SGLT2, hypoglycemia, monitoring.", ["D3"]],
      ["Thyroid, osteoporosis, steroids and adrenal suppression.", ["D3"]],
      ["Contraception, menopause hormone therapy, pregnancy and lactation safety.", ["D3"]],
      [
        "Compounding: sterile (USP 797) and nonsterile (USP 795) basics, beyond-use dating. Check the current USP versions.",
        ["D1", "D2"],
      ],
      ["Consolidate: 60 mixed questions (neuro, psych, endo, EBM). Fix weak cards.", ["All"]],
    ]),
  },
  {
    id: "t5",
    title: "Spring 2028 (Trimester 5)",
    start: "2027-12-13",
    subtitle: "Term starts Dec 13, 2027. Courses: PMD 801 Pharmacy Law, 803 ID, 805 Critical Care/GI/Pain, 813 EBM II",
    kind: "term",
    template: "A",
    notes: [TERM_EXTRA, TERM_ORDER],
    weeks: termWeeks("t5", [
      ["Infectious disease principles: spectrum of activity, resistance, antibiotic PK/PD.", ["D3"]],
      ["Respiratory infections: pneumonia, sinusitis, pharyngitis.", ["D3"]],
      ["UTI, skin and soft tissue, bone and joint infections.", ["D3"]],
      ["Intra-abdominal infections, C. difficile, meningitis, endocarditis.", ["D3"]],
      ["TB, HIV, hepatitis, fungal and antiviral therapy.", ["D3"]],
      ["Antimicrobial monitoring and adverse effects: vancomycin, aminoglycosides, QT drugs.", ["D3"]],
      ["Critical care: shock, vasopressors, sedation and analgesia, ventilation, stress ulcer prophylaxis.", ["D3"]],
      ["GI: GERD, PUD, IBD, IBS, nausea and vomiting.", ["D3"]],
      ["Hepatic: cirrhosis complications, hepatitis, liver dose adjustments.", ["D3"]],
      ["Pain: opioids (equianalgesic dosing, ADRs, naloxone, REMS), NSAIDs, neuropathic pain.", ["D3", "D2"]],
      ["US Pharmacy Law: controlled substance schedules, DEA forms, REMS (federal focus).", ["D2", "D4"]],
      ["Evidence-based medicine II: critique a trial end to end.", ["D1"]],
      ["Consolidate: 60 to 80 mixed questions (ID, GI, pain, law). Fix weak cards.", ["All"]],
    ]),
  },
  {
    id: "t6",
    title: "Summer 2028 (Trimester 6)",
    start: "2028-04-17",
    subtitle:
      "Term starts Apr 17, 2028. Courses: PMD 804 Heme/Onc/Rheum, 808 Special Topics and Rapid Review, 810 Pop Health, 814 EBM III",
    kind: "term",
    template: "A",
    notes: [TERM_EXTRA, TERM_ORDER],
    weeks: termWeeks("t6", [
      ["Anemias: iron, B12, folate. Interpreting labs.", ["D3"]],
      ["VTE revisited, HIT, sickle cell, transfusion topics.", ["D3"]],
      ["Oncology supportive care: CINV, neutropenia, TLS. Classic chemo ADRs (anthracyclines, bleomycin, cisplatin).", ["D3"]],
      ["Oncology agent classes: targeted therapy and immunotherapy ADRs.", ["D3"]],
      ["Rheumatology: RA, gout, lupus, OA. DMARD monitoring.", ["D3"]],
      ["Special topics: pediatrics, geriatrics (Beers criteria), pregnancy.", ["D3"]],
      ["Toxicology: antidotes, overdose management.", ["D3"]],
      ["Transplant, nutrition and parenteral nutrition.", ["D3", "D1"]],
      ["Population health: screening, public health, MTM, immunizations.", ["D4", "D2"]],
      ["Rapid Review I: cumulative cards for CV, renal, pulm, endocrine.", ["D3"]],
      ["Rapid Review II: cumulative cards for neuro, psych, ID, GI, heme.", ["D3"]],
      ["Rapid Review III: calculations, law, stats, compounding.", ["D1", "D2"]],
      ["Full cumulative timed practice (100 questions). Then rest before APPEs.", ["All"]],
    ]),
  },
  {
    id: "p4",
    title: "P4 year: APPEs week by week",
    start: "2028-08-14",
    subtitle: "Aug 14, 2028 to May 7, 2029. Template B until Feb 2029, then template C.",
    kind: "p4",
    template: "B",
    notes: [
      "Rotation order may vary, so the focus below is by system, cumulative, and independent of which APPE you are on. Fold in your PMD 911 board-prep materials when they arrive instead of duplicating them.",
    ],
    weeks: datedWeeks("p4", [
      ["2028-08-14", "Pre-NAPLEX baseline (timed). Do not study first.", ["All"]],
      ["2028-08-21", "Error analysis. Rank domains. Build your weak-domain map.", ["All"]],
      ["2028-08-28", "Calculations cumulative: all types, 30 problems.", ["D1"]],
      ["2028-09-04", "Renal dosing and fluids and electrolytes.", ["D3"]],
      ["2028-09-11", "Hypertension and heart failure.", ["D3"]],
      ["2028-09-18", "Lipids and ACS.", ["D3"]],
      ["2028-09-25", "AF, VTE, anticoagulants.", ["D3"]],
      ["2028-10-02", "Asthma and COPD.", ["D3"]],
      ["2028-10-09", "Diabetes.", ["D3"]],
      ["2028-10-16", "Thyroid, bone, steroids.", ["D3"]],
      ["2028-10-23", "Contraception, HRT, pregnancy and lactation.", ["D3"]],
      ["2028-10-30", "Epilepsy, Parkinson, migraine, dementia.", ["D3"]],
      ["2028-11-06", "Depression, bipolar, schizophrenia.", ["D3"]],
      ["2028-11-13", "Anxiety, ADHD, sleep, substance use.", ["D3"]],
      ["2028-11-20", "Pain, opioid conversions, NSAIDs.", ["D3"]],
      ["2028-11-27", "ID I: respiratory, UTI, skin.", ["D3"]],
      ["2028-12-04", "ID II: abdominal, TB, HIV, fungal, spectrum cards.", ["D3"]],
      ["2028-12-11", "GI and hepatic.", ["D3"]],
      ["2028-12-18", "Critical care: shock, sedation, ventilation.", ["D3"]],
      ["2028-12-25", "Toxicology and antidotes (light holiday week).", ["D3"]],
      ["2029-01-01", "Hematology and oncology supportive care.", ["D3"]],
      ["2029-01-08", "Oncology ADRs, rheumatology.", ["D3"]],
      ["2029-01-15", "Immunizations, screening, pediatrics, geriatrics, OTC.", ["D3", "D4"]],
      ["2029-01-22", "Medication use process: Rx interpretation, dispensing, storage, safety, compounding.", ["D2"]],
      ["2029-01-29", "Foundational: pharmacology, PK/PD, biostats, literature evaluation.", ["D1"]],
      ["2029-02-05", "Law, quality and safety, management. (Switch to template C.)", ["D4", "D5"]],
      ["2029-02-12", "NAPLEX Advantage practice exam #1 (timed).", ["All"]],
      ["2029-02-19", "Error analysis. Rewrite the cards behind every miss.", ["All"]],
      ["2029-02-26", "Weakest domain, deep dive #1.", ["Weak"]],
      ["2029-03-05", "Weakest domain, deep dive #2.", ["Weak"]],
      ["2029-03-12", "Timed mixed blocks (100 questions each, Wed and Sat).", ["All"]],
      ["2029-03-19", "Weakest domain #3. Calculation speed drill.", ["Weak", "D1"]],
      ["2029-03-26", "Timed mixed blocks. Interactions and adverse-effect cards.", ["D3"]],
      ["2029-04-02", "NAPLEX Advantage practice exam #2 (or a full-length alternative).", ["All"]],
      ["2029-04-09", "Error analysis. Targeted fixes.", ["All"]],
      ["2029-04-16", "Top-200 drugs and antidote cards, whole deck pass.", ["D3"]],
      ["2029-04-23", "Traps and mnemonics review. Calculations final pass.", ["All"]],
      ["2029-04-30", "Light review. Licensure and state paperwork. Confirm exam eligibility steps.", ["All"]],
      ["2029-05-07", "Graduation week (May 12). Rest. Celebrate.", []],
    ]),
  },
  {
    id: "sprint",
    title: "Post-graduation sprint",
    start: "2029-05-21",
    subtitle: "Starts about May 21, 2029, after a week of rest and paperwork (May 14 to 20).",
    kind: "sprint",
    template: "D",
    notes: [
      "Target your exam date based on your state's eligibility and scheduling timeline. Confirm this with NABP and your state board as early as April 2029.",
      "Each day: morning timed question block plus review (2.5 hr), afternoon targeted content and cards (2 hr), evening 30 min of mnemonics and the trap list. Sunday is off every week, no exceptions.",
    ],
    weeks: (
      [
        ["2029-05-21", ["Calcs + D1", "CV + renal", "Pulm + F&E", "Endo", "Neuro + psych", "100 Q timed", "Off"]],
        ["2029-05-28", ["ID", "GI + hepatic + critical care", "Heme + onc + rheum", "Pain + tox + antidotes", "Special populations", "Full-length timed", "Off"]],
        ["2029-06-04", ["D2: dispensing, safety, storage", "D1: pharmacology, stats", "D4/D5 + law + immunizations", "Weak area #1", "Weak area #2", "Full-length timed", "Off"]],
        ["2029-06-11", ["100 Q mixed + review", "100 Q mixed + review", "Weak area cards", "100 Q mixed + review", "Calcs speed drill", "Full-length timed", "Off"]],
        ["2029-06-18", ["100 Q mixed + review", "Top-200 drugs", "100 Q mixed + review", "Interactions + ADRs", "Weak area", "Full-length timed", "Off"]],
        ["2029-06-25", ["100 Q mixed", "Antidotes + tox", "100 Q mixed", "Guidelines first-line cards", "Weak area", "Full-length timed", "Off"]],
        ["2029-07-02", ["75 Q mixed", "Traps + mnemonics", "75 Q mixed", "Calcs final pass", "Weak area", "Full-length timed (last)", "Off"]],
        ["2029-07-09", ["Top-200 + antidotes", "Calcs + traps", "Light cards (1 hr)", "Rest", "Rest. Logistics.", "EXAM WINDOW", "Off"]],
      ] as [string, string[]][]
    ).map(([start, cells], i) => {
      const days = Object.fromEntries(
        (["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as Weekday[]).map((d, j) => [d, cells[j]]),
      ) as Record<Weekday, string>;
      const [, m, d] = start.split("-").map(Number);
      const month = ["May", "Jun", "Jul"][m - 5];
      return {
        id: `sprint-w${i + 1}`,
        label: `Week ${i + 1} · ${month} ${d}`,
        start,
        focus: cells.slice(0, 6).join(" · "),
        tags: ["All"] as WeekTag[],
        days,
      };
    }),
  },
];

export const ALL_WEEKS: (RoadmapWeek & { sectionId: string; sectionTitle: string })[] = ROADMAP.flatMap((s) =>
  s.weeks.map((w) => ({ ...w, sectionId: s.id, sectionTitle: s.title })),
);

export function findWeek(id: string | undefined | null) {
  return id ? ALL_WEEKS.find((w) => w.id === id) : undefined;
}

/** Short label for chips: "T3 Wk 5", "P4 Sep 4", "Sprint Week 2". */
export function weekShortLabel(id: string): string {
  const w = findWeek(id);
  if (!w) return id;
  const prefix = w.sectionId === "p4" ? "P4" : w.sectionId === "sprint" ? "Sprint" : w.sectionId.toUpperCase();
  return `${prefix} ${w.sectionId === "sprint" ? w.label.split(" · ")[0] : w.label}`;
}

/** A short topic name from a week's focus, e.g. "Hypertension" or "AKI and CKD". */
export function weekTopic(week: RoadmapWeek): string {
  const cut = week.focus.split(/[:.]/)[0].trim();
  return cut.length > 70 ? `${cut.slice(0, 67)}…` : cut;
}

/** Seed cards and questions predate week links; they all belong to Spring 2027 week 1. */
export function itemWeekId(item: { id: string; weekId?: string }): string | undefined {
  return item.weekId ?? (item.id.startsWith("seed") ? "t2-w1" : undefined);
}

/** The section the date falls in (T2 before it starts). */
export function sectionFor(today: string): RoadmapSection {
  let current = ROADMAP[0];
  for (const s of ROADMAP) if (s.start <= today) current = s;
  return current;
}

/** The dated week (P4 or sprint) containing today, if any. */
export function datedWeekFor(today: string): RoadmapWeek | undefined {
  return ALL_WEEKS.find((w) => w.start && w.start <= today && today <= addDays(w.start, 6));
}

// ---------- Page 4 (and 12): day-by-day templates ----------

export interface TemplateRow {
  day: Weekday;
  time: string;
  task: string;
}

export interface StudyTemplate {
  id: TemplateId;
  name: string;
  title: string;
  rows: TemplateRow[];
}

const each = (days: Weekday[], time: string, task: string): TemplateRow[] => days.map((day) => ({ day, time, task }));

export const TEMPLATES: Record<TemplateId, StudyTemplate> = {
  A: {
    id: "A",
    name: "School terms",
    title: "During school terms (T2 to T6): about 2.5 to 3 hours per week",
    rows: [
      { day: "Mon", time: "25 min", task: "Turn this week's lecture notes into new cards (tag the domain)." },
      { day: "Tue", time: "20 min", task: "Review due cards. 5 calculation problems." },
      {
        day: "Wed",
        time: "25 min",
        task: "Add 10 drugs to the Top-200 deck (class, mechanism, adverse effects, monitoring, counseling, trap) or one disease state.",
      },
      { day: "Thu", time: "20 min", task: "Review due cards. 10 mixed questions. Log every error." },
      { day: "Fri", time: "15 min", task: "Review the error log and trap list. Rewrite 2 mnemonics in your own words." },
      {
        day: "Sat",
        time: "45 min",
        task: "10 min blank-page recall of the week's topic. 20 mixed questions from older terms. 10 min error log.",
      },
      { day: "Sun", time: "0 to 10 min", task: "Rest, or a light review of due cards." },
    ],
  },
  B: {
    id: "B",
    name: "APPEs",
    title: "During APPEs, Aug 2028 to Jan 2029: about 3 hours per week",
    rows: [
      ...each(["Mon", "Tue", "Wed", "Thu"], "20 min", "Due cards (10 min) plus 5 to 10 questions on the week's topic (see Phase table)."),
      { day: "Fri", time: "15 min", task: "Error log review. Note one real patient case from rotation that matches the week's topic." },
      { day: "Sat", time: "60 min", task: "25 mixed questions, 15 min blank-page recall, 20 min fix weak cards." },
      { day: "Sun", time: "Off", task: "Rest." },
    ],
  },
  C: {
    id: "C",
    name: "Ramp",
    title: "Ramp, Feb to Apr 2029: about 8 to 10 hours per week",
    rows: [
      ...each(["Mon", "Tue", "Wed", "Thu", "Fri"], "60 to 90 min", "30 min due cards. 40 min of questions (timed, mixed). 20 min review of misses."),
      { day: "Sat", time: "2 to 3 hr", task: "Timed block (75 to 100 questions) or a full practice exam. Review misses the same day." },
      { day: "Sun", time: "Off", task: "Rest, or 20 min of the Top-200 and antidote cards." },
    ],
  },
  D: {
    id: "D",
    name: "Post-grad sprint",
    title: "Post-graduation sprint: 6 to 8 weeks, full-time",
    rows: [
      ...each(
        ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        "2.5 hr + 2 hr + 30 min",
        "2.5 hr morning timed question block plus review, 2 hr afternoon targeted content and cards, 30 min evening mnemonics and the trap list.",
      ),
      { day: "Sun", time: "Off", task: "Sunday off." },
    ],
  },
};

/** Which template the plan calls for on a date. */
export function autoTemplate(today: string): TemplateId {
  if (today >= "2029-05-21") return "D";
  if (today >= "2029-02-05") return "C";
  if (today >= "2028-08-14") return "B";
  return "A";
}

// ---------- Page 2: checkpoints ----------

export interface Checkpoint {
  id: string;
  when: string;
  /** YYYY-MM the checkpoint is due. */
  dueMonth: string;
  name: string;
  /** What to do with the result. */
  action: string;
  /** NABP practice exams report scaled scores. */
  nabp: boolean;
}

const TERM_ACTION = "Log errors, make cards for every miss.";
const TERM_BLOCK = "40 to 80 mixed questions on that term's content";

export const CHECKPOINTS: Checkpoint[] = [
  { id: "cp-t2", when: "End of T2 (Apr 2027)", dueMonth: "2027-04", name: `Spring 2027: ${TERM_BLOCK}`, action: TERM_ACTION, nabp: false },
  { id: "cp-t3", when: "End of T3 (Aug 2027)", dueMonth: "2027-08", name: `Summer 2027: ${TERM_BLOCK}`, action: TERM_ACTION, nabp: false },
  { id: "cp-t4", when: "End of T4 (Dec 2027)", dueMonth: "2027-12", name: `Fall 2027: ${TERM_BLOCK}`, action: TERM_ACTION, nabp: false },
  { id: "cp-t5", when: "End of T5 (Apr 2028)", dueMonth: "2028-04", name: `Spring 2028: ${TERM_BLOCK}`, action: TERM_ACTION, nabp: false },
  {
    id: "cp-t6",
    when: "End of T6 (Aug 2028)",
    dueMonth: "2028-08",
    name: "Summer 2028: Full cumulative timed practice (100 questions)",
    action: TERM_ACTION,
    nabp: false,
  },
  {
    id: "cp-prenaplex",
    when: "Aug 2028",
    dueMonth: "2028-08",
    name: "Pre-NAPLEX (NABP practice exam), timed",
    action: "Rank your weak domains. This sets Sep to Jan.",
    nabp: true,
  },
  { id: "cp-adv1", when: "Feb 2029", dueMonth: "2029-02", name: "NAPLEX Advantage practice exam #1", action: "Adjust the ramp plan.", nabp: true },
  {
    id: "cp-adv2",
    when: "Apr 2029",
    dueMonth: "2029-04",
    name: "NAPLEX Advantage practice exam #2 (or a full-length alternative)",
    action: "Final weak-spot patching.",
    nabp: true,
  },
];

export const TARGET_PERCENT = 75;
export const TARGET_NOTE =
  "Working target: aim for roughly 75% correct on mixed questions before the real exam. This is a general rule of thumb, not an official passing score. NABP scores on a scaled basis, so use your practice-exam reports as the better guide.";

/**
 * The roadmap week to focus on now. Dated sections (P4, sprint) use the calendar; school terms use
 * the first week you haven't checked off, because the plan says to follow your syllabus order.
 */
export function currentWeek(today: string, done: Record<string, string>): { section: RoadmapSection; week: RoadmapWeek } {
  const section = sectionFor(today);
  if (section.kind !== "term") {
    const dated = section.weeks.find((w) => w.start && w.start <= today && today <= addDays(w.start, 6));
    if (dated) return { section, week: dated };
    const upcoming = section.weeks.find((w) => w.start && w.start > today);
    return { section, week: upcoming ?? section.weeks[section.weeks.length - 1] };
  }
  const next = section.weeks.find((w) => !done[w.id]);
  return { section, week: next ?? section.weeks[section.weeks.length - 1] };
}

/** Domains to pre-fill when creating a card or question for a week ("All"/"Weak" fall back). */
export function weekDomains(week: RoadmapWeek, weakest?: Domain): Domain[] {
  const real = week.tags.filter((t): t is Domain => t !== "All" && t !== "Weak");
  if (week.tags.includes("Weak") && weakest && !real.includes(weakest)) real.unshift(weakest);
  return real.length ? real : ["D3"];
}
