// ============================================
// Ova AI - PCOD & PCOS Detection Engine
// Covers BOTH Polycystic Ovarian Disease (PCOD)
// AND Polycystic Ovary Syndrome (PCOS)
// ============================================

export interface BloodValues {
  lh: number;
  fsh: number;
  testosterone: number;
  dhea_s: number;
  amh: number;
  prolactin: number;
  tsh: number;
  progesterone: number;
  estradiol: number;          // Added for PCOD differentiation
  fasting_insulin: number;
  fasting_glucose: number;
  hba1c: number;
  total_cholesterol: number;
  hdl: number;
  ldl: number;
  triglycerides: number;
  vitamin_d: number;
  cortisol: number;           // Added - stress hormone
}

export interface PersonalInfo {
  age: number;
  weight: number;
  height: number;
  waist: number;
  bmi: number;
  cycle_length: number;
  period_duration: number;
  cycle_regularity: 'regular' | 'irregular' | 'very_irregular' | 'absent';
}

export interface Symptoms {
  // Shared symptoms (PCOD & PCOS)
  irregular_periods: boolean;
  weight_gain: boolean;
  excess_hair_growth: boolean;
  acne: boolean;
  hair_loss: boolean;
  dark_skin_patches: boolean;
  difficulty_pregnant: boolean;
  mood_swings: boolean;
  fatigue: boolean;
  pelvic_pain: boolean;
  sleep_problems: boolean;
  heavy_bleeding: boolean;
  fast_food: boolean;
  family_pcos: boolean;
  family_diabetes: boolean;
  // PCOD-specific
  bloating: boolean;
  breast_tenderness: boolean;
  mild_weight_gain: boolean;
  // PCOS-specific
  severe_acne: boolean;
  deepening_voice: boolean;
  insulin_resistance_signs: boolean;
  anxiety_depression: boolean;
}

export interface UltrasoundData {
  left_ovary_volume: number;
  right_ovary_volume: number;
  left_follicle_count: number;
  right_follicle_count: number;
  avg_follicle_size: number;
  endometrial_thickness: number;
  // Additional ultrasound findings
  ovarian_stroma: 'normal' | 'increased' | 'unknown';
}

export interface BloodAnalysisItem {
  test: string;
  value: number;
  unit: string;
  normal_range: string;
  status: 'Normal' | 'HIGH' | 'LOW';
  statusIcon: string;
  relevance?: string; // Which condition it's most relevant to
}

export interface PhenotypeResult {
  phenotype: string;
  severity: string;
  description: string;
  hyperandrogenism: boolean;
  ovulatory_dysfunction: boolean;
  polycystic_ovaries: boolean;
  condition: 'PCOD' | 'PCOS' | 'Both' | 'None';
}

export interface ComplicationRisks {
  diabetes_risk: number;
  heart_risk: number;
  fertility_risk: number;
  thyroid_risk: number;     // Added
  mental_health_risk: number; // Added
}

export interface Recommendations {
  diet: string[];
  exercise: string[];
  lifestyle: string[];
  medical: string[];
  supplements: string[];
  pcod_specific?: string[];  // Extra PCOD tips
  pcos_specific?: string[];  // Extra PCOS tips
}

export interface ConditionResult {
  condition: 'PCOD' | 'PCOS' | 'Both' | 'None';
  pcodScore: number;
  pcosScore: number;
  primaryDiagnosis: string;
  explanation: string;
  severity: 'Mild' | 'Moderate' | 'Severe' | 'Not Detected';
}

export interface AnalysisResult {
  diagnosis: string;
  risk_score: number;
  risk_level: string;
  risk_color: string;
  recommendation: string;
  condition_result: ConditionResult;
  blood_analysis: BloodAnalysisItem[];
  abnormal_count: number;
  phenotype: PhenotypeResult;
  complication_risks: ComplicationRisks;
  recommendations: Recommendations;
}

