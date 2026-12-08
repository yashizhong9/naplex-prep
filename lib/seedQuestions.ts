import type { Question } from "./types";

/**
 * Starter D1 calculation questions (Spring 2027, week 1: CrCl, IBW, AdjBW, BSA, corrected calcium).
 * The CrCl formula is from the study plan (page 12). IBW (Devine), AdjBW, BSA (Mosteller) and corrected
 * calcium use the standard textbook formulas, the same ones as the Week 1 flashcards, so every question
 * is flagged "Verify vs. notes" until you edit it after checking it against your PMD 626 notes.
 */
const SOURCE = "Starter question. Check the formula against your PMD 626 notes.";

export const SEED_QUESTIONS: Question[] = [
  {
    id: "seedq-crcl",
    topic: "CrCl (Cockcroft-Gault)",
    domains: ["D1"],
    stem: "A 68-year-old female weighs 60 kg (the question tells you to use this weight). Her SCr is 1.2 mg/dL. What is her estimated CrCl using Cockcroft-Gault?",
    options: ["36.1 mL/min", "42.5 mL/min", "50.0 mL/min", "58.8 mL/min"],
    correctIndex: 1,
    rationale: [
      "Formula: CrCl = (140 - age) x weight / (72 x SCr), x 0.85 if female.",
      "1. 140 - 68 = 72",
      "2. 72 x 60 kg = 4320",
      "3. 72 x 1.2 = 86.4",
      "4. 4320 / 86.4 = 50.0 mL/min",
      "5. Female: 50.0 x 0.85 = 42.5 mL/min",
      "Distractors: 50.0 forgets the 0.85; 58.8 divides by 0.85; 36.1 applies 0.85 twice.",
    ].join("\n"),
    trap: "Female: multiply by 0.85 once. Check which weight the question wants.",
    source: SOURCE,
    needsVerification: true,
  },
  {
    id: "seedq-ibw",
    topic: "IBW (Devine)",
    domains: ["D1"],
    stem: "Calculate the ideal body weight (in kg) of a male patient who is 5 feet 10 inches tall.",
    options: ["68.5 kg", "73.0 kg", "96.0 kg", "160.6 kg"],
    correctIndex: 1,
    rationale: [
      "Formula (male): IBW = 50 kg + 2.3 kg x (inches over 5 feet).",
      "1. 5 ft 10 in = 10 inches over 5 feet",
      "2. 2.3 x 10 = 23 kg",
      "3. 50 + 23 = 73.0 kg",
      "Distractors: 68.5 uses the female base (45.5); 96.0 counts 20 inches (70 - 50) instead of inches over 60; 160.6 is 73 kg converted to pounds.",
    ].join("\n"),
    trap: "Use inches over 5 feet, the right sex-specific base, and answer in the units asked.",
    source: SOURCE,
    needsVerification: true,
  },
  {
    id: "seedq-adjbw",
    topic: "AdjBW",
    domains: ["D1"],
    stem: "A female patient is 5 feet 4 inches tall and weighs 100 kg. Calculate her adjusted body weight.",
    options: ["54.7 kg", "72.8 kg", "75.5 kg", "81.9 kg"],
    correctIndex: 1,
    rationale: [
      "Step 1, IBW (female): 45.5 + 2.3 x 4 = 45.5 + 9.2 = 54.7 kg",
      "Step 2, AdjBW = IBW + 0.4 x (TBW - IBW)",
      "   100 - 54.7 = 45.3",
      "   0.4 x 45.3 = 18.12",
      "   54.7 + 18.12 = 72.8 kg",
      "Distractors: 54.7 is the IBW only; 75.5 uses the male IBW (59.2 kg); 81.9 uses 0.6 instead of 0.4.",
    ].join("\n"),
    trap: "Find IBW first with the correct sex, then add 0.4 x the excess weight.",
    source: SOURCE,
    needsVerification: true,
  },
  {
    id: "seedq-bsa",
    topic: "BSA (Mosteller)",
    domains: ["D1"],
    stem: "Using the Mosteller formula, calculate the BSA of a patient who is 170 cm tall and weighs 72 kg.",
    options: ["1.84 m²", "1.98 m²", "2.73 m²", "3.40 m²"],
    correctIndex: 0,
    rationale: [
      "Formula: BSA (m²) = √[height (cm) x weight (kg) / 3600]",
      "1. 170 x 72 = 12,240",
      "2. 12,240 / 3600 = 3.40",
      "3. √3.40 = 1.84 m²",
      "Distractors: 3.40 forgets the square root; 1.98 uses the inch/pound divisor (3131) with cm and kg; 2.73 converts the weight to pounds but keeps 3600.",
    ].join("\n"),
    trap: "Don't forget the square root, and match the divisor to the units (3600 = cm and kg).",
    source: SOURCE,
    needsVerification: true,
  },
  {
    id: "seedq-ca",
    topic: "Corrected calcium",
    domains: ["D1"],
    stem: "A patient's serum calcium is 7.6 mg/dL and albumin is 2.0 g/dL. What is the corrected calcium?",
    options: ["6.0 mg/dL", "7.6 mg/dL", "9.2 mg/dL", "9.6 mg/dL", "10.8 mg/dL"],
    correctIndex: 2,
    rationale: [
      "Formula: Corrected Ca = measured Ca + 0.8 x (4 - albumin)",
      "1. 4 - 2.0 = 2.0",
      "2. 0.8 x 2.0 = 1.6",
      "3. 7.6 + 1.6 = 9.2 mg/dL",
      "Distractors: 7.6 is the uncorrected value; 6.0 subtracts the correction; 9.6 skips the 0.8; 10.8 uses 0.8 x 4 and forgets to subtract the albumin.",
    ].join("\n"),
    trap: "Low albumin makes the measured Ca look low: the correction is added, using 0.8 x (4 - albumin).",
    source: SOURCE,
    needsVerification: true,
  },
];
