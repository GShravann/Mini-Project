import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { analysisStorage, periodStorage } from '../utils/storage';
import { useState, useEffect } from 'react';
import type { AnalysisRecord, PeriodLog } from '../utils/storage';
import {
  FileText, ClipboardList, ScanLine, BarChart3,
  Heart, Shield, Activity, AlertTriangle, CheckCircle, TrendingUp,
  Stethoscope, MessageCircle, Plus, Calendar
} from 'lucide-react';

export default function HomePage() {
  const navigate = useNavigate();
  const { result, hasAnalyzed } = useApp();
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState<AnalysisRecord[]>([]);
  const [periods, setPeriods] = useState<PeriodLog[]>([]);
  const [showPeriodModal, setShowPeriodModal] = useState(false);
  const [periodDate, setPeriodDate] = useState('');

  useEffect(() => {
    if (user) {
      setAnalyses(analysisStorage.getAll(user.id));
      setPeriods(periodStorage.getAll(user.id));
    }
  }, [user]);

  const logPeriod = () => {
    if (!user || !periodDate) return;
    periodStorage.add(user.id, { startDate: periodDate });
    setPeriods(periodStorage.getAll(user.id));
    setShowPeriodModal(false);
    setPeriodDate('');
  };

  const lastScore = analyses[0]?.riskScore;
  const scoreColor = lastScore === undefined ? '#6F42C1' :
    lastScore >= 70 ? '#ef4444' : lastScore >= 45 ? '#f97316' : lastScore >= 25 ? '#eab308' : '#22c55e';

  const quickActions = [
    { icon: FileText,      label: 'Blood Report',  desc: 'Enter lab values',   to: '/blood-report', color: 'from-pink-500 to-rose-500' },
    { icon: ClipboardList, label: 'Symptoms',      desc: 'Check symptoms',     to: '/symptoms',     color: 'from-purple-500 to-violet-500' },
    { icon: ScanLine,      label: 'Ultrasound',    desc: 'Scan data',          to: '/ultrasound',   color: 'from-blue-500 to-indigo-500' },
    { icon: BarChart3,     label: 'AI Results',    desc: 'View analysis',      to: '/results',      color: 'from-emerald-500 to-green-500' },
    { icon: Stethoscope,   label: 'Find Doctor',   desc: 'Book appointment',   to: '/doctors',      color: 'from-orange-500 to-amber-500' },
    { icon: MessageCircle, label: 'AI Chat',       desc: 'Ask Ova AI Bot',     to: '/chat',         color: 'from-teal-500 to-cyan-500' },
  ];

  const stats = [
    { icon: Heart,         label: 'PCOS Prevalence',  value: '1 in 5',  desc: 'women worldwide'    },
    { icon: AlertTriangle, label: 'PCOD Prevalence',  value: '1 in 3',  desc: 'women of rep. age'  },
    { icon: Shield,        label: 'AI Accuracy',      value: '93%',     desc: 'detection rate'     },
    { icon: TrendingUp,    label: 'Early Detection',  value: '5×',      desc: 'better outcomes'    },
  ];

  const tips = [
    '🥗 Follow a low-GI diet to manage insulin resistance',
    '🧘‍♀️ Practice yoga or meditation daily to reduce cortisol',
    '💊 Take Vitamin D and Omega-3 supplements',
    '🚶‍♀️ Aim for 10,000 steps or 30 min exercise daily',
    '😴 Maintain consistent 7-8 hours of sleep',
    '💧 Drink 8-10 glasses of water daily',
  ];
  const [tipIdx] = useState(() => Math.floor(Math.random() * tips.length));

  const lastPeriod = periods[0];
  const daysSincePeriod = lastPeriod
    ? Math.floor((Date.now() - new Date(lastPeriod.startDate).getTime()) / 86400000)
    : null;

  return (
    <div className="px-4 py-5 space-y-5 pb-6">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#D63384] via-[#9B59B6] to-[#6F42C1] p-5 text-white shadow-xl gradient-animated animate-fade-in">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-8 -translate-x-8" />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs text-white/75 font-medium mb-0.5">Welcome back 👋</p>
              <h2 className="text-xl font-bold mb-1">{user?.name?.split(' ')[0] ?? 'User'}</h2>
              <p className="text-sm text-white/85 mb-4 leading-relaxed">
                AI-powered <strong>PCOD & PCOS</strong> early detection & differentiation — personalized for you.
              </p>
            </div>
            <div className="text-4xl">🩺</div>
          </div>
          <button
            onClick={() => navigate('/blood-report')}
            className="bg-white text-[#D63384] font-semibold text-sm px-5 py-2.5 rounded-full shadow-lg hover:shadow-xl transition-all active:scale-95"
          >
            {hasAnalyzed ? '🔄 New Assessment' : '🚀 Start Assessment →'}
          </button>
        </div>
      </div>

      {/* Health Score Card (if analyzed) */}
      {(hasAnalyzed && result) || lastScore !== undefined ? (
        <div className="animate-slide-up">
          <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-800">📊 Your Health Score</h3>
              <button onClick={() => navigate('/results')} className="text-xs text-[#D63384] font-semibold">View Details →</button>
            </div>
            <div className="flex items-center gap-4">
              {/* Circular Score */}
              <div className="relative w-20 h-20 flex-shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#f3f4f6" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={scoreColor}
                    strokeWidth="3"
                    strokeDasharray={`${(result?.risk_score ?? lastScore ?? 0)} 100`}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dasharray 1s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-lg font-bold" style={{ color: scoreColor }}>{result?.risk_score ?? lastScore ?? 0}%</span>
                  <span className="text-[8px] text-gray-500">Risk</span>
                </div>
              </div>
              <div className="flex-1">
                <p className="font-bold text-gray-800 text-sm">{result?.risk_level ?? analyses[0]?.riskLevel}</p>
                <p className="text-xs text-gray-500 mt-0.5">{result?.diagnosis ?? analyses[0]?.diagnosis}</p>
                <div className="mt-2 flex gap-2">
                  <span className="text-[10px] bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full font-medium">{result?.phenotype?.severity ?? analyses[0]?.phenotype}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* First time — call-to-action */
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl p-4 border border-pink-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-200 to-purple-200 flex items-center justify-center text-2xl">🔍</div>
            <div>
              <p className="font-bold text-gray-800 text-sm">No assessment yet</p>
              <p className="text-xs text-gray-500 mt-0.5">Complete your first PCOD/PCOS assessment to see your health score</p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions Grid */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3 text-sm">⚡ Quick Actions</h3>
        <div className="grid grid-cols-3 gap-2.5">
          {quickActions.map(({ icon: Icon, label, desc, to, color }) => (
            <button
              key={to}
              onClick={() => navigate(to)}
              className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex flex-col items-center gap-2 active:scale-95 transition-all card-hover"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center shadow-md`}>
                <Icon size={18} className="text-white" />
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-gray-700 leading-tight">{label}</p>
                <p className="text-[9px] text-gray-400 leading-tight mt-0.5">{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Period Tracker Widget */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
            <Calendar size={14} className="text-pink-500" /> Period Tracker
          </h3>
          <button
            onClick={() => setShowPeriodModal(true)}
            className="flex items-center gap-1 text-xs text-[#D63384] font-semibold"
          >
            <Plus size={12} /> Log Period
          </button>
        </div>
        {daysSincePeriod !== null ? (
          <div className="flex items-center gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-[#D63384]">{daysSincePeriod}</p>
              <p className="text-[10px] text-gray-500">Days since</p>
              <p className="text-[10px] text-gray-500">last period</p>
            </div>
            <div className="flex-1">
              <div className="bg-pink-50 rounded-xl p-2.5">
                <p className="text-xs text-gray-600">
                  Last period: <span className="font-semibold text-gray-800">{new Date(lastPeriod!.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                </p>
                {daysSincePeriod > 35 && (
                  <p className="text-xs text-orange-600 font-semibold mt-1">⚠️ Your period is late — consider tracking</p>
                )}
                {daysSincePeriod >= 28 && daysSincePeriod <= 35 && (
                  <p className="text-xs text-green-600 font-semibold mt-1">✅ Regular cycle pattern</p>
                )}
                <p className="text-[10px] text-gray-400 mt-1">{periods.length} periods logged total</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-3">
            <div className="text-2xl mb-1">📅</div>
            <p className="text-sm text-gray-500">No periods logged yet</p>
            <button onClick={() => setShowPeriodModal(true)} className="mt-2 text-xs text-[#D63384] font-semibold">Log your first period →</button>
          </div>
        )}
      </div>

      {/* Daily Health Tip */}
      <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-4 border border-purple-100">
        <p className="text-xs font-bold text-purple-700 mb-1 flex items-center gap-1.5">
          <Activity size={12} /> Daily Health Tip
        </p>
        <p className="text-sm text-gray-700 leading-relaxed">{tips[tipIdx]}</p>
      </div>

      {/* Stats */}
      <div>
        <h3 className="font-bold text-gray-800 mb-3 text-sm">📊 PCOD & PCOS Facts</h3>
        <div className="grid grid-cols-2 gap-3">
          {stats.map(({ icon: Icon, label, value, desc }) => (
            <div key={label} className="bg-white rounded-2xl p-3.5 shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-1.5">
                <Icon size={16} className="text-[#D63384]" />
                <span className="text-xs text-gray-500 font-medium">{label}</span>
              </div>
              <p className="text-xl font-bold text-gray-800">{value}</p>
              <p className="text-[10px] text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* How it works */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <h3 className="font-bold text-gray-800 mb-3 text-sm">🤖 How Ova AI Works</h3>
        <div className="space-y-2.5">
          {[
            { step: '1', icon: '🩸', title: 'Enter Blood Report', desc: 'Hormone & metabolic markers for PCOD/PCOS' },
            { step: '2', icon: '📝', title: 'Log Symptoms', desc: 'PCOD-specific & PCOS-specific symptom checker' },
            { step: '3', icon: '🔬', title: 'Ultrasound Data', desc: 'Follicle count & ovary volume input' },
            { step: '4', icon: '🤖', title: 'AI Analysis', desc: 'Differentiates PCOD vs PCOS using Rotterdam Criteria' },
            { step: '5', icon: '📊', title: 'Get Results', desc: 'Condition-specific risk score & personalized plan' },
          ].map(s => (
            <div key={s.step} className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-100 to-purple-100 flex items-center justify-center text-sm font-bold text-[#D63384] flex-shrink-0">{s.step}</div>
              <div className="text-lg flex-shrink-0">{s.icon}</div>
              <div>
                <p className="text-xs font-semibold text-gray-700">{s.title}</p>
                <p className="text-[10px] text-gray-500">{s.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Analysis History */}
      {analyses.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-800 text-sm">📈 Recent Analyses</h3>
            <button onClick={() => navigate('/results')} className="text-xs text-[#D63384] font-semibold">View All</button>
          </div>
          <div className="space-y-2">
            {analyses.slice(0, 3).map(a => (
              <div key={a.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-gray-50">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-xs font-bold ${
                  a.riskScore >= 70 ? 'bg-red-400' : a.riskScore >= 45 ? 'bg-orange-400' : a.riskScore >= 25 ? 'bg-yellow-400' : 'bg-green-400'
                }`}>{a.riskScore}%</div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-700 truncate">{a.riskLevel}</p>
                  <p className="text-[10px] text-gray-500">{new Date(a.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                </div>
                <CheckCircle size={14} className={a.riskScore < 45 ? 'text-green-400' : 'text-orange-400'} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="bg-amber-50 rounded-2xl p-3.5 border border-amber-200">
        <p className="text-[11px] text-amber-700 leading-relaxed">
          ⚠️ <strong>Medical Disclaimer:</strong> Ova AI is a screening tool only. Always consult a qualified gynecologist or endocrinologist for actual diagnosis and treatment.
        </p>
      </div>

      {/* Period Log Modal */}
      {showPeriodModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-6">
          <div className="bg-white rounded-2xl p-5 w-full max-w-sm shadow-2xl animate-slide-up">
            <h3 className="font-bold text-gray-800 mb-3">📅 Log Period</h3>
            <p className="text-xs text-gray-500 mb-3">Enter the start date of your period</p>
            <input
              type="date"
              value={periodDate}
              onChange={e => setPeriodDate(e.target.value)}
              max={new Date().toISOString().split('T')[0]}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#D63384] transition-all mb-3"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowPeriodModal(false)} className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600">Cancel</button>
              <button onClick={logPeriod} disabled={!periodDate} className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white text-sm font-semibold disabled:opacity-50">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
