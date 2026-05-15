import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { chatStorage } from '../utils/storage';
import type { ChatMessage } from '../utils/storage';
import { Send, Bot, User, Trash2, Sparkles, AlertCircle } from 'lucide-react';

// ── Gemini AI integration ───────────────────────────────────────
const GEMINI_API_KEY = 'AIzaSyDemo_Replace_With_Real_Key'; // Replace with real key
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `You are OvaBot, a compassionate and knowledgeable AI health assistant specialized in BOTH PCOD (Polycystic Ovarian Disease) AND PCOS (Polycystic Ovary Syndrome).

CRITICAL DISTINCTION you must always clarify:
- PCOD: A condition where ovaries release immature eggs causing cysts. Milder, often lifestyle-reversible. Affects ~1 in 3 women. Hormonal imbalance is mild.
- PCOS: A complex hormonal AND metabolic syndrome with insulin resistance, significantly elevated androgens, severe menstrual irregularity. Affects ~1 in 5 women. Requires medical management. Cannot be fully cured.
- PCOD can progress to PCOS if unmanaged.

Your role:
- ALWAYS differentiate between PCOD and PCOS when answering — don't treat them as the same
- Provide accurate, empathetic information about PCOD & PCOS symptoms, diagnosis, and management
- Help users understand their lab reports and what values indicate PCOD vs PCOS
- Key PCOS markers: elevated LH/FSH ratio (>2), high testosterone (>70 ng/dL), insulin resistance (HOMA-IR >2.5), high AMH (>7), absent periods
- Key PCOD markers: mild AMH elevation (4-7), irregular but present periods, mildly enlarged ovaries, lower follicle counts (12-15), normal androgens or mildly elevated
- Give condition-specific diet, exercise, and lifestyle recommendations
- Explain Rotterdam Criteria for diagnosis
- Support mental health aspects of living with PCOD/PCOS
- Remind users to consult gynecologists or endocrinologists for actual diagnosis

Important: Always end with a reminder that you're an AI and professional medical consultation is essential. Distinguish between PCOD and PCOS clearly. Keep responses warm, supportive, and concise (3-4 paragraphs max).`;

const QUICK_QUESTIONS = [
  'What is the difference between PCOD and PCOS?',
  'Can PCOD turn into PCOS?',
  'Best diet for PCOD vs PCOS?',
  'How does insulin resistance affect PCOS?',
  'PCOD symptoms vs PCOS symptoms?',
  'Can PCOD be reversed naturally?',
  'What is LH/FSH ratio in PCOS?',
  'Can I get pregnant with PCOD or PCOS?',
];

async function callGeminiAPI(messages: ChatMessage[]): Promise<string> {
  // Build conversation history
  const contents = messages.slice(-10).map(m => ({
    role: m.role === 'user' ? 'user' : 'model',
    parts: [{ text: m.content }],
  }));

  // Prepend system instruction
  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents,
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 800,
    },
  };

  const resp = await fetch(GEMINI_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => ({}));
    throw new Error(err?.error?.message ?? `API error ${resp.status}`);
  }

  const data = await resp.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'Sorry, I could not generate a response.';
}