// -----------------------------------------------
// Normal Ranges for Blood Tests
// -----------------------------------------------
const NORMAL_RANGES: Record<string, { min: number; max: number; unit: string; label: string; relevance: string }> = {
  lh:                { min: 1.0,  max: 12.0,  unit: 'mIU/mL',  label: 'LH',               relevance: 'PCOS' },
  fsh:               { min: 1.5,  max: 12.0,  unit: 'mIU/mL',  label: 'FSH',               relevance: 'PCOD/PCOS' },
  lh_fsh_ratio:      { min: 0.5,  max: 2.0,   unit: 'ratio',    label: 'LH/FSH Ratio',     relevance: 'PCOS' },
  testosterone:      { min: 15,   max: 70,    unit: 'ng/dL',   label: 'Testosterone',      relevance: 'PCOS' },
  dhea_s:            { min: 35,   max: 430,   unit: 'μg/dL',   label: 'DHEA-S',            relevance: 'PCOS' },
  amh:               { min: 1.0,  max: 4.0,   unit: 'ng/mL',   label: 'AMH',               relevance: 'PCOD/PCOS' },
  prolactin:         { min: 2.0,  max: 29.0,  unit: 'ng/mL',   label: 'Prolactin',         relevance: 'PCOD/PCOS' },
  tsh:               { min: 0.4,  max: 4.0,   unit: 'mIU/L',   label: 'TSH',               relevance: 'PCOD/PCOS' },
  progesterone:      { min: 0.1,  max: 25.0,  unit: 'ng/mL',   label: 'Progesterone',      relevance: 'PCOD' },
  estradiol:         { min: 30,   max: 400,   unit: 'pg/mL',   label: 'Estradiol (E2)',    relevance: 'PCOD' },
  cortisol:          { min: 6,    max: 23,    unit: 'μg/dL',   label: 'Cortisol',          relevance: 'PCOS' },
  fasting_insulin:   { min: 2.0,  max: 25.0,  unit: 'μIU/mL',  label: 'Fasting Insulin',   relevance: 'PCOS' },
  fasting_glucose:   { min: 70,   max: 100,   unit: 'mg/dL',   label: 'Fasting Glucose',   relevance: 'PCOS' },
  hba1c:             { min: 4.0,  max: 5.7,   unit: '%',        label: 'HbA1c',             relevance: 'PCOS' },
  homa_ir:           { min: 0.5,  max: 2.5,   unit: 'score',   label: 'HOMA-IR',           relevance: 'PCOS' },
  total_cholesterol: { min: 0,    max: 200,   unit: 'mg/dL',   label: 'Total Cholesterol', relevance: 'PCOD/PCOS' },
  hdl:               { min: 40,   max: 60,    unit: 'mg/dL',   label: 'HDL',               relevance: 'PCOD/PCOS' },
  ldl:               { min: 0,    max: 130,   unit: 'mg/dL',   label: 'LDL',               relevance: 'PCOD/PCOS' },
  triglycerides:     { min: 0,    max: 150,   unit: 'mg/dL',   label: 'Triglycerides',     relevance: 'PCOD/PCOS' },
  vitamin_d:         { min: 30,   max: 100,   unit: 'ng/mL',   label: 'Vitamin D',         relevance: 'PCOD/PCOS' },
};

// -----------------------------------------------
// Symptom Weights (PCOS-weighted)
// -----------------------------------------------
const SYMPTOM_WEIGHTS_PCOS: Record<string, number> = {
  irregular_periods: 20, weight_gain: 8, excess_hair_growth: 15, severe_acne: 12,
  acne: 8, hair_loss: 7, dark_skin_patches: 10, difficulty_pregnant: 12,
  mood_swings: 4, fatigue: 4, pelvic_pain: 5, sleep_problems: 3, heavy_bleeding: 6,
  fast_food: 3, family_pcos: 14, family_diabetes: 8, deepening_voice: 10,
  insulin_resistance_signs: 12, anxiety_depression: 5,
};

// -----------------------------------------------
// Symptom Weights (PCOD-weighted) — used for PCOD-specific tips
// -----------------------------------------------
export const SYMPTOM_WEIGHTS_PCOD: Record<string, number> = {
  irregular_periods: 18, weight_gain: 10, excess_hair_growth: 8, acne: 10,
  hair_loss: 8, dark_skin_patches: 7, difficulty_pregnant: 10, mood_swings: 6,
  fatigue: 5, pelvic_pain: 8, sleep_problems: 5, heavy_bleeding: 10,
  fast_food: 4, family_pcos: 12, family_diabetes: 6, bloating: 8,
  breast_tenderness: 6, mild_weight_gain: 7,
};

