import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, User, Heart, AlertCircle, CheckCircle } from 'lucide-react';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName]         = useState('');
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [loading, setLoading]   = useState(false);

  const switchMode = (m: 'login' | 'register') => {
    setMode(m);
    setError('');
    setSuccess('');
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPass('');
  };

  const validate = (): string | null => {
    if (!email.trim()) return 'Email address is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) return 'Please enter a valid email address';
    if (!password) return 'Password is required';
    if (password.length < 6) return 'Password must be at least 6 characters';

    if (mode === 'register') {
      if (!name.trim()) return 'Full name is required';
      if (name.trim().length < 2) return 'Please enter your full name';
      if (confirmPass !== password) return 'Passwords do not match';
    }
    return null;
  };

  const submit = async () => {
    setError('');
    setSuccess('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    let res: { ok: boolean; error?: string };

    if (mode === 'login') {
      res = await login(email.trim(), password);
    } else {
      res = await register(name.trim(), email.trim(), password);
    }

    setLoading(false);

    if (!res.ok) {
      setError(res.error ?? 'Something went wrong. Please try again.');
    } else if (mode === 'register') {
      setSuccess('Account created successfully! Redirecting...');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') submit();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#D63384] via-[#9B59B6] to-[#6F42C1] flex flex-col">
      {/* Top Brand */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-10 pb-4">
        <div className="mb-6 flex flex-col items-center animate-fade-in">
          <div className="w-20 h-20 rounded-full bg-white/20 flex items-center justify-center text-4xl mb-3 shadow-2xl border-2 border-white/30">
            🩺
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">Ova AI</h1>
          <p className="text-white/80 text-sm mt-1">Early Detection, Better Protection</p>
          <div className="flex items-center gap-1.5 mt-2">
            <Heart size={12} className="text-pink-200 fill-pink-200" />
            <span className="text-xs text-white/70">WHO & IPHS Standard Screening</span>
            <Heart size={12} className="text-pink-200 fill-pink-200" />
          </div>
          <div className="flex gap-2 mt-3">
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-white">🟠 PCOD</span>
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-white">🔴 PCOS</span>
            <span className="text-xs bg-white/20 px-2 py-1 rounded-full text-white">🤖 AI Powered</span>
          </div>
        </div>

        {/* Card */}
        <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 animate-slide-up">
          {/* Tabs */}
          <div className="flex bg-gray-100 rounded-2xl p-1 mb-5">
            {(['login', 'register'] as const).map(m => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all duration-200 ${
                  mode === m ? 'bg-white text-[#D63384] shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {m === 'login' ? '🔑 Sign In' : '✨ Sign Up'}
              </button>
            ))}
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2">
              <AlertCircle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-red-700 font-medium">{error}</p>
            </div>
          )}

          {/* Success Banner */}
          {success && (
            <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-start gap-2">
              <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-green-700 font-medium">{success}</p>
            </div>
          )}

          <div className="space-y-3.5" onKeyDown={handleKeyDown}>
            {mode === 'register' && (
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-[#D63384] focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                  autoComplete="name"
                />
              </div>
            )}

            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-[#D63384] focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                autoCapitalize="none"
                autoComplete="email"
              />
            </div>

            <div className="relative">
              <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Password (min 6 characters)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full pl-10 pr-11 py-3 rounded-xl border border-gray-200 text-sm focus:border-[#D63384] focus:ring-2 focus:ring-pink-100 outline-none transition-all"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {mode === 'register' && (
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  placeholder="Confirm Password"
                  value={confirmPass}
                  onChange={e => setConfirmPass(e.target.value)}
                  className={`w-full pl-10 pr-11 py-3 rounded-xl border text-sm focus:ring-2 outline-none transition-all ${
                    confirmPass && confirmPass !== password
                      ? 'border-red-300 focus:ring-red-100'
                      : confirmPass && confirmPass === password
                      ? 'border-green-300 focus:ring-green-100'
                      : 'border-gray-200 focus:border-[#D63384] focus:ring-pink-100'
                  }`}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
                {confirmPass && confirmPass !== password && (
                  <p className="text-xs text-red-500 mt-1 ml-1">Passwords do not match</p>
                )}
                {confirmPass && confirmPass === password && (
                  <p className="text-xs text-green-600 mt-1 ml-1">✓ Passwords match</p>
                )}
              </div>
            )}

            <button
              onClick={submit}
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white font-bold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {mode === 'login' ? 'Signing In...' : 'Creating Account...'}
                </>
              ) : (
                mode === 'login' ? '🔑 Sign In to Ova AI' : '✨ Create My Account'
              )}
            </button>
          </div>

          {/* Switch mode hint */}
          <div className="mt-4 text-center">
            {mode === 'login' ? (
              <p className="text-xs text-gray-500">
                Don't have an account?{' '}
                <button onClick={() => switchMode('register')} className="text-[#D63384] font-semibold hover:underline">
                  Sign Up Free
                </button>
              </p>
            ) : (
              <p className="text-xs text-gray-500">
                Already have an account?{' '}
                <button onClick={() => switchMode('login')} className="text-[#D63384] font-semibold hover:underline">
                  Sign In
                </button>
              </p>
            )}
          </div>

          {/* Disclaimer */}
          <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
            <p className="text-xs text-blue-700 text-center leading-relaxed">
              🔒 Your data is stored securely on your device only. Ova AI follows{' '}
              <strong>WHO & IPHS</strong> guidelines for women's reproductive health screening.
            </p>
          </div>
        </div>

        {/* Features preview */}
        <div className="mt-5 grid grid-cols-3 gap-2 w-full max-w-sm">
          {[
            { icon: '🩸', text: 'Blood Report Analysis' },
            { icon: '🔬', text: 'Ultrasound Review' },
            { icon: '🤖', text: 'AI Risk Assessment' },
          ].map(f => (
            <div key={f.text} className="bg-white/15 rounded-2xl p-2.5 text-center">
              <div className="text-xl mb-1">{f.icon}</div>
              <p className="text-white text-xs font-medium leading-tight">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