// ── Fallback rule-based answers ──────────────────────────────────
function getFallbackAnswer(question: string): string {
  const q = question.toLowerCase();
  if (q.includes('symptom')) return '🩺 Common PCOS symptoms include irregular or missed periods, excess hair growth (hirsutism), acne, weight gain, hair thinning, and darkened skin patches. Not every woman experiences all symptoms — PCOS varies widely. If you notice several of these signs, please consult a gynecologist for proper evaluation.\n\n⚠️ Remember: I\'m an AI assistant. Always seek professional medical advice for diagnosis.';
  if (q.includes('diet') || q.includes('food') || q.includes('eat')) return '🥗 For PCOS management, focus on: Low-GI foods (whole grains, legumes), anti-inflammatory foods (berries, leafy greens, fatty fish), lean proteins, and healthy fats (avocado, nuts, olive oil). Avoid refined sugars, processed foods, and excess dairy. Eating smaller, frequent meals helps stabilize insulin levels.\n\n⚠️ Consult a registered dietitian for a personalized PCOS diet plan.';
  if (q.includes('lh') || q.includes('fsh') || q.includes('hormone') || q.includes('ratio')) return '🧬 In PCOS, the LH/FSH ratio is often elevated (>2:1 or 3:1). LH drives androgen production while FSH stimulates follicle development. A disrupted ratio can impair ovulation. AMH (Anti-Müllerian Hormone) is also typically elevated in PCOS, reflecting increased follicle count.\n\n⚠️ Only a doctor can interpret your specific lab values in context.';
  if (q.includes('insulin') || q.includes('diabetes') || q.includes('sugar')) return '💉 About 70% of women with PCOS have insulin resistance — cells don\'t respond well to insulin, causing the pancreas to produce more. High insulin stimulates the ovaries to produce excess androgens (male hormones), worsening PCOS. HOMA-IR score above 2.5 suggests insulin resistance. Metformin and lifestyle changes can help.\n\n⚠️ Please consult an endocrinologist for insulin-related management.';
  if (q.includes('fertil') || q.includes('pregnan') || q.includes('baby') || q.includes('conceive')) return '🤰 PCOS is a leading cause of female infertility due to irregular ovulation. However, many women with PCOS do conceive — with medical support if needed. Treatments like Clomiphene, Letrozole, or IVF can help. Weight loss of even 5-10% can restore ovulation. Early diagnosis and management greatly improve fertility outcomes.\n\n⚠️ Consult a fertility specialist for personalized guidance.';
  if (q.includes('exercise') || q.includes('workout') || q.includes('yoga')) return '🧘 Exercise is powerful for PCOS! Recommended: 150 min/week of moderate cardio (walking, swimming, cycling), strength training 2-3x/week to improve insulin sensitivity, and yoga/meditation to lower cortisol and androgens. Avoid over-exercising as it can spike cortisol. Even 30 min daily walks make a significant difference!\n\n⚠️ Always check with your doctor before starting a new exercise program.';
  if (q.includes('natural') || q.includes('remedy') || q.includes('supplement')) return '🌿 Evidence-backed natural approaches: Myo-inositol + D-chiro inositol (improves insulin sensitivity), Vitamin D supplementation (often deficient in PCOS), Omega-3 fatty acids (reduce inflammation), Cinnamon (may lower insulin resistance), Zinc (for acne and hair), and Spearmint tea (may reduce androgens). These complement but don\'t replace medical treatment.\n\n⚠️ Discuss supplements with your doctor to avoid interactions.';
  return '🤖 That\'s a great question about PCOS! I\'d be happy to help. PCOS is a complex hormonal condition, and managing it involves a holistic approach — proper diagnosis through blood tests and ultrasound, lifestyle modifications, and sometimes medication. Could you be more specific about what aspect of PCOS you\'d like to know about? I can help with symptoms, lab values, diet, exercise, fertility, and more.\n\n⚠️ Remember: Always consult a qualified gynecologist or endocrinologist for proper diagnosis and treatment.';
}

