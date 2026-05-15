import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { ArrowRight, User, Calendar, CheckSquare, Info, AlertTriangle } from 'lucide-react';

// ── WHO / IPHS Reference Standards ──────────────────────────────
// WHO BMI Classification for Asian populations (ICMR/IPHS adapted)
// Normal menstrual cycle: 21–35 days, duration 2–7 days (WHO)
// PCOD: Polycystic Ovarian Disease — lifestyle-related, reversible
// PCOS: Polycystic Ovary Syndrome — endocrine disorder, Rotterdam Criteria 2003

// Shared symptoms (present in both PCOD and PCOS) — WHO/FIGO 2023
const sharedSymptoms = [
  { key: 'irregular_periods',   label: 'Irregular / Absent Periods',              icon: '🔴', tag: 'PCOD/PCOS',
    who: 'Oligomenorrhoea (<8 cycles/yr) or amenorrhoea is a primary diagnostic criterion (Rotterdam 2003)' },
  { key: 'weight_gain',         label: 'Unexplained Weight Gain',                  icon: '⚖️', tag: 'PCOD/PCOS',
    who: 'Central obesity (waist >80 cm in Indian women per ICMR) is a major PCOD/PCOS risk factor' },
  { key: 'acne',                label: 'Acne / Oily Skin (Persistent)',            icon: '😣', tag: 'PCOD/PCOS',
    who: 'Androgen-mediated sebaceous gland stimulation — seen in 70% of PCOS cases (Endocrine Society 2018)' },
  { key: 'hair_loss',           label: 'Female Pattern Hair Loss / Thinning',      icon: '💇', tag: 'PCOD/PCOS',
    who: 'Androgenic alopecia (Ludwig Grade I–III) associated with hyperandrogenism in both PCOD & PCOS' },
  { key: 'excess_hair_growth',  label: 'Hirsutism (Excess Hair — Face/Body)',      icon: '🦱', tag: 'PCOD/PCOS',
    who: 'mFG score ≥8 in Indian women indicates clinical hyperandrogenism (Ferriman-Gallwey Scale)' },
  { key: 'dark_skin_patches',   label: 'Acanthosis Nigricans (Dark Skin Patches)', icon: '🟤', tag: 'PCOD/PCOS',
    who: 'Neck/axilla/groin darkening is a clinical sign of insulin resistance — important IPHS screening marker' },
  { key: 'fatigue',             label: 'Chronic Fatigue / Low Energy',             icon: '😴', tag: 'PCOD/PCOS',
    who: 'Reported in 40–60% of women with PCOD/PCOS due to hormonal imbalance and poor sleep quality' },
  { key: 'mood_swings',         label: 'Mood Swings / Depression / Anxiety',       icon: '😢', tag: 'PCOD/PCOS',
    who: 'Prevalence of depression 3× higher in PCOS; anxiety 5× higher (WHO Mental Health Report 2022)' },
  { key: 'difficulty_pregnant', label: 'Difficulty Conceiving (Infertility)',      icon: '🤰', tag: 'PCOD/PCOS',
    who: 'PCOS is the leading cause of anovulatory infertility (WHO 2023) — affects 70–80% of PCOS women' },
  { key: 'sleep_problems',      label: 'Sleep Disturbances / Insomnia',            icon: '🌙', tag: 'PCOD/PCOS',
    who: 'Sleep apnea risk 30× higher in PCOS women; disrupted sleep worsens insulin resistance' },
  { key: 'fast_food',           label: 'High Glycaemic Diet / Frequent Junk Food', icon: '🍔', tag: 'PCOD/PCOS',
    who: 'High-GI diets worsen insulin resistance and androgen levels — key modifiable IPHS risk factor' },
  { key: 'family_pcos',         label: 'Family History of PCOD / PCOS',            icon: '👩‍👧', tag: 'PCOD/PCOS',
    who: 'First-degree relatives have 20–40% higher PCOS risk — hereditary component confirmed (ESHRE 2018)' },
  { key: 'family_diabetes',     label: 'Family History of Type 2 Diabetes',        icon: '💉', tag: 'PCOD/PCOS',
    who: 'Strong genetic link between PCOS and T2DM; shared insulin resistance pathway (ADA 2023)' },
] as const;

