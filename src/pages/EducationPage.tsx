import { useState } from 'react';
import { ChevronDown, ChevronUp, BookOpen, HelpCircle, AlertCircle, Heart, Lightbulb, Scale } from 'lucide-react';

interface FAQItem { q: string; a: string; }

const faqs: FAQItem[] = [
  {
    q: 'What is the difference between PCOD and PCOS?',
    a: 'PCOD (Polycystic Ovarian Disease) is a condition where the ovaries release immature or partially mature eggs, which form cysts. It is milder and often lifestyle-reversible. PCOS (Polycystic Ovary Syndrome) is a more severe hormonal and metabolic disorder involving insulin resistance, significantly elevated androgens, and often requires long-term medical management. Every PCOS patient has PCOD-like ovaries, but not every PCOD patient has PCOS.',
  },
  {
    q: 'How common are PCOD and PCOS?',
    a: 'PCOD affects approximately 1 in 3 women (33%) of reproductive age. PCOS is slightly less common, affecting 1 in 5 women (20%) globally. Together, they are among the most common hormonal disorders. Up to 70% of affected women remain undiagnosed for years.',
  },
  {
    q: 'Can PCOD turn into PCOS?',
    a: 'Yes. If PCOD is left unmanaged — especially with poor diet, no exercise, high stress, and weight gain — the hormonal imbalance can worsen and progress to PCOS. This is why early detection and lifestyle intervention is critical.',
  },
  {
    q: 'What causes PCOD?',
    a: 'PCOD is primarily caused by poor lifestyle habits: unhealthy diet (high sugar, processed foods), physical inactivity, stress, and hormonal disruption. Genetic factors also play a role. The ovaries begin releasing immature eggs that accumulate as cysts.',
  },
  {
    q: 'What causes PCOS?',
    a: 'PCOS causes include: insulin resistance (body cannot use insulin effectively, raising androgen production), genetic predisposition, chronic low-grade inflammation, and excess androgen production from the adrenal glands or ovaries. Lifestyle factors accelerate it but PCOS has a stronger genetic component than PCOD.',
  },
  {
    q: 'Can PCOD be reversed?',
    a: 'Yes! PCOD is often fully manageable and even reversible with sustained lifestyle changes: low-GI diet, regular exercise (especially resistance training), stress reduction, and adequate sleep. Many women with PCOD achieve regular cycles and natural conception with lifestyle changes alone.',
  },
  {
    q: 'Can PCOS be cured?',
    a: 'PCOS cannot be completely cured but can be effectively managed. Treatment focuses on: lifestyle modification (diet + exercise), medications (Metformin for insulin resistance, OCP for cycle regulation, anti-androgens for hair growth), fertility treatments if needed, and regular monitoring of metabolic health.',
  },
  {
    q: 'How is PCOD/PCOS diagnosed?',
    a: 'Diagnosis uses the Rotterdam Criteria (need 2 of 3): (1) Irregular or absent menstrual periods, (2) Clinical or biochemical signs of hyperandrogenism (elevated testosterone, hirsutism, acne), (3) Polycystic ovaries on ultrasound (≥12 follicles per ovary OR ovarian volume >10 mL). Blood tests (hormones, insulin, metabolic panel) further differentiate PCOD from PCOS.',
  },
  {
    q: 'Can I get pregnant with PCOD or PCOS?',
    a: 'Yes! PCOD: Most women with PCOD can conceive naturally with lifestyle changes and sometimes ovulation induction. PCOS: Requires more intervention — weight management, Metformin, Clomiphene citrate, or Letrozole for ovulation, or IVF. Many women with PCOS have healthy pregnancies with proper medical care.',
  },
  {
    q: 'What diet is best for PCOD and PCOS?',
    a: 'For PCOD: Focus on hormone-balancing foods — cruciferous vegetables (broccoli, cauliflower), flaxseeds, low-GI grains. For PCOS: Anti-inflammatory, low-GI diet is essential — avoid sugar, white rice, processed foods. Include omega-3 (salmon, walnuts), lean proteins, legumes, and colorful vegetables. Both benefit from the Mediterranean diet approach.',
  },
  {
    q: 'How accurate is Ova AI?',
    a: 'Ova AI uses evidence-based algorithms modeled on Rotterdam Criteria and published PCOS/PCOD clinical guidelines. It distinguishes between PCOD and PCOS based on symptom patterns, blood markers, and ultrasound data. It provides a screening assessment — not a medical diagnosis. Always confirm results with a qualified gynecologist or endocrinologist.',
  },
];

