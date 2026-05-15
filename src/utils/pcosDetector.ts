// ============================================
// Ova AI - Client-side PCOS Detection Engine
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
  fasting_insulin: number;
  fasting_glucose: number;
  hba1c: number;
  total_cholesterol: number;
  hdl: number;
  ldl: number;
  triglycerides: number;
  vitamin_d: number;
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
}

export interface UltrasoundData {
  left_ovary_volume: number;
  right_ovary_volume: number;
  left_follicle_count: number;
  right_follicle_count: number;
  avg_follicle_size: number;
  endometrial_thickness: number;
}

export interface BloodAnalysisItem {
  test: string;
  value: number;
  unit: string;
  normal_range: string;
  status: 'Normal' | 'HIGH' | 'LOW';
  statusIcon: string;
}

export interface PhenotypeResult {
  phenotype: string;
  severity: string;
  description: string;
  hyperandrogenism: boolean;
  ovulatory_dysfunction: boolean;
  polycystic_ovaries: boolean;
}

export interface ComplicationRisks {
  diabetes_risk: number;
  heart_risk: number;
  fertility_risk: number;
}

export interface Recommendations {
  diet: string[];
  exercise: string[];
  lifestyle: string[];
  medical: string[];
  supplements: string[];
}

export interface PCOSResult {
  diagnosis: string;
  risk_score: number;
  risk_level: string;
  risk_color: string;
  recommendation: string;
  blood_analysis: BloodAnalysisItem[];
  abnormal_count: number;
  phenotype: PhenotypeResult;
  complication_risks: ComplicationRisks;
  recommendations: Recommendations;
}

// Normal ranges for blood tests
const NORMAL_RANGES: Record<string, { min: number; max: number; unit: string; label: string }> = {
  lh: { min: 1.0, max: 12.0, unit: 'mIU/mL', label: 'LH' },
  fsh: { min: 1.5, max: 12.0, unit: 'mIU/mL', label: 'FSH' },
  lh_fsh_ratio: { min: 0.5, max: 2.0, unit: 'ratio', label: 'LH/FSH Ratio' },
  testosterone: { min: 15, max: 70, unit: 'ng/dL', label: 'Testosterone' },
  dhea_s: { min: 35, max: 430, unit: 'μg/dL', label: 'DHEA-S' },
  amh: { min: 1.0, max: 4.0, unit: 'ng/mL', label: 'AMH' },
  prolactin: { min: 2.0, max: 29.0, unit: 'ng/mL', label: 'Prolactin' },
  tsh: { min: 0.4, max: 4.0, unit: 'mIU/L', label: 'TSH' },
  progesterone: { min: 0.1, max: 25.0, unit: 'ng/mL', label: 'Progesterone' },
  fasting_insulin: { min: 2.0, max: 25.0, unit: 'μIU/mL', label: 'Fasting Insulin' },
  fasting_glucose: { min: 70, max: 100, unit: 'mg/dL', label: 'Fasting Glucose' },
  hba1c: { min: 4.0, max: 5.7, unit: '%', label: 'HbA1c' },
  homa_ir: { min: 0.5, max: 2.5, unit: 'score', label: 'HOMA-IR' },
  total_cholesterol: { min: 0, max: 200, unit: 'mg/dL', label: 'Total Cholesterol' },
  hdl: { min: 40, max: 60, unit: 'mg/dL', label: 'HDL' },
  ldl: { min: 0, max: 130, unit: 'mg/dL', label: 'LDL' },
  triglycerides: { min: 0, max: 150, unit: 'mg/dL', label: 'Triglycerides' },
  vitamin_d: { min: 30, max: 100, unit: 'ng/mL', label: 'Vitamin D' },
};

// Symptom weights for risk calculation
const SYMPTOM_WEIGHTS: Record<string, number> = {
  irregular_periods: 20,
  weight_gain: 8,
  excess_hair_growth: 15,
  acne: 8,
  hair_loss: 7,
  dark_skin_patches: 10,
  difficulty_pregnant: 12,
  mood_swings: 4,
  fatigue: 4,
  pelvic_pain: 5,
  sleep_problems: 3,
  heavy_bleeding: 6,
  fast_food: 3,
  family_pcos: 14,
  family_diabetes: 8,
};

export function calculateBMI(weight: number, height: number): number {
  if (weight <= 0 || height <= 0) return 0;
  return weight / Math.pow(height / 100, 2);
}

export function calculateHOMA_IR(insulin: number, glucose: number): number {
  if (insulin <= 0 || glucose <= 0) return 0;
  return (insulin * glucose) / 405;
}