// -----------------------------------------------
// Helper: Calculate BMI
// -----------------------------------------------
export function calculateBMI(weight: number, height: number): number {
  if (weight <= 0 || height <= 0) return 0;
  return weight / Math.pow(height / 100, 2);
}

// -----------------------------------------------
// Helper: Calculate HOMA-IR
// -----------------------------------------------
export function calculateHOMA_IR(insulin: number, glucose: number): number {
  if (insulin <= 0 || glucose <= 0) return 0;
  return (insulin * glucose) / 405;
}

// -----------------------------------------------
// Analyze Blood Report - Flag Abnormal Values
// -----------------------------------------------
export function analyzeBloodReport(blood: Partial<BloodValues>): { items: BloodAnalysisItem[]; abnormal: number } {
  const items: BloodAnalysisItem[] = [];
  let abnormal = 0;

  const lh_fsh_ratio = (blood.lh && blood.fsh && blood.fsh > 0) ? blood.lh / blood.fsh : 0;
  const homa_ir = (blood.fasting_insulin && blood.fasting_glucose)
    ? calculateHOMA_IR(blood.fasting_insulin, blood.fasting_glucose) : 0;

  const allValues: Record<string, number> = {
    ...Object.fromEntries(
      Object.entries(blood).filter(([, v]) => v !== undefined && v > 0).map(([k, v]) => [k, v as number])
    ),
    ...(lh_fsh_ratio > 0 ? { lh_fsh_ratio } : {}),
    ...(homa_ir > 0 ? { homa_ir } : {}),
  };

  for (const [key, value] of Object.entries(allValues)) {
    const range = NORMAL_RANGES[key];
    if (!range) continue;

    let status: 'Normal' | 'HIGH' | 'LOW' = 'Normal';
    let statusIcon = '✅';

    if (value < range.min) {
      status = 'LOW'; statusIcon = '⬇️'; abnormal++;
    } else if (value > range.max) {
      status = 'HIGH'; statusIcon = '⬆️'; abnormal++;
    }

    items.push({
      test: range.label,
      value: Math.round(value * 100) / 100,
      unit: range.unit,
      normal_range: `${range.min} - ${range.max}`,
      status,
      statusIcon,
      relevance: range.relevance,
    });
  }

  return { items, abnormal };
}

