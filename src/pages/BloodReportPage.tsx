import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  FlaskConical, ChevronDown, ChevronUp, ArrowRight, Info,
  Upload, FileText, X, CheckCircle, AlertCircle, Loader2, AlertTriangle
} from 'lucide-react';

// ── WHO / IPHS / Endocrine Society Reference Ranges ─────────────
// Sources:
//   • WHO 2023 — Reproductive Health Lab Reference
//   • Endocrine Society Clinical Practice Guidelines 2018
//   • ICMR / FOGSI / IPHS India 2021–2022
//   • ADA Standards of Medical Care in Diabetes 2023
//   • Rotterdam ESHRE/ASRM Consensus 2003 (revised 2023)

interface FieldDef {
  key: string;
  label: string;
  unit: string;
  placeholder: string;
  min: number;
  max: number;       // physiologically possible max
  normalMin: number; // WHO normal lower
  normalMax: number; // WHO normal upper
  normalDisplay: string;
  tag: string;
  source: string;    // guideline source
  tip: string;
  pcodFlag?: string; // what elevation/reduction means for PCOD
  pcosFlag?: string; // what elevation/reduction means for PCOS
}

// ── Hormonal Panel — WHO / Endocrine Society 2018 ───────────────
const hormonalFields: FieldDef[] = [
  {
    key: 'lh', label: 'LH (Luteinising Hormone)', unit: 'mIU/mL',
    placeholder: '5.0', min: 0, max: 200, normalMin: 2.0, normalMax: 15.0,
    normalDisplay: '2.0–15.0 (follicular phase)',
    tag: 'PCOS', source: 'Endocrine Society 2018',
    tip: 'LH >12 mIU/mL in follicular phase is abnormal. LH/FSH ratio >2:1 is a classic PCOS marker. In PCOS, LH may reach 20–40 mIU/mL.',
    pcosFlag: 'PCOS: LH often >12 mIU/mL; LH/FSH >2 is diagnostic marker',
  },
  {
    key: 'fsh', label: 'FSH (Follicle Stimulating Hormone)', unit: 'mIU/mL',
    placeholder: '6.0', min: 0, max: 200, normalMin: 3.0, normalMax: 10.0,
    normalDisplay: '3.0–10.0 (follicular phase)',
    tag: 'PCOD/PCOS', source: 'Endocrine Society 2018',
    tip: 'Low FSH relative to LH is characteristic of PCOS. FSH <3 mIU/mL with high LH strongly suggests PCOS.',
    pcodFlag: 'PCOD: FSH often normal or slightly low',
    pcosFlag: 'PCOS: FSH relatively low vs elevated LH',
  },
  {
    key: 'testosterone', label: 'Total Testosterone', unit: 'ng/dL',
    placeholder: '40', min: 0, max: 500, normalMin: 15, normalMax: 70,
    normalDisplay: '15–70 ng/dL (adult women)',
    tag: 'PCOS', source: 'Endocrine Society 2018',
    tip: 'Women: normal 15–70 ng/dL. >70 ng/dL = hyperandrogenism (key PCOS diagnostic criterion per Endocrine Society 2018). PCOS may show 70–150 ng/dL.',
    pcosFlag: 'PCOS: >70 ng/dL confirms clinical hyperandrogenism (Rotterdam Criterion 1)',
  },
  {
    key: 'dhea_s', label: 'DHEA-S (Dehydroepiandrosterone)', unit: 'μg/dL',
    placeholder: '200', min: 0, max: 2000, normalMin: 35, normalMax: 430,
    normalDisplay: '35–430 μg/dL',
    tag: 'PCOS', source: 'Endocrine Society 2018',
    tip: 'DHEA-S >430 μg/dL indicates adrenal androgen excess. Useful to differentiate adrenal PCOS from ovarian PCOS. Very high (>700) may indicate adrenal tumour.',
    pcosFlag: 'PCOS (adrenal): DHEA-S often elevated >430 μg/dL',
  },
  {
    key: 'amh', label: 'AMH (Anti-Müllerian Hormone)', unit: 'ng/mL',
    placeholder: '2.5', min: 0, max: 30, normalMin: 1.0, normalMax: 3.5,
    normalDisplay: '1.0–3.5 ng/mL',
    tag: 'PCOD/PCOS', source: 'ESHRE/ASRM 2023',
    tip: 'AMH 1–3.5: normal ovarian reserve. AMH 3.5–7: PCOD likely (multiple antral follicles, not yet PCOS). AMH >7 ng/mL: strongly suggests PCOS (ESHRE 2023 updated cut-off). AMH is now preferred over ultrasound follicle count.',
    pcodFlag: 'PCOD: AMH 3.5–7 ng/mL (excess follicles, milder form)',
    pcosFlag: 'PCOS: AMH >7 ng/mL (ESHRE 2023 updated diagnostic cut-off)',
  },
  {
    key: 'prolactin', label: 'Prolactin', unit: 'ng/mL',
    placeholder: '15', min: 0, max: 500, normalMin: 2.0, normalMax: 29.0,
    normalDisplay: '2.0–29.0 ng/mL',
    tag: 'PCOD/PCOS', source: 'WHO 2023',
    tip: 'Mildly elevated prolactin (30–100 ng/mL) can be stress-related. >100 ng/mL suggests hyperprolactinaemia (pituitary adenoma must be ruled out). Elevated prolactin disrupts LH/FSH pulsatility and mimics PCOS.',
  },
  {
    key: 'tsh', label: 'TSH (Thyroid Stimulating Hormone)', unit: 'mIU/L',
    placeholder: '2.0', min: 0, max: 100, normalMin: 0.4, normalMax: 4.0,
    normalDisplay: '0.4–4.0 mIU/L (ATA 2022)',
    tag: 'PCOD/PCOS', source: 'ATA 2022 / ICMR 2021',
    tip: 'TSH 0.4–4.0 mIU/L is normal. For women with PCOS planning pregnancy, TSH should be <2.5 mIU/L. Hypothyroidism (TSH >4) worsens insulin resistance and mimics PCOS symptoms. IPHS recommends TSH testing for all women with menstrual irregularities.',
    pcodFlag: 'PCOD: Hypothyroidism frequently co-exists — always screen TSH (FOGSI 2021)',
  },
  {
    key: 'progesterone', label: 'Progesterone (Luteal Phase)', unit: 'ng/mL',
    placeholder: '10', min: 0, max: 100, normalMin: 5.0, normalMax: 20.0,
    normalDisplay: '5.0–20.0 ng/mL (Day 21)',
    tag: 'PCOD', source: 'FOGSI 2021 / WHO',
    tip: 'Day 21 progesterone <5 ng/mL indicates anovulation (failure to ovulate) — the hallmark of PCOD. Normal ovulatory cycle: progesterone peaks at 10–20 ng/mL. Follicular phase (Day 3): 0.1–1.5 ng/mL.',
    pcodFlag: 'PCOD: Low mid-luteal progesterone (<5 ng/mL) confirms anovulation',
  },
  {
    key: 'estradiol', label: 'Estradiol (E2)', unit: 'pg/mL',
    placeholder: '80', min: 0, max: 5000, normalMin: 30, normalMax: 400,
    normalDisplay: '30–400 pg/mL (varies by cycle phase)',
    tag: 'PCOD', source: 'Endocrine Society 2018',
    tip: 'Follicular phase: 30–150 pg/mL. Pre-ovulatory peak: 150–400 pg/mL. Low E2 in PCOD = immature follicles not producing adequate oestrogen. Very high E2 may indicate ovarian tumour.',
    pcodFlag: 'PCOD: Often low E2 due to immature follicles unable to produce normal oestrogen',
  },
  {
    key: 'cortisol', label: 'Cortisol (Morning Sample)', unit: 'μg/dL',
    placeholder: '14', min: 0, max: 100, normalMin: 6, normalMax: 23,
    normalDisplay: '6–23 μg/dL (08:00 AM sample)',
    tag: 'PCOS', source: 'Endocrine Society 2018',
    tip: 'Measure at 8 AM. >23 μg/dL = hypercortisolaemia (stress response, Cushing\'s must be ruled out). Elevated cortisol worsens insulin resistance, a key PCOS driver. Chronic stress = chronic high cortisol.',
    pcosFlag: 'PCOS: Elevated cortisol (>20 μg/dL) significantly worsens insulin resistance and androgen excess',
  },
];

