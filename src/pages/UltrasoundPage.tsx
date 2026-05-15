import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import {
  ScanLine, ArrowRight, SkipForward, Info, AlertCircle, Loader2,
  Upload, FileText, X, CheckCircle, AlertTriangle
} from 'lucide-react';

// ── WHO / ESHRE / Rotterdam Criteria Reference ───────────────────
// Sources:
//   • Rotterdam ESHRE/ASRM Consensus Criteria 2003 (revised ESHRE 2023)
//   • ESHRE International Evidence-based Guideline 2023
//   • FOGSI India Practice Bulletin 2021
//   • AIUM/ISUOG Ultrasound Standards for Ovarian Assessment
//   • IPHS (Indian Public Health Standards) Reproductive Health 2022

interface UltrasoundField {
  key: string;
  label: string;
  unit: string;
  placeholder: string;
  min: number;
  max: number;        // physiological max
  normalMin: number;
  normalMax: number;
  normalDisplay: string;
  tag: string;
  source: string;
  tip: string;
  pcodRange?: string;
  pcosRange?: string;
}

// ── All ultrasound fields with WHO/ESHRE reference ranges ────────
const ultrasoundFields: UltrasoundField[] = [
  {
    key: 'left_ovary_volume',
    label: 'Left Ovary Volume',
    unit: 'mL', placeholder: '7',
    min: 0, max: 100, normalMin: 2, normalMax: 10,
    normalDisplay: '2–10 mL (reproductive age)',
    tag: 'PCOD/PCOS', source: 'ESHRE 2023 / ISUOG',
    tip: 'Normal ovarian volume in reproductive-age women: 2–10 mL (ESHRE 2023). ESHRE 2023 updated the PCOS diagnostic criterion from >10 mL to >10 mL per ovary (either ovary).',
    pcodRange: 'PCOD: 10–16 mL — mildly enlarged due to multiple small cysts',
    pcosRange: 'PCOS: >10 mL (either ovary) meets ESHRE 2023 ultrasound criterion',
  },
  {
    key: 'right_ovary_volume',
    label: 'Right Ovary Volume',
    unit: 'mL', placeholder: '7',
    min: 0, max: 100, normalMin: 2, normalMax: 10,
    normalDisplay: '2–10 mL (reproductive age)',
    tag: 'PCOD/PCOS', source: 'ESHRE 2023 / ISUOG',
    tip: 'If either ovary has volume >10 mL, this meets one of the three Rotterdam ultrasound criteria. Both ovaries enlarged (>10 mL each) strongly suggests PCOS.',
    pcodRange: 'PCOD: Mildly enlarged (10–16 mL) — less severe than PCOS',
    pcosRange: 'PCOS: >10 mL (ESHRE 2023 criterion)',
  },
  {
    key: 'left_follicle_count',
    label: 'Left Ovary Follicle Count (FNPO)',
    unit: 'follicles', placeholder: '5',
    min: 0, max: 100, normalMin: 0, normalMax: 19,
    normalDisplay: '<20 follicles per ovary (ESHRE 2023)',
    tag: 'PCOD/PCOS', source: 'ESHRE 2023 (updated from ≥12)',
    tip: 'ESHRE 2023 updated PCOS ultrasound criterion: FNPO ≥20 per ovary (raised from ≥12 in Rotterdam 2003) when using modern high-frequency transducers (≥8 MHz). FNPO 12–19: borderline/PCOD range. FNPO ≥20: PCOS diagnostic.',
    pcodRange: 'PCOD: 12–19 follicles per ovary (borderline — milder follicle accumulation)',
    pcosRange: 'PCOS: ≥20 follicles per ovary (ESHRE 2023 updated criterion)',
  },
  {
    key: 'right_follicle_count',
    label: 'Right Ovary Follicle Count (FNPO)',
    unit: 'follicles', placeholder: '5',
    min: 0, max: 100, normalMin: 0, normalMax: 19,
    normalDisplay: '<20 follicles per ovary (ESHRE 2023)',
    tag: 'PCOD/PCOS', source: 'ESHRE 2023',
    tip: 'Follicle count per ovary (FNPO) is measured on one cross-section of the ovary using transvaginal ultrasound. Only antral follicles 2–9 mm in diameter are counted.',
    pcodRange: 'PCOD: 12–19 follicles (borderline accumulation)',
    pcosRange: 'PCOS: ≥20 follicles per ovary (ESHRE 2023)',
  },
  {
    key: 'avg_follicle_size',
    label: 'Average Antral Follicle Size',
    unit: 'mm', placeholder: '6',
    min: 0, max: 30, normalMin: 2, normalMax: 9,
    normalDisplay: '2–9 mm (antral follicles)',
    tag: 'PCOD/PCOS', source: 'Rotterdam 2003 / ESHRE 2023',
    tip: 'Antral follicles (2–9 mm) are counted for PCOS diagnosis. Follicles >10 mm are considered dominant and excluded from the polycystic count. In PCOD/PCOS, follicles are small (2–9 mm) and arrested in development.',
    pcodRange: 'PCOD: Follicles typically 5–8 mm — arrested mid-development',
    pcosRange: 'PCOS: Follicles typically 2–9 mm, evenly distributed in a "string of pearls" pattern',
  },
  {
    key: 'endometrial_thickness',
    label: 'Endometrial Thickness',
    unit: 'mm', placeholder: '8',
    min: 0, max: 30, normalMin: 6, normalMax: 14,
    normalDisplay: '6–14 mm (proliferative/secretory phase)',
    tag: 'PCOD', source: 'FOGSI 2021 / IPHS 2022',
    tip: 'Normal endometrium varies by cycle phase: Menstrual 1–4 mm, Proliferative 4–8 mm, Periovulatory 8–12 mm, Secretory 10–14 mm. In PCOD: often thin due to anovulation. In PCOS: may be thickened (>14 mm) due to chronic anovulation (endometrial hyperplasia risk — FOGSI 2021).',
    pcodRange: 'PCOD: Often thin (<6 mm) due to anovulatory cycles and low oestrogen',
    pcosRange: 'PCOS: May be thickened (>14 mm) — endometrial hyperplasia risk from chronic anovulation',
  },
  {
    key: 'uterus_length',
    label: 'Uterus Length (Optional)',
    unit: 'mm', placeholder: '75',
    min: 0, max: 200, normalMin: 60, normalMax: 90,
    normalDisplay: '60–90 mm (adult, nulliparous)',
    tag: 'PCOD', source: 'ISUOG / FOGSI',
    tip: 'Normal nulliparous uterus: 60–90 mm length. Multiparous: 80–100 mm. Small uterus (<60 mm) in reproductive age may suggest hormonal deficiency. Enlarged uterus may indicate fibroids (common in PCOS women).',
    pcodRange: 'PCOD: Uterus may appear small due to oestrogen deficiency from anovulation',
  },
];

