import React, { createContext, useContext, useState, useEffect } from 'react';

import { storageGet, storageSet, storageDel } from '@/utils/storage';
import { API_BASE } from '@/constants/api';

const TOKEN_KEY  = 'auth_token';
const USER_KEY   = 'auth_user';
const EXPIRY_KEY = 'auth_expiry';

const EXPIRY_MS = 24 * 60 * 60 * 1000; // 24 horas en ms

type User = {
  users_id:     number;
  users_nombre: string;
  users_email:  string;
  [key: string]: unknown;
};

type AuthContextType = {
  user:      User | null;
  token:     string | null;
  isLoading: boolean;
  login:     (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout:    () => Promise<void>;
  apiFetch:  (endpoint: string, options?: RequestInit) => Promise<Response>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,      setUser]      = useState<User | null>(null);
  const [token,     setToken]     = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const storedToken  = await storageGet(TOKEN_KEY);
        const storedUser   = await storageGet(USER_KEY);
        const storedExpiry = await storageGet(EXPIRY_KEY);

        const isExpired = !storedExpiry || Date.now() > Number(storedExpiry);

        if (storedToken && storedUser && !isExpired) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        } else if (isExpired) {
          await clearStorage();
        }
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  async function clearStorage() {
    await storageDel(TOKEN_KEY);
    await storageDel(USER_KEY);
    await storageDel(EXPIRY_KEY);
  }

  async function login(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
    try {
      const res  = await fetch(`${API_BASE}/login.php`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ users_email: email, users_pw: password }),
      });
      const data = await res.json();

      if (!data.ok) {
        return { ok: false, error: data.error || 'Credenciales incorrectas' };
      }

      const userData  = Array.isArray(data.results) ? data.results[0] : data.results;
      const authToken = data.token ?? userData?.token ?? userData?.users_token ?? '';
      const expiresAt = Date.now() + EXPIRY_MS;

      await storageSet(TOKEN_KEY,  String(authToken));
      await storageSet(USER_KEY,   JSON.stringify(userData));
      await storageSet(EXPIRY_KEY, String(expiresAt));

      setToken(String(authToken));
      setUser(userData);

      return { ok: true };
    } catch {
      return { ok: false, error: 'Sin conexión con el servidor' };
    }
  }

  async function logout() {
    await clearStorage();
    setToken(null);
    setUser(null);
  }

  async function apiFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
    const res = await fetch(`${API_BASE}/${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'X-Auth-Token': token } : {}),
        ...(options.headers as Record<string, string> ?? {}),
      },
    });

    const clone = res.clone();
    try {
      const data = await clone.json();
      if (!data.ok && data.status === 401) {
        await logout();
      }
    } catch { /* respuesta no JSON */ }

    return res;
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, apiFetch }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
