/**
 * Content from "NAPLEX Study Plan, December 2026 to July 2029"
 * (D'Youville 3-Year Online PharmD, Class of 2029). Text is quoted as written in the PDF.
 */

// ---------- Page 1: key dates ----------

export interface KeyDate {
  /** First day of this phase (YYYY-MM-DD); null = already under way. */
  start: string | null;
  /** Last day, when the plan gives one. */
  end?: string;
  when: string;
  what: string;
  focus: string;
}

export const KEY_DATES: KeyDate[] = [
  { start: null, end: "2026-12-11", when: "Now to Dec 11, 2026", what: "Trimester 1 finals", focus: "No new load. Rest and finish strong." },
  { start: "2026-12-14", when: "Dec 14, 2026", what: "Trimester 2 (Spring 2027) starts", focus: "Set up the system. Start calculations." },
  { start: "2027-04-19", when: "Apr 19, 2027 to Dec 2027", what: "Trimesters 3 and 4 (P2 year)", focus: "Cardio, renal, neuro, psych, endo." },
  {
    start: "2027-12-13",
    when: "Dec 13, 2027 to Aug 2028",
    what: "Trimesters 5 and 6 (P3 year)",
    focus: "ID, critical care, GI, pain, heme/onc, Rapid Review.",
  },
  { start: "2028-08-14", when: "Aug 14, 2028", what: "APPEs begin (P4)", focus: "Pre-NAPLEX baseline, then cumulative review." },
  { start: "2029-02-01", when: "Feb to Apr 2029", what: "Final APPE stretch", focus: "Ramp up. Timed full-length practice." },
  { start: "2029-05-12", when: "May 12, 2029", what: "Expected graduation", focus: "Rest one week, paperwork, then sprint." },
  {
    start: "2029-05-21",
    when: "Mid-May to July 2029",
    what: "Dedicated sprint (6 to 8 weeks)",
    focus: "Full-time study, then sit the NAPLEX.",
  },
];

// ---------- Page 3: month-by-month roadmap ----------

export interface MonthPlan {
  month: string;
  term: string;
  focus: string;
}

export const MONTH_ROADMAP: Record<string, MonthPlan> = {
  "2026-12": { month: "Dec 2026", term: "T1 finals, T2 starts 12/14", focus: "Finish finals. Set up deck and tags. CrCl, IBW, AdjBW, BSA cards." },
  "2027-01": { month: "Jan 2027", term: "T2", focus: "Calculations I: concentrations, ratio strengths, dilutions, mEq, osmolarity, alligation." },
  "2027-02": { month: "Feb 2027", term: "T2", focus: "Calculations II: IV rates, drip rates, days supply, weight-based dosing. Pharmaceutics basics." },
  "2027-03": { month: "Mar 2027", term: "T2", focus: "Nonprescription pharmacotherapeutics: self-care, OTC counseling, red flags." },
  "2027-04": { month: "Apr 2027", term: "T2 ends, T3 starts 4/19", focus: "Mixed calc and OTC check (40 Qs). Renal basics begin." },
  "2027-05": { month: "May 2027", term: "T3", focus: "Renal dosing, AKI/CKD, fluids and electrolytes." },
  "2027-06": { month: "Jun 2027", term: "T3", focus: "Hypertension, heart failure, lipids." },
  "2027-07": { month: "Jul 2027", term: "T3", focus: "CAD/ACS, AF, VTE and anticoagulants, asthma, COPD." },
  "2027-08": { month: "Aug 2027", term: "T3 ends, T4 starts 8/16", focus: "Pharmacogenomics, management. Micro and immunology begin." },
  "2027-09": { month: "Sep 2027", term: "T4", focus: "Micro/immunology, vaccines. Evidence-based medicine and biostats." },
  "2027-10": { month: "Oct 2027", term: "T4", focus: "Neurology (seizures, Parkinson, migraine, dementia), start psychiatry." },
  "2027-11": { month: "Nov 2027", term: "T4", focus: "Psychiatry (depression, bipolar, antipsychotics, anxiety, ADHD). Diabetes." },
  "2027-12": { month: "Dec 2027", term: "T4 ends, T5 starts 12/13", focus: "Thyroid, bone, contraception, HRT, pregnancy and lactation. Compounding." },
  "2028-01": { month: "Jan 2028", term: "T5", focus: "Infectious disease I: principles, respiratory, UTI, skin." },
  "2028-02": { month: "Feb 2028", term: "T5", focus: "Infectious disease II: abdominal, TB, HIV, fungal. Monitoring (vancomycin, aminoglycosides)." },
  "2028-03": { month: "Mar 2028", term: "T5", focus: "Critical care and GI. US Pharmacy Law." },
  "2028-04": { month: "Apr 2028", term: "T5 ends, T6 starts 4/17", focus: "Pain and opioids. Literature evaluation. Heme begins." },
  "2028-05": { month: "May 2028", term: "T6", focus: "Anemias, VTE/HIT, sickle cell, oncology supportive care." },
  "2028-06": { month: "Jun 2028", term: "T6", focus: "Oncology agent ADRs, rheumatology, special populations." },
  "2028-07": { month: "Jul 2028", term: "T6", focus: "Special Topics and Rapid Review: first full cumulative pass of every deck." },
  "2028-08": { month: "Aug 2028", term: "T6 ends, APPEs start 8/14", focus: "Pre-NAPLEX baseline. Error analysis. Weak-domain map." },
  "2028-09": { month: "Sep 2028", term: "P4 APPEs", focus: "Calculations cumulative, renal/fluids, HTN, HF, lipids, ACS, AF/VTE, pulm." },
  "2028-10": { month: "Oct 2028", term: "P4 APPEs", focus: "Endocrine, women's health, neuro, psychiatry." },
  "2028-11": { month: "Nov 2028", term: "P4 APPEs", focus: "Anxiety/ADHD/sleep, pain/opioids, infectious disease." },
  "2028-12": { month: "Dec 2028", term: "P4 APPEs", focus: "ID II, GI/hepatic, critical care, toxicology and antidotes (light holiday week)." },
  "2029-01": { month: "Jan 2029", term: "P4 APPEs", focus: "Heme/onc/rheum, immunizations and screening, D2 (dispensing/safety), D1 (pharmacology, stats)." },
  "2029-02": { month: "Feb 2029", term: "P4 APPEs", focus: "D4/D5 and law. NAPLEX Advantage #1. Weakest-domain deep dives." },
  "2029-03": { month: "Mar 2029", term: "P4 APPEs", focus: "Timed mixed blocks. Weakest domains #2 and #3." },
  "2029-04": { month: "Apr 2029", term: "P4 APPEs", focus: "NAPLEX Advantage #2. Top-200 drugs, antidotes, traps. Licensure paperwork." },
  "2029-05": { month: "May 2029", term: "Graduation 5/12", focus: "Light review. Rest. Finish paperwork. Sprint starts about 5/21." },
  "2029-06": { month: "Jun to Jul 2029", term: "Post-grad", focus: "Sprint, then sit the NAPLEX (date depends on your state's eligibility timing)." },
  "2029-07": { month: "Jun to Jul 2029", term: "Post-grad", focus: "Sprint, then sit the NAPLEX (date depends on your state's eligibility timing)." },
};