// ── Metabolic Panel — ADA 2023 / ICMR / IPHS ────────────────────
const metabolicFields: FieldDef[] = [
  {
    key: 'fasting_insulin', label: 'Fasting Insulin', unit: 'μIU/mL',
    placeholder: '10', min: 0, max: 300, normalMin: 2.0, normalMax: 25.0,
    normalDisplay: '2–25 μIU/mL (fasting)',
    tag: 'PCOS', source: 'Endocrine Society 2018 / ADA 2023',
    tip: 'Fasting insulin >25 μIU/mL = significant insulin resistance. HOMA-IR is calculated from this. PCOS: 50–70% have insulin resistance regardless of BMI. Even lean PCOS women may have fasting insulin >15 μIU/mL.',
    pcosFlag: 'PCOS: >25 μIU/mL is a strong insulin resistance marker; >50 indicates severe IR',
  },
  {
    key: 'fasting_glucose', label: 'Fasting Blood Glucose (FBG)', unit: 'mg/dL',
    placeholder: '90', min: 0, max: 600, normalMin: 70, normalMax: 99,
    normalDisplay: '70–99 mg/dL (ADA 2023)',
    tag: 'PCOS', source: 'ADA 2023 / ICMR 2022',
    tip: 'ADA 2023: Normal <100 mg/dL. Pre-diabetes: 100–125 mg/dL (IFG). Diabetes: ≥126 mg/dL. Women with PCOS have 5–10× higher risk of Type 2 diabetes. IPHS mandates FBG screening for all PCOS women annually.',
    pcosFlag: 'PCOS: Impaired fasting glucose (100–125 mg/dL) is common — annual OGTT recommended',
  },
  {
    key: 'hba1c', label: 'HbA1c (Glycated Haemoglobin)', unit: '%',
    placeholder: '5.2', min: 3, max: 15, normalMin: 4.0, normalMax: 5.6,
    normalDisplay: '4.0–5.6% (Normal per ADA)',
    tag: 'PCOS', source: 'ADA 2023 / WHO 2011',
    tip: 'ADA/WHO: Normal <5.7%. Pre-diabetes: 5.7–6.4%. Diabetes: ≥6.5%. HbA1c reflects 3-month average blood sugar. PCOS increases lifetime T2DM risk by 4–8×. IPHS recommends HbA1c for all PCOS women aged >18.',
    pcosFlag: 'PCOS: HbA1c 5.7–6.4% (pre-diabetes) requires diet + lifestyle intervention urgently',
  },
  {
    key: 'total_cholesterol', label: 'Total Cholesterol', unit: 'mg/dL',
    placeholder: '180', min: 0, max: 700, normalMin: 0, normalMax: 200,
    normalDisplay: '<200 mg/dL (Desirable)',
    tag: 'PCOD/PCOS', source: 'ACC/AHA 2019 / ICMR',
    tip: 'ACC/AHA 2019: Desirable <200 mg/dL. Borderline high: 200–239 mg/dL. High: ≥240 mg/dL. Dyslipidaemia is present in 70% of PCOS women. IPHS recommends fasting lipid profile for all PCOS women annually.',
  },
  {
    key: 'hdl', label: 'HDL Cholesterol (Good)', unit: 'mg/dL',
    placeholder: '50', min: 0, max: 200, normalMin: 50, normalMax: 100,
    normalDisplay: '≥50 mg/dL (Women — ACC/AHA)',
    tag: 'PCOD/PCOS', source: 'ACC/AHA 2019',
    tip: 'Women: HDL should be ≥50 mg/dL (ACC/AHA). HDL <50 in women = low HDL (risk factor). HDL <40 = very low (major cardiovascular risk). PCOS commonly lowers HDL due to insulin resistance.',
    pcosFlag: 'PCOS: Low HDL (<50 mg/dL) increases cardiovascular risk by 2–3× over lifetime',
  },
  {
    key: 'ldl', label: 'LDL Cholesterol (Bad)', unit: 'mg/dL',
    placeholder: '100', min: 0, max: 400, normalMin: 0, normalMax: 130,
    normalDisplay: '<130 mg/dL (Near optimal <100)',
    tag: 'PCOD/PCOS', source: 'ACC/AHA 2019',
    tip: 'Optimal: <100 mg/dL. Near optimal: 100–129. Borderline high: 130–159. High: 160–189. Very high: ≥190 mg/dL. High LDL significantly increases cardiovascular mortality in PCOS women over 40.',
  },
  {
    key: 'triglycerides', label: 'Triglycerides', unit: 'mg/dL',
    placeholder: '120', min: 0, max: 3000, normalMin: 0, normalMax: 150,
    normalDisplay: '<150 mg/dL (Normal — AHA)',
    tag: 'PCOD/PCOS', source: 'AHA / ACC/AHA 2019',
    tip: 'Normal: <150 mg/dL. Borderline: 150–199. High: 200–499. Very high: ≥500 mg/dL (pancreatitis risk). Elevated triglycerides are strongly linked to insulin resistance in PCOS. Part of metabolic syndrome criteria.',
    pcosFlag: 'PCOS: Triglycerides >150 mg/dL in young women is a red flag for metabolic syndrome',
  },
  {
    key: 'vitamin_d', label: 'Vitamin D (25-OH Vitamin D)', unit: 'ng/mL',
    placeholder: '35', min: 0, max: 200, normalMin: 30, normalMax: 100,
    normalDisplay: '30–100 ng/mL (Sufficient)',
    tag: 'PCOD/PCOS', source: 'ICMR 2020 / Endocrine Society',
    tip: 'ICMR/Endocrine Society: Deficient <20 ng/mL. Insufficient: 20–29 ng/mL. Sufficient: 30–100 ng/mL. Toxicity risk >100 ng/mL. Up to 85% of Indian women with PCOS have Vitamin D deficiency — critical to test (ICMR 2020).',
    pcodFlag: 'PCOD: Vitamin D deficiency (<20 ng/mL) worsens ovarian cyst formation and menstrual irregularity',
    pcosFlag: 'PCOS: Supplement to ≥30 ng/mL improves insulin sensitivity and menstrual regularity',
  },
];

