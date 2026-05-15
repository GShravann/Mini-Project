import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { notificationStorage, reminderStorage } from '../utils/storage';
import type { Notification, Reminder } from '../utils/storage';
import { BellOff, CheckCheck, Trash2, Plus, X, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const REMINDER_TYPES = [
  { value: 'medication', label: '💊 Medication', color: 'from-pink-500 to-rose-500' },
  { value: 'exercise',   label: '🏃 Exercise',   color: 'from-green-500 to-emerald-500' },
  { value: 'appointment',label: '🏥 Appointment', color: 'from-blue-500 to-indigo-500' },
  { value: 'period',     label: '📅 Period',      color: 'from-red-400 to-pink-500' },
  { value: 'custom',     label: '⭐ Custom',      color: 'from-purple-500 to-violet-500' },
];

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function typeColor(type: Notification['type']) {
  switch (type) {
    case 'success': return 'bg-green-100 text-green-700';
    case 'warning': return 'bg-orange-100 text-orange-700';
    case 'info':    return 'bg-blue-100 text-blue-700';
    default:        return 'bg-purple-100 text-purple-700';
  }
}
function typeIcon(type: Notification['type']) {
  switch (type) {
    case 'success': return '✅';
    case 'warning': return '⚠️';
    case 'info':    return 'ℹ️';
    default:        return '🔔';
  }
}

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1)  return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationsPage() {
  const navigate = useNavigate();
  const { user, refreshUnread } = useAuth();
  const [tab, setTab] = useState<'notifs' | 'reminders'>('notifs');
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showAdd, setShowAdd] = useState(false);

  // New reminder form
  const [rTitle, setRTitle] = useState('');
  const [rDesc, setRDesc] = useState('');
  const [rTime, setRTime] = useState('08:00');
  const [rDays, setRDays] = useState<number[]>([1,2,3,4,5]);
  const [rType, setRType] = useState<Reminder['type']>('medication');

  useEffect(() => {
    if (!user) return;
    setNotifs(notificationStorage.getAll(user.id));
    setReminders(reminderStorage.getAll(user.id));
    notificationStorage.markAllRead(user.id);
    refreshUnread();
  }, [user, refreshUnread]);

  const deleteNotif = (id: string) => {
    notificationStorage.delete(id);
    setNotifs(notifs.filter(n => n.id !== id));
  };

  const toggleReminder = (id: string, enabled: boolean) => {
    reminderStorage.update(id, { enabled: !enabled });
    setReminders(reminders.map(r => r.id === id ? { ...r, enabled: !enabled } : r));
  };

  const deleteReminder = (id: string) => {
    reminderStorage.delete(id);
    setReminders(reminders.filter(r => r.id !== id));
  };

  const addReminder = () => {
    if (!user || !rTitle) return;
    const rec = reminderStorage.add(user.id, {
      title: rTitle, description: rDesc, time: rTime,
      days: rDays, type: rType, enabled: true,
    });
    setReminders([...reminders, rec]);
    setRTitle(''); setRDesc(''); setRTime('08:00'); setRDays([1,2,3,4,5]);
    setShowAdd(false);
  };

  const toggleDay = (d: number) => {
    setRDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);
  };

  return (
    <div className="px-4 py-5 space-y-4">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#6F42C1] to-[#D63384] rounded-2xl p-4 text-white flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold mb-0.5">🔔 Notifications & Reminders</h2>
          <p className="text-xs text-white/80">{notifs.filter(n => !n.read).length} unread notifications</p>
        </div>
        <button onClick={() => navigate(-1)} className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <X size={16} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-100 rounded-2xl p-1">
        {(['notifs', 'reminders'] as const).map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2 text-xs font-semibold rounded-xl transition-all ${
              tab === t ? 'bg-white text-[#D63384] shadow-sm' : 'text-gray-500'
            }`}
          >
            {t === 'notifs' ? `🔔 Notifications (${notifs.length})` : `⏰ Reminders (${reminders.length})`}
          </button>
        ))}
      </div>

      {/* Notifications */}
      {tab === 'notifs' && (
        <div className="space-y-2.5">
          {notifs.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <BellOff size={40} className="mx-auto text-gray-300 mb-3" />
              <p className="font-semibold text-gray-600">No notifications yet</p>
              <p className="text-xs text-gray-400 mt-1">Notifications will appear here</p>
            </div>
          ) : (
            <>
              <button
                onClick={() => { notificationStorage.markAllRead(user!.id); setNotifs(notificationStorage.getAll(user!.id)); }}
                className="flex items-center gap-1.5 text-xs text-[#D63384] font-semibold ml-auto"
              >
                <CheckCheck size={14} /> Mark all read
              </button>
              {notifs.map(n => (
                <div key={n.id} className={`bg-white rounded-2xl p-3.5 shadow-sm border flex gap-3 ${!n.read ? 'border-pink-100' : 'border-gray-100'}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${typeColor(n.type)}`}>
                    {typeIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className={`text-sm font-semibold ${!n.read ? 'text-gray-800' : 'text-gray-600'}`}>{n.title}</p>
                      <button onClick={() => deleteNotif(n.id)} className="flex-shrink-0 text-gray-300 hover:text-red-400">
                        <X size={14} />
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-gray-400 mt-1">{timeAgo(n.createdAt)}</p>
                  </div>
                  {!n.read && <div className="w-2 h-2 rounded-full bg-[#D63384] flex-shrink-0 mt-1.5" />}
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* Reminders */}
      {tab === 'reminders' && (
        <div className="space-y-3">
          <button
            onClick={() => setShowAdd(true)}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-pink-200 text-[#D63384] text-sm font-semibold flex items-center justify-center gap-2 hover:bg-pink-50 transition-all"
          >
            <Plus size={16} /> Add New Reminder
          </button>

          {reminders.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm">
              <Clock size={40} className="mx-auto text-gray-300 mb-3" />
              <p className="font-semibold text-gray-600">No reminders set</p>
              <p className="text-xs text-gray-400 mt-1">Create reminders for medications, exercise & more</p>
            </div>
          ) : reminders.map(r => {
            const typeInfo = REMINDER_TYPES.find(t => t.value === r.type);
            return (
              <div key={r.id} className={`bg-white rounded-2xl p-4 shadow-sm border transition-all ${r.enabled ? 'border-gray-100' : 'border-gray-50 opacity-60'}`}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${typeInfo?.color} flex items-center justify-center text-base`}>
                      {typeInfo?.label.split(' ')[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-sm text-gray-800">{r.title}</p>
                      {r.description && <p className="text-xs text-gray-500">{r.description}</p>}
                    </div>
                  </div>
                  <button
                    onClick={() => toggleReminder(r.id, r.enabled)}
                    className={`relative w-10 h-6 rounded-full transition-colors ${r.enabled ? 'bg-[#D63384]' : 'bg-gray-200'}`}
                  >
                    <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${r.enabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock size={11} className="text-pink-400" />
                      <span className="font-semibold text-gray-700">{r.time}</span>
                    </div>
                    <div className="flex gap-1">
                      {DAYS.map((d, i) => (
                        <span key={d} className={`text-[9px] font-semibold px-1 py-0.5 rounded ${
                          r.days.includes(i) ? 'bg-pink-100 text-pink-600' : 'text-gray-300'
                        }`}>{d[0]}</span>
                      ))}
                    </div>
                  </div>
                  <button onClick={() => deleteReminder(r.id)} className="text-gray-300 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Reminder Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/50">
          <div className="bg-white rounded-t-3xl w-full max-w-lg p-5 pb-8 animate-slide-up space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-gray-800">Add Reminder</h3>
              <button onClick={() => setShowAdd(false)}><X size={20} className="text-gray-500" /></button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {REMINDER_TYPES.map(t => (
                <button
                  key={t.value}
                  onClick={() => setRType(t.value as Reminder['type'])}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    rType === t.value ? 'border-[#D63384] bg-pink-50 text-[#D63384]' : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="Reminder title *"
              value={rTitle}
              onChange={e => setRTitle(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#D63384] transition-all"
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={rDesc}
              onChange={e => setRDesc(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#D63384] transition-all"
            />

            <div>
              <p className="text-xs font-semibold text-gray-600 mb-2">Time</p>
              <input
                type="time"
                value={rTime}
                onChange={e => setRTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:border-[#D63384] transition-all"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-gray-600 mb-2">Repeat Days</p>
              <div className="flex gap-2">
                {DAYS.map((d, i) => (
                  <button
                    key={d}
                    onClick={() => toggleDay(i)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      rDays.includes(i) ? 'bg-[#D63384] text-white' : 'bg-gray-100 text-gray-500'
                    }`}
                  >
                    {d[0]}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={addReminder}
              disabled={!rTitle}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D63384] to-[#6F42C1] text-white font-semibold text-sm disabled:opacity-50 active:scale-98 transition-all"
            >
              ✅ Save Reminder
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