// ---------- Pages 2 and 5: exam-week maintenance ----------

export const MAINTENANCE_RULE =
  "Skills/exam weeks, IPPE weeks, break weeks: maintenance only. Due cards 10 min a day, 10 mixed questions a day. Do not add new cards.";

export const EXAM_WEEK_RULE = "During your own school exam weeks, pause the NAPLEX layer. Only do your due cards (10 minutes).";

export const MAINTENANCE_TASKS = [
  { id: "cards", label: "Due cards", time: "10 min" },
  { id: "questions", label: "10 mixed questions", time: "" },
] as const;

// ---------- Page 12: Quick recall sheet ----------

export const QUICK_RECALL = {
  cypInhibitors: {
    title: "CYP inhibitors",
    mnemonic: "SICKFACES.COM",
    items: [
      "Sulfonamides",
      "Isoniazid",
      "Cimetidine",
      "Ketoconazole",
      "Fluconazole",
      "Alcohol (acute)",
      "Chloramphenicol",
      "Erythromycin",
      "Ciprofloxacin",
      "Omeprazole",
      "Metronidazole",
    ],
  },
  cypInducers: {
    title: "CYP inducers",
    mnemonic: "CRAP GPS",
    items: [
      "Carbamazepine",
      "Rifampin",
      "Alcohol (chronic)",
      "Phenytoin",
      "Griseofulvin",
      "Phenobarbital",
      "Smoking / St. John's wort",
    ],
  },
  antidotes: {
    title: "Antidotes",
    items: [
      { poison: "Acetaminophen", antidote: "NAC" },
      { poison: "Opioid", antidote: "naloxone" },
      { poison: "Benzo", antidote: "flumazenil" },
      { poison: "Heparin", antidote: "protamine" },
      { poison: "Dabigatran", antidote: "idarucizumab" },
      { poison: "Methanol/ethylene glycol", antidote: "fomepizole" },
      { poison: "Organophosphate", antidote: "atropine + pralidoxime" },
      { poison: "Iron", antidote: "deferoxamine" },
      { poison: "Digoxin", antidote: "DigiFab" },
      { poison: "TCA", antidote: "sodium bicarbonate" },
    ],
  },
  warfarin: {
    title: "Warfarin",
    text: "Factors II, VII, IX, X (1972). Early protein C drop: skin necrosis risk, so bridge with heparin.",
  },
  crcl: {
    title: "CrCl",
    formula: "(140 - age) x weight / (72 x SCr), x 0.85 if female.",
    note: "Check which weight the question wants.",
  },
  trapWords: {
    title: "Trap words",
    words: ["FIRST", "BEST", "MOST", "NOT"],
    text: "Check renal function, pregnancy, allergies, units (mcg vs mg), and look-alike names.",
  },
} as const;

// ---------- Page 2: study system tips (quoted), used by the Study Buddy ----------

export const PLAN_TIPS: string[] = [
  "If you fall behind, drop new cards, never reviews. Reviews are what make the knowledge stick.",
  "Within 48 hours of each lecture, turn the key points into question-and-answer cards. One idea per card.",
  "Do mixed questions across topics, not just the topic you studied this week.",
  "Check every guideline-based card against the current guideline before you rely on it. Guidelines change.",
  "Do not study from memory of a drug fact you are unsure of. Look it up in your course notes or Lexicomp and fix the card.",
  "Take care of your sleep. Sleep is part of memory.",
  "Review the log every Friday. Your most common reason tells you what to fix.",
];
