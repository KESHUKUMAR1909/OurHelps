import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { BootstrapData, DashboardPayload, DbUser, Language, ThemeMode } from '../types';

const TOKEN_STORAGE_KEY = 'ourhelps_auth_token';

interface SignupInput {
  name: string;
  email: string;
  phone?: string;
  city?: string;
  password: string;
  accountType?: 'customer' | 'professional';
}

interface LoginInput {
  identifier: string;
  password: string;
}

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  currentPath: string;
  navigate: (path: string) => void;
  bootstrap: BootstrapData | null;
  loadingBootstrap: boolean;
  bootstrapError: string | null;
  refreshBootstrap: () => Promise<void>;
  authUser: DbUser | null;
  authLoading: boolean;
  dashboard: DashboardPayload | null;
  refreshDashboard: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  setSessionToken: (token: string, user?: DbUser) => Promise<void>;
  loginWithCredentials: (input: LoginInput) => Promise<{ ok: boolean; error?: string; user?: DbUser }>;
  signupWithCredentials: (input: SignupInput) => Promise<{ ok: boolean; error?: string; user?: DbUser }>;
  logout: () => Promise<void>;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  favoriteIds: Set<number>;
  toggleFavorite: (professionalId: number) => Promise<void>;
  toast: { message: string; type: 'success' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'error') => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('ourhelps_lang');
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });

  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('ourhelps_theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch {
      // ignore
    }
    return 'light';
  });

  const [selectedCity, setSelectedCityState] = useState<string>(() => {
    try {
      return localStorage.getItem('ourhelps_city') || '';
    } catch {
      return '';
    }
  });

  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname + window.location.search;
  });

  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [authUser, setAuthUser] = useState<DbUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ourhelps_theme', theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      localStorage.setItem('ourhelps_lang', nextLang);
    } catch {
      // ignore
    }
  }, []);

  const setSelectedCity = useCallback((city: string) => {
    setSelectedCityState(city);
    try {
      localStorage.setItem('ourhelps_city', city);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const navigate = useCallback((path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handlePop = () => {
      setCurrentPath(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      setLoadingBootstrap(true);
      setBootstrapError(null);
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const data = (await res.json()) as BootstrapData;
        setBootstrap(data);
        setBootstrapError(null);
      } else {
        let msg = `Backend returned HTTP ${res.status}`;
        try {
          const errJson = await res.json();
          if (errJson?.error) msg = String(errJson.error);
        } catch {
          // ignore
        }
        setBootstrapError(msg);
      }
    } catch (error) {
      console.error('Bootstrap load error:', error);
      setBootstrapError(
        error instanceof Error ? error.message : 'Unable to connect to the backend API.'
      );
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    try {
      return localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
      return null;
    }
  }, []);

  const refreshDashboard = useCallback(async (explicitToken?: string) => {
    let token = explicitToken;
    if (!token) {
      try {
        token = localStorage.getItem(TOKEN_STORAGE_KEY) || undefined;
      } catch {
        token = undefined;
      }
    }

    try {
      const res = await fetch('/api/me', {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = (await res.json()) as DashboardPayload;
        setDashboard(data);
        setAuthUser(data.user);
      } else if (res.status === 401 || res.status === 403) {
        setDashboard(null);
        setAuthUser(null);
        try {
          localStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch {
          // ignore
        }
      } else {
        setDashboard(null);
      }
    } catch (error) {
      console.error('Failed to sync dashboard:', error);
      setDashboard(null);
      setAuthUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDashboard();
  }, [refreshDashboard]);

  const setSessionToken = useCallback(
    async (token: string, user?: DbUser) => {
      try {
        localStorage.setItem(TOKEN_STORAGE_KEY, token);
      } catch {
        // ignore
      }
      if (user) {
        setAuthUser(user);
      }
      await refreshDashboard(token);
    },
    [refreshDashboard]
  );

  const loginWithCredentials = useCallback(
    async (input: LoginInput) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(input),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Login failed' };
        }
        await setSessionToken(data.token, data.user);
        showToast(lang === 'hi' ? 'सफलतापूर्वक लॉगिन हो गया' : 'Signed in successfully');
        return { ok: true, user: data.user as DbUser };
      } catch {
        return { ok: false, error: 'Network error while signing in.' };
      }
    },
    [lang, setSessionToken, showToast]
  );

  const signupWithCredentials = useCallback(
    async (input: SignupInput) => {
      try {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...input, preferredLanguage: lang }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Sign up failed' };
        }
        await setSessionToken(data.token, data.user);
        showToast(lang === 'hi' ? 'खाता सफलतापूर्वक बन गया' : 'Account created successfully!');
        return { ok: true, user: data.user as DbUser };
      } catch {
        return { ok: false, error: 'Network error while creating account.' };
      }
    },
    [lang, setSessionToken, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    try {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    } catch {
      // ignore
    }
    setAuthUser(null);
    setDashboard(null);
    showToast(lang === 'hi' ? 'लॉगआउट हो गया' : 'Signed out');
    navigate('/');
  }, [lang, navigate, showToast]);

  const favoriteIds = new Set<number>(dashboard?.favorites.map((f) => f.id) || []);

  const toggleFavorite = useCallback(
    async (professionalId: number) => {
      const token = await getIdToken();
      if (!authUser && !token) {
        showToast(
          lang === 'hi'
            ? 'प्रोफेशनल को सहेजने के लिए पहले लॉगिन करें।'
            : 'Please sign in to save favourite professionals.',
          'error'
        );
        navigate('/login');
        return;
      }
      try {
        const res = await fetch(`/api/favorites/${professionalId}`, {
          method: 'POST',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const data = await res.json();
          await refreshDashboard();
          showToast(
            data.saved
              ? lang === 'hi'
                ? 'पसंदीदा सूची में सहेजा गया'
                : 'Saved to favourites'
              : lang === 'hi'
                ? 'पसंदीदा सूची से हटाया गया'
                : 'Removed from favourites'
          );
        } else if (res.status === 401) {
          navigate('/login');
        }
      } catch {
        showToast('Could not update favourites.', 'error');
      }
    },
    [authUser, getIdToken, lang, navigate, refreshDashboard, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        lang,
        setLang,
        theme,
        toggleTheme,
        currentPath,
        navigate,
        bootstrap,
        loadingBootstrap,
        bootstrapError,
        refreshBootstrap,
        authUser,
        authLoading,
        dashboard,
        refreshDashboard,
        getIdToken,
        setSessionToken,
        loginWithCredentials,
        signupWithCredentials,
        logout,
        selectedCity,
        setSelectedCity,
        favoriteIds,
        toggleFavorite,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