const tagColors: Record<string, string> = {
  'PCOD/PCOS': 'bg-purple-100 text-purple-700',
  'PCOD':      'bg-orange-100 text-orange-700',
  'PCOS':      'bg-pink-100 text-pink-700',
};

interface UploadedFile {
  name: string;
  size: number;
  type: string;
  preview?: string;
  dataUrl?: string;
}

// ── Validate a single field value ────────────────────────────────
function validateField(field: FieldDef, raw: string): string {
  if (!raw || raw.trim() === '') return '';
  const val = parseFloat(raw);
  if (isNaN(val)) return 'Must be a number';
  if (val < 0) return 'Cannot be negative';
  if (val > field.max) return `Exceeds maximum possible value (${field.max} ${field.unit})`;
  return '';
}

// ── Get status of a value vs normal range ────────────────────────
function getValueStatus(field: FieldDef, raw: string): null | { type: 'normal' | 'high' | 'low'; label: string } {
  if (!raw || raw.trim() === '') return null;
  const val = parseFloat(raw);
  if (isNaN(val)) return null;
  if (field.normalMin > 0 && val < field.normalMin) return { type: 'low', label: `⬇ LOW (Normal: ${field.normalDisplay})` };
  if (field.normalMax > 0 && val > field.normalMax) return { type: 'high', label: `⬆ HIGH (Normal: ${field.normalDisplay})` };
  return { type: 'normal', label: `✅ Normal (${field.normalDisplay})` };
}