function uid() { return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`; }

export default function ChatPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    user ? chatStorage.getHistory(user.id) : []
  );
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [apiKeyMissing, setApiKeyMissing] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    if (user) chatStorage.save(user.id, messages);
  }, [messages, user]);

  // Show welcome message if no history
  useEffect(() => {
    if (messages.length === 0) {
      const welcome: ChatMessage = {
        id: uid(),
        role: 'assistant',
        content: '👋 Hi! I\'m **OvaBot**, your AI health assistant for PCOS/PCOD. I can help you understand symptoms, interpret lab values, and give evidence-based recommendations.\n\nAsk me anything about PCOS, or choose a quick question below! 💜',
        timestamp: new Date().toISOString(),
      };
      setMessages([welcome]);
    }
  }, []);

  const sendMessage = async (text: string) => {
    if (!text.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: uid(), role: 'user', content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsTyping(true);

    try {
      let responseText: string;

      if (GEMINI_API_KEY === 'AIzaSyDemo_Replace_With_Real_Key') {
        // Use fallback when no real API key
        await new Promise(r => setTimeout(r, 1200)); // Simulate delay
        responseText = getFallbackAnswer(text);
        setApiKeyMissing(true);
      } else {
        responseText = await callGeminiAPI(newMessages);
      }

      const botMsg: ChatMessage = {
        id: uid(), role: 'assistant', content: responseText,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const errMsg: ChatMessage = {
        id: uid(), role: 'assistant',
        content: '⚠️ I\'m having trouble connecting right now. Let me answer from my knowledge base:\n\n' + getFallbackAnswer(text),
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const clearChat = () => {
    if (user) chatStorage.clear(user.id);
    setMessages([]);
    setTimeout(() => {
      const welcome: ChatMessage = {
        id: uid(), role: 'assistant',
        content: '👋 Chat cleared! How can I help you today?',
        timestamp: new Date().toISOString(),
      };
      setMessages([welcome]);
    }, 100);
  };

  const formatMessage = (text: string) => {
    // Bold text with **
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-130px)]">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
              <Bot size={20} />
            </div>
            <div>
              <h2 className="font-bold text-sm">OvaBot AI Assistant</h2>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
                <p className="text-[10px] text-white/80">PCOS Health Expert • Always here to help</p>
              </div>
            </div>
          </div>
          <button onClick={clearChat} className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center hover:bg-white/25 transition-all">
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* API Key Notice */}
      {apiKeyMissing && (
        <div className="mx-4 mt-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 flex items-start gap-2">
          <AlertCircle size={14} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] text-amber-700 leading-relaxed">
            Running with built-in knowledge base. Replace the API key in <code className="bg-amber-100 px-1 rounded">ChatPage.tsx</code> with your Gemini API key for enhanced AI responses.
          </p>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {messages.map(msg => (
          <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
            {/* Avatar */}
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
              msg.role === 'user' ? 'bg-gradient-to-br from-[#D63384] to-[#6F42C1]' : 'bg-gradient-to-br from-purple-100 to-pink-100'
            }`}>
              {msg.role === 'user'
                ? <User size={14} className="text-white" />
                : <Bot size={14} className="text-[#D63384]" />
              }
            </div>

            {/* Bubble */}
            <div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
              msg.role === 'user'
                ? 'bg-gradient-to-br from-[#D63384] to-[#6F42C1] text-white rounded-tr-sm'
                : 'bg-white text-gray-800 rounded-tl-sm border border-gray-100'
            }`}>
              <p className="text-xs leading-relaxed whitespace-pre-line">
                {formatMessage(msg.content)}
              </p>
              <p className={`text-[9px] mt-1 ${msg.role === 'user' ? 'text-white/60' : 'text-gray-400'}`}>
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex gap-2 items-center">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center flex-shrink-0">
              <Bot size={14} className="text-[#D63384]" />
            </div>
            <div className="bg-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm border border-gray-100">
              <div className="flex gap-1 items-center">
                {[0,1,2].map(i => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#D63384] chat-bubble-dot" style={{ animationDelay: `${i * 0.16}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Quick questions (show at start) */}
        {messages.length <= 1 && !isTyping && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 flex items-center gap-1.5">
              <Sparkles size={12} className="text-purple-400" /> Quick Questions
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_QUESTIONS.map(q => (
                <button
                  key={q}
                  onClick={() => sendMessage(q)}
                  className="text-xs bg-white border border-pink-200 text-[#D63384] px-3 py-1.5 rounded-full font-medium hover:bg-pink-50 active:scale-95 transition-all shadow-sm"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Area */}
      <div className="px-4 pb-4 pt-2 bg-white border-t border-gray-100">
        <div className="flex gap-2 items-end">
          <textarea
            rows={1}
            value={input}
            onChange={e => {
              setInput(e.target.value);
              e.target.style.height = 'auto';
              e.target.style.height = Math.min(e.target.scrollHeight, 100) + 'px';
            }}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage(input);
              }
            }}
            placeholder="Ask me about PCOS..."
            className="flex-1 px-4 py-2.5 rounded-2xl border border-gray-200 text-sm resize-none focus:border-[#D63384] focus:ring-2 focus:ring-pink-100 transition-all max-h-[100px] overflow-y-auto"
            style={{ height: '42px' }}
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || isTyping}
            className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#D63384] to-[#6F42C1] flex items-center justify-center shadow-lg disabled:opacity-50 active:scale-90 transition-all flex-shrink-0"
          >
            <Send size={18} className="text-white" />
          </button>
        </div>
        <p className="text-[10px] text-gray-400 text-center mt-1.5">
          OvaBot provides health information, not medical advice 🩺
        </p>
      </div>
    </div>
  );
}
