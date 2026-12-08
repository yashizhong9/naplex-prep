import { cardBuilders, STARTER_SOURCE, type TermId } from "./starterCardHelpers";
import { T3_DECKS } from "./starterDecksT3";
import { T4_DECKS } from "./starterDecksT4";
import { T5_DECKS } from "./starterDecksT5";
import { T6_DECKS } from "./starterDecksT6";
import type { Card, Domain } from "./types";

/**
 * Pre-built starter decks for Trimesters 2–6, following the roadmap weeks on pages 5–9 of the study plan
 * and grouped by RxPrep-style chapter topics. T3–T6 decks live in sibling files (starterDecksT3.ts … T6.ts).
 *
 * Content uses standard reference values (FDA labeling, USP chapters, major guidelines). It was NOT taken
 * from your PMD syllabus, so every card carries STARTER_SOURCE and the "Verify vs. notes" badge until you
 * edit it after checking your course notes.
 */
export { STARTER_SOURCE };

const { qa, drug } = cardBuilders("t2");

// ---------------------------------------------------------------------------
// PMD 626 Calculations (D1). Week 1 (CrCl, IBW, AdjBW, BSA, corrected Ca, ANC) is the Phase 1 seed deck.

const CALC: Card[] = [
  // Week 2: concentrations
  qa(
    "pct-wv",
    2,
    ["D1"],
    "What does % w/v mean?",
    "Grams of solute per 100 mL of solution.\nExample: 5% w/v = 5 g/100 mL = 50 mg/mL.\n(% w/w = g per 100 g; % v/v = mL per 100 mL.)",
    "Match the type of percent to the units: w/v is g per 100 mL, not per 100 g.",
  ),
  qa(
    "ratio-1000",
    2,
    ["D1"],
    "Ratio strength 1:1000 (w/v): what concentration is that?",
    "1 g in 1000 mL = 0.1% w/v = 1 mg/mL.\n1:10,000 = 0.01% w/v = 0.1 mg/mL.",
    "Each extra zero in the ratio makes it 10 times weaker.",
  ),
  qa(
    "pct-to-ratio",
    2,
    ["D1"],
    "How do you convert a percent strength to a ratio strength (and back)?",
    "Ratio = 1 : (100 ÷ %)\nExample: 0.1% → 1 : (100 ÷ 0.1) = 1:1000\nBack to %: % = 100 ÷ the ratio's second number (1:1000 → 0.1%)",
    "Ratio strengths are written with 1 as the first term.",
  ),
  qa(
    "ppm",
    2,
    ["D1"],
    "What does ppm mean, and how does it convert to percent and mg/L?",
    "Parts per million: 1 part in 1,000,000 parts.\n1 ppm = 0.0001% = 1 mg/L (dilute aqueous solutions, w/v).\nppm → %: divide by 10,000.",
    "Move the decimal 4 places between ppm and percent.",
  ),
  qa(
    "c1v1",
    2,
    ["D1"],
    "C1V1 = C2V2: what is it for, and what is V2?",
    "Dilution or concentration problems: the amount of drug stays the same.\nC1 × V1 = C2 × V2, with the same units on both sides.\nV2 = the FINAL total volume.\nDiluent to add = V2 − V1.",
    "V2 is the final volume, not the volume of diluent you add.",
  ),
  // Week 3: mEq, osmolarity, alligation
  qa(
    "meq",
    3,
    ["D1"],
    "How do you convert mg to mmol and mEq?",
    "mmol = mg ÷ MW (molecular weight)\nmEq = mmol × valence\nSo: mEq = (mg × valence) ÷ MW",
    "Valence is the ion's charge (Na⁺ = 1, K⁺ = 1, Ca²⁺ = 2, Mg²⁺ = 2). For a salt like CaCl₂, 1 mmol = 2 mEq.",
  ),
  qa(
    "osmolarity",
    3,
    ["D1"],
    "How do you calculate osmolarity (mOsm/L)?",
    "mOsm/L = (g per L ÷ MW) × number of particles × 1000\nParticles: NaCl → 2, KCl → 2, CaCl₂ → 3, dextrose → 1 (does not dissociate).",
    "Count every particle the compound dissociates into; nonelectrolytes count as 1.",
  ),
  qa(
    "alligation-alternate",
    3,
    ["D1"],
    "Alligation alternate: how much of a higher and a lower strength do you mix to get a strength in between?",
    "Tic-tac-toe grid: higher % top left, lower % bottom left, desired % in the middle.\nParts of higher = desired − lower\nParts of lower = higher − desired\nTotal parts = the sum; scale the parts to the final quantity.",
    "A diluent (water, base, vehicle) counts as 0%. The desired strength must lie between the two.",
  ),
  qa(
    "alligation-medial",
    3,
    ["D1"],
    "Alligation medial: what does it calculate?",
    "The final % of a mixture of known amounts:\nFinal % = Σ(% × quantity) ÷ total quantity",
    "Use the same quantity units for every component.",
  ),
  // Week 4: IV rates, days supply
  qa(
    "flow-rate",
    4,
    ["D1"],
    "IV flow rate (mL/hr) and infusion time formulas?",
    "Flow rate (mL/hr) = total volume (mL) ÷ time (hr)\nInfusion time (hr) = total volume (mL) ÷ rate (mL/hr)",
    "Convert minutes and hours before you finish.",
  ),
  qa(
    "drip-rate",
    4,
    ["D1"],
    "Drip rate (gtt/min) formula?",
    "gtt/min = volume (mL) × drop factor (gtt/mL) ÷ time (min)\nMacrodrip sets: 10, 15 or 20 gtt/mL\nMicrodrip set: 60 gtt/mL (then gtt/min = mL/hr)",
    "Time must be in minutes. Use the drop factor given in the question.",
  ),
  qa(
    "days-supply",
    4,
    ["D1", "D2"],
    "Days supply formula?",
    "Days supply = total quantity dispensed ÷ quantity used per day\nExample: 90 tablets, 1 tablet three times daily → 90 ÷ 3 = 30 days.",
    "Convert liquids, inhalers and insulin to one unit first (e.g. U-100 insulin = 100 units/mL). Partial days are usually rounded down.",
  ),
  qa(
    "quantity",
    4,
    ["D1", "D2"],
    "Quantity to dispense formula?",
    "Quantity = amount per dose × doses per day × number of days",
    "Check whether the sig gives the amount per dose or per day.",
  ),
  // Week 5: weight-based and BSA dosing, conversions
  qa(
    "weight-based",
    5,
    ["D1"],
    "Weight-based dosing: how do you get a dose from mg/kg?",
    "1. Convert weight to kg (lb ÷ 2.2)\n2. Dose = mg/kg × weight (kg)\n3. If the order is mg/kg/DAY, divide by the number of doses per day for each dose.",
    "mg/kg/day vs mg/kg/dose is the classic trap. Check the result against the maximum dose.",
  ),
  qa(
    "bsa-dosing",
    5,
    ["D1"],
    "BSA-based dosing: how do you get a dose from mg/m²?",
    "Dose = mg/m² × BSA (m²)\nFind BSA first (Mosteller: √[height (cm) × weight (kg) ÷ 3600]).",
    "The units are m², not kg.",
  ),
  qa(
    "conversions",
    5,
    ["D1"],
    "Key unit conversions for pharmacy calculations?",
    "1 kg = 2.2 lb\n1 inch = 2.54 cm\n1 tsp = 5 mL · 1 tbsp = 15 mL\n1 fl oz ≈ 30 mL (29.57 mL)\n1 g = 1000 mg · 1 mg = 1000 mcg\n1 L = 1000 mL",
    "mcg vs mg is a 1000-fold error (page 12 trap words: check units).",
  ),
];