// ── Field Row Component ──────────────────────────────────────────
function FieldRow({
  field, value, onChange
}: { field: FieldDef; value: string; onChange: (v: string) => void }) {
  const [showTip, setShowTip] = useState(false);
  const valError  = validateField(field, value);
  const valStatus = !valError ? getValueStatus(field, value) : null;

  return (
    <div className={`rounded-xl p-3 border ${valError ? 'bg-red-50 border-red-200' : valStatus?.type === 'high' || valStatus?.type === 'low' ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-100'}`}>
      <div className="flex items-start gap-2 mb-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
            <span className="text-xs font-bold text-gray-800">{field.label}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${tagColors[field.tag]}`}>{field.tag}</span>
            <button onClick={() => setShowTip(!showTip)} className="text-blue-400 hover:text-blue-600" title={`Source: ${field.source}`}>
              <Info size={11} />
            </button>
          </div>
          <p className="text-xs text-gray-400">Normal: {field.normalDisplay} {field.unit}</p>
          <p className="text-xs text-gray-400">Source: {field.source}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <input
            type="number"
            placeholder={field.placeholder}
            value={value}
            min={0}
            max={field.max}
            step="any"
            onChange={e => onChange(e.target.value)}
            className={`w-24 border rounded-lg px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-2 bg-white transition-all ${
              valError
                ? 'border-red-400 focus:ring-red-200'
                : valStatus?.type === 'high' || valStatus?.type === 'low'
                ? 'border-amber-400 focus:ring-amber-200'
                : 'border-gray-300 focus:ring-pink-300'
            }`}
          />
          <span className="text-xs text-gray-500 min-w-[48px] text-left">{field.unit}</span>
        </div>
      </div>

      {/* Value status feedback */}
      {value && !valError && valStatus && (
        <div className={`text-xs font-semibold rounded-lg px-2 py-1 mb-1 ${
          valStatus.type === 'normal' ? 'text-green-700 bg-green-50' :
          valStatus.type === 'high'   ? 'text-red-700 bg-red-50' : 'text-blue-700 bg-blue-50'
        }`}>
          {valStatus.label}
        </div>
      )}

      {/* Field-specific PCOD/PCOS meaning */}
      {value && !valError && valStatus && valStatus.type !== 'normal' && (
        <div className="text-xs text-gray-600 space-y-0.5">
          {valStatus.type === 'high' && field.pcosFlag && (
            <p className="text-pink-700">🔴 {field.pcosFlag}</p>
          )}
          {valStatus.type === 'low' && field.pcodFlag && (
            <p className="text-orange-700">🟠 {field.pcodFlag}</p>
          )}
        </div>
      )}

      {/* Validation error */}
      {valError && (
        <div className="flex items-center gap-1 text-xs text-red-600 mt-1">
          <AlertCircle size={11} />
          <span>{valError}</span>
        </div>
      )}

      {/* Clinical tip */}
      {showTip && (
        <div className="mt-2 text-xs text-blue-800 bg-blue-50 rounded-lg p-2 border border-blue-200 leading-relaxed">
          💡 <strong>Clinical Note ({field.source}):</strong> {field.tip}
        </div>
      )}
    </div>
  );
}

// ── File Upload Zone Component ───────────────────────────────────
function FileUploadZone({
  title, subtitle, icon, accept, uploadedFile, onUpload, onRemove, color = 'pink',
}: {
  title: string; subtitle: string; icon: string; accept: string;
  uploadedFile: UploadedFile | null;
  onUpload: (f: UploadedFile) => void;
  onRemove: () => void;
  color?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);

  const processFile = (file: File) => {
    // Validate file size (max 15 MB)
    if (file.size > 15 * 1024 * 1024) {
      alert('File size must be less than 15 MB');
      return;
    }
    // Validate file type
    const allowedTypes = ['image/jpeg','image/jpg','image/png','image/heic','application/pdf'];
    if (!allowedTypes.includes(file.type) && !file.name.endsWith('.dcm')) {
      alert('Accepted formats: JPG, PNG, PDF, HEIC');
      return;
    }
    setParsing(true);
    const reader = new FileReader();
    reader.onload = e => {
      const dataUrl = e.target?.result as string;
      setTimeout(() => {
        onUpload({
          name: file.name,
          size: file.size,
          type: file.type,
          dataUrl,
          preview: file.type.startsWith('image/') ? dataUrl : undefined,
        });
        setParsing(false);
      }, 800);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const colorMap: Record<string, string> = {
    pink:  'border-pink-300 bg-pink-50 hover:border-pink-500 hover:bg-pink-100',
    blue:  'border-blue-300 bg-blue-50 hover:border-blue-500 hover:bg-blue-100',
  };

  if (uploadedFile) {
    return (
      <div className="border-2 border-green-400 rounded-xl p-4 bg-green-50">
        <div className="flex items-start gap-3">
          <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-green-800">File Uploaded Successfully</p>
            <p className="text-xs text-green-700 truncate">{uploadedFile.name}</p>
            <p className="text-xs text-green-600">{(uploadedFile.size / 1024).toFixed(1)} KB</p>
            {uploadedFile.preview && (
              <img
                src={uploadedFile.preview}
                alt="Report preview"
                className="mt-2 rounded-lg max-h-36 object-contain border border-green-300"
              />
            )}
            {!uploadedFile.preview && (
              <div className="mt-2 flex items-center gap-2 bg-white rounded-lg p-2 border border-green-300">
                <FileText size={20} className="text-green-600" />
                <span className="text-xs text-green-700">PDF document uploaded</span>
              </div>
            )}
          </div>
          <button
            onClick={onRemove}
            className="flex-shrink-0 p-1 rounded-full bg-white border border-red-200 text-red-500 hover:bg-red-50"
          >
            <X size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-5 transition-all cursor-pointer ${
        dragging ? 'border-pink-500 bg-pink-100 scale-105' : colorMap[color] ?? colorMap.pink
      }`}
      onClick={() => inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); e.target.value = ''; }}
      />
      <div className="flex flex-col items-center text-center gap-2">
        {parsing ? (
          <>
            <Loader2 size={32} className="text-pink-500 animate-spin" />
            <p className="text-sm font-semibold text-pink-700">Processing file...</p>
          </>
        ) : (
          <>
            <div className="text-3xl">{icon}</div>
            <p className="text-sm font-bold text-gray-700">{title}</p>
            <p className="text-xs text-gray-500">{subtitle}</p>
            <div className="flex items-center gap-1.5 mt-1 bg-white/70 px-3 py-1.5 rounded-full">
              <Upload size={12} className="text-gray-500" />
              <span className="text-xs font-semibold text-gray-600">Tap to upload or drag &amp; drop</span>
            </div>
            <p className="text-xs text-gray-400">JPG · PNG · PDF · HEIC · Max 15 MB</p>
          </>
        )}
      </div>
    </div>
  );
}