// -----------------------------------------------
// Classify PCOD vs PCOS vs Both
// -----------------------------------------------
export function classifyCondition(
  blood: Partial<BloodValues>,
  personal: Partial<PersonalInfo>,
  symptoms: Partial<Symptoms>,
  ultrasound: Partial<UltrasoundData>
): ConditionResult {
  // ---- PCOS Indicators ----
  let pcosScore = 0;

  // Strong PCOS marker: elevated androgens
  if ((blood.testosterone || 0) > 70) pcosScore += 25;
  if ((blood.dhea_s || 0) > 430) pcosScore += 15;
  const lhFsh = (blood.lh && blood.fsh && blood.fsh > 0) ? blood.lh / blood.fsh : 0;
  if (lhFsh > 2.5) pcosScore += 20;  // Elevated LH/FSH ratio strongly PCOS
  // Insulin resistance is a PCOS hallmark
  const homaIr = (blood.fasting_insulin && blood.fasting_glucose)
    ? calculateHOMA_IR(blood.fasting_insulin, blood.fasting_glucose) : 0;
  if (homaIr > 2.5) pcosScore += 20;
  if ((blood.fasting_insulin || 0) > 25) pcosScore += 15;
  if ((blood.fasting_glucose || 0) > 100) pcosScore += 10;
  if ((blood.hba1c || 0) > 5.7) pcosScore += 10;
  // PCOS-specific symptoms
  if (symptoms.severe_acne) pcosScore += 12;
  if (symptoms.deepening_voice) pcosScore += 15;
  if (symptoms.insulin_resistance_signs) pcosScore += 15;
  if (symptoms.excess_hair_growth) pcosScore += 10;
  if (symptoms.anxiety_depression) pcosScore += 5;
  // BMI: obesity more strongly linked to PCOS
  const bmi = personal.bmi || calculateBMI(personal.weight || 0, personal.height || 0);
  if (bmi > 30) pcosScore += 15;
  // Cycle absence = more severe = PCOS
  if (personal.cycle_regularity === 'absent') pcosScore += 20;
  else if (personal.cycle_regularity === 'very_irregular') pcosScore += 12;

  // ---- PCOD Indicators ----
  let pcodScore = 0;

  // PCOD: immature egg release, ovarian cysts that respond to lifestyle
  const totalFollicles = (ultrasound.left_follicle_count || 0) + (ultrasound.right_follicle_count || 0);
  if (totalFollicles >= 12 && totalFollicles < 20) pcodScore += 20;  // Moderate follicle count → PCOD
  if (totalFollicles >= 20) pcosScore += 20;                           // High follicle count → PCOS
  // Ovarian volume slightly enlarged
  const ovVol = Math.max(ultrasound.left_ovary_volume || 0, ultrasound.right_ovary_volume || 0);
  if (ovVol > 10 && ovVol <= 16) pcodScore += 15;
  if (ovVol > 16) pcosScore += 15;
  // PCOD: mild hormonal imbalance
  if ((blood.estradiol || 0) > 0 && (blood.estradiol || 0) < 30) pcodScore += 10;  // Low estradiol
  if (lhFsh > 1.5 && lhFsh <= 2.5) pcodScore += 10;                                  // Mildly elevated ratio
  if ((blood.amh || 0) > 4.0 && (blood.amh || 0) <= 7.0) pcodScore += 15;          // Mildly elevated AMH
  if ((blood.amh || 0) > 7.0) pcosScore += 15;                                        // Highly elevated AMH → PCOS
  // PCOD-specific symptoms
  if (symptoms.bloating) pcodScore += 8;
  if (symptoms.breast_tenderness) pcodScore += 6;
  if (symptoms.mild_weight_gain) pcodScore += 7;
  if (symptoms.heavy_bleeding) pcodScore += 8;
  // PCOD: normal or near-normal ovulation
  if (personal.cycle_regularity === 'irregular') pcodScore += 15;
  if (personal.cycle_length && personal.cycle_length > 35 && personal.cycle_length <= 45) pcodScore += 10;
  // Shared symptoms split between both
  if (symptoms.irregular_periods) { pcodScore += 10; pcosScore += 10; }
  if (symptoms.weight_gain) { pcodScore += 5; pcosScore += 5; }
  if (symptoms.acne) { pcodScore += 7; pcosScore += 5; }
  if (symptoms.hair_loss) { pcodScore += 6; pcosScore += 5; }
  if (symptoms.dark_skin_patches) { pcodScore += 5; pcosScore += 8; }
  if (symptoms.family_pcos) { pcodScore += 8; pcosScore += 12; }
  if (symptoms.pelvic_pain) pcodScore += 8;
  if (symptoms.fatigue) { pcodScore += 4; pcosScore += 4; }

  const maxPcod = 150;
  const maxPcos = 200;
  const pcodPct = Math.min(Math.round((pcodScore / maxPcod) * 100), 100);
  const pcosPct = Math.min(Math.round((pcosScore / maxPcos) * 100), 100);

  const THRESHOLD = 30;
  const hasPCOD = pcodPct >= THRESHOLD;
  const hasPCOS = pcosPct >= THRESHOLD;

  let condition: 'PCOD' | 'PCOS' | 'Both' | 'None';
  let primaryDiagnosis: string;
  let explanation: string;
  let severity: 'Mild' | 'Moderate' | 'Severe' | 'Not Detected';

  if (hasPCOS && hasPCOD) {
    condition = 'Both';
    primaryDiagnosis = 'PCOS with PCOD features';
    explanation = 'Your data shows signs of both PCOD and PCOS. PCOS is the more severe hormonal-metabolic condition. PCOD features suggest ovarian follicular imbalance. Both require medical evaluation and lifestyle management.';
    severity = pcosPct >= 65 ? 'Severe' : 'Moderate';
  } else if (hasPCOS) {
    condition = 'PCOS';
    primaryDiagnosis = 'PCOS (Polycystic Ovary Syndrome)';
    explanation = 'Signs strongly suggest PCOS — a hormonal and metabolic disorder. Key markers include elevated androgens, insulin resistance, and/or severe menstrual irregularity. PCOS is a lifelong condition requiring medical management.';
    severity = pcosPct >= 65 ? 'Severe' : pcosPct >= 45 ? 'Moderate' : 'Mild';
  } else if (hasPCOD) {
    condition = 'PCOD';
    primaryDiagnosis = 'PCOD (Polycystic Ovarian Disease)';
    explanation = 'Signs suggest PCOD — a condition where ovaries release immature eggs causing cyst formation. PCOD is milder than PCOS and often responds well to lifestyle changes including diet and exercise.';
    severity = pcodPct >= 65 ? 'Moderate' : 'Mild';
  } else {
    condition = 'None';
    primaryDiagnosis = 'No PCOD/PCOS Detected';
    explanation = 'Your current data does not meet diagnostic thresholds for PCOD or PCOS. Continue monitoring and maintaining a healthy lifestyle. Consult a doctor if symptoms worsen.';
    severity = 'Not Detected';
  }

  return { condition, pcodScore: pcodPct, pcosScore: pcosPct, primaryDiagnosis, explanation, severity };
}

