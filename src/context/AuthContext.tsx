import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authStorage, reminderStorage, notificationStorage } from '../utils/storage';
import type { User } from '../utils/storage';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  unreadCount: number;
  refreshUnread: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnread = useCallback(() => {
    if (user) setUnreadCount(notificationStorage.unreadCount(user.id));
  }, [user]);

  // On mount — restore session from localStorage
  useEffect(() => {
    try {
      const stored = authStorage.getCurrentUser();
      if (stored) {
        setUser(stored);
        setUnreadCount(notificationStorage.unreadCount(stored.id));
      }
    } catch (e) {
      console.error('Session restore error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      const interval = setInterval(refreshUnread, 5000);
      return () => clearInterval(interval);
    }
  }, [user, refreshUnread]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const result = authStorage.login(email.trim(), password);
      if (result.ok && result.user) {
        setUser(result.user);
        reminderStorage.seedDefaults(result.user.id);
        setUnreadCount(notificationStorage.unreadCount(result.user.id));
        return { ok: true };
      }
      return { ok: false, error: result.error ?? 'Login failed' };
    } catch (e) {
      return { ok: false, error: 'An unexpected error occurred' };
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const result = authStorage.register(name.trim(), email.trim(), password);
      if (result.ok && result.user) {
        setUser(result.user);
        reminderStorage.seedDefaults(result.user.id);
        setUnreadCount(notificationStorage.unreadCount(result.user.id));
        return { ok: true };
      }
      return { ok: false, error: result.error ?? 'Registration failed' };
    } catch (e) {
      return { ok: false, error: 'An unexpected error occurred' };
    }
  }, []);

  const logout = useCallback(() => {
    authStorage.logout();
    setUser(null);
    setUnreadCount(0);
  }, []);

  const updateProfile = useCallback((updates: Partial<User>) => {
    if (!user) return;
    const updated = authStorage.updateProfile(user.id, updates);
    if (updated) setUser(updated);
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateProfile, unreadCount, refreshUnread }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
}
