// ============================================
// Ova AI – Local Storage Backend
// Persistent storage using localStorage
// WHO & IPHS compliant data structures
// ============================================

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string; // stored directly (no backend, so we store it here)
  phone?: string;
  age?: number;
  weight?: number;
  height?: number;
  avatar?: string;
  createdAt: string;
}

export interface AnalysisRecord {
  id: string;
  userId: string;
  date: string;
  riskScore: number;
  riskLevel: string;
  diagnosis: string;
  phenotype: string;
  bloodValues: Record<string, number>;
  symptoms: Record<string, boolean>;
  recommendations: Record<string, string[]>;
}

export interface PeriodLog {
  id: string;
  userId: string;
  startDate: string;
  endDate?: string;
  notes?: string;
  symptoms?: string[];
}

export interface Reminder {
  id: string;
  userId: string;
  title: string;
  description: string;
  time: string;
  days: number[];
  enabled: boolean;
  type: 'medication' | 'exercise' | 'appointment' | 'period' | 'custom';
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'reminder';
  read: boolean;
  createdAt: string;
}

export interface Appointment {
  id: string;
  userId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  location: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

// ── helpers ──────────────────────────────────────────────────────
function get<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch { return null; }
}
function set<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage error:', e);
  }
}
function uid(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ── AUTH ─────────────────────────────────────────────────────────
// Users are stored with their password embedded in the user object
// to avoid the split-storage bug where passwords were in a separate key
export const authStorage = {
  getUsers: (): User[] => get<User[]>('ova_users_v2') ?? [],
  saveUsers: (u: User[]) => set('ova_users_v2', u),

  // Current session - just stores the userId, not the full user
  getCurrentUserId: (): string | null => get<string>('ova_session_uid'),
  setCurrentUserId: (id: string | null) => {
    if (id) set('ova_session_uid', id);
    else localStorage.removeItem('ova_session_uid');
  },

  getCurrentUser: (): User | null => {
    const uid = authStorage.getCurrentUserId();
    if (!uid) return null;
    const users = authStorage.getUsers();
    return users.find(u => u.id === uid) ?? null;
  },

  register: (name: string, email: string, password: string): { ok: boolean; user?: User; error?: string } => {
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = name.trim();
    if (!trimmedEmail || !password || !trimmedName) {
      return { ok: false, error: 'All fields are required' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters' };
    }
    const users = authStorage.getUsers();
    if (users.find(u => u.email === trimmedEmail)) {
      return { ok: false, error: 'This email is already registered. Please sign in.' };
    }
    const newUser: User = {
      id: uid(),
      name: trimmedName,
      email: trimmedEmail,
      passwordHash: password, // in production this would be hashed
      createdAt: new Date().toISOString(),
    };
    authStorage.saveUsers([...users, newUser]);
    authStorage.setCurrentUserId(newUser.id);

    // Seed welcome notifications
    notificationStorage.add(newUser.id, {
      title: '🎉 Welcome to Ova AI!',
      message: 'Your account has been created. Start by entering your symptoms or blood report for PCOD/PCOS assessment.',
      type: 'success',
    });
    notificationStorage.add(newUser.id, {
      title: '💊 Daily Health Tip',
      message: 'Drinking 8–10 glasses of water daily can help manage both PCOD and PCOS symptoms.',
      type: 'info',
    });
    notificationStorage.add(newUser.id, {
      title: '🏥 WHO Recommendation',
      message: 'Regular gynecologist check-ups every 6 months are recommended for women aged 15–45.',
      type: 'info',
    });

    // Return user without passwordHash for security
    const { passwordHash: _ph, ...safeUser } = newUser;
    return { ok: true, user: { ...safeUser, passwordHash: '' } };
  },

  login: (email: string, password: string): { ok: boolean; user?: User; error?: string } => {
    const trimmedEmail = email.trim().toLowerCase();
    const users = authStorage.getUsers();
    
    if (users.length === 0) {
      return { ok: false, error: 'No account found. Please create an account first.' };
    }

    const user = users.find(u => u.email === trimmedEmail);
    if (!user) {
      return { ok: false, error: 'No account found with this email. Please sign up first.' };
    }

    if (user.passwordHash !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }

    authStorage.setCurrentUserId(user.id);
    const { passwordHash: _ph, ...safeUser } = user;
    return { ok: true, user: { ...safeUser, passwordHash: '' } };
  },

  logout: () => {
    authStorage.setCurrentUserId(null);
  },

  updateProfile: (userId: string, updates: Partial<User>): User | null => {
    const users = authStorage.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return null;
    const updated = { ...users[idx], ...updates };
    users[idx] = updated;
    authStorage.saveUsers(users);
    const { passwordHash: _ph, ...safeUser } = updated;
    return { ...safeUser, passwordHash: '' };
  },
};

// ── ANALYSIS RECORDS ─────────────────────────────────────────────
export const analysisStorage = {
  getAll: (userId: string): AnalysisRecord[] =>
    (get<AnalysisRecord[]>('ova_analyses') ?? []).filter(a => a.userId === userId),

  save: (record: Omit<AnalysisRecord, 'id'>): AnalysisRecord => {
    const all = get<AnalysisRecord[]>('ova_analyses') ?? [];
    const newRecord = { ...record, id: uid() };
    set('ova_analyses', [newRecord, ...all]);
    return newRecord;
  },

  delete: (id: string) => {
    const all = get<AnalysisRecord[]>('ova_analyses') ?? [];
    set('ova_analyses', all.filter(a => a.id !== id));
  },
};

// ── PERIOD LOGS ──────────────────────────────────────────────────
export const periodStorage = {
  getAll: (userId: string): PeriodLog[] =>
    (get<PeriodLog[]>('ova_periods') ?? []).filter(p => p.userId === userId),

  add: (userId: string, data: Omit<PeriodLog, 'id' | 'userId'>): PeriodLog => {
    const all = get<PeriodLog[]>('ova_periods') ?? [];
    const rec: PeriodLog = { ...data, id: uid(), userId };
    set('ova_periods', [rec, ...all]);
    return rec;
  },

  delete: (id: string) => {
    const all = get<PeriodLog[]>('ova_periods') ?? [];
    set('ova_periods', all.filter(p => p.id !== id));
  },
};

// ── REMINDERS ────────────────────────────────────────────────────
export const reminderStorage = {
  getAll: (userId: string): Reminder[] =>
    (get<Reminder[]>('ova_reminders') ?? []).filter(r => r.userId === userId),

  add: (userId: string, data: Omit<Reminder, 'id' | 'userId' | 'createdAt'>): Reminder => {
    const all = get<Reminder[]>('ova_reminders') ?? [];
    const rec: Reminder = { ...data, id: uid(), userId, createdAt: new Date().toISOString() };
    set('ova_reminders', [rec, ...all]);
    return rec;
  },

  update: (id: string, updates: Partial<Reminder>) => {
    const all = get<Reminder[]>('ova_reminders') ?? [];
    set('ova_reminders', all.map(r => r.id === id ? { ...r, ...updates } : r));
  },

  delete: (id: string) => {
    const all = get<Reminder[]>('ova_reminders') ?? [];
    set('ova_reminders', all.filter(r => r.id !== id));
  },

  seedDefaults: (userId: string) => {
    const existing = reminderStorage.getAll(userId);
    if (existing.length > 0) return;
    const defaults: Omit<Reminder, 'id' | 'userId' | 'createdAt'>[] = [
      { title: 'Morning Medication', description: 'Take your prescribed medications as directed by your doctor', time: '08:00', days: [1,2,3,4,5], enabled: true, type: 'medication' },
      { title: 'Evening Walk', description: '30 minutes moderate exercise (WHO recommendation)', time: '18:00', days: [1,3,5], enabled: true, type: 'exercise' },
      { title: 'Period Tracker', description: 'Log your menstrual cycle for accurate PCOD/PCOS tracking', time: '09:00', days: [0,6], enabled: true, type: 'period' },
    ];
    defaults.forEach(d => reminderStorage.add(userId, d));
  },
};

// ── NOTIFICATIONS ────────────────────────────────────────────────
export const notificationStorage = {
  getAll: (userId: string): Notification[] =>
    (get<Notification[]>('ova_notifications') ?? [])
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),

  add: (userId: string, data: Omit<Notification, 'id' | 'userId' | 'read' | 'createdAt'>): Notification => {
    const all = get<Notification[]>('ova_notifications') ?? [];
    const rec: Notification = { ...data, id: uid(), userId, read: false, createdAt: new Date().toISOString() };
    set('ova_notifications', [rec, ...all]);
    return rec;
  },

  markRead: (id: string) => {
    const all = get<Notification[]>('ova_notifications') ?? [];
    set('ova_notifications', all.map(n => n.id === id ? { ...n, read: true } : n));
  },

  markAllRead: (userId: string) => {
    const all = get<Notification[]>('ova_notifications') ?? [];
    set('ova_notifications', all.map(n => n.userId === userId ? { ...n, read: true } : n));
  },

  delete: (id: string) => {
    const all = get<Notification[]>('ova_notifications') ?? [];
    set('ova_notifications', all.filter(n => n.id !== id));
  },

  unreadCount: (userId: string): number =>
    (get<Notification[]>('ova_notifications') ?? []).filter(n => n.userId === userId && !n.read).length,
};

// ── APPOINTMENTS ─────────────────────────────────────────────────
export const appointmentStorage = {
  getAll: (userId: string): Appointment[] =>
    (get<Appointment[]>('ova_appointments') ?? [])
      .filter(a => a.userId === userId)
      .sort((a, b) => b.date.localeCompare(a.date)),

  add: (userId: string, data: Omit<Appointment, 'id' | 'userId' | 'createdAt'>): Appointment => {
    const all = get<Appointment[]>('ova_appointments') ?? [];
    const rec: Appointment = { ...data, id: uid(), userId, createdAt: new Date().toISOString() };
    set('ova_appointments', [rec, ...all]);
    return rec;
  },

  update: (id: string, updates: Partial<Appointment>) => {
    const all = get<Appointment[]>('ova_appointments') ?? [];
    set('ova_appointments', all.map(a => a.id === id ? { ...a, ...updates } : a));
  },

  delete: (id: string) => {
    const all = get<Appointment[]>('ova_appointments') ?? [];
    set('ova_appointments', all.filter(a => a.id !== id));
  },
};

// ── CHAT HISTORY ─────────────────────────────────────────────────
export const chatStorage = {
  getHistory: (userId: string): ChatMessage[] =>
    get<ChatMessage[]>(`ova_chat_${userId}`) ?? [],

  save: (userId: string, messages: ChatMessage[]) =>
    set(`ova_chat_${userId}`, messages.slice(-100)),

  clear: (userId: string) =>
    localStorage.removeItem(`ova_chat_${userId}`),
};