// ---------------------------------------------------------------------------
// Pharmaceutics & compounding basics (D1, D2): weeks 6–7.

const PHARMACEUTICS: Card[] = [
  qa(
    "bioavailability",
    6,
    ["D1"],
    "What is bioavailability (F)?",
    "The fraction of an administered dose that reaches the systemic circulation unchanged.\nIV: F = 1 (100%).\nF = AUC(oral) ÷ AUC(IV), adjusted for dose if the doses differ.\nReduced by incomplete absorption and first-pass metabolism.",
    "Converting IV to oral for the same exposure: oral dose ≈ IV dose ÷ F.",
  ),
  qa(
    "first-pass",
    6,
    ["D1"],
    "Which routes avoid (or reduce) first-pass hepatic metabolism?",
    "IV, IM, subcutaneous, sublingual/buccal, transdermal, inhaled, intranasal.\nRectal partly avoids it (the lower rectal veins drain into the systemic circulation, not the portal vein).",
    "Oral drugs pass through the gut wall and liver before reaching the circulation.",
  ),
  qa(
    "sl-buccal",
    6,
    ["D1"],
    "Sublingual vs buccal administration?",
    "Sublingual: under the tongue. Buccal: between the cheek and gum.\nBoth absorb through the oral mucosa straight into the systemic circulation (no first pass). Don't chew or swallow the tablet.",
  ),
  qa(
    "do-not-crush",
    6,
    ["D1", "D2"],
    "Why shouldn't enteric-coated or extended-release tablets be crushed?",
    "Enteric-coated: the coating protects the drug from stomach acid (or the stomach from the drug); crushing destroys it.\nExtended-release: crushing can release the whole dose at once (dose dumping).",
    "Watch for EC, DR, ER, XR, XL, SR, CR and LA in the product name.",
  ),
  qa(
    "storage-temps",
    6,
    ["D2"],
    "USP storage temperature definitions?",
    "Freezer: −25 to −10 °C (−13 to 14 °F)\nRefrigerator: 2 to 8 °C (36 to 46 °F)\nControlled room temperature: 20 to 25 °C (68 to 77 °F); excursions 15 to 30 °C allowed",
    "Refrigerated means 2–8 °C. Check the current USP definitions.",
  ),
  qa(
    "expiry-bud",
    6,
    ["D2"],
    "Expiration date vs beyond-use date (BUD)?",
    "Expiration date: set by the manufacturer for the product in its original, unopened container.\nBUD: the date after which a compounded or repackaged preparation should not be used; assigned by the pharmacy.",
    "Compounded preparations get a BUD. Check the current USP 795/797 BUD rules.",
  ),
  qa(
    "hh-equation",
    7,
    ["D1"],
    "Henderson-Hasselbalch for a weak acid and a weak base?",
    "Weak acid: pH = pKa + log([A⁻] ÷ [HA])  (ionized ÷ un-ionized)\nWeak base: pH = pKa + log([B] ÷ [BH⁺])  (un-ionized ÷ ionized)",
    "For an acid the ionized form is on top; for a base it is on the bottom.",
  ),
  qa(
    "ionization-rule",
    7,
    ["D1"],
    "When is a weak acid or a weak base mostly un-ionized?",
    "pH = pKa → 50% ionized.\nWeak acid: mostly un-ionized when pH < pKa (acid in acid).\nWeak base: mostly un-ionized when pH > pKa (base in base).\nEach pH unit from the pKa = 10-fold change in the ratio (1 unit ≈ 91:9, 2 units ≈ 99:1).",
    "Un-ionized = more lipid-soluble = crosses membranes. 'Like in like' stays un-ionized.",
  ),
  qa(
    "ion-trapping",
    7,
    ["D1"],
    "How does urine pH change the excretion of a weak acid (ion trapping)?",
    "Alkalinizing the urine (e.g. sodium bicarbonate) ionizes a weak acid such as salicylate in the renal tubule, so less is reabsorbed and more is excreted.\nAcidic urine does the same for weak bases.",
    "The ionized form is 'trapped' in the urine.",
  ),
  qa(
    "noyes-whitney",
    7,
    ["D1"],
    "Noyes-Whitney: what speeds up dissolution of a solid drug?",
    "Dissolution rate rises with:\n• Larger surface area (smaller particles, micronization)\n• Higher solubility of the drug in the diffusion layer (e.g., a salt form)\n• Thinner diffusion layer (more agitation)\nIt falls as the drug concentration in the bulk fluid rises.",
    "Smaller particle size = MORE surface area = FASTER dissolution.",
  ),
  qa(
    "suspension-emulsion",
    6,
    ["D1", "D2"],
    "Solution vs suspension vs emulsion?",
    "Solution: drug fully dissolved (one phase); fastest oral absorption of liquids.\nSuspension: solid particles dispersed in a liquid; must be shaken well before each dose.\nEmulsion: one liquid dispersed in another (oil-in-water or water-in-oil) with an emulsifying agent.",
    "\"Shake well\" is the key counseling point for suspensions (uneven dosing otherwise).",
  ),
  qa(
    "excipients",
    6,
    ["D1", "D2"],
    "Why do excipients matter clinically?",
    "\"Inactive\" ingredients can still cause problems: lactose (intolerance), dyes such as tartrazine (sensitivity), alcohol (children, disulfiram/metronidazole), benzyl alcohol (neonates: gasping syndrome), sugar (diabetes), and gluten or peanut-derived oils (allergy).",
    "Check excipients when a patient reacts to one brand or generic but not another.",
  ),
];