export function analyzeBloodReport(blood: Partial<BloodValues>): { items: BloodAnalysisItem[]; abnormal: number } {
  const items: BloodAnalysisItem[] = [];
  let abnormal = 0;

  // Also compute derived values
  const lh_fsh_ratio = (blood.lh && blood.fsh && blood.fsh > 0) ? blood.lh / blood.fsh : 0;
  const homa_ir = (blood.fasting_insulin && blood.fasting_glucose)
    ? calculateHOMA_IR(blood.fasting_insulin, blood.fasting_glucose)
    : 0;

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
      status = 'LOW';
      statusIcon = '⬇️';
      abnormal++;
    } else if (value > range.max) {
      status = 'HIGH';
      statusIcon = '⬆️';
      abnormal++;
    }

    items.push({
      test: range.label,
      value: Math.round(value * 100) / 100,
      unit: range.unit,
      normal_range: `${range.min} - ${range.max}`,
      status,
      statusIcon,
    });
  }

  return { items, abnormal };
}

export function classifyPhenotype(
  blood: Partial<BloodValues>,
  symptoms: Partial<Symptoms>,
  ultrasound: Partial<UltrasoundData>
): PhenotypeResult {
  const hyperandrogenism = Boolean(
    (blood.testosterone && blood.testosterone > 70) ||
    symptoms.excess_hair_growth ||
    symptoms.acne
  );

  const ovulatory_dysfunction = Boolean(
    symptoms.irregular_periods ||
    (blood.progesterone !== undefined && blood.progesterone < 3)
  );

  const totalFollicles = (ultrasound.left_follicle_count || 0) + (ultrasound.right_follicle_count || 0);
  const polycystic_ovaries = Boolean(
    totalFollicles >= 12 ||
    (ultrasound.left_ovary_volume && ultrasound.left_ovary_volume > 10) ||
    (ultrasound.right_ovary_volume && ultrasound.right_ovary_volume > 10)
  );

  if (hyperandrogenism && ovulatory_dysfunction && polycystic_ovaries) {
    return { phenotype: 'A', severity: 'Most Severe', description: 'Complete PCOS — All 3 Rotterdam criteria present', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries };
  }
  if (hyperandrogenism && ovulatory_dysfunction) {
    return { phenotype: 'B', severity: 'Severe', description: 'Classic PCOS — Without polycystic ovaries on scan', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries };
  }
  if (hyperandrogenism && polycystic_ovaries) {
    return { phenotype: 'C', severity: 'Moderate', description: 'Ovulatory PCOS — Regular cycles with other signs', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries };
  }
  if (ovulatory_dysfunction && polycystic_ovaries) {
    return { phenotype: 'D', severity: 'Mild', description: 'Non-hyperandrogenic PCOS', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries };
  }

  return { phenotype: 'None', severity: 'No PCOS', description: 'Does not meet Rotterdam PCOS criteria', hyperandrogenism, ovulatory_dysfunction, polycystic_ovaries };
}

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

  return {
    diabetes_risk: Math.min(diabetes, 100),
    heart_risk: Math.min(heart, 100),
    fertility_risk: Math.min(fertility, 100),
  };
}

export function calculateOverallRisk(
  blood: Partial<BloodValues>,
  personal: Partial<PersonalInfo>,
  symptoms: Partial<Symptoms>,
  ultrasound: Partial<UltrasoundData>
): number {
  let score = 0;
  let maxScore = 0;

  // Symptom score (40% weight)
  let symptomScore = 0;
  for (const [key, weight] of Object.entries(SYMPTOM_WEIGHTS)) {
    if (symptoms[key as keyof Symptoms]) symptomScore += weight;
  }
  score += Math.min(symptomScore, 100) * 0.4;
  maxScore += 40;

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
  if (hasAnyBlood) {
    score += Math.min(bloodScore, 100) * 0.35;
    maxScore += 35;
  }

  // Ultrasound score (15% weight)
  const totalFollicles = (ultrasound.left_follicle_count || 0) + (ultrasound.right_follicle_count || 0);
  let usScore = 0;
  if (totalFollicles >= 12) usScore += 50;
  if ((ultrasound.left_ovary_volume || 0) > 10 || (ultrasound.right_ovary_volume || 0) > 10) usScore += 30;
  if ((ultrasound.avg_follicle_size || 0) > 0 && (ultrasound.avg_follicle_size || 0) < 9) usScore += 20;

  const hasAnyUS = Object.values(ultrasound).some(v => v !== undefined && v > 0);
  if (hasAnyUS) {
    score += Math.min(usScore, 100) * 0.15;
    maxScore += 15;
  }

  // Personal/BMI score (10% weight)
  let pScore = 0;
  const bmi = personal.bmi || 0;
  if (bmi > 30) pScore += 40;
  else if (bmi > 25) pScore += 20;
  if (personal.cycle_regularity === 'very_irregular' || personal.cycle_regularity === 'absent') pScore += 40;
  else if (personal.cycle_regularity === 'irregular') pScore += 25;
  if ((personal.cycle_length || 0) > 35) pScore += 20;

  score += Math.min(pScore, 100) * 0.1;
  maxScore += 10;

  // Normalize to percentage
  if (maxScore === 0) return 0;
  return Math.round((score / maxScore) * 100 * 10) / 10;
}