const tagColors: Record<string, string> = {
  'PCOD/PCOS': 'bg-purple-100 text-purple-700',
  'PCOD':      'bg-orange-100 text-orange-700',
  'PCOS':      'bg-pink-100 text-pink-700',
};

interface UploadedFile {
  name: string; size: number; type: string; preview?: string; dataUrl?: string;
}

// ── Validate a single ultrasound field ──────────────────────────
function validateField(field: UltrasoundField, raw: string): string {
  if (!raw || raw.trim() === '') return '';
  const val = parseFloat(raw);
  if (isNaN(val)) return 'Must be a number';
  if (val < 0) return 'Cannot be negative';
  if (val > field.max) return `Value exceeds maximum (${field.max} ${field.unit})`;
  return '';
}

// ── Get status vs normal ─────────────────────────────────────────
function getValueStatus(field: UltrasoundField, raw: string): null | { type: 'normal' | 'high' | 'low'; label: string } {
  if (!raw || raw.trim() === '') return null;
  const val = parseFloat(raw);
  if (isNaN(val)) return null;
  if (field.normalMin > 0 && val < field.normalMin) return { type: 'low', label: `⬇ Below Normal (Normal: ${field.normalDisplay})` };
  if (field.normalMax > 0 && val > field.normalMax) return { type: 'high', label: `⬆ Above Normal (Normal: ${field.normalDisplay})` };
  return { type: 'normal', label: `✅ Normal range (${field.normalDisplay})` };
}