// ---------------------------------------------------------------------------
// PMD 624 OTC & self-care (D3, D4): weeks 8–10.

const OTC: Card[] = [
  // Week 8: pain/fever, cough/cold, allergy
  qa(
    "apap-max",
    8,
    ["D3"],
    "Acetaminophen daily maximums (adults)?",
    "4,000 mg/day: general maximum\n3,000 mg/day: conservative limit (used on many OTC labels and in self-care)\n2,000 mg/day: liver disease, or often with regular alcohol use",
    "Count ALL sources: cough/cold, 'PM' sleep and opioid combination products often contain acetaminophen (APAP).",
  ),
  drug("acetaminophen", 8, ["D3"], {
    drug: "Acetaminophen (Tylenol)",
    drugClass: "Non-opioid analgesic and antipyretic",
    mechanism: "Inhibits prostaglandin synthesis in the CNS (central COX inhibition); exact mechanism not fully understood. Little peripheral anti-inflammatory effect.",
    adverseEffects: "Well tolerated at recommended doses. Hepatotoxicity with overdose or when the daily maximum is exceeded.",
    interaction: "Warfarin: regular use of higher doses can raise the INR. Chronic heavy alcohol use increases the risk of liver injury.",
    monitoring: "Total daily dose from all products. Liver function in liver disease or long-term high-dose use; INR if on warfarin.",
    counseling: "Do not exceed the daily maximum. Check other medicines for acetaminophen (APAP). Ask a doctor first if you have 3 or more alcoholic drinks every day.",
    trap: "Not an NSAID: no anti-inflammatory effect and no GI-bleeding or renal risk at normal doses. Overdose antidote: NAC (page 12).",
  }),
  qa(
    "nsaid-gi",
    8,
    ["D3"],
    "OTC NSAIDs: who is at higher risk of stomach bleeding (label warning)?",
    "Age 60 or older\nPrior stomach ulcer or bleeding problems\nTaking a blood thinner (anticoagulant/antiplatelet) or a steroid\nTaking other NSAIDs\n3 or more alcoholic drinks a day\nTaking more, or for longer, than directed",
    "For these patients, acetaminophen is often the safer OTC analgesic.",
  ),
  qa(
    "nsaid-renal-cv",
    8,
    ["D3"],
    "NSAID kidney and cardiovascular cautions?",
    "Kidney: NSAIDs reduce prostaglandin-dependent renal blood flow → risk of acute kidney injury, especially in older adults, dehydration, CKD, heart failure, cirrhosis, or with an ACE inhibitor/ARB plus a diuretic ('triple whammy').\nCV: can raise blood pressure and cause fluid retention; increased heart attack and stroke risk.",
  ),
  drug("ibuprofen", 8, ["D3"], {
    drug: "Ibuprofen (Advil, Motrin)",
    drugClass: "NSAID (nonselective COX-1/COX-2 inhibitor), propionic acid derivative",
    mechanism: "Reversibly inhibits COX-1 and COX-2 → less prostaglandin synthesis (analgesic, antipyretic, anti-inflammatory).",
    adverseEffects: "GI upset, ulcers and bleeding; kidney injury; increased BP and fluid retention; increased heart attack and stroke risk.",
    interaction: "Low-dose aspirin: ibuprofen can block aspirin's antiplatelet effect (FDA: take ibuprofen at least 30 min after immediate-release aspirin, or more than 8 hours before it). Also anticoagulants (bleeding) and ACE inhibitors/ARBs + diuretics (kidney).",
    monitoring: "Blood pressure, kidney function and signs of GI bleeding with regular use.",
    counseling: "Take with food or milk if it upsets your stomach. OTC: no more than 1,200 mg/day; don't use for pain more than 10 days or fever more than 3 days without asking a doctor.",
    trap: "The OTC maximum (1,200 mg/day) is lower than the prescription maximum (3,200 mg/day).",
  }),
  qa(
    "decongestant-htn",
    8,
    ["D3"],
    "Oral decongestants and high blood pressure: what's the concern, and what are the alternatives?",
    "Pseudoephedrine and phenylephrine are sympathomimetics (alpha-agonists): they can raise BP and heart rate.\nLabel: ask a doctor first with high blood pressure, heart disease, thyroid disease, diabetes, or trouble urinating from an enlarged prostate. Do not use with an MAOI or within 2 weeks of stopping one.\nAlternatives: saline nasal spray, a short course of a topical nasal decongestant, or 'HBP' cough/cold products without a decongestant.",
    "Topical nasal decongestants (e.g. oxymetazoline): no more than 3 days, or rebound congestion (rhinitis medicamentosa).",
  ),
  drug("pseudoephedrine", 8, ["D3"], {
    drug: "Pseudoephedrine (Sudafed)",
    drugClass: "Oral nasal decongestant (sympathomimetic)",
    mechanism: "Stimulates alpha-adrenergic receptors (directly and by releasing norepinephrine) → vasoconstriction of the nasal mucosa.",
    adverseEffects: "Insomnia, nervousness, restlessness, increased blood pressure and heart rate, palpitations.",
    interaction: "MAOIs: risk of hypertensive crisis. Do not use with an MAOI or within 2 weeks of stopping one.",
    monitoring: "Blood pressure and heart rate in patients with hypertension or heart disease.",
    counseling: "Can keep you awake, so avoid taking it close to bedtime. Ask a doctor first if you have high blood pressure, heart disease, thyroid disease, diabetes, or trouble urinating from an enlarged prostate.",
    trap: "Sold behind the counter (Combat Methamphetamine Epidemic Act): photo ID and logbook; purchase limits 3.6 g/day and 9 g per 30 days.",
  }),
  qa(
    "antihistamine-gens",
    8,
    ["D3"],
    "1st- vs 2nd-generation antihistamines?",
    "1st gen (diphenhydramine, chlorpheniramine, doxylamine): cross the blood-brain barrier → sedation; anticholinergic effects (dry mouth, constipation, urinary retention, confusion). Avoid in older adults (Beers criteria); can cause paradoxical excitation in young children.\n2nd gen (loratadine, desloratadine, cetirizine, levocetirizine, fexofenadine): peripherally selective, little sedation; preferred for allergic rhinitis.",
    "Cetirizine is the most sedating 2nd-gen option. Take fexofenadine with water, not fruit juice (juice lowers absorption).",
  ),
  drug("diphenhydramine", 8, ["D3"], {
    drug: "Diphenhydramine (Benadryl)",
    drugClass: "First-generation H1 antihistamine (ethanolamine)",
    mechanism: "Blocks H1 receptors centrally and peripherally; also strongly anticholinergic.",
    adverseEffects: "Sedation, dizziness, dry mouth, constipation, urinary retention, blurred vision, confusion (especially in older adults).",
    interaction: "Additive CNS depression with alcohol, opioids, benzodiazepines and other sedatives; additive anticholinergic effects with other anticholinergic drugs.",
    monitoring: "Drowsiness, confusion and urinary retention, especially in older adults.",
    counseling: "May cause drowsiness: avoid driving and alcohol. Ask a doctor first if you have glaucoma, trouble urinating from an enlarged prostate, or a breathing problem such as emphysema or chronic bronchitis. Don't use with other diphenhydramine products, including topical ones.",
    trap: "On the Beers list (strongly anticholinergic): avoid in older adults. It is the sleep ingredient in many 'PM' products.",
  }),
  // Week 9: GI and smoking cessation
  qa(
    "gerd-options",
    9,
    ["D3"],
    "OTC heartburn options: antacids vs H2RAs vs PPIs?",
    "Antacids: fastest relief but short-acting; for occasional heartburn.\nH2RAs (famotidine): longer-lasting; can be taken 15–60 min before a meal that causes heartburn, to prevent it.\nPPIs (omeprazole, esomeprazole, lansoprazole): for frequent heartburn (2 or more days a week); not for immediate relief, full effect can take 1–4 days.",
    "OTC PPI course: once daily before breakfast for 14 days; no more often than every 4 months without a doctor.",
  ),
  drug("omeprazole", 9, ["D3"], {
    drug: "Omeprazole (Prilosec OTC)",
    drugClass: "Proton pump inhibitor (PPI)",
    mechanism: "Irreversibly inhibits the H⁺/K⁺-ATPase (proton pump) in gastric parietal cells → less acid secretion.",
    adverseEffects: "Headache, diarrhea, abdominal pain. Long-term use: C. difficile infection, low magnesium, vitamin B12 deficiency, fracture risk.",
    interaction: "Clopidogrel: omeprazole inhibits CYP2C19 and reduces clopidogrel activation; avoid the combination. Also lowers absorption of drugs that need stomach acid.",
    monitoring: "Symptom relief. With long-term use, magnesium and B12 as clinically indicated.",
    counseling: "OTC: 1 tablet daily before eating in the morning, swallowed whole with water, for 14 days. Not for immediate relief. Don't repeat a course more often than every 4 months without a doctor.",
    trap: "Omeprazole is the 'O' in SICKFACES.COM: a CYP inhibitor (page 12).",
  }),
  qa(
    "diarrhea",
    9,
    ["D3"],
    "OTC diarrhea: loperamide vs bismuth subsalicylate, and when not to self-treat?",
    "Oral rehydration is the first priority.\nLoperamide: slows gut motility.\nBismuth subsalicylate: contains a salicylate. Avoid with aspirin allergy, anticoagulants, and in children/teens recovering from flu or chickenpox (Reye's syndrome). Can turn the tongue and stool black (harmless).\nRefer instead if there are bloody stools, a high fever, signs of dehydration, or diarrhea lasting more than 2 days.",
    "Black stool from bismuth is harmless; black, tarry stool without bismuth can mean GI bleeding: refer.",
  ),
  drug("loperamide", 9, ["D3"], {
    drug: "Loperamide (Imodium A-D)",
    drugClass: "Antidiarrheal (peripherally acting opioid agonist)",
    mechanism: "Activates mu-opioid receptors in the intestinal wall → slower motility and longer transit time. Does not reach the CNS at recommended doses.",
    adverseEffects: "Constipation, abdominal cramping, dizziness. Very high (misuse) doses: QT prolongation and serious arrhythmias.",
    interaction: "Drugs that inhibit CYP3A4 or P-glycoprotein can raise loperamide levels and cardiac risk.",
    monitoring: "Stool frequency and hydration. Stop and ask a doctor if diarrhea lasts more than 2 days.",
    counseling: "Adults: 4 mg after the first loose stool, then 2 mg after each loose stool; no more than 8 mg in 24 hours (OTC). Drink plenty of fluids.",
    trap: "Don't use with bloody stool or fever (possible invasive infection). High doses can cause dangerous heart rhythms.",
  }),
  qa(
    "laxatives",
    9,
    ["D3"],
    "OTC laxative classes and typical onset?",
    "Bulk-forming (psyllium, methylcellulose): 12–72 h; take with a full glass of water.\nStool softener (docusate): 12–72 h.\nOsmotic: PEG 3350 1–3 days; magnesium hydroxide 30 min–6 h.\nStimulant (senna, oral bisacodyl): 6–12 h.\nBisacodyl suppository: 15–60 min.",
    "Don't take enteric-coated bisacodyl within 1 hour of antacids or milk (the coating dissolves early). Avoid magnesium and phosphate laxatives in kidney disease.",
  ),
  qa(
    "nrt-options",
    9,
    ["D3"],
    "OTC smoking cessation options?",
    "Nicotine replacement therapy (NRT): patch (long-acting); gum and lozenge (short-acting).\nThe patch plus a short-acting form works better than one form alone.\nPrescription only (not OTC): varenicline, bupropion SR, nicotine inhaler and nasal spray.",
    "Pair medication with counseling or quitline support (1-800-QUIT-NOW).",
  ),
  qa(
    "nrt-patch",
    9,
    ["D3"],
    "Nicotine patch: starting dose by cigarettes per day?",
    "More than 10 cigarettes/day: start 21 mg/day (step 1), then step down to 14 mg and 7 mg.\n10 or fewer cigarettes/day: start 14 mg/day (step 2), then 7 mg.",
    "One patch daily on clean, dry, hairless skin; rotate sites. Remove at bedtime if vivid dreams or sleep problems occur.",
  ),
  qa(
    "nrt-gum",
    9,
    ["D3"],
    "Nicotine gum or lozenge: 2 mg or 4 mg?",
    "First cigarette within 30 minutes of waking → 4 mg.\nFirst cigarette more than 30 minutes after waking → 2 mg.",
    "Gum: 'chew and park' (chew slowly until it tingles, then park it between cheek and gum). No eating or drinking 15 minutes before or while using.",
  ),
  // Week 10: red flags and referral
  qa(
    "label-limits",
    10,
    ["D3", "D4"],
    "OTC label 'stop use and ask a doctor' time limits?",
    "Pain (adult analgesics): more than 10 days\nFever: more than 3 days\nCough: more than 7 days, or comes with fever, rash or a lasting headache\nDiarrhea (loperamide): more than 2 days\nHeartburn (OTC PPI): more than 14 days, or more than one course every 4 months\nLaxatives: more than 7 days",
    "These are self-care limits; past them, refer.",
  ),
  qa(
    "redflag-gi",
    10,
    ["D3", "D4"],
    "GI red flags that need referral instead of self-care?",
    "Trouble or pain swallowing; vomiting blood; black or bloody stools; unexplained weight loss; chest pain (especially with sweating, shortness of breath, or pain spreading to the arm or jaw); heartburn that persists despite OTC treatment; a sudden change in bowel habits lasting over 2 weeks; rectal bleeding.",
  ),
  qa(
    "redflag-headache",
    10,
    ["D3", "D4"],
    "Headache red flags that need referral?",
    "Sudden, severe 'worst headache of my life'; headache with fever and a stiff neck; after a head injury; with neurologic symptoms (confusion, weakness, vision or speech changes); a new pattern in an older adult, or a headache that keeps getting worse.",
  ),
  qa(
    "redflag-peds",
    10,
    ["D3", "D4"],
    "Pediatric OTC cautions?",
    "OTC cough and cold products: labeled 'do not use' in children under 4 (FDA advises against use under 2).\nNo aspirin or salicylates (including bismuth subsalicylate) in children and teens, especially with flu or chickenpox: Reye's syndrome.\nDose by weight when possible, with the measuring device that comes with the product.",
  ),
  qa(
    "refer-general",
    10,
    ["D3", "D4"],
    "General self-care exclusions: when do you refer instead of recommending an OTC product?",
    "Symptoms that are severe, last beyond the label limits, or keep coming back; signs of a serious condition; when an OTC product could mask a more serious problem; and high-risk patients (pregnant or breastfeeding, infants, older adults with several conditions or medicines) when no product is clearly appropriate.",
  ),
  // Week 11: supplements, herbals, interactions
  qa(
    "dshea",
    11,
    ["D4", "D3"],
    "How are dietary supplements regulated in the US?",
    "Under DSHEA (1994) supplements are regulated as foods, not drugs: no FDA approval for safety or efficacy before marketing. Labels may make structure/function claims (with a disclaimer) but not claims to treat or cure disease.\nA USP Verified mark means the product contains what the label says and meets quality standards; it does not mean the product works.",
    "\"Natural\" ≠ safe, and FDA does not pre-approve supplements.",
  ),
  qa(
    "st-johns-wort",
    11,
    ["D3"],
    "St. John's wort: the two big interaction problems?",
    "1. Induces CYP3A4 and P-gp → lowers levels of oral contraceptives (breakthrough bleeding, pregnancy), cyclosporine/tacrolimus, warfarin, many HIV antiretrovirals, digoxin.\n2. Serotonergic → serotonin syndrome with SSRIs, SNRIs, triptans, tramadol.",
    "Always ask about herbals before an OC, transplant drug, or antidepressant.",
  ),
  qa(
    "bleeding-herbals",
    11,
    ["D3"],
    "Which supplements raise bleeding risk with warfarin or antiplatelets?",
    "The \"4 G's\": ginkgo, garlic, ginger, ginseng (ginseng may also lower the INR). Also fish oil (high doses), vitamin E (high doses), and dong quai.",
    "Many are stopped before surgery for the same reason.",
  ),
  qa(
    "red-yeast-rice",
    11,
    ["D3"],
    "Red yeast rice: why does it matter?",
    "It contains monacolin K, which is chemically identical to lovastatin. It carries the same myopathy and CYP3A4 interaction risks as a statin, and the amount varies between products.",
    "A patient on a statin plus red yeast rice is effectively on two statins.",
  ),
  qa(
    "kava",
    11,
    ["D3"],
    "Kava and black cohosh: the key safety concern?",
    "Both have reports of hepatotoxicity. Kava also adds to CNS depression with alcohol, benzodiazepines, and other sedatives.",
    "Supplement + new jaundice or dark urine → think liver injury.",
  ),
];