const comparisonTable = [
  { aspect: 'Full Name',          pcod: 'Polycystic Ovarian Disease',              pcos: 'Polycystic Ovary Syndrome' },
  { aspect: 'Nature',             pcod: 'Condition (disease)',                       pcos: 'Syndrome (complex disorder)' },
  { aspect: 'Severity',           pcod: 'Milder',                                   pcos: 'More severe' },
  { aspect: 'Hormones',           pcod: 'Mild imbalance',                           pcos: 'Significantly elevated androgens' },
  { aspect: 'Insulin Resistance', pcod: 'Usually absent or mild',                   pcos: 'Very common (70%)' },
  { aspect: 'Ovaries',            pcod: 'Release immature eggs → cysts',            pcos: 'Fail to release eggs (anovulation)' },
  { aspect: 'Periods',            pcod: 'Irregular but present',                    pcos: 'Absent or very irregular' },
  { aspect: 'Weight',             pcod: 'Mild weight gain (not always)',             pcos: 'Often obese/overweight' },
  { aspect: 'Fertility',          pcod: 'Mildly affected',                          pcos: 'Significantly affected' },
  { aspect: 'Reversibility',      pcod: 'Often reversible with lifestyle changes',  pcos: 'Manageable, not curable' },
  { aspect: 'Prevalence',         pcod: '~33% of women',                            pcos: '~20% of women' },
  { aspect: 'Medical Treatment',  pcod: 'Often not needed',                         pcos: 'Often requires medication' },
];

const infoSections = [
  {
    title: 'PCOD Symptoms',
    icon: AlertCircle,
    color: 'from-orange-500 to-amber-500',
    bg: 'bg-orange-50',
    tag: 'PCOD',
    items: [
      'Irregular or delayed periods (but not absent)',
      'Pelvic pain or bloating before/during period',
      'Heavy or prolonged menstrual bleeding',
      'Mild excess hair on face or body (hirsutism)',
      'Mild to moderate acne',
      'Mild weight gain (5–10 kg)',
      'Breast tenderness',
      'Hair thinning (mild)',
      'Mood changes (mild)',
      'Difficulty conceiving (mild)',
    ],
  },
  {
    title: 'PCOS Symptoms',
    icon: AlertCircle,
    color: 'from-pink-600 to-rose-600',
    bg: 'bg-pink-50',
    tag: 'PCOS',
    items: [
      'Infrequent or absent menstrual periods',
      'Severe acne (cystic, jaw-line)',
      'Significant excess hair growth (face, chest, back)',
      'Male-pattern hair loss / baldness',
      'Dark, velvety skin patches (acanthosis nigricans)',
      'Significant weight gain (especially abdominal)',
      'Sugar cravings and insulin resistance',
      'Deepening of voice',
      'Difficulty getting pregnant',
      'Anxiety, depression, mood disorders',
      'Sleep apnea',
    ],
  },
  {
    title: 'Risk Factors (Both)',
    icon: AlertCircle,
    color: 'from-amber-500 to-orange-500',
    bg: 'bg-amber-50',
    tag: 'PCOD/PCOS',
    items: [
      'Family history of PCOD or PCOS',
      'Family history of Type 2 Diabetes',
      'Obesity or significant overweight',
      'Sedentary / inactive lifestyle',
      'High stress levels (chronic)',
      'Poor diet: high sugar, refined carbs, processed food',
      'Early onset of puberty',
      'Environmental factors (endocrine disruptors)',
      'Thyroid disorders',
    ],
  },
  {
    title: 'Complications',
    icon: Heart,
    color: 'from-red-500 to-rose-500',
    bg: 'bg-red-50',
    tag: 'PCOD/PCOS',
    items: [
      'Type 2 Diabetes (4× higher risk in PCOS)',
      'Heart disease and high blood pressure',
      'Endometrial cancer (from chronic anovulation)',
      'Infertility and pregnancy complications',
      'Miscarriage (higher risk in PCOS)',
      'Non-alcoholic fatty liver disease',
      'Sleep apnea',
      'Anxiety and depression',
      'Eating disorders',
      'Metabolic syndrome',
    ],
  },
  {
    title: 'Prevention & Management',
    icon: Lightbulb,
    color: 'from-emerald-500 to-green-500',
    bg: 'bg-green-50',
    tag: 'PCOD/PCOS',
    items: [
      '🥗 Maintain a low-GI, anti-inflammatory diet',
      '🏃‍♀️ Exercise 30 min daily (cardio + strength)',
      '😴 Get 7-8 hours of quality sleep',
      '🧘 Practice daily stress management (yoga, meditation)',
      '📊 Track menstrual cycles regularly',
      '⚖️ Maintain healthy body weight (BMI 18.5–24.9)',
      '💊 Take supplements: Inositol, Vitamin D, Omega-3',
      '🏥 Annual hormone and metabolic check-up',
      '🚭 Avoid smoking and limit alcohol',
      '💧 Drink 8-10 glasses of water daily',
    ],
  },
];