// -----------------------------------------------
// Phenotype Classification (Rotterdam Criteria)
// -----------------------------------------------
export function classifyPhenotype(
  blood: Partial<BloodValues>,
  symptoms: Partial<Symptoms>,
  ultrasound: Partial<UltrasoundData>
): PhenotypeResult {
  const hyperandrogenism = Boolean(
    (blood.testosterone && blood.testosterone > 70) || symptoms.excess_hair_growth || symptoms.severe_acne || symptoms.acne
  );

  const ovulatory_dysfunction = Boolean(
    symptoms.irregular_periods || (blood.progesterone !== undefined && blood.progesterone < 3)
  );

  const totalFollicles = (ultrasound.left_follicle_count || 0) + (ultrasound.right_follicle_count || 0);
  const polycystic_ovaries = Boolean(
    totalFollicles >= 12 ||
    (ultrasound.left_ovary_volume && ultrasound.left_ovary_volume > 10) ||
    (ultrasound.right_ovary_volume && ultrasound.right_ovary_volume > 10)
  );

  const lhFsh = (blood.lh && blood.fsh && blood.fsh > 0) ? blood.lh / blood.fsh : 0;
  const homaIr = (blood.fasting_insulin && blood.fasting_glucose)
    ? calculateHOMA_IR(blood.fasting_insulin, blood.fasting_glucose) : 0;
  const hasPCOSMetabolics = homaIr > 2.5 || lhFsh > 2 || (blood.testosterone || 0) > 70;
  const inferredCondition: 'PCOD' | 'PCOS' | 'Both' | 'None' = hasPCOSMetabolics ? 'PCOS' : polycystic_ovaries ? 'PCOD' : 'None';

  if (hyperandrogenism && ovulatory_dysfunction && polycystic_ovaries) {
    return { phenotype: 'A', severity: 'Most Severe', description: 'Complete PCOS — All 3 Rotterdam criteria present (Hyperandrogenism + Anovulation + Polycystic Ovaries)', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries, condition: 'PCOS' as const };
  }
  if (hyperandrogenism && ovulatory_dysfunction) {
    return { phenotype: 'B', severity: 'Severe', description: 'Classic PCOS — Hyperandrogenism + Anovulation without polycystic ovaries on scan', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries, condition: 'PCOS' as const };
  }
  if (hyperandrogenism && polycystic_ovaries) {
    return { phenotype: 'C', severity: 'Moderate', description: 'Ovulatory PCOS/PCOD — Hyperandrogenism + Polycystic ovaries with regular cycles', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries, condition: inferredCondition };
  }
  if (ovulatory_dysfunction && polycystic_ovaries) {
    return { phenotype: 'D', severity: 'Mild', description: 'PCOD/Non-androgenic — Anovulation + Polycystic ovaries without elevated androgens (typical PCOD pattern)', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries, condition: 'PCOD' as const };
  }

  return { phenotype: 'None', severity: 'No PCOD/PCOS', description: 'Does not meet Rotterdam diagnostic criteria for PCOD or PCOS', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries, condition: 'None' as const };
}