// ---------------------------------------------------------------------------
// Communication, counseling & ethics (D4): week 12.

const ETHICS: Card[] = [
  qa(
    "ethics-principles",
    12,
    ["D4"],
    "The four core principles of biomedical ethics?",
    "Autonomy: respect the patient's right to make informed decisions.\nBeneficence: act in the patient's best interest.\nNonmaleficence: do no harm.\nJustice: fair distribution of care and resources.\nRelated: veracity (truthfulness) and fidelity (keeping promises).",
    "Patient refuses a recommended drug after counseling = autonomy wins over beneficence.",
  ),
  qa(
    "informed-consent",
    12,
    ["D4"],
    "What makes consent truly informed?",
    "The patient has decision-making capacity, gets adequate disclosure (nature, benefits, risks, alternatives, including no treatment), understands it, and decides voluntarily (no coercion).",
    "Capacity is a clinical judgment for a specific decision; competence is a legal determination by a court.",
  ),
  qa(
    "confidentiality",
    12,
    ["D4"],
    "HIPAA: what is PHI and what is the 'minimum necessary' rule?",
    "PHI = individually identifiable health information (name, DOB, address, Rx history, etc.) in any form.\nMinimum necessary: use or disclose only the least PHI needed for the purpose. It does not apply to disclosures for treatment.\nPatients have a right to access their records and to receive a Notice of Privacy Practices.",
    "Treatment, payment, and operations (TPO) disclosures do not need separate patient authorization.",
  ),
  qa(
    "conscientious-objection",
    12,
    ["D4"],
    "A pharmacist has a moral objection to dispensing a drug. What is the professional standard?",
    "APhA policy: the pharmacist may step away from participating, but the system must ensure the patient still gets the therapy (another pharmacist or a referral) without obstruction or judgment. State laws differ.",
    "Stepping away is allowed; blocking access is not.",
  ),
  qa(
    "three-prime",
    12,
    ["D4"],
    "The Indian Health Service 'three prime questions' for counseling a new prescription?",
    "1. What did your doctor tell you the medication is for?\n2. How did your doctor tell you to take it?\n3. What did your doctor tell you to expect?\nThen fill in gaps and finish with a final verification (teach-back).",
    "They are open-ended on purpose: yes/no questions hide gaps in understanding.",
  ),
  qa(
    "teach-back",
    12,
    ["D4"],
    "What is the teach-back method?",
    "Ask the patient to explain or show, in their own words, how they will use the medicine (\"Just to make sure I explained it clearly, can you tell me how you'll take this?\"). Re-teach anything missed and check again.",
    "Teach-back tests how well YOU explained, not the patient. \"Do you understand?\" is not teach-back.",
  ),
  qa(
    "open-ended",
    12,
    ["D4"],
    "Open-ended vs closed-ended questions: when to use each?",
    "Open-ended (\"How have you been taking your inhaler?\") gathers more information and starts the conversation.\nClosed-ended (\"Do you take it every day?\") confirms specific facts.\nStart open, then narrow with closed questions.",
    "Avoid leading questions (\"You're not missing doses, are you?\").",
  ),
  qa(
    "mi-oars",
    12,
    ["D4"],
    "Motivational interviewing: what are the OARS skills?",
    "Open-ended questions\nAffirmations\nReflective listening\nSummarizing\nThe goal is to draw out the patient's own reasons for change rather than lecture.",
    "Arguing for change builds resistance; reflect the patient's ambivalence instead.",
  ),
  qa(
    "stages-of-change",
    12,
    ["D4"],
    "Stages of change (transtheoretical model)?",
    "Precontemplation (not considering change within 6 months) → Contemplation (thinking about it within 6 months) → Preparation (planning within 30 days) → Action (changed, < 6 months) → Maintenance (> 6 months). Relapse can happen at any point.",
    "Match the intervention to the stage: don't hand a quit date to someone in precontemplation.",
  ),
  qa(
    "health-literacy",
    12,
    ["D4"],
    "Counseling a patient with limited health literacy?",
    "Use plain language and no jargon, limit to 2–3 key points, use pictures or demonstrations, check understanding with teach-back, and give simple written materials. Use a professional medical interpreter for limited English proficiency, not family members.",
    "Education level does not predict health literacy, so use universal precautions with everyone.",
  ),
  qa(
    "empathy",
    12,
    ["D4"],
    "What does an empathic response look like?",
    "Recognize and reflect the patient's feeling without judging or fixing it right away: \"It sounds like you're worried these side effects will keep you from working.\" Then move to problem-solving.",
    "Reassurance (\"Don't worry, it'll be fine\") dismisses the feeling, so it is not empathy.",
  ),
  qa(
    "sbar",
    12,
    ["D4", "D5"],
    "What is SBAR?",
    "A structured way to communicate with another provider:\nSituation: what is happening now\nBackground: relevant history\nAssessment: what you think the problem is\nRecommendation: what you want done",
    "Lead with your recommendation clearly; don't make the prescriber guess.",
  ),
];