// PCOD-Specific symptoms (Polycystic Ovarian Disease — milder form)
const pcodSymptoms = [
  { key: 'pelvic_pain',       label: 'Pelvic Pain / Cramping (Dysmenorrhoea)',  icon: '💫', tag: 'PCOD',
    who: 'Secondary dysmenorrhoea common in PCOD due to ovarian cysts and prostaglandin release' },
  { key: 'heavy_bleeding',    label: 'Heavy / Prolonged Menstrual Bleeding',    icon: '🩸', tag: 'PCOD',
    who: 'Menorrhagia (>80 mL/cycle or >7 days) — common in PCOD due to endometrial build-up (FOGSI 2021)' },
  { key: 'bloating',          label: 'Abdominal Bloating / Discomfort',         icon: '🫃', tag: 'PCOD',
    who: 'Ovarian cysts cause abdominal distension — a key clinical complaint in PCOD (IPHS Guideline)' },
  { key: 'breast_tenderness', label: 'Breast Tenderness / Mastalgia',           icon: '💗', tag: 'PCOD',
    who: 'Cyclic mastalgia linked to progesterone deficiency seen in anovulatory PCOD cycles' },
  { key: 'mild_weight_gain',  label: 'Mild Weight Gain (2–10 kg) with Normal BMI', icon: '📈', tag: 'PCOD',
    who: 'PCOD may present with modest weight gain even in non-obese women — BMI alone is insufficient' },
] as const;

// PCOS-Specific symptoms (Rotterdam Criteria + Endocrine Society 2018)
const pcosSymptoms = [
  { key: 'severe_acne',              label: 'Severe / Cystic Acne (Jaw/Chin/Chest)',    icon: '🔴', tag: 'PCOS',
    who: 'Jaw/chin acne in adults is strongly androgenic — Endocrine Society Grade 3+ warrants PCOS workup' },
  { key: 'deepening_voice',          label: 'Voice Deepening / Virilisation Signs',      icon: '🎵', tag: 'PCOS',
    who: 'Virilisation (voice deepening, clitoromegaly) indicates severe hyperandrogenism — urgent evaluation needed' },
  { key: 'insulin_resistance_signs', label: 'Sugar Cravings + Dark Velvety Skin (IR)',   icon: '🍬', tag: 'PCOS',
    who: 'Insulin resistance affects 50–70% of PCOS women regardless of BMI (Endocrine Society 2018)' },
  { key: 'anxiety_depression',       label: 'Diagnosed Anxiety / Clinical Depression',   icon: '🧠', tag: 'PCOS',
    who: 'Psychological co-morbidities are part of PCOS phenotype — ESHRE recommends routine mental health screening' },
] as const;

type AllSymptomKey =
  | typeof sharedSymptoms[number]['key']
  | typeof pcodSymptoms[number]['key']
  | typeof pcosSymptoms[number]['key'];

const allSymptomList = [...sharedSymptoms, ...pcodSymptoms, ...pcosSymptoms];

// WHO Menstrual Cycle Classification
const regularityOptions = [
  { value: 'regular',        label: 'Regular (21–35 days)',    color: 'bg-green-100 text-green-700 border-green-300',  who: 'Normal per WHO' },
  { value: 'irregular',      label: 'Oligomenorrhoea (>35 d)', color: 'bg-yellow-100 text-yellow-700 border-yellow-300', who: 'PCOS/PCOD marker' },
  { value: 'very_irregular', label: 'Very Irregular (>60 d)',  color: 'bg-orange-100 text-orange-700 border-orange-300', who: 'Requires evaluation' },
  { value: 'absent',         label: 'Amenorrhoea (No periods)',color: 'bg-red-100 text-red-700 border-red-300',         who: 'Urgent workup needed' },
] as const;

const tagColors: Record<string, string> = {
  'PCOD/PCOS': 'bg-purple-100 text-purple-700',
  'PCOD':      'bg-orange-100 text-orange-700',
  'PCOS':      'bg-pink-100 text-pink-700',
};