// -----------------------------------------------
// Complication Risks
// -----------------------------------------------
export function calculateComplicationRisks(
  blood: Partial<BloodValues>,
  personal: Partial<PersonalInfo>,
  symptoms: Partial<Symptoms>
): ComplicationRisks {
  const homa_ir = (blood.fasting_insulin && blood.fasting_glucose)
    ? calculateHOMA_IR(blood.fasting_insulin, blood.fasting_glucose) : 0;
  const bmi = personal.bmi || 0;

  let diabetes = 0;
  if (homa_ir > 2.5) diabetes += 30;
  if ((blood.fasting_glucose || 0) > 100) diabetes += 25;
  if (bmi > 30) diabetes += 20;
  if (symptoms.family_diabetes) diabetes += 15;
  if ((blood.hba1c || 0) > 5.7) diabetes += 10;

  let heart = 0;
  if ((blood.total_cholesterol || 0) > 200) heart += 25;
  if ((blood.ldl || 0) > 130) heart += 25;
  if ((blood.hdl || 0) > 0 && (blood.hdl || 999) < 40) heart += 20;
  if ((blood.triglycerides || 0) > 150) heart += 20;
  if (bmi > 30) heart += 10;

  let fertility = 0;
  if (symptoms.irregular_periods) fertility += 30;
  if ((blood.amh || 0) > 4.0) fertility += 25;
  const lhFsh = (blood.lh && blood.fsh && blood.fsh > 0) ? blood.lh / blood.fsh : 0;
  if (lhFsh > 2) fertility += 20;
  if ((personal.age || 0) > 35) fertility += 15;
  if (bmi > 30) fertility += 10;

  let thyroid = 0;
  if ((blood.tsh || 0) > 4.0) thyroid += 40;
  if ((blood.tsh || 0) < 0.4 && blood.tsh !== undefined) thyroid += 35;
  if (symptoms.fatigue) thyroid += 15;
  if (symptoms.weight_gain) thyroid += 10;

  let mental_health = 0;
  if (symptoms.anxiety_depression) mental_health += 35;
  if (symptoms.mood_swings) mental_health += 20;
  if (symptoms.sleep_problems) mental_health += 15;
  if (symptoms.fatigue) mental_health += 10;
  if ((blood.cortisol || 0) > 23) mental_health += 20;

  return {
    diabetes_risk: Math.min(diabetes, 100),
    heart_risk: Math.min(heart, 100),
    fertility_risk: Math.min(fertility, 100),
    thyroid_risk: Math.min(thyroid, 100),
    mental_health_risk: Math.min(mental_health, 100),
  };
}