// ── MAIN COMPONENT ───────────────────────────────────────────────
export default function BloodReportPage() {
  const navigate = useNavigate();
  const { bloodValues, setBloodValues } = useApp();

  const [tab, setTab] = useState<'upload' | 'manual'>('upload');
  const [uploadedReport, setUploadedReport] = useState<UploadedFile | null>(null);
  const [hormonalOpen, setHormonalOpen] = useState(true);
  const [metabolicOpen, setMetabolicOpen] = useState(true);

  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    const bv = bloodValues as Record<string, number | undefined>;
    [...hormonalFields, ...metabolicFields].forEach(f => {
      init[f.key] = bv[f.key] ? String(bv[f.key]) : '';
    });
    return init;
  });

  const setValue = (key: string, val: string) =>
    setValues(prev => ({ ...prev, [key]: val }));

  // Count filled and abnormal fields
  const filledCount = Object.values(values).filter(v => v !== '').length;
  const totalFields = hormonalFields.length + metabolicFields.length;

  const abnormalCount = [...hormonalFields, ...metabolicFields].filter(f => {
    const status = getValueStatus(f, values[f.key] ?? '');
    return status && status.type !== 'normal';
  }).length;

  // Check for any validation errors
  const hasErrors = [...hormonalFields, ...metabolicFields].some(f =>
    validateField(f, values[f.key] ?? '') !== ''
  );

  const handleNext = () => {
    if (hasErrors) return;
    // Save to context - cast as Partial<BloodValues>
    const parsed: Record<string, number> = {};
    Object.entries(values).forEach(([k, v]) => {
      if (v !== '') parsed[k] = parseFloat(v);
    });
    setBloodValues(parsed as Parameters<typeof setBloodValues>[0]);
    navigate('/symptoms');
  };

  // LH/FSH ratio display
  const lhVal = parseFloat(values.lh);
  const fshVal = parseFloat(values.fsh);
  const lhFshRatio = (!isNaN(lhVal) && !isNaN(fshVal) && fshVal > 0)
    ? (lhVal / fshVal).toFixed(2)
    : null;

  // HOMA-IR display
  const insulinVal = parseFloat(values.fasting_insulin);
  const glucoseVal = parseFloat(values.fasting_glucose);
  const homaIR = (!isNaN(insulinVal) && !isNaN(glucoseVal) && glucoseVal > 0)
    ? ((insulinVal * glucoseVal) / 405).toFixed(2)
    : null;

  return (
    <div className="px-4 py-5 space-y-5 pb-8 animate-fade-in">

      {/* Header */}
      <div className="bg-gradient-to-br from-[#D63384] to-[#6F42C1] rounded-2xl p-4 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <FlaskConical size={24} className="text-pink-200" />
          <div>
            <h1 className="text-lg font-black">🩸 Blood Report Analysis</h1>
            <p className="text-xs text-pink-200 mt-0.5">
              WHO · Endocrine Society 2018 · ADA 2023 · ICMR/IPHS 2022 standards
            </p>
          </div>
        </div>
        {filledCount > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full">📊 {filledCount}/{totalFields} values entered</span>
            {abnormalCount > 0 && <span className="text-xs bg-red-400/40 px-2 py-1 rounded-full">⚠️ {abnormalCount} abnormal values</span>}
            {hasErrors && <span className="text-xs bg-red-600/60 px-2 py-1 rounded-full">❌ Fix invalid inputs</span>}
          </div>
        )}
      </div>

      {/* WHO Standards Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex gap-2">
        <Info size={16} className="text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs text-blue-800 font-semibold mb-1">Reference Standards Applied:</p>
          <ul className="text-xs text-blue-700 space-y-0.5 leading-relaxed">
            <li>• <strong>Hormonal Panel:</strong> WHO 2023, Endocrine Society 2018, Rotterdam ESHRE 2023</li>
            <li>• <strong>Metabolic Panel:</strong> ADA 2023, ACC/AHA 2019, ICMR/IPHS 2022</li>
            <li>• <strong>India-specific:</strong> FOGSI 2021, ICMR 2022 cut-offs applied</li>
            <li>• Each field shows live status (Normal/High/Low) as you type</li>
          </ul>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-gray-100 rounded-2xl p-1">
        {(['upload', 'manual'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${
              tab === t ? 'bg-white text-[#D63384] shadow-sm' : 'text-gray-500'
            }`}
          >
            {t === 'upload' ? '📤 Upload Report' : '✏️ Enter Manually'}
          </button>
        ))}
      </div>

      {/* Upload Tab */}
      {tab === 'upload' && (
        <div className="space-y-4">
          <FileUploadZone
            title="Upload Blood Test Report"
            subtitle="Upload your lab report — image or PDF"
            icon="🩸"
            accept="image/*,.pdf,.heic"
            uploadedFile={uploadedReport}
            onUpload={setUploadedReport}
            onRemove={() => setUploadedReport(null)}
            color="pink"
          />

          {uploadedReport && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-3">
              <p className="text-sm font-bold text-green-800 mb-1">✅ Report uploaded!</p>
              <p className="text-xs text-green-700">
                Now manually enter the values from your report below for accurate AI analysis. Upload helps you reference the report while filling in values.
              </p>
              <button
                onClick={() => setTab('manual')}
                className="mt-2 text-xs font-bold text-white bg-green-600 px-3 py-1.5 rounded-lg hover:bg-green-700 transition-all"
              >
                Enter Values Manually →
              </button>
            </div>
          )}

          {/* What tests to request */}
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <h3 className="text-sm font-bold text-purple-800 mb-3">🏥 Tests to Request from Your Doctor</h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                { cat: 'Hormonal Panel', tests: ['LH', 'FSH', 'LH/FSH Ratio', 'Testosterone', 'DHEA-S', 'AMH', 'Prolactin', 'TSH', 'Progesterone (Day 21)', 'Estradiol (E2)'] },
                { cat: 'Metabolic Panel', tests: ['Fasting Insulin', 'Fasting Blood Sugar', 'HbA1c', 'Total Cholesterol', 'HDL', 'LDL', 'Triglycerides', 'Vitamin D (25-OH)'] },
              ].map(cat => (
                <div key={cat.cat} className="bg-white rounded-xl p-3 border border-purple-200">
                  <p className="text-xs font-bold text-purple-700 mb-2">{cat.cat}</p>
                  <ul className="space-y-1">
                    {cat.tests.map(t => (
                      <li key={t} className="text-xs text-gray-600 flex items-start gap-1">
                        <span className="text-purple-400 flex-shrink-0">•</span>
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="text-xs text-purple-600 mt-3 text-center">
              📌 IPHS recommends: All tests done fasting (10–12 hrs), hormonal tests on Days 2–5 of cycle
            </p>
          </div>

          {/* Photography tips */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
            <p className="text-xs font-bold text-amber-800 mb-2">📸 Tips for Best Upload Quality:</p>
            <ul className="text-xs text-amber-700 space-y-1">
              <li>• Place report on a flat, well-lit surface</li>
              <li>• Avoid shadows and glare on the paper</li>
              <li>• Ensure all values are clearly visible</li>
              <li>• Include the lab name, reference ranges, and date</li>
              <li>• PDF uploads are accepted from hospital portals</li>
            </ul>
          </div>
        </div>
      )}

      {/* Manual Entry Tab */}
      {tab === 'manual' && (
        <div className="space-y-4">

          {/* Derived Values Box */}
          {(lhFshRatio || homaIR) && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 space-y-2">
              <p className="text-xs font-bold text-indigo-800">📐 Auto-Calculated Derived Values:</p>
              {lhFshRatio && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-indigo-700">LH/FSH Ratio:</span>
                  <span className={`text-sm font-black ${parseFloat(lhFshRatio) > 2 ? 'text-red-600' : 'text-green-600'}`}>
                    {lhFshRatio} {parseFloat(lhFshRatio) > 2 ? '⚠️ HIGH (PCOS marker)' : '✅ Normal'}
                  </span>
                </div>
              )}
              {homaIR && (
                <div className="flex items-center justify-between">
                  <span className="text-xs text-indigo-700">HOMA-IR (Insulin Resistance):</span>
                  <span className={`text-sm font-black ${parseFloat(homaIR) > 2.5 ? 'text-red-600' : 'text-green-600'}`}>
                    {homaIR} {parseFloat(homaIR) > 2.5 ? '⚠️ Insulin Resistance' : '✅ Normal'}
                  </span>
                </div>
              )}
              <p className="text-xs text-indigo-600">
                HOMA-IR = (Fasting Insulin × Fasting Glucose) ÷ 405. Normal: &lt;2.5 (ADA 2023)
              </p>
            </div>
          )}

          {/* Hormonal Panel */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <button
              onClick={() => setHormonalOpen(!hormonalOpen)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-all"
            >
              <div className="flex items-center gap-2">
                <span className="text-base">🧬</span>
                <div className="text-left">
                  <span className="text-sm font-bold text-gray-800">Hormonal Panel</span>
                  <p className="text-xs text-gray-500">
                    {hormonalFields.filter(f => values[f.key]).length}/{hormonalFields.length} filled
                    {hormonalFields.some(f => getValueStatus(f, values[f.key] ?? '')?.type !== 'normal' && values[f.key]) && ' · ⚠️ Abnormal values'}
                  </p>
                </div>
              </div>
              {hormonalOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </button>
            {hormonalOpen && (
              <div className="px-4 pb-4 space-y-3">
                <p className="text-xs text-gray-500 -mt-1">Sources: Endocrine Society 2018, WHO 2023, ESHRE 2023</p>
                {hormonalFields.map(f => (
                  <FieldRow key={f.key} field={f} value={values[f.key] ?? ''} onChange={v => setValue(f.key, v)} />
                ))}
              </div>
            )}
          </div>

          {/* Metabolic Panel */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <button
              onClick={() => setMetabolicOpen(!metabolicOpen)}
              className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-all"
            >
              <div className="flex items-center gap-2">
                <span className="text-base">💊</span>
                <div className="text-left">
                  <span className="text-sm font-bold text-gray-800">Metabolic Panel</span>
                  <p className="text-xs text-gray-500">
                    {metabolicFields.filter(f => values[f.key]).length}/{metabolicFields.length} filled
                    {metabolicFields.some(f => getValueStatus(f, values[f.key] ?? '')?.type !== 'normal' && values[f.key]) && ' · ⚠️ Abnormal values'}
                  </p>
                </div>
              </div>
              {metabolicOpen ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
            </button>
            {metabolicOpen && (
              <div className="px-4 pb-4 space-y-3">
                <p className="text-xs text-gray-500 -mt-1">Sources: ADA 2023, ACC/AHA 2019, ICMR/IPHS 2022</p>
                {metabolicFields.map(f => (
                  <FieldRow key={f.key} field={f} value={values[f.key] ?? ''} onChange={v => setValue(f.key, v)} />
                ))}
              </div>
            )}
          </div>

          {hasErrors && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex gap-2">
              <AlertTriangle size={16} className="text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-700 font-medium">
                Please fix the highlighted invalid values before proceeding. Check that values are within physiologically possible ranges.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
        <p className="text-xs text-amber-800 text-center leading-relaxed">
          ⚠️ <strong>Medical Disclaimer:</strong> Ova AI uses WHO, Endocrine Society, ADA, and ICMR/IPHS reference ranges for screening purposes only.
          This is NOT a medical diagnosis. Always consult a qualified gynaecologist or endocrinologist for diagnosis and treatment.
        </p>
      </div>

      {/* Next Button */}
      <button
        onClick={handleNext}
        disabled={hasErrors}
        className="w-full bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next: Symptom Checker <ArrowRight size={18} />
      </button>
      <p className="text-center text-xs text-gray-400 pb-2">
        You can skip blood values and proceed using symptoms only
      </p>
    </div>
  );
}
