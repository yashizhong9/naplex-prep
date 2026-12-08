import { NEW_SRS } from "./srs";
import { STARTER_SOURCE } from "./starterCardHelpers";
import type { Card } from "./types";

/**
 * Week 1 of Spring 2027 (study plan, page 5): "Cards: CrCl, IBW, AdjBW, BSA, corrected calcium, ANC." (D1)
 *
 * Only the CrCl formula is written out in the study plan (page 12). The other five are the
 * standard textbook formulas and are flagged `needsVerification` so the app reminds you to
 * check them against your PMD 626 (Calculations) notes and edit them to match how your course teaches them.
 */
/** Standard formulas, not written out in the PDF: tagged like the other pre-term starter cards. */
const VERIFY_SOURCE = STARTER_SOURCE;

export const SEED_CARDS: Card[] = [
  {
    id: "seed-crcl",
    kind: "basic",
    domains: ["D1"],
    front: "CrCl (Cockcroft-Gault): what is the formula?",
    back: "CrCl = (140 - age) x weight / (72 x SCr), x 0.85 if female.",
    trap: "Check which weight the question wants.",
    source: "NAPLEX Study Plan, page 12 (Quick recall sheet)",
    srs: NEW_SRS,
  },
  {
    id: "seed-ibw",
    kind: "basic",
    domains: ["D1"],
    front: "IBW (Devine): what is the formula for males and females?",
    back: "Male: IBW (kg) = 50 + 2.3 x (inches over 5 feet)\nFemale: IBW (kg) = 45.5 + 2.3 x (inches over 5 feet)",
    trap: "Use height in inches above 5 feet (1 inch = 2.54 cm), not total height.",
    source: VERIFY_SOURCE,
    needsVerification: true,
    srs: NEW_SRS,
  },
  {
    id: "seed-adjbw",
    kind: "basic",
    domains: ["D1"],
    front: "AdjBW (adjusted body weight): what is the formula?",
    back: "AdjBW = IBW + 0.4 x (TBW - IBW)\nTBW = total (actual) body weight",
    trap: "Used when actual weight is well above IBW (obesity). Use the cutoff your course teaches for when to switch to AdjBW.",
    source: VERIFY_SOURCE,
    needsVerification: true,
    srs: NEW_SRS,
  },
  {
    id: "seed-bsa",
    kind: "basic",
    domains: ["D1"],
    front: "BSA (Mosteller): what is the formula?",
    back: "BSA (m²) = √[ height (cm) x weight (kg) / 3600 ]",
    trap: "Watch the units: 3600 is for cm and kg. With inches and pounds the divisor is 3131.",
    source: VERIFY_SOURCE,
    needsVerification: true,
    srs: NEW_SRS,
  },
  {
    id: "seed-corrected-ca",
    kind: "basic",
    domains: ["D1"],
    front: "Corrected calcium (for low albumin): what is the formula?",
    back: "Corrected Ca (mg/dL) = measured Ca (mg/dL) + 0.8 x (4 - albumin [g/dL])",
    trap: "4 g/dL is the normal albumin used in the formula. Keep Ca in mg/dL and albumin in g/dL.",
    source: VERIFY_SOURCE,
    needsVerification: true,
    srs: NEW_SRS,
  },
  {
    id: "seed-anc",
    kind: "basic",
    domains: ["D1"],
    front: "ANC (absolute neutrophil count): what is the formula?",
    back: "ANC (cells/mm³) = WBC (cells/mm³) x (% segs + % bands) / 100",
    trap: "Include the bands. If WBC is reported as x10³/mm³, multiply by 1000 first.",
    source: VERIFY_SOURCE,
    needsVerification: true,
    srs: NEW_SRS,
  },
];