// -----------------------------------------------
// Overall Risk Score
// -----------------------------------------------
export function calculateOverallRisk(
  blood: Partial<BloodValues>,
  personal: Partial<PersonalInfo>,
  symptoms: Partial<Symptoms>,
  ultrasound: Partial<UltrasoundData>
): number {
  let score = 0;

  // Symptom score (40% weight)
  let symptomScore = 0;
  for (const [key, weight] of Object.entries(SYMPTOM_WEIGHTS_PCOS)) {
    if (symptoms[key as keyof Symptoms]) symptomScore += weight;
  }
  score += Math.min(symptomScore, 100) * 0.4;

  // Blood report score (35% weight)
  let bloodScore = 0;
  const lhFsh = (blood.lh && blood.fsh && blood.fsh > 0) ? blood.lh / blood.fsh : 0;
  if (lhFsh > 2) bloodScore += 20;
  if ((blood.testosterone || 0) > 70) bloodScore += 20;
  if ((blood.amh || 0) > 4.0) bloodScore += 15;
  if ((blood.fasting_insulin || 0) > 25) bloodScore += 15;
  const homaIr = (blood.fasting_insulin && blood.fasting_glucose)
    ? calculateHOMA_IR(blood.fasting_insulin, blood.fasting_glucose) : 0;
  if (homaIr > 2.5) bloodScore += 15;
  if ((blood.vitamin_d || 999) < 20 && blood.vitamin_d !== undefined && blood.vitamin_d > 0) bloodScore += 5;
  if ((blood.tsh || 0) > 4.0) bloodScore += 5;
  if ((blood.dhea_s || 0) > 430) bloodScore += 5;

  const hasAnyBlood = Object.values(blood).some(v => v !== undefined && v > 0);
  if (hasAnyBlood) score += Math.min(bloodScore, 100) * 0.35;

  // Ultrasound score (15% weight)
  const totalFollicles = (ultrasound.left_follicle_count || 0) + (ultrasound.right_follicle_count || 0);
  let usScore = 0;
  if (totalFollicles >= 12) usScore += 50;
  if ((ultrasound.left_ovary_volume || 0) > 10 || (ultrasound.right_ovary_volume || 0) > 10) usScore += 30;
  if ((ultrasound.avg_follicle_size || 0) > 0 && (ultrasound.avg_follicle_size || 0) < 9) usScore += 20;

  const hasAnyUS = Object.values(ultrasound).some(v => v !== undefined && (typeof v === 'number' ? v > 0 : true));
  if (hasAnyUS) score += Math.min(usScore, 100) * 0.15;

  // Personal/BMI score (10% weight)
  let pScore = 0;
  const bmi = personal.bmi || 0;
  if (bmi > 30) pScore += 40;
  else if (bmi > 25) pScore += 20;
  if (personal.cycle_regularity === 'very_irregular' || personal.cycle_regularity === 'absent') pScore += 40;
  else if (personal.cycle_regularity === 'irregular') pScore += 25;
  if ((personal.cycle_length || 0) > 35) pScore += 20;

  score += Math.min(pScore, 100) * 0.1;

  return Math.round(score * 10) / 10;
}

// -----------------------------------------------
// Risk Level Labels
// -----------------------------------------------
export function getRiskLevel(score: number): { level: string; color: string } {
  if (score >= 75) return { level: 'HIGH RISK', color: '#EF4444' };
  if (score >= 55) return { level: 'MODERATE-HIGH RISK', color: '#F97316' };
  if (score >= 35) return { level: 'MODERATE RISK', color: '#F59E0B' };
  if (score >= 15) return { level: 'LOW-MODERATE RISK', color: '#10B981' };
  return { level: 'LOW RISK', color: '#22C55E' };
}