// ── WHO/ICMR BMI Classification for South Asian / Indian Women ──
function getBMIStatus(bmi: number): { label: string; color: string; who: string } {
  if (bmi < 16)   return { label: 'Severe Underweight', color: 'text-red-700 bg-red-50', who: 'Seek nutritional support urgently (WHO Grade III)' };
  if (bmi < 17)   return { label: 'Moderate Underweight', color: 'text-red-600 bg-red-50', who: 'Nutritional deficiency risk (WHO Grade II)' };
  if (bmi < 18.5) return { label: 'Underweight', color: 'text-amber-700 bg-amber-50', who: 'Below normal — ICMR: <18.5 kg/m² is underweight' };
  if (bmi < 23)   return { label: 'Normal Weight ✅', color: 'text-green-700 bg-green-50', who: 'Ideal range for Indian women (ICMR/WHO: 18.5–22.9)' };
  if (bmi < 25)   return { label: 'Overweight (Pre-obese)', color: 'text-yellow-700 bg-yellow-50', who: 'ICMR cut-off for Indian women: ≥23 kg/m² = overweight' };
  if (bmi < 30)   return { label: 'Obese Class I ⚠️', color: 'text-orange-700 bg-orange-50', who: 'Obesity Class I — significant PCOD/PCOS risk factor (WHO)' };
  if (bmi < 35)   return { label: 'Obese Class II ⚠️', color: 'text-red-600 bg-red-50', who: 'Obesity Class II — high metabolic risk, insulin resistance likely' };
  return { label: 'Obese Class III ⚠️', color: 'text-red-700 bg-red-50', who: 'Severe obesity — immediate medical intervention required (WHO)' };
}

// ── Waist validation per ICMR for Indian women ──
function getWaistStatus(waist: number): { label: string; color: string } | null {
  if (!waist) return null;
  if (waist < 70) return { label: 'Normal', color: 'text-green-700' };
  if (waist < 80) return { label: 'Borderline ⚠️', color: 'text-yellow-700' };
  return { label: 'High Risk (>80 cm) ⚠️', color: 'text-red-700' }; // ICMR/IDF cut-off for Indian women
}

// ── Cycle length validation per WHO ──
function getCycleStatus(days: number): { label: string; color: string } | null {
  if (!days) return null;
  if (days < 21) return { label: 'Polymenorrhoea (<21 d) — abnormally short', color: 'text-red-700' };
  if (days <= 35) return { label: 'Normal range (21–35 days) ✅', color: 'text-green-700' };
  if (days <= 45) return { label: 'Oligomenorrhoea (>35 d) — PCOD/PCOS marker', color: 'text-orange-700' };
  return { label: 'Severe Oligomenorrhoea (>45 d) — urgent evaluation', color: 'text-red-700' };
}

function getPeriodDurationStatus(days: number): { label: string; color: string } | null {
  if (!days) return null;
  if (days < 2) return { label: 'Too short (<2 d) — Hypomenorrhoea', color: 'text-orange-700' };
  if (days <= 7) return { label: 'Normal duration (2–7 days) ✅', color: 'text-green-700' };
  return { label: 'Menorrhagia (>7 d) — abnormally prolonged bleeding', color: 'text-red-700' };
}

// ── Tooltip Component ────────────────────────────────────────────
function WHOTip({ text }: { text: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block">
      <button
        onClick={() => setShow(!show)}
        className="text-blue-400 hover:text-blue-600 ml-1"
        title="WHO/IPHS Reference"
      >
        <Info size={11} />
      </button>
      {show && (
        <div className="absolute bottom-full left-0 mb-1 z-50 w-56 bg-blue-900 text-white text-xs rounded-lg p-2 shadow-xl leading-relaxed">
          🏥 <span className="font-semibold">WHO/IPHS:</span> {text}
          <button onClick={() => setShow(false)} className="ml-1 text-blue-300 font-bold">×</button>
        </div>
      )}
    </div>
  );
}

type PersonalInfoRegularity = 'regular' | 'irregular' | 'very_irregular' | 'absent';