export interface StarterDeck {
  id: string;
  /** Trimester the deck belongs to (Spring 2027 = t2 … Summer 2028 = t6). */
  term: TermId;
  title: string;
  /** RxPrep-style chapter topic(s) the deck lines up with. */
  chapter: string;
  course: string;
  domains: Domain[];
  description: string;
  cards: Card[];
  /** Week 1 calc cards already exist as the Phase 1 seed deck. */
  includesSeedWeek1?: boolean;
}

const T2_DECKS: StarterDeck[] = [
  {
    id: "calc",
    term: "t2",
    title: "PMD 626 Calculations",
    chapter: "Calculations",
    course: "PMD 626 · weeks 2–5",
    domains: ["D1"],
    description: "% w/v, ratio strength, ppm, C1V1 = C2V2, mEq, osmolarity, alligation, IV and drip rates, days supply, weight- and BSA-based dosing.",
    cards: CALC,
    includesSeedWeek1: true,
  },
  {
    id: "pharmaceutics",
    term: "t2",
    title: "Pharmaceutics & Compounding Basics",
    chapter: "Pharmaceutics / Drug Formulations",
    course: "Spring 2027 weeks 6–7",
    domains: ["D1", "D2"],
    description: "Dosage forms and routes, bioavailability and first pass, dissolution, excipients, storage and stability, Henderson-Hasselbalch, pKa and ionization.",
    cards: PHARMACEUTICS,
  },
  {
    id: "otc",
    term: "t2",
    title: "PMD 624 OTC & Self-Care",
    chapter: "Self-Care / OTC + Dietary Supplements",
    course: "PMD 624 · weeks 8–11",
    domains: ["D3", "D4"],
    description: "Acetaminophen limits, NSAID cautions, decongestants and HTN, antihistamines, GERD, diarrhea, constipation, smoking cessation, red-flag referrals, supplement interactions.",
    cards: OTC,
  },
  {
    id: "ethics",
    term: "t2",
    title: "Communication, Counseling & Ethics",
    chapter: "Communication / Ethics",
    course: "Spring 2027 week 12",
    domains: ["D4"],
    description: "Bioethics principles, informed consent, HIPAA, conscientious objection, three prime questions, teach-back, motivational interviewing, health literacy, SBAR.",
    cards: ETHICS,
  },
];

export const STARTER_DECKS: StarterDeck[] = [...T2_DECKS, ...T3_DECKS, ...T4_DECKS, ...T5_DECKS, ...T6_DECKS];

export const ALL_STARTER_CARDS: Card[] = STARTER_DECKS.flatMap((d) => d.cards);

export const TERM_LABELS: Record<TermId, string> = {
  t2: "Spring 2027 · Trimester 2",
  t3: "Summer 2027 · Trimester 3",
  t4: "Fall 2027 · Trimester 4",
  t5: "Spring 2028 · Trimester 5",
  t6: "Summer 2028 · Trimester 6",
};

/** Decks that are active (in the due queue) the first time the app runs. Everything else starts paused. */
export const DEFAULT_ACTIVE_TERMS: TermId[] = ["t2"];