// -----------------------------------------------
// Generate Personalized Recommendations
// -----------------------------------------------
export function getRecommendations(riskScore: number, _conditionResult: ConditionResult): Recommendations {
  const recs: Recommendations = {
    diet: [
      '🥗 Follow a low-GI, anti-inflammatory diet',
      '🚫 Reduce sugar, white rice, and refined carbs',
      '🥑 Include healthy fats (avocado, nuts, olive oil)',
      '🐟 Eat omega-3 rich foods (salmon, flaxseeds)',
      '🥦 Eat high-fiber vegetables every day',
      '🫘 Include lean proteins (lentils, tofu, eggs)',
      '🚫 Avoid processed and packaged foods',
      '💧 Drink 8-10 glasses of water daily',
      '🫚 Use cold-pressed coconut or olive oil',
    ],
    exercise: [
      '🏃‍♀️ 30 min moderate-intensity cardio daily',
      '🧘‍♀️ Yoga specifically for hormonal balance',
      '🏋️‍♀️ Strength/resistance training 3x/week',
      '🚶‍♀️ Walk 10,000 steps every day',
      '🏊‍♀️ Swimming or cycling (low-impact options)',
      '🧘 10–15 min meditation for cortisol reduction',
    ],
    lifestyle: [
      '😴 Maintain 7-8 hours of quality sleep',
      '🧘 Practice daily stress-reduction techniques',
      '📱 Avoid screens 1 hour before bed',
      '🚭 Stop smoking immediately',
      '🍷 Limit or eliminate alcohol',
      '📊 Track periods, symptoms & weight monthly',
      '☀️ Get 20 min sunlight daily (Vitamin D)',
    ],
    medical: [],
    supplements: [
      '💊 Vitamin D3 + K2 (especially if deficient)',
      '💊 Omega-3 fatty acids (1000mg/day)',
      '💊 Inositol — Myo-Inositol + D-Chiro-Inositol (40:1)',
      '💊 Folic Acid (400-800mcg/day)',
      '💊 Zinc (15-30mg/day)',
      '💊 Magnesium glycinate',
      '💊 Chromium picolinate (for insulin sensitivity)',
      '💊 N-Acetyl Cysteine (NAC)',
    ],
    pcod_specific: [
      '🌿 PCOD responds well to lifestyle changes alone',
      '🥗 Focus on estrogen-balancing foods (cruciferous veg)',
      '🧘 Stress reduction is especially important for PCOD',
      '💊 Consider spearmint tea to reduce androgens naturally',
      '📅 Track ovulation patterns monthly',
      '🏃‍♀️ Even 20 min daily walking can regularize cycles in PCOD',
    ],
    pcos_specific: [
      '⚠️ PCOS requires medical supervision — see a gynecologist',
      '💊 Metformin may be prescribed for insulin resistance',
      '💊 OCP may be used to regulate cycles (doctor prescribed)',
      '🔬 Regular HbA1c and fasting glucose monitoring',
      '❤️ Monitor cardiovascular health annually',
      '🤰 Fertility treatment available if needed — consult specialist',
      '🧠 Seek support for anxiety/depression — very common in PCOS',
    ],
  };

  if (riskScore > 60) {
    recs.medical = [
      '🏥 Visit a gynecologist IMMEDIATELY — high risk detected',
      '🔬 Get a complete hormonal panel (LH, FSH, Testosterone, AMH)',
      '🔬 Schedule a transvaginal pelvic ultrasound',
      '💉 Get insulin resistance panel (HOMA-IR, fasting insulin)',
      '🫀 Get lipid profile and cardiovascular assessment',
      '📋 Plan follow-up every 3 months',
      '🧬 Consider genetic counseling if strong family history',
    ];
  } else if (riskScore > 30) {
    recs.medical = [
      '🏥 Schedule a gynecologist consultation within 1 month',
      '🔬 Get basic hormonal blood work done',
      '🔬 Pelvic ultrasound recommended',
      '📋 Follow-up checkup in 6 months',
    ];
  } else {
    recs.medical = [
      '✅ Annual health check-up recommended',
      '📋 Monitor any new or worsening symptoms',
      '📅 Keep tracking your menstrual cycle',
    ];
  }

  return recs;
}

// -----------------------------------------------
// Master Analysis Function
// -----------------------------------------------
export function runFullAnalysis(
  blood: Partial<BloodValues>,
  personal: Partial<PersonalInfo>,
  symptoms: Partial<Symptoms>,
  ultrasound: Partial<UltrasoundData>
): AnalysisResult {
  const riskScore = calculateOverallRisk(blood, personal, symptoms, ultrasound);
  const { level, color } = getRiskLevel(riskScore);
  const { items, abnormal } = analyzeBloodReport(blood);
  const phenotype = classifyPhenotype(blood, symptoms, ultrasound);
  const condition_result = classifyCondition(blood, personal, symptoms, ultrasound);
  const risks = calculateComplicationRisks(blood, personal, symptoms);
  const recommendations = getRecommendations(riskScore, condition_result);

  let recommendation = '';
  if (riskScore >= 75) recommendation = 'Immediate doctor consultation strongly recommended';
  else if (riskScore >= 55) recommendation = 'Schedule a doctor visit soon';
  else if (riskScore >= 35) recommendation = 'Monitor your symptoms closely';
  else if (riskScore >= 15) recommendation = 'Maintain a healthy lifestyle';
  else recommendation = 'Continue healthy habits — looking good!';

  const diagnosis = riskScore >= 50
    ? `${condition_result.condition !== 'None' ? condition_result.condition : 'PCOD/PCOS'} Suspected`
    : 'No PCOD/PCOS Detected';

  return {
    diagnosis,
    risk_score: riskScore,
    risk_level: level,
    risk_color: color,
    recommendation,
    condition_result,
    blood_analysis: items,
    abnormal_count: abnormal,
    phenotype,
    complication_risks: risks,
    recommendations,
  };
}
