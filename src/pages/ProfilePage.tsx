import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { analysisStorage } from '../utils/storage';
import { useNavigate } from 'react-router-dom';
import { Edit3, LogOut, ChevronRight, Shield, Bell, MessageCircle, BarChart3, Stethoscope, BookOpen, Heart, Save, X, TrendingDown, TrendingUp } from 'lucide-react';

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout, updateProfile } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name ?? '');
  const [age, setAge] = useState(String(user?.age ?? ''));
  const [weight, setWeight] = useState(String(user?.weight ?? ''));
  const [height, setHeight] = useState(String(user?.height ?? ''));
  const [phone, setPhone] = useState(user?.phone ?? '');

  const analyses = user ? analysisStorage.getAll(user.id) : [];
  const lastAnalysis = analyses[0];
  const prevAnalysis = analyses[1];

  const saveProfile = () => {
    updateProfile({
      name, phone,
      age: age ? Number(age) : undefined,
      weight: weight ? Number(weight) : undefined,
      height: height ? Number(height) : undefined,
    });
    setEditing(false);
  };

  const menuItems = [
    { icon: BarChart3, label: 'My Analysis History', count: analyses.length, to: '/results', color: 'text-pink-500' },
    { icon: Stethoscope, label: 'Doctor Appointments', to: '/doctors', color: 'text-purple-500' },
    { icon: Bell, label: 'Notifications & Reminders', to: '/notifications', color: 'text-blue-500' },
    { icon: MessageCircle, label: 'AI Chat History', to: '/chat', color: 'text-green-500' },
    { icon: BookOpen, label: 'Health Education', to: '/education', color: 'text-orange-500' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const riskColor = (score: number) => {
    if (score >= 70) return 'text-red-500';
    if (score >= 45) return 'text-orange-500';
    if (score >= 25) return 'text-yellow-500';
    return 'text-green-500';
  };

  return (
    <div className="px-4 py-5 space-y-4 pb-24">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-[#D63384] via-[#9B59B6] to-[#6F42C1] rounded-2xl p-5 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-28 h-28 bg-white/10 rounded-full -translate-y-10 translate-x-10" />
        <div className="relative z-10">
          {editing ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-bold text-base">Edit Profile</h3>
                <div className="flex gap-2">
                  <button onClick={() => setEditing(false)} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                    <X size={14} />
                  </button>
                  <button onClick={saveProfile} className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                    <Save size={14} className="text-[#D63384]" />
                  </button>
                </div>
              </div>
              {[
                { label: 'Full Name', value: name, setter: setName, type: 'text' },
                { label: 'Phone', value: phone, setter: setPhone, type: 'tel' },
                { label: 'Age', value: age, setter: setAge, type: 'number' },
                { label: 'Weight (kg)', value: weight, setter: setWeight, type: 'number' },
                { label: 'Height (cm)', value: height, setter: setHeight, type: 'number' },
              ].map(f => (
                <div key={f.label}>
                  <p className="text-[10px] text-white/70 mb-1">{f.label}</p>
                  <input
                    type={f.type}
                    value={f.value}
                    onChange={e => f.setter(e.target.value)}
                    className="w-full bg-white/20 rounded-lg px-3 py-1.5 text-sm text-white placeholder-white/50 border border-white/30 focus:border-white outline-none"
                    placeholder={f.label}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-3xl flex-shrink-0 shadow-lg">
                {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover rounded-2xl" /> : '👩'}
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-xl font-bold truncate">{user?.name}</h2>
                <p className="text-white/75 text-xs truncate">{user?.email}</p>
                {user?.phone && <p className="text-white/75 text-xs">{user.phone}</p>}
                <div className="flex flex-wrap gap-2 mt-2">
                  {user?.age && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">Age: {user.age}</span>}
                  {user?.weight && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">Weight: {user.weight}kg</span>}
                  {user?.height && <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">Height: {user.height}cm</span>}
                </div>
              </div>
              <button
                onClick={() => setEditing(true)}
                className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 hover:bg-white/30 transition-all"
              >
                <Edit3 size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Health Summary */}
      {lastAnalysis && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
          <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
            <Heart size={14} className="text-pink-500" /> Health Summary
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className={`text-2xl font-bold ${riskColor(lastAnalysis.riskScore)}`}>{lastAnalysis.riskScore}%</p>
              <p className="text-[10px] text-gray-500">PCOS Risk</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-800">{analyses.length}</p>
              <p className="text-[10px] text-gray-500">Assessments</p>
            </div>
            <div className="text-center">
              {prevAnalysis ? (
                <>
                  <div className={`flex items-center justify-center gap-0.5 ${lastAnalysis.riskScore < prevAnalysis.riskScore ? 'text-green-500' : 'text-red-500'}`}>
                    {lastAnalysis.riskScore < prevAnalysis.riskScore ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                    <p className="text-xl font-bold">{Math.abs(lastAnalysis.riskScore - prevAnalysis.riskScore)}%</p>
                  </div>
                  <p className="text-[10px] text-gray-500">{lastAnalysis.riskScore < prevAnalysis.riskScore ? 'Improved' : 'Changed'}</p>
                </>
              ) : (
                <>
                  <p className="text-xl font-bold text-gray-400">—</p>
                  <p className="text-[10px] text-gray-500">No change</p>
                </>
              )}
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-100">
            <p className="text-xs text-gray-500">Last assessment: <span className="font-semibold text-gray-700">{new Date(lastAnalysis.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span></p>
            <p className="text-xs text-gray-500 mt-0.5">Diagnosis: <span className={`font-semibold ${riskColor(lastAnalysis.riskScore)}`}>{lastAnalysis.riskLevel}</span></p>
          </div>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        {[
          { icon: '🩸', label: 'Assessments Done', value: analyses.length },
          { icon: '📅', label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : '—' },
        ].map(s => (
          <div key={s.label} className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 text-center">
            <div className="text-2xl mb-1">{s.icon}</div>
            <p className="text-lg font-bold text-gray-800">{s.value}</p>
            <p className="text-[10px] text-gray-500">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Menu */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {menuItems.map((item, i) => (
          <button
            key={item.label}
            onClick={() => navigate(item.to)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 active:bg-gray-100 transition-all ${i < menuItems.length - 1 ? 'border-b border-gray-100' : ''}`}
          >
            <div className={`w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center ${item.color}`}>
              <item.icon size={18} />
            </div>
            <span className="flex-1 text-sm font-medium text-gray-700 text-left">{item.label}</span>
            {item.count !== undefined && (
              <span className="text-xs bg-pink-100 text-pink-600 font-semibold px-2 py-0.5 rounded-full">{item.count}</span>
            )}
            <ChevronRight size={16} className="text-gray-400" />
          </button>
        ))}
      </div>

      {/* Privacy */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center gap-2 mb-1">
          <Shield size={14} className="text-green-500" />
          <p className="text-sm font-semibold text-gray-700">Your Privacy</p>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed">
          All your health data is stored locally on your device. We never share your personal health information with third parties. Ova AI is a screening tool — always consult a qualified doctor for medical decisions.
        </p>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full py-3.5 rounded-2xl border-2 border-red-200 text-red-500 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-red-50 active:scale-95 transition-all"
      >
        <LogOut size={16} /> Sign Out
      </button>
    </div>
  );
}