export function getRiskLevel(score: number): { level: string; color: string } {
  if (score >= 75) return { level: 'HIGH RISK', color: '#EF4444' };
  if (score >= 55) return { level: 'MODERATE-HIGH RISK', color: '#F97316' };
  if (score >= 35) return { level: 'MODERATE RISK', color: '#F59E0B' };
  if (score >= 15) return { level: 'LOW-MODERATE RISK', color: '#10B981' };
  return { level: 'LOW RISK', color: '#22C55E' };
}

export function getRecommendations(riskScore: number): Recommendations {
  const recs: Recommendations = {
    diet: [
      '🥗 Follow anti-inflammatory diet',
      '🚫 Reduce sugar and refined carbs',
      '🥑 Include healthy fats (avocado, nuts, olive oil)',
      '🐟 Eat omega-3 rich foods (salmon, sardines)',
      '🥦 High fiber vegetables daily',
      '🫘 Include lean proteins',
      '🚫 Avoid processed foods',
      '💧 Drink 8-10 glasses of water daily',
    ],
    exercise: [
      '🏃‍♀️ 30 min moderate exercise daily',
      '🧘‍♀️ Yoga for hormonal balance',
      '🏋️‍♀️ Strength training 3x/week',
      '🚶‍♀️ Walk 10,000 steps daily',
      '🏊‍♀️ Swimming or cycling',
      '🧘 Meditation for stress relief',
    ],
    lifestyle: [
      '😴 Get 7-8 hours of quality sleep',
      '🧘 Practice stress management daily',
      '📱 Reduce screen time before bed',
      '🚭 Avoid smoking completely',
      '🍷 Limit alcohol consumption',
      '📊 Track your periods regularly',
    ],
    medical: [],
    supplements: [
      '💊 Vitamin D3 (if deficient)',
      '💊 Omega-3 fatty acids',
      '💊 Inositol (Myo + D-chiro)',
      '💊 Folic Acid',
      '💊 Zinc',
      '💊 Chromium (for insulin sensitivity)',
    ],
  };

  if (riskScore > 60) {
    recs.medical = [
      '🏥 Visit a gynecologist immediately',
      '🔬 Get a complete hormonal panel test',
      '🔬 Schedule a pelvic ultrasound',
      '💉 Get insulin resistance testing',
      '📋 Plan follow-up visits every 3 months',
    ];
  } else if (riskScore > 30) {
    recs.medical = [
      '🏥 Schedule a gynecologist consultation',
      '🔬 Get basic blood work done',
      '📋 Follow-up in 6 months',
    ];
  } else {
    recs.medical = [
      '✅ Continue annual health check-ups',
      '📋 Monitor any new symptoms',
    ];
  }

  return recs;
}

export function runFullAnalysis(
  blood: Partial<BloodValues>,
  personal: Partial<PersonalInfo>,
  symptoms: Partial<Symptoms>,
  ultrasound: Partial<UltrasoundData>
): PCOSResult {
  const riskScore = calculateOverallRisk(blood, personal, symptoms, ultrasound);
  const { level, color } = getRiskLevel(riskScore);
  const { items, abnormal } = analyzeBloodReport(blood);
  const phenotype = classifyPhenotype(blood, symptoms, ultrasound);
  const risks = calculateComplicationRisks(blood, personal, symptoms);
  const recommendations = getRecommendations(riskScore);

  let recommendation = '';
  if (riskScore >= 75) recommendation = 'Immediate doctor consultation recommended';
  else if (riskScore >= 55) recommendation = 'Schedule a doctor visit soon';
  else if (riskScore >= 35) recommendation = 'Monitor your symptoms closely';
  else if (riskScore >= 15) recommendation = 'Maintain a healthy lifestyle';
  else recommendation = 'Continue healthy habits — looking great!';

  return {
    diagnosis: riskScore >= 50 ? 'PCOS Suspected' : 'PCOS Not Indicated',
    risk_score: riskScore,
    risk_level: level,
    risk_color: color,
    recommendation,
    blood_analysis: items,
    abnormal_count: abnormal,
    phenotype,
    complication_risks: risks,
    recommendations,
  };
}