export default function EducationPage() {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [openSection, setOpenSection] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'compare' | 'faqs'>('overview');

  return (
    <div className="px-4 py-5 space-y-4 animate-fade-in pb-8">

      {/* Header */}
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 rounded-2xl p-4 text-white shadow-lg">
        <div className="flex items-center gap-2 mb-2">
          <BookOpen size={20} />
          <h1 className="text-lg font-black">PCOD & PCOS Education</h1>
        </div>
        <p className="text-sm text-emerald-100">Understand the difference between PCOD and PCOS — early awareness leads to better health outcomes</p>
      </div>

      {/* Tab Switcher */}
      <div className="flex bg-gray-100 rounded-xl p-1 gap-1">
        {(['overview', 'compare', 'faqs'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${activeTab === tab ? 'bg-white text-emerald-700 shadow' : 'text-gray-500'}`}
          >
            {tab === 'overview' ? '📚 Overview' : tab === 'compare' ? '⚖️ Compare' : '❓ FAQs'}
          </button>
        ))}
      </div>

      {/* =========== OVERVIEW TAB =========== */}
      {activeTab === 'overview' && (
        <div className="space-y-3">
          {/* Quick Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-orange-400 to-amber-500 rounded-2xl p-4 text-white shadow-md">
              <div className="text-2xl mb-1">🟠</div>
              <h3 className="text-sm font-black">PCOD</h3>
              <p className="text-xs text-orange-100 mt-1">Polycystic Ovarian Disease</p>
              <p className="text-xs text-white/90 mt-2">Milder condition. Immature eggs form cysts. Lifestyle reversible.</p>
              <div className="mt-2 text-xs font-bold bg-white/20 rounded-lg px-2 py-1 text-center">~33% of women</div>
            </div>
            <div className="bg-gradient-to-br from-pink-600 to-rose-600 rounded-2xl p-4 text-white shadow-md">
              <div className="text-2xl mb-1">🔴</div>
              <h3 className="text-sm font-black">PCOS</h3>
              <p className="text-xs text-pink-100 mt-1">Polycystic Ovary Syndrome</p>
              <p className="text-xs text-white/90 mt-2">Hormonal + metabolic disorder. Insulin resistance. Needs medical care.</p>
              <div className="mt-2 text-xs font-bold bg-white/20 rounded-lg px-2 py-1 text-center">~20% of women</div>
            </div>
          </div>

          {/* Important Distinction */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-2xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Scale size={16} className="text-purple-600" />
              <h3 className="text-sm font-bold text-purple-800">Key Distinction</h3>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">
              <strong>PCOD</strong> is a condition of the <em>ovaries</em> — they release immature eggs that become cysts.
              <strong> PCOS</strong> is a <em>syndrome</em> affecting the whole body — it involves a complex hormonal and metabolic disorder with insulin resistance, elevated androgens, and often severe menstrual irregularity.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div className="bg-orange-100 rounded-lg p-2">
                <p className="font-bold text-orange-800">PCOD ✓</p>
                <p className="text-orange-700">Can get pregnant naturally with lifestyle changes</p>
              </div>
              <div className="bg-pink-100 rounded-lg p-2">
                <p className="font-bold text-pink-800">PCOS ⚠️</p>
                <p className="text-pink-700">May need medical assistance to conceive</p>
              </div>
            </div>
          </div>

          {/* Info Sections */}
          {infoSections.map((section, idx) => (
            <div key={idx} className={`${section.bg} rounded-2xl overflow-hidden border border-gray-200`}>
              <button
                onClick={() => setOpenSection(openSection === idx ? null : idx)}
                className="w-full flex items-center gap-3 p-4"
              >
                <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${section.color} flex items-center justify-center shrink-0`}>
                  <section.icon size={14} className="text-white" />
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-gray-800">{section.title}</p>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-semibold ${
                      section.tag === 'PCOD' ? 'bg-orange-200 text-orange-700' :
                      section.tag === 'PCOS' ? 'bg-pink-200 text-pink-700' :
                      'bg-purple-200 text-purple-700'
                    }`}>{section.tag}</span>
                  </div>
                  <p className="text-xs text-gray-500">{section.items.length} items</p>
                </div>
                {openSection === idx ? <ChevronUp size={16} className="text-gray-400 shrink-0" /> : <ChevronDown size={16} className="text-gray-400 shrink-0" />}
              </button>
              {openSection === idx && (
                <div className="px-4 pb-4">
                  <div className="space-y-2">
                    {section.items.map((item, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-gray-400 shrink-0 mt-1.5" />
                        <p className="text-xs text-gray-700">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Stats */}
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <h3 className="text-sm font-bold text-gray-800 mb-3">📊 Key Statistics</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: '1 in 3',  desc: 'Women with PCOD',           color: 'text-orange-600', bg: 'bg-orange-50' },
                { val: '1 in 5',  desc: 'Women with PCOS',           color: 'text-pink-600',   bg: 'bg-pink-50' },
                { val: '70%',     desc: 'Go undiagnosed',            color: 'text-red-600',    bg: 'bg-red-50' },
                { val: '4×',      desc: 'Diabetes risk (PCOS)',       color: 'text-amber-600',  bg: 'bg-amber-50' },
                { val: '93%',     desc: 'Ova AI accuracy',       color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { val: '5×',      desc: 'Better outcomes (early)',   color: 'text-blue-600',   bg: 'bg-blue-50' },
              ].map((s, i) => (
                <div key={i} className={`${s.bg} rounded-xl p-3 text-center`}>
                  <div className={`text-xl font-black ${s.color}`}>{s.val}</div>
                  <div className="text-xs text-gray-600 mt-1">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =========== COMPARE TAB =========== */}
      {activeTab === 'compare' && (
        <div className="space-y-3">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="grid grid-cols-3 bg-gradient-to-r from-orange-400 to-pink-600 text-white text-xs font-bold">
              <div className="p-3">Aspect</div>
              <div className="p-3 text-center border-l border-white/20">🟠 PCOD</div>
              <div className="p-3 text-center border-l border-white/20">🔴 PCOS</div>
            </div>
            {comparisonTable.map((row, i) => (
              <div key={i} className={`grid grid-cols-3 text-xs border-b border-gray-100 ${i % 2 === 0 ? 'bg-gray-50' : 'bg-white'}`}>
                <div className="p-3 font-semibold text-gray-700">{row.aspect}</div>
                <div className="p-3 text-orange-700 border-l border-gray-100">{row.pcod}</div>
                <div className="p-3 text-pink-700 border-l border-gray-100">{row.pcos}</div>
              </div>
            ))}
          </div>

          {/* Treatment Comparison */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
              <p className="text-xs font-black text-orange-800 mb-3">🟠 PCOD Treatment</p>
              <ul className="text-xs text-orange-700 space-y-2">
                <li>✅ Diet & exercise</li>
                <li>✅ Weight management</li>
                <li>✅ Stress reduction</li>
                <li>✅ Spearmint tea</li>
                <li>✅ Inositol supplement</li>
                <li>⚕️ OCP (if needed)</li>
                <li>⚕️ Ovulation induction</li>
              </ul>
            </div>
            <div className="bg-pink-50 border border-pink-200 rounded-2xl p-4">
              <p className="text-xs font-black text-pink-800 mb-3">🔴 PCOS Treatment</p>
              <ul className="text-xs text-pink-700 space-y-2">
                <li>✅ Diet & exercise</li>
                <li>⚕️ Metformin (insulin)</li>
                <li>⚕️ OCP (cycle regulation)</li>
                <li>⚕️ Anti-androgens</li>
                <li>⚕️ Letrozole (fertility)</li>
                <li>⚕️ IVF (if needed)</li>
                <li>⚕️ Regular monitoring</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* =========== FAQs TAB =========== */}
      {activeTab === 'faqs' && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <HelpCircle size={16} className="text-emerald-600" />
            <h2 className="text-sm font-bold text-gray-800">Frequently Asked Questions</h2>
          </div>
          {faqs.map((faq, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
              <button
                onClick={() => setOpenFAQ(openFAQ === i ? null : i)}
                className="w-full flex items-start gap-3 p-4 text-left"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-emerald-700">{i + 1}</span>
                </div>
                <p className="text-sm font-semibold text-gray-800 flex-1 leading-snug">{faq.q}</p>
                {openFAQ === i ? <ChevronUp size={16} className="text-gray-400 shrink-0" /> : <ChevronDown size={16} className="text-gray-400 shrink-0" />}
              </button>
              {openFAQ === i && (
                <div className="px-4 pb-4">
                  <div className="h-px bg-gray-100 mb-3" />
                  <p className="text-xs text-gray-600 leading-relaxed">{faq.a}</p>
                </div>
              )}
            </div>
          ))}

          {/* Emergency */}
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
            <h3 className="text-sm font-bold text-red-800 mb-3">🚨 When to See a Doctor Immediately</h3>
            <ul className="text-xs text-red-700 space-y-1.5">
              <li>• Sudden, severe pelvic or abdominal pain</li>
              <li>• Periods absent for 3+ months</li>
              <li>• Very heavy bleeding soaking a pad per hour</li>
              <li>• Trying to conceive for 6+ months without success</li>
              <li>• Rapid, unexplained weight gain</li>
              <li>• Signs of ruptured cyst (sharp pain, nausea, vomiting)</li>
            </ul>
            <div className="mt-3 bg-red-100 rounded-xl p-2 text-center">
              <p className="text-xs font-bold text-red-800">📞 Emergency: 108 | Gynaecology Helpline: 1800-XXX-XXXX</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