export default function SymptomPage() {
  const navigate = useNavigate();
  const {
    personalInfo, setPersonalInfo,
    symptoms, setSymptoms,
    stressLevel, setStressLevel,
    physicalActivity, setPhysicalActivity,
  } = useApp();

  const [local, setLocal] = useState({
    age:             personalInfo.age             ? String(personalInfo.age)             : '',
    weight:          personalInfo.weight          ? String(personalInfo.weight)          : '',
    height:          personalInfo.height          ? String(personalInfo.height)          : '',
    waist:           personalInfo.waist           ? String(personalInfo.waist)           : '',
    cycle_length:    personalInfo.cycle_length    ? String(personalInfo.cycle_length)    : '',
    period_duration: personalInfo.period_duration ? String(personalInfo.period_duration) : '',
    cycle_regularity: personalInfo.cycle_regularity || 'regular',
  });

  const [localSymptoms, setLocalSymptoms] = useState<Record<string, boolean>>(() => {
    const init: Record<string, boolean> = {};
    allSymptomList.forEach(s => { init[s.key] = !!(symptoms as Record<string, boolean>)[s.key]; });
    return init;
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // ── CORRECT BMI calculation: weight(kg) / (height(m))² ──
  const bmi = useMemo(() => {
    const w = parseFloat(local.weight);
    const h = parseFloat(local.height);
    if (w > 0 && h > 70 && h < 250) {
      const hm = h / 100; // convert cm to metres
      return Math.round((w / (hm * hm)) * 10) / 10;
    }
    return 0;
  }, [local.weight, local.height]);

  const bmiStatus = bmi > 0 ? getBMIStatus(bmi) : null;
  const waistStatus = getWaistStatus(parseFloat(local.waist));
  const cycleStatus = getCycleStatus(parseInt(local.cycle_length));
  const durationStatus = getPeriodDurationStatus(parseInt(local.period_duration));

  const toggleSymptom = (key: string) =>
    setLocalSymptoms(prev => ({ ...prev, [key]: !prev[key] }));

  const selectedCount = Object.values(localSymptoms).filter(Boolean).length;
  const pcodCount  = pcodSymptoms.filter(s  => localSymptoms[s.key]).length;
  const pcosCount  = pcosSymptoms.filter(s  => localSymptoms[s.key]).length;
  const sharedCount = sharedSymptoms.filter(s => localSymptoms[s.key]).length;

  // ── Validation ────────────────────────────────────────────────
  const validateInputs = (): boolean => {
    const newErrors: Record<string, string> = {};
    const age = parseFloat(local.age);
    const weight = parseFloat(local.weight);
    const height = parseFloat(local.height);
    const waist = parseFloat(local.waist);
    const cycleLen = parseFloat(local.cycle_length);
    const periodDur = parseFloat(local.period_duration);

    if (local.age && (age < 10 || age > 60)) newErrors.age = 'Age must be between 10–60 years';
    if (local.weight && (weight < 25 || weight > 200)) newErrors.weight = 'Weight must be between 25–200 kg';
    if (local.height && (height < 100 || height > 220)) newErrors.height = 'Height must be between 100–220 cm';
    if (local.waist && (waist < 40 || waist > 160)) newErrors.waist = 'Waist must be between 40–160 cm';
    if (local.cycle_length && (cycleLen < 10 || cycleLen > 365)) newErrors.cycle_length = 'Cycle length must be between 10–365 days';
    if (local.period_duration && (periodDur < 1 || periodDur > 30)) newErrors.period_duration = 'Duration must be between 1–30 days';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateInputs()) return;
    setPersonalInfo({
      age:             parseFloat(local.age)             || 0,
      weight:          parseFloat(local.weight)          || 0,
      height:          parseFloat(local.height)          || 0,
      waist:           parseFloat(local.waist)           || 0,
      cycle_length:    parseFloat(local.cycle_length)    || 0,
      period_duration: parseFloat(local.period_duration) || 0,
      cycle_regularity: local.cycle_regularity as PersonalInfoRegularity,
      bmi,
    });
    setSymptoms(localSymptoms as Record<AllSymptomKey, boolean>);
    navigate('/ultrasound');
  };

  const inputClass = (key: string) =>
    `w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 bg-gray-50 transition-all ${
      errors[key] ? 'border-red-400 focus:ring-red-200' : 'border-gray-200 focus:ring-purple-300 focus:border-purple-400'
    }`;

  return (
    <div className="px-4 py-5 space-y-5 pb-8 animate-fade-in">

      {/* Header */}
      <div className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl p-4 text-white shadow-lg">
        <h1 className="text-lg font-black">📝 PCOD & PCOS Symptom Checker</h1>
        <p className="text-sm text-purple-100 mt-1">
          Based on <strong>WHO</strong>, <strong>Rotterdam Criteria 2003</strong> &amp; <strong>IPHS India</strong> guidelines
        </p>
        {selectedCount > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full">✅ {selectedCount} symptoms selected</span>
            {sharedCount > 0 && <span className="text-xs bg-purple-400/40 px-2 py-1 rounded-full">🟣 Common: {sharedCount}</span>}
            {pcodCount > 0  && <span className="text-xs bg-orange-400/40 px-2 py-1 rounded-full">🟠 PCOD: {pcodCount}</span>}
            {pcosCount > 0  && <span className="text-xs bg-pink-400/40 px-2 py-1 rounded-full">🔴 PCOS: {pcosCount}</span>}
          </div>
        )}
      </div>

      {/* WHO Standards Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex gap-2">
        <Info size={16} className="text-blue-600 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-blue-800 leading-relaxed">
          <strong>Standards Applied:</strong> WHO BMI classification for Asian populations (ICMR 2022),
          Rotterdam Criteria 2003 for PCOS, FOGSI & IPHS guidelines for Indian women's health.
          Tap <strong>ℹ️</strong> on any symptom for clinical reference.
        </p>
      </div>

      {/* ── Personal Information ─────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-1">
          <User size={16} className="text-purple-600" />
          <h2 className="text-sm font-bold text-gray-800">👤 Personal Information</h2>
        </div>
        <p className="text-xs text-gray-400 mb-4">WHO/ICMR standards for Indian women (ages 10–60)</p>

        <div className="grid grid-cols-2 gap-3">
          {/* Age */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-1 block">
              Age (years) <span className="text-gray-400 font-normal">10–60</span>
            </label>
            <input
              type="number" min="10" max="60"
              placeholder="e.g. 25"
              value={local.age}
              onChange={e => { setLocal(p => ({ ...p, age: e.target.value })); setErrors(p => ({ ...p, age: '' })); }}
              className={inputClass('age')}
            />
            {errors.age && <p className="text-xs text-red-500 mt-1">{errors.age}</p>}
          </div>

          {/* Weight */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-1 block">
              Weight (kg) <span className="text-gray-400 font-normal">25–200</span>
            </label>
            <input
              type="number" min="25" max="200" step="0.1"
              placeholder="e.g. 58"
              value={local.weight}
              onChange={e => { setLocal(p => ({ ...p, weight: e.target.value })); setErrors(p => ({ ...p, weight: '' })); }}
              className={inputClass('weight')}
            />
            {errors.weight && <p className="text-xs text-red-500 mt-1">{errors.weight}</p>}
          </div>

          {/* Height */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-1 block">
              Height (cm) <span className="text-gray-400 font-normal">100–220</span>
            </label>
            <input
              type="number" min="100" max="220"
              placeholder="e.g. 160"
              value={local.height}
              onChange={e => { setLocal(p => ({ ...p, height: e.target.value })); setErrors(p => ({ ...p, height: '' })); }}
              className={inputClass('height')}
            />
            {errors.height && <p className="text-xs text-red-500 mt-1">{errors.height}</p>}
          </div>

          {/* Waist */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-1 block">
              Waist (cm) <WHOTip text="ICMR/IDF cut-off for Indian women: ≥80 cm = abdominal obesity / metabolic risk" />
            </label>
            <input
              type="number" min="40" max="160"
              placeholder="e.g. 75"
              value={local.waist}
              onChange={e => { setLocal(p => ({ ...p, waist: e.target.value })); setErrors(p => ({ ...p, waist: '' })); }}
              className={inputClass('waist')}
            />
            {errors.waist && <p className="text-xs text-red-500 mt-1">{errors.waist}</p>}
            {waistStatus && !errors.waist && (
              <p className={`text-xs mt-1 font-medium ${waistStatus.color}`}>{waistStatus.label}</p>
            )}
          </div>
        </div>

        {/* BMI Display — WHO/ICMR Classification */}
        {bmi > 0 && bmiStatus && (
          <div className={`mt-4 p-3 rounded-xl text-sm font-bold text-center ${bmiStatus.color} border border-current/20`}>
            <div>BMI: {bmi.toFixed(1)} kg/m² — {bmiStatus.label}</div>
            <div className="text-xs font-normal mt-1 opacity-80">{bmiStatus.who}</div>
          </div>
        )}
        {local.weight && local.height && bmi === 0 && (
          <div className="mt-3 p-2 bg-red-50 rounded-xl text-xs text-red-600 text-center">
            ⚠️ Invalid height/weight — please check values (height: 100–220 cm, weight: 25–200 kg)
          </div>
        )}
      </div>

      {/* ── Period / Cycle Information ───────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-1">
          <Calendar size={16} className="text-pink-600" />
          <h2 className="text-sm font-bold text-gray-800">🔴 Period / Menstrual Cycle</h2>
        </div>
        <p className="text-xs text-gray-400 mb-4">
          WHO Normal: cycle 21–35 days, duration 2–7 days, blood loss 20–80 mL/cycle
        </p>

        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Cycle Length */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-1 block">
              Cycle Length (days)
              <WHOTip text="WHO definition: Normal menstrual cycle = 21–35 days. <21 days = Polymenorrhoea. >35 days = Oligomenorrhoea (PCOD/PCOS marker). >90 days = Amenorrhoea." />
            </label>
            <input
              type="number" min="10" max="365"
              placeholder="e.g. 28"
              value={local.cycle_length}
              onChange={e => { setLocal(p => ({ ...p, cycle_length: e.target.value })); setErrors(p => ({ ...p, cycle_length: '' })); }}
              className={inputClass('cycle_length')}
            />
            {errors.cycle_length && <p className="text-xs text-red-500 mt-1">{errors.cycle_length}</p>}
            {cycleStatus && !errors.cycle_length && (
              <p className={`text-xs mt-1 font-medium ${cycleStatus.color}`}>{cycleStatus.label}</p>
            )}
          </div>

          {/* Period Duration */}
          <div>
            <label className="text-xs text-gray-600 font-semibold mb-1 block">
              Period Duration (days)
              <WHOTip text="WHO Normal: 2–7 days. <2 days = Hypomenorrhoea. >7 days = Menorrhagia (abnormal — requires medical evaluation)." />
            </label>
            <input
              type="number" min="1" max="30"
              placeholder="e.g. 5"
              value={local.period_duration}
              onChange={e => { setLocal(p => ({ ...p, period_duration: e.target.value })); setErrors(p => ({ ...p, period_duration: '' })); }}
              className={inputClass('period_duration')}
            />
            {errors.period_duration && <p className="text-xs text-red-500 mt-1">{errors.period_duration}</p>}
            {durationStatus && !errors.period_duration && (
              <p className={`text-xs mt-1 font-medium ${durationStatus.color}`}>{durationStatus.label}</p>
            )}
          </div>
        </div>

        {/* Cycle Regularity — WHO Classification */}
        <p className="text-xs font-semibold text-gray-700 mb-2">
          Menstrual Pattern Classification
          <WHOTip text="Based on WHO Menstrual Cycle Terminology. Oligomenorrhoea (>35 days) is a primary criterion for PCOS (Rotterdam 2003)." />
        </p>
        <div className="grid grid-cols-2 gap-2">
          {regularityOptions.map(opt => (
            <button
              key={opt.value}
              onClick={() => setLocal(p => ({ ...p, cycle_regularity: opt.value }))}
              className={`text-xs py-2.5 px-3 rounded-xl border-2 font-semibold transition-all text-left ${
                local.cycle_regularity === opt.value
                  ? opt.color + ' border-current shadow-sm'
                  : 'bg-gray-50 text-gray-500 border-gray-200 hover:border-gray-300'
              }`}
            >
              <div>{opt.label}</div>
              <div className="text-xs opacity-70 font-normal mt-0.5">{opt.who}</div>
            </button>
          ))}
        </div>
      </div>

      {/* ── Common Symptoms — PCOD & PCOS ───────────────────────── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-1">
          <CheckSquare size={16} className="text-purple-600" />
          <h2 className="text-sm font-bold text-gray-800">🟣 Common Symptoms (PCOD &amp; PCOS)</h2>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          Seen in both conditions — Rotterdam Criteria 2003 &amp; FOGSI Guidelines
        </p>
        <div className="space-y-2">
          {sharedSymptoms.map(s => (
            <button
              key={s.key}
              onClick={() => toggleSymptom(s.key)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                localSymptoms[s.key]
                  ? 'bg-purple-600 border-purple-600 text-white'
                  : 'bg-white border-gray-200 text-gray-700 hover:border-purple-300'
              }`}
            >
              <span className="text-base">{localSymptoms[s.key] ? '✅' : s.icon}</span>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold">{s.label}</span>
                {localSymptoms[s.key] && (
                  <p className="text-xs opacity-80 mt-0.5 leading-snug">{s.who}</p>
                )}
              </div>
              <span className={`text-xs px-1.5 py-0.5 rounded font-semibold flex-shrink-0 ${
                localSymptoms[s.key] ? 'bg-white/20 text-white' : tagColors[s.tag]
              }`}>{s.tag}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── PCOD-Specific Symptoms ───────────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border-2 border-orange-200">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-base">🟠</span>
          <h2 className="text-sm font-bold text-orange-800">PCOD-Specific Symptoms</h2>
        </div>
        <p className="text-xs text-orange-600 mb-3">
          Polycystic Ovarian Disease — typically milder, lifestyle-reversible (FOGSI 2021)
        </p>
        <div className="space-y-2">
          {pcodSymptoms.map(s => (
            <button
              key={s.key}
              onClick={() => toggleSymptom(s.key)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                localSymptoms[s.key]
                  ? 'bg-orange-500 border-orange-500 text-white'
                  : 'bg-orange-50 border-orange-200 text-gray-700 hover:border-orange-400'
              }`}
            >
              <span className="text-base">{localSymptoms[s.key] ? '✅' : s.icon}</span>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold">{s.label}</span>
                {localSymptoms[s.key] && (
                  <p className="text-xs opacity-90 mt-0.5 leading-snug">{s.who}</p>
                )}
              </div>
              <span className={`text-xs px-1.5 py-0.5 rounded font-semibold flex-shrink-0 ${
                localSymptoms[s.key] ? 'bg-white/20 text-white' : 'bg-orange-200 text-orange-700'
              }`}>PCOD</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── PCOS-Specific Symptoms ───────────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border-2 border-pink-200">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-base">🔴</span>
          <h2 className="text-sm font-bold text-pink-800">PCOS-Specific Symptoms</h2>
        </div>
        <p className="text-xs text-pink-600 mb-3">
          Polycystic Ovary Syndrome — endocrine &amp; metabolic disorder (Endocrine Society 2018)
        </p>
        <div className="space-y-2">
          {pcosSymptoms.map(s => (
            <button
              key={s.key}
              onClick={() => toggleSymptom(s.key)}
              className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                localSymptoms[s.key]
                  ? 'bg-pink-600 border-pink-600 text-white'
                  : 'bg-pink-50 border-pink-200 text-gray-700 hover:border-pink-400'
              }`}
            >
              <span className="text-base">{localSymptoms[s.key] ? '✅' : s.icon}</span>
              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold">{s.label}</span>
                {localSymptoms[s.key] && (
                  <p className="text-xs opacity-90 mt-0.5 leading-snug">{s.who}</p>
                )}
              </div>
              <span className={`text-xs px-1.5 py-0.5 rounded font-semibold flex-shrink-0 ${
                localSymptoms[s.key] ? 'bg-white/20 text-white' : 'bg-pink-200 text-pink-700'
              }`}>PCOS</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Lifestyle Factors ────────────────────────────────────── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h2 className="text-sm font-bold text-gray-800 mb-1">🧘 Lifestyle Factors</h2>
        <p className="text-xs text-gray-400 mb-3">WHO recommends lifestyle modification as first-line management for both PCOD &amp; PCOS</p>
        <div className="space-y-4">
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-2">
              Stress Level
              <WHOTip text="Chronic stress elevates cortisol which worsens insulin resistance and disrupts the hypothalamic-pituitary-ovarian axis — key mechanism in PCOS (WHO 2019)" />
            </p>
            <div className="flex gap-2">
              {[['low', '😌 Low'], ['medium', '😐 Medium'], ['high', '😰 High']].map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => setStressLevel(v)}
                  className={`flex-1 text-xs py-2.5 rounded-xl border-2 font-semibold transition-all ${
                    stressLevel === v ? 'bg-purple-600 text-white border-purple-600' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-purple-300'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-700 mb-2">
              Physical Activity Level
              <WHOTip text="WHO recommends 150–300 min/week moderate aerobic activity for adults. Exercise improves insulin sensitivity and hormone levels in PCOD/PCOS (ESHRE 2023)" />
            </p>
            <div className="flex gap-1.5 flex-wrap">
              {[['none', '🛋️ None'], ['light', '🚶 Light'], ['moderate', '🏃 Moderate'], ['heavy', '🏋️ Heavy']].map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => setPhysicalActivity(v)}
                  className={`flex-1 text-xs py-2.5 px-1 rounded-xl border-2 font-semibold transition-all min-w-[70px] ${
                    physicalActivity === v ? 'bg-pink-600 text-white border-pink-600' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-pink-300'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-1.5">
              🎯 Target: ≥150 min/week moderate activity (WHO Global Physical Activity Guidelines 2020)
            </p>
          </div>
        </div>
      </div>

      {/* PCOD vs PCOS Quick Reference Card */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-4 border border-purple-200">
        <h3 className="text-sm font-bold text-gray-800 mb-3">📚 PCOD vs PCOS — Clinical Difference</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-3 border border-orange-200">
            <p className="text-xs font-black text-orange-700 mb-2">🟠 PCOD</p>
            <ul className="text-xs text-gray-600 space-y-1 leading-relaxed">
              <li>• Immature egg follicles</li>
              <li>• Ovarian cysts (2–9 mm)</li>
              <li>• Mild hormonal imbalance</li>
              <li>• Often lifestyle-reversible</li>
              <li>• ~1 in 3 women affected</li>
              <li>• AMH: 4–7 ng/mL</li>
            </ul>
          </div>
          <div className="bg-white rounded-xl p-3 border border-pink-200">
            <p className="text-xs font-black text-pink-700 mb-2">🔴 PCOS</p>
            <ul className="text-xs text-gray-600 space-y-1 leading-relaxed">
              <li>• Endocrine disorder</li>
              <li>• Insulin resistance (70%)</li>
              <li>• High androgens (LH↑)</li>
              <li>• Lifelong management</li>
              <li>• ~1 in 5 women affected</li>
              <li>• AMH: &gt;7 ng/mL</li>
            </ul>
          </div>
        </div>
        <p className="text-xs text-gray-500 text-center mt-2">
          Source: Rotterdam Criteria 2003 · ESHRE 2018 · FOGSI 2021 · ICMR 2022
        </p>
      </div>

      {/* Warning if too few symptoms */}
      {selectedCount === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2">
          <AlertTriangle size={16} className="text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800">
            Please select at least one symptom for accurate PCOD/PCOS risk assessment. You may still proceed with blood report and ultrasound data.
          </p>
        </div>
      )}

      {/* Next Button */}
      <button
        onClick={handleNext}
        className="w-full bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 hover:shadow-xl transition-all active:scale-98"
      >
        Next: Ultrasound Data <ArrowRight size={18} />
      </button>
      <p className="text-center text-xs text-gray-400 pb-2">
        Ultrasound follicle count &amp; ovarian volume help distinguish PCOD from PCOS per Rotterdam Criteria
      </p>
    </div>
  );
}
