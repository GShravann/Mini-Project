import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { analysisStorage } from '../utils/storage';
import { useState, useEffect } from 'react';
import type { AnalysisRecord } from '../utils/storage';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import {
  AlertTriangle, CheckCircle, ArrowRight,
  Shield, Apple, Dumbbell, Moon, Stethoscope, Pill, RotateCcw,
  Droplets, TrendingUp, Trash2, ClipboardList, Info,
} from 'lucide-react';

export default function ResultsPage() {
  const navigate = useNavigate();
  const { result, hasAnalyzed, resetAll } = useApp();
  const { user } = useAuth();
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'results' | 'recommendations' | 'history'>('results');

  useEffect(() => {
    if (user) setHistory(analysisStorage.getAll(user.id));
  }, [user]);

  const deleteRecord = (id: string) => {
    analysisStorage.delete(id);
    setHistory(prev => prev.filter(h => h.id !== id));
  };

  if (!hasAnalyzed || !result) {
    return (
      <div className="px-4 py-16 text-center animate-fade-in">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center mx-auto mb-4 shadow-inner">
          <span className="text-4xl">🤖</span>
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">No Analysis Yet</h2>
        <p className="text-sm text-gray-500 mb-2">Complete the assessment steps to get your AI-powered PCOD/PCOS risk analysis</p>
        <p className="text-xs text-gray-400 mb-6">Step 1: Blood Report → Step 2: Symptoms → Step 3: Ultrasound (optional)</p>
        <button
          onClick={() => navigate('/blood-report')}
          className="bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white font-semibold text-sm px-8 py-3 rounded-xl shadow-lg"
        >
          Start Assessment →
        </button>
        {history.length > 0 && (
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="mt-4 block w-full text-center text-purple-600 text-sm font-medium"
          >
            View Past Analyses ({history.length})
          </button>
        )}
        {showHistory && history.length > 0 && (
          <div className="mt-4 space-y-3 text-left">
            {history.map(h => (
              <div key={h.id} className="bg-white rounded-xl p-3 shadow border border-gray-100 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-gray-800">{h.diagnosis}</p>
                  <p className="text-xs text-gray-500">{new Date(h.date).toLocaleDateString()} • Risk: {h.riskScore}%</p>
                </div>
                <button onClick={() => deleteRecord(h.id)} className="text-red-400 hover:text-red-600 p-1">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const { condition_result } = result;
  const condColor = condition_result.condition === 'PCOS' ? '#D63384'
    : condition_result.condition === 'PCOD' ? '#8B5CF6'
    : condition_result.condition === 'Both' ? '#F97316'
    : '#22C55E';

  const riskGaugeData = [
    { name: 'Risk', value: result.risk_score },
    { name: 'Safe', value: 100 - result.risk_score },
  ];

  const complicationData = [
    { name: 'Diabetes', value: result.complication_risks.diabetes_risk, fill: '#EF4444' },
    { name: 'Heart', value: result.complication_risks.heart_risk, fill: '#F59E0B' },
    { name: 'Fertility', value: result.complication_risks.fertility_risk, fill: '#8B5CF6' },
    { name: 'Thyroid', value: result.complication_risks.thyroid_risk, fill: '#06B6D4' },
    { name: 'Mental', value: result.complication_risks.mental_health_risk, fill: '#EC4899' },
  ];

  const recSections = [
    { key: 'diet', title: 'Diet Plan', icon: Apple, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
    { key: 'exercise', title: 'Exercise', icon: Dumbbell, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-200' },
    { key: 'lifestyle', title: 'Lifestyle', icon: Moon, color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-200' },
    { key: 'medical', title: 'Medical Action', icon: Stethoscope, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
    { key: 'supplements', title: 'Supplements', icon: Pill, color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' },
  ] as const;

  return (
    <div className="px-4 py-5 space-y-4 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">AI Analysis Results</h1>
          <p className="text-xs text-gray-500">PCOD & PCOS Detection Report</p>
        </div>
        <button
          onClick={() => { resetAll(); navigate('/blood-report'); }}
          className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-3 py-2 rounded-lg"
        >
          <RotateCcw size={12} /> New
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
        {(['results', 'recommendations', 'history'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === tab ? 'bg-white text-purple-700 shadow' : 'text-gray-500'}`}
          >
            {tab === 'results' ? '📊 Results' : tab === 'recommendations' ? '💊 Tips' : '📋 History'}
          </button>
        ))}
      </div>

      {/* ===================== RESULTS TAB ===================== */}
      {activeTab === 'results' && (
        <div className="space-y-4">

          {/* ── PCOD vs PCOS Condition Card ── */}
          <div className="rounded-2xl overflow-hidden shadow-lg border-2" style={{ borderColor: condColor }}>
            {/* Condition Banner */}
            <div className="p-4 text-white text-center" style={{ background: `linear-gradient(135deg, ${condColor}, #6F42C1)` }}>
              <div className="text-3xl mb-1">
                {condition_result.condition === 'PCOS' ? '🔴' : condition_result.condition === 'PCOD' ? '🟠' : condition_result.condition === 'Both' ? '⚠️' : '✅'}
              </div>
              <h2 className="text-xl font-black">{condition_result.primaryDiagnosis}</h2>
              <p className="text-sm opacity-90 mt-1">Severity: {condition_result.severity}</p>
            </div>

            {/* PCOD vs PCOS Score Bars */}
            <div className="bg-white p-4 space-y-3">
              <p className="text-xs font-bold text-gray-700 text-center mb-3">📊 PCOD vs PCOS Indicator Scores</p>

              {/* PCOD Score Bar */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-purple-700">🟠 PCOD Score</span>
                  <span className="font-bold text-purple-700">{condition_result.pcodScore}%</span>
                </div>
                <div className="h-3 bg-purple-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${condition_result.pcodScore}%`, background: 'linear-gradient(90deg, #8B5CF6, #6D28D9)' }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-0.5">PCOD: Ovarian cysts, immature egg release, mild hormonal imbalance</p>
              </div>

              {/* PCOS Score Bar */}
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-pink-700">🔴 PCOS Score</span>
                  <span className="font-bold text-pink-700">{condition_result.pcosScore}%</span>
                </div>
                <div className="h-3 bg-pink-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${condition_result.pcosScore}%`, background: 'linear-gradient(90deg, #D63384, #9B1050)' }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-0.5">PCOS: Hormonal-metabolic disorder, insulin resistance, severe androgen excess</p>
              </div>

              {/* Explanation */}
              <div className="bg-gray-50 rounded-xl p-3 mt-2 flex gap-2">
                <Info size={14} className="text-blue-500 shrink-0 mt-0.5" />
                <p className="text-xs text-gray-600 leading-relaxed">{condition_result.explanation}</p>
              </div>
            </div>
          </div>

          {/* ── Overall Risk Gauge ── */}
          <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100">
            <h3 className="text-sm font-bold text-gray-800 mb-3 text-center">Overall PCOD/PCOS Risk Score</h3>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={110} height={110}>
                <PieChart>
                  <Pie data={riskGaugeData} cx="50%" cy="50%" innerRadius={32} outerRadius={50} startAngle={90} endAngle={-270} dataKey="value" strokeWidth={0}>
                    <Cell fill={result.risk_color} />
                    <Cell fill="#F3F4F6" />
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1">
                <div className="text-4xl font-black" style={{ color: result.risk_color }}>{result.risk_score}%</div>
                <div className="text-sm font-bold mt-1" style={{ color: result.risk_color }}>{result.risk_level}</div>
                <p className="text-xs text-gray-500 mt-2">{result.recommendation}</p>
              </div>
            </div>
          </div>

          {/* ── PCOD vs PCOS Info Cards ── */}
          <div className="grid grid-cols-2 gap-3">
            {/* PCOD Info */}
            <div className="bg-purple-50 rounded-xl p-3 border border-purple-200">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-lg">🟠</span>
                <span className="text-xs font-bold text-purple-800">PCOD</span>
              </div>
              <p className="text-xs text-purple-700 leading-relaxed">Polycystic Ovarian <strong>Disease</strong> — immature eggs → cysts. Milder, lifestyle reversible.</p>
              <div className="mt-2 text-xs font-bold text-purple-800">Score: {condition_result.pcodScore}%</div>
            </div>
            {/* PCOS Info */}
            <div className="bg-pink-50 rounded-xl p-3 border border-pink-200">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-lg">🔴</span>
                <span className="text-xs font-bold text-pink-800">PCOS</span>
              </div>
              <p className="text-xs text-pink-700 leading-relaxed">Polycystic Ovary <strong>Syndrome</strong> — hormonal & metabolic disorder. Needs medical care.</p>
              <div className="mt-2 text-xs font-bold text-pink-800">Score: {condition_result.pcosScore}%</div>
            </div>
          </div>

          {/* ── Phenotype Classification ── */}
          <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <Shield size={16} className="text-purple-600" />
              <h3 className="text-sm font-bold text-gray-800">Rotterdam Criteria — Phenotype</h3>
            </div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white text-lg font-black shadow">
                {result.phenotype.phenotype === 'None' ? '—' : result.phenotype.phenotype}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-800">Type {result.phenotype.phenotype} — {result.phenotype.severity}</p>
                <p className="text-xs text-gray-500 mt-0.5">{result.phenotype.description}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { label: 'Hyperandrogenism', val: result.phenotype.hyperandrogenism },
                { label: 'Anovulation', val: result.phenotype.ovulatory_dysfunction },
                { label: 'Polycystic Ovaries', val: result.phenotype.polycystic_ovaries },
              ].map(item => (
                <div key={item.label} className={`rounded-lg p-2 text-center ${item.val ? 'bg-red-50 border border-red-200' : 'bg-green-50 border border-green-200'}`}>
                  {item.val ? <AlertTriangle size={12} className="text-red-500 mx-auto mb-1" /> : <CheckCircle size={12} className="text-green-500 mx-auto mb-1" />}
                  <p className="text-xs text-gray-600 leading-tight">{item.label}</p>
                  <p className={`text-xs font-bold mt-0.5 ${item.val ? 'text-red-600' : 'text-green-600'}`}>{item.val ? 'Present' : 'Absent'}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Blood Report Analysis ── */}
          {result.blood_analysis.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Droplets size={16} className="text-pink-600" />
                  <h3 className="text-sm font-bold text-gray-800">Blood Report Analysis</h3>
                </div>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${result.abnormal_count > 3 ? 'bg-red-100 text-red-600' : result.abnormal_count > 0 ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                  {result.abnormal_count} Abnormal
                </span>
              </div>
              <div className="space-y-2">
                {result.blood_analysis.map((item, i) => (
                  <div key={i} className={`flex items-center gap-2 p-2.5 rounded-xl border ${item.status === 'HIGH' ? 'bg-red-50 border-red-200' : item.status === 'LOW' ? 'bg-blue-50 border-blue-200' : 'bg-green-50 border-green-200'}`}>
                    <span className="text-sm">{item.statusIcon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <p className="text-xs font-bold text-gray-800 truncate">{item.test}</p>
                        {item.relevance && (
                          <span className="text-xs px-1 py-0.5 rounded bg-gray-200 text-gray-500 shrink-0">{item.relevance}</span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">Normal: {item.normal_range} {item.unit}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-gray-800">{item.value} {item.unit}</p>
                      <p className={`text-xs font-bold ${item.status === 'HIGH' ? 'text-red-600' : item.status === 'LOW' ? 'text-blue-600' : 'text-green-600'}`}>{item.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Complication Risks ── */}
          <div className="bg-white rounded-2xl p-4 shadow-md border border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={16} className="text-orange-500" />
              <h3 className="text-sm font-bold text-gray-800">Complication Risk Assessment</h3>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={complicationData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => [`${v}%`, 'Risk']} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {complicationData.map((entry, index) => (
                    <Cell key={index} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-5 gap-1 mt-2">
              {complicationData.map((d, i) => (
                <div key={i} className="text-center">
                  <div className="text-xs font-bold" style={{ color: d.fill }}>{d.value}%</div>
                  <div className="text-xs text-gray-500">{d.name}</div>
                </div>
              ))}
            </div>
          </div>

          {/* ── Diagnosis Summary Card ── */}
          <div className={`rounded-xl p-4 border-2 ${result.risk_score >= 60 ? 'bg-red-50 border-red-300' : result.risk_score >= 35 ? 'bg-amber-50 border-amber-300' : 'bg-green-50 border-green-300'}`}>
            <div className="flex items-start gap-3">
              {result.risk_score >= 60 ? <AlertTriangle className="text-red-600 shrink-0 mt-0.5" size={18} /> : <CheckCircle className="text-green-600 shrink-0 mt-0.5" size={18} />}
              <div>
                <p className={`text-sm font-bold ${result.risk_score >= 60 ? 'text-red-800' : result.risk_score >= 35 ? 'text-amber-800' : 'text-green-800'}`}>{result.diagnosis}</p>
                <p className={`text-xs mt-1 ${result.risk_score >= 60 ? 'text-red-700' : result.risk_score >= 35 ? 'text-amber-700' : 'text-green-700'}`}>{result.recommendation}</p>
                <p className="text-xs text-gray-500 mt-1">⚠️ This is an AI screening tool — not a medical diagnosis. Always consult a qualified gynecologist.</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => navigate('/doctors')}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white text-sm font-semibold py-3 rounded-xl shadow"
            >
              <Stethoscope size={14} /> Find Doctor
            </button>
            <button
              onClick={() => setActiveTab('recommendations')}
              className="flex items-center justify-center gap-2 bg-white border-2 border-purple-300 text-purple-700 text-sm font-semibold py-3 rounded-xl"
            >
              <ArrowRight size={14} /> View Tips
            </button>
          </div>
        </div>
      )}

      {/* ===================== RECOMMENDATIONS TAB ===================== */}
      {activeTab === 'recommendations' && (
        <div className="space-y-4">

          {/* Condition-specific banner */}
          {result.condition_result.condition !== 'None' && (
            <div className="rounded-xl p-3 text-white text-center text-sm font-bold shadow" style={{ background: `linear-gradient(135deg, ${condColor}, #6F42C1)` }}>
              Personalised for: {result.condition_result.primaryDiagnosis}
            </div>
          )}

          {/* PCOD-Specific Tips */}
          {(result.condition_result.condition === 'PCOD' || result.condition_result.condition === 'Both') && result.recommendations.pcod_specific && (
            <div className="bg-purple-50 rounded-2xl p-4 border border-purple-200 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">🟠</span>
                <h3 className="text-sm font-bold text-purple-800">PCOD-Specific Tips</h3>
              </div>
              <div className="space-y-2">
                {result.recommendations.pcod_specific.map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle size={12} className="text-purple-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-purple-700">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PCOS-Specific Tips */}
          {(result.condition_result.condition === 'PCOS' || result.condition_result.condition === 'Both') && result.recommendations.pcos_specific && (
            <div className="bg-pink-50 rounded-2xl p-4 border border-pink-200 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="text-lg">🔴</span>
                <h3 className="text-sm font-bold text-pink-800">PCOS-Specific Tips</h3>
              </div>
              <div className="space-y-2">
                {result.recommendations.pcos_specific.map((item, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <AlertTriangle size={12} className="text-pink-500 shrink-0 mt-0.5" />
                    <p className="text-xs text-pink-700">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* General Recommendation Sections */}
          {recSections.map(({ key, title, icon: Icon, color, bg, border }) => {
            const items = result.recommendations[key] as string[];
            return (
              <div key={key} className={`${bg} rounded-2xl p-4 border ${border} shadow-sm`}>
                <div className="flex items-center gap-2 mb-3">
                  <Icon size={16} className={color} />
                  <h3 className={`text-sm font-bold ${color}`}>{title}</h3>
                </div>
                <div className="space-y-1.5">
                  {items.map((item, i) => (
                    <p key={i} className="text-xs text-gray-700 flex items-start gap-2">
                      <span className="shrink-0 mt-0.5">›</span>{item}
                    </p>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ===================== HISTORY TAB ===================== */}
      {activeTab === 'history' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <ClipboardList size={16} className="text-purple-600" />
            <h3 className="text-sm font-bold text-gray-800">Past Analyses</h3>
          </div>
          {history.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-3xl mb-3">📋</p>
              <p className="text-sm text-gray-500">No past analyses yet</p>
              <p className="text-xs text-gray-400 mt-1">Your reports will appear here after each analysis</p>
            </div>
          ) : (
            history.map(h => (
              <div key={h.id} className="bg-white rounded-xl p-3 shadow border border-gray-100">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-black px-2 py-0.5 rounded-full text-white ${h.riskScore >= 60 ? 'bg-red-500' : h.riskScore >= 35 ? 'bg-amber-500' : 'bg-green-500'}`}>
                        {h.riskScore}%
                      </span>
                      <span className="text-xs font-semibold text-gray-700">{h.diagnosis}</span>
                    </div>
                    <p className="text-xs text-gray-500">{h.riskLevel} • {new Date(h.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                    <p className="text-xs text-gray-400 mt-0.5">Phenotype: {h.phenotype}</p>
                  </div>
                  <button onClick={() => deleteRecord(h.id)} className="text-red-400 hover:text-red-600 p-1 ml-2">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