// ── Ultrasound Upload Zone ───────────────────────────────────────
function UltrasoundUploadZone({
  uploadedFile, onUpload, onRemove,
}: { uploadedFile: UploadedFile | null; onUpload: (f: UploadedFile) => void; onRemove: () => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [parsing, setParsing] = useState(false);

  const processFile = (file: File) => {
    if (file.size > 20 * 1024 * 1024) { alert('File must be under 20 MB'); return; }
    setParsing(true);
    const reader = new FileReader();
    reader.onload = e => {
      const dataUrl = e.target?.result as string;
      setTimeout(() => {
        onUpload({ name: file.name, size: file.size, type: file.type, dataUrl, preview: file.type.startsWith('image/') ? dataUrl : undefined });
        setParsing(false);
      }, 900);
    };
    reader.readAsDataURL(file);
  };

  if (uploadedFile) {
    return (
      <div className="border-2 border-green-400 rounded-xl p-4 bg-green-50">
        <div className="flex items-start gap-3">
          <CheckCircle size={20} className="text-green-600 flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-green-800">Ultrasound Uploaded ✅</p>
            <p className="text-xs text-green-700 truncate">{uploadedFile.name}</p>
            <p className="text-xs text-green-600">{(uploadedFile.size / 1024).toFixed(1)} KB</p>
            {uploadedFile.preview && (
              <img src={uploadedFile.preview} alt="Ultrasound" className="mt-2 rounded-xl max-h-48 w-full object-contain border-2 border-green-300 bg-black" />
            )}
            {!uploadedFile.preview && (
              <div className="mt-2 flex items-center gap-2 bg-white rounded-lg p-2 border border-green-300">
                <FileText size={18} className="text-green-600" />
                <span className="text-xs">PDF ultrasound report uploaded</span>
              </div>
            )}
          </div>
          <button onClick={onRemove} className="p-1.5 rounded-full bg-white border border-red-200 text-red-500 hover:bg-red-50">
            <X size={14} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-5 transition-all cursor-pointer ${
        dragging ? 'border-blue-500 bg-blue-100 scale-105' : 'border-blue-300 bg-blue-50 hover:border-blue-500 hover:bg-blue-100'
      }`}
      onClick={() => inputRef.current?.click()}
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) processFile(f); }}
    >
      <input
        ref={inputRef} type="file"
        accept="image/*,.pdf,.heic,.dcm"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); e.target.value = ''; }}
      />
      <div className="flex flex-col items-center text-center gap-2">
        {parsing ? (
          <>
            <Loader2 size={32} className="text-blue-500 animate-spin" />
            <p className="text-sm font-bold text-blue-700">Processing scan...</p>
          </>
        ) : (
          <>
            <div className="text-3xl">🔬</div>
            <p className="text-sm font-bold text-gray-700">Upload Ovarian Ultrasound</p>
            <p className="text-xs text-gray-500">Transvaginal or transabdominal ultrasound report</p>
            <div className="flex items-center gap-1.5 bg-white/80 px-3 py-1.5 rounded-full">
              <Upload size={12} className="text-gray-500" />
              <span className="text-xs font-semibold text-gray-600">Tap to upload or drag &amp; drop</span>
            </div>
            <p className="text-xs text-gray-400">JPG · PNG · PDF · DICOM (.dcm) · HEIC · Max 20 MB</p>
          </>
        )}
      </div>
    </div>
  );
}

// ── Field Row ────────────────────────────────────────────────────
function FieldRow({ field, value, onChange }: { field: UltrasoundField; value: string; onChange: (v: string) => void }) {
  const [showTip, setShowTip] = useState(false);
  const valError  = validateField(field, value);
  const valStatus = !valError ? getValueStatus(field, value) : null;

  return (
    <div className={`rounded-xl p-3 border ${
      valError ? 'bg-red-50 border-red-200' :
      valStatus?.type === 'high' || valStatus?.type === 'low' ? 'bg-amber-50 border-amber-200' :
      'bg-gray-50 border-gray-100'
    }`}>
      <div className="flex items-start gap-2 mb-1">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
            <span className="text-xs font-bold text-gray-800">{field.label}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${tagColors[field.tag]}`}>{field.tag}</span>
            <button onClick={() => setShowTip(!showTip)} className="text-blue-400 hover:text-blue-600" title="WHO Reference">
              <Info size={11} />
            </button>
          </div>
          <p className="text-xs text-gray-400">Normal: {field.normalDisplay}</p>
          <p className="text-xs text-gray-400">Source: {field.source}</p>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <input
            type="number" placeholder={field.placeholder}
            value={value} min={0} max={field.max} step="any"
            onChange={e => onChange(e.target.value)}
            className={`w-20 border rounded-lg px-2 py-1.5 text-sm text-right focus:outline-none focus:ring-2 bg-white transition-all ${
              valError ? 'border-red-400 focus:ring-red-200' :
              valStatus?.type !== 'normal' && valStatus ? 'border-amber-400 focus:ring-amber-200' :
              'border-gray-300 focus:ring-blue-300'
            }`}
          />
          <span className="text-xs text-gray-500 min-w-[52px]">{field.unit}</span>
        </div>
      </div>

      {/* Status badge */}
      {value && !valError && valStatus && (
        <div className={`text-xs font-semibold rounded-lg px-2 py-1 mt-1 ${
          valStatus.type === 'normal' ? 'text-green-700 bg-green-50' :
          valStatus.type === 'high'   ? 'text-red-700 bg-red-50' : 'text-blue-700 bg-blue-50'
        }`}>
          {valStatus.label}
        </div>
      )}

      {/* PCOD/PCOS meaning */}
      {value && !valError && valStatus && valStatus.type !== 'normal' && (
        <div className="text-xs mt-1 space-y-0.5">
          {field.pcodRange && <p className="text-orange-700">🟠 {field.pcodRange}</p>}
          {field.pcosRange && <p className="text-pink-700">🔴 {field.pcosRange}</p>}
        </div>
      )}

      {valError && (
        <div className="flex items-center gap-1 text-xs text-red-600 mt-1">
          <AlertCircle size={11} /><span>{valError}</span>
        </div>
      )}

      {showTip && (
        <div className="mt-2 text-xs text-blue-800 bg-blue-50 rounded-lg p-2 border border-blue-200 leading-relaxed">
          💡 <strong>Clinical Ref ({field.source}):</strong> {field.tip}
        </div>
      )}
    </div>
  );
}

// ── MAIN COMPONENT ───────────────────────────────────────────────
export default function UltrasoundPage() {
  const navigate = useNavigate();
  const { ultrasound, setUltrasound, analyze } = useApp();
  const { user } = useAuth();

  const [tab, setTab]           = useState<'upload' | 'enter'>('upload');
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(null);

  const [values, setValues] = useState<Record<string, string>>(() => {
    const uv = ultrasound as Record<string, number | undefined>;
    const init: Record<string, string> = {};
    ultrasoundFields.forEach(f => { init[f.key] = uv[f.key] ? String(uv[f.key]) : ''; });
    return init;
  });

  const setValue = (key: string, val: string) =>
    setValues(prev => ({ ...prev, [key]: val }));

  const filledCount = Object.values(values).filter(v => v !== '').length;
  const hasErrors   = ultrasoundFields.some(f => validateField(f, values[f.key] ?? '') !== '');

  // Derived metrics
  const leftVol  = parseFloat(values.left_ovary_volume);
  const rightVol = parseFloat(values.right_ovary_volume);
  const leftFC   = parseFloat(values.left_follicle_count);
  const rightFC  = parseFloat(values.right_follicle_count);
  const totalFC  = (!isNaN(leftFC) && !isNaN(rightFC)) ? leftFC + rightFC : null;

  // ESHRE 2023 criteria evaluation
  const criteriaOvarianVolume = (!isNaN(leftVol) && leftVol > 10) || (!isNaN(rightVol) && rightVol > 10);
  const criteriaFNPO = (!isNaN(leftFC) && leftFC >= 20) || (!isNaN(rightFC) && rightFC >= 20);
  const criteriaFNPO_PCOD = (!isNaN(leftFC) && leftFC >= 12 && leftFC < 20) || (!isNaN(rightFC) && rightFC >= 12 && rightFC < 20);

  const handleAnalyze = () => {
    if (hasErrors) return;
    const parsed: Record<string, number> = {};
    Object.entries(values).forEach(([k, v]) => {
      if (v !== '') parsed[k] = parseFloat(v);
    });
    setUltrasound(parsed as Parameters<typeof setUltrasound>[0]);
    const result = analyze(user?.id);
    if (result) navigate('/results');
  };

  const handleSkip = () => {
    const result = analyze(user?.id);
    if (result) navigate('/results');
  };

  return (
    <div className="px-4 py-5 space-y-5 pb-8 animate-fade-in">

      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-4 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <ScanLine size={22} className="text-blue-200" />
          <div>
            <h1 className="text-lg font-black">🔬 Ovarian Ultrasound Data</h1>
            <p className="text-xs text-blue-200 mt-0.5">
              ESHRE 2023 · Rotterdam Criteria · FOGSI 2021 · IPHS India
            </p>
          </div>
        </div>
        {filledCount > 0 && (
          <div className="flex gap-2 mt-3 flex-wrap">
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full">📊 {filledCount}/{ultrasoundFields.length} values entered</span>
            {criteriaFNPO && <span className="text-xs bg-red-400/40 px-2 py-1 rounded-full">🔴 PCOS: FNPO ≥20</span>}
            {criteriaFNPO_PCOD && !criteriaFNPO && <span className="text-xs bg-orange-400/40 px-2 py-1 rounded-full">🟠 PCOD: FNPO 12–19</span>}
            {criteriaOvarianVolume && <span className="text-xs bg-red-400/40 px-2 py-1 rounded-full">⚠️ Volume &gt;10 mL</span>}
          </div>
        )}
      </div>

      {/* WHO/ESHRE Standards Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex gap-2">
        <Info size={16} className="text-blue-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-xs text-blue-800 font-semibold mb-1">ESHRE 2023 Updated Criteria:</p>
          <ul className="text-xs text-blue-700 space-y-0.5">
            <li>• <strong>FNPO ≥20</strong> per ovary = PCOS ultrasound criterion (updated from ≥12)</li>
            <li>• <strong>Ovarian volume &gt;10 mL</strong> = PCOS criterion (unchanged)</li>
            <li>• <strong>FNPO 12–19</strong> = PCOD pattern (borderline / milder)</li>
            <li>• Measured using transvaginal ultrasound (preferred) or transabdominal</li>
          </ul>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-gray-100 rounded-2xl p-1">
        {(['upload', 'enter'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-sm font-bold rounded-xl transition-all ${
              tab === t ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'
            }`}
          >
            {t === 'upload' ? '📤 Upload Scan' : '✏️ Enter Values'}
          </button>
        ))}
      </div>

      {/* Upload Tab */}
      {tab === 'upload' && (
        <div className="space-y-4">
          <UltrasoundUploadZone
            uploadedFile={uploadedFile}
            onUpload={setUploadedFile}
            onRemove={() => setUploadedFile(null)}
          />

          {uploadedFile && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
              <p className="text-sm font-bold text-blue-800">✅ Scan uploaded!</p>
              <p className="text-xs text-blue-700 mt-1">Now enter the measurements from the report for AI analysis.</p>
              <button onClick={() => setTab('enter')} className="mt-2 text-xs font-bold text-white bg-blue-600 px-3 py-1.5 rounded-lg">
                Enter Measurements →
              </button>
            </div>
          )}

          {/* Ultrasound Reference Guide */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
            <h3 className="text-sm font-bold text-indigo-800 mb-3">🔬 What to Look for in Your Ultrasound Report</h3>
            <div className="space-y-2">
              {[
                { term: 'FNPO / Follicle Count', who: 'ESHRE 2023', desc: 'Number of antral follicles (2–9 mm) in each ovary. ≥20/ovary = PCOS criterion. 12–19 = PCOD/borderline.' },
                { term: 'Ovarian Volume', who: 'ESHRE 2023', desc: 'Calculated as (length × width × height × 0.523). >10 mL per ovary = PCOS criterion.' },
                { term: 'Endometrial Thickness', who: 'FOGSI 2021', desc: 'Measured at the widest point. Normal 6–14 mm depending on cycle phase.' },
                { term: 'String of Pearls Sign', who: 'Rotterdam 2003', desc: 'Multiple small follicles lined up at the ovarian periphery — classic PCOS pattern on ultrasound.' },
                { term: 'Uterus Size & Echo', who: 'ISUOG', desc: 'Uterine dimensions and echogenicity. Fibroids more common in PCOS women.' },
              ].map(item => (
                <div key={item.term} className="bg-white rounded-xl p-3 border border-indigo-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-indigo-800">{item.term}</span>
                    <span className="text-xs bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded">{item.who}</span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Scan type guidance */}
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
            <h3 className="text-sm font-bold text-purple-800 mb-2">📌 Ultrasound Type Recommendation</h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-white rounded-xl p-3 border border-purple-200">
                <p className="text-xs font-bold text-purple-700 mb-1">✅ Preferred: Transvaginal (TVS)</p>
                <p className="text-xs text-gray-600">Higher resolution, more accurate follicle count. Required by ESHRE 2023 for accurate PCOS diagnosis.</p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-purple-200">
                <p className="text-xs font-bold text-purple-700 mb-1">✅ Alternative: Transabdominal</p>
                <p className="text-xs text-gray-600">Acceptable for screening. May undercount follicles. Good for young/virgin women (FOGSI recommendation).</p>
              </div>
            </div>
            <p className="text-xs text-purple-600 mt-2 text-center">
              📌 IPHS India: TVS preferred for women aged 18+. Transabdominal for adolescents.
            </p>
          </div>
        </div>
      )}

      {/* Enter Values Tab */}
      {tab === 'enter' && (
        <div className="space-y-3">

          {/* Derived Metrics */}
          {totalFC !== null && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3 space-y-2">
              <p className="text-xs font-bold text-indigo-800">📐 Auto-Calculated Metrics:</p>
              <div className="flex justify-between">
                <span className="text-xs text-indigo-700">Total Follicle Count (both ovaries):</span>
                <span className={`text-sm font-black ${totalFC >= 40 ? 'text-red-600' : totalFC >= 24 ? 'text-orange-600' : 'text-green-600'}`}>
                  {totalFC} {totalFC >= 40 ? '🔴 PCOS (≥40 total)' : totalFC >= 24 ? '🟠 Borderline' : '✅ Normal'}
                </span>
              </div>
              {criteriaFNPO && (
                <div className="bg-red-50 rounded-lg p-2 border border-red-200">
                  <p className="text-xs text-red-700 font-semibold">🔴 ESHRE 2023 PCOS Criterion Met: FNPO ≥20 per ovary</p>
                </div>
              )}
              {criteriaFNPO_PCOD && !criteriaFNPO && (
                <div className="bg-orange-50 rounded-lg p-2 border border-orange-200">
                  <p className="text-xs text-orange-700 font-semibold">🟠 PCOD Pattern: FNPO 12–19 (borderline per Rotterdam 2003)</p>
                </div>
              )}
              {criteriaOvarianVolume && (
                <div className="bg-red-50 rounded-lg p-2 border border-red-200">
                  <p className="text-xs text-red-700 font-semibold">⚠️ ESHRE Criterion Met: Ovarian volume &gt;10 mL</p>
                </div>
              )}
            </div>
          )}

          {ultrasoundFields.map(f => (
            <FieldRow key={f.key} field={f} value={values[f.key] ?? ''} onChange={v => setValue(f.key, v)} />
          ))}

          {hasErrors && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex gap-2">
              <AlertTriangle size={16} className="text-red-600 flex-shrink-0" />
              <p className="text-xs text-red-700 font-medium">Please fix highlighted errors before analysis.</p>
            </div>
          )}
        </div>
      )}

      {/* PCOD vs PCOS Ultrasound Comparison */}
      <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded-2xl p-4 border border-purple-200">
        <h3 className="text-sm font-bold text-gray-800 mb-3">🔬 Ultrasound Findings: PCOD vs PCOS</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-xl p-3 border border-orange-200">
            <p className="text-xs font-black text-orange-700 mb-2">🟠 PCOD Pattern</p>
            <ul className="text-xs text-gray-600 space-y-1 leading-relaxed">
              <li>• Follicles: 12–19/ovary</li>
              <li>• Volume: 10–16 mL</li>
              <li>• Endometrium: thin</li>
              <li>• Mild "string of pearls"</li>
              <li>• AMH: 3.5–7 ng/mL</li>
            </ul>
          </div>
          <div className="bg-white rounded-xl p-3 border border-pink-200">
            <p className="text-xs font-black text-pink-700 mb-2">🔴 PCOS Pattern</p>
            <ul className="text-xs text-gray-600 space-y-1 leading-relaxed">
              <li>• Follicles: ≥20/ovary</li>
              <li>• Volume: &gt;10 mL</li>
              <li>• Endometrium: thickened</li>
              <li>• Classic "string of pearls"</li>
              <li>• AMH: &gt;7 ng/mL</li>
            </ul>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-2 text-center">
          Source: ESHRE 2023 International Evidence-Based Guidelines · Rotterdam Criteria 2003 · FOGSI 2021
        </p>
      </div>

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
        <p className="text-xs text-amber-800 text-center leading-relaxed">
          ⚠️ Ultrasound findings must be interpreted by a trained radiologist or gynaecologist.
          Ova AI uses ESHRE 2023 &amp; Rotterdam Criteria for screening only — not for diagnosis.
          Always consult a specialist for clinical interpretation.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="space-y-3">
        <button
          onClick={handleAnalyze}
          disabled={hasErrors}
          className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center gap-2 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          🤖 Analyse with AI <ArrowRight size={18} />
        </button>
        <button
          onClick={handleSkip}
          className="w-full bg-white border-2 border-gray-200 text-gray-600 font-semibold py-3 rounded-2xl flex items-center justify-center gap-2 hover:border-gray-300 transition-all"
        >
          <SkipForward size={16} /> Skip Ultrasound — Analyse Without It
        </button>
        <p className="text-center text-xs text-gray-400 pb-2">
          Ultrasound data significantly improves accuracy of PCOD vs PCOS differentiation
        </p>
      </div>
    </div>
  );
}
