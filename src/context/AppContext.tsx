import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { BootstrapData, DashboardPayload, Language, ThemeMode } from '../types';

interface AppContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  currentPath: string;
  navigate: (path: string) => void;
  bootstrap: BootstrapData | null;
  loadingBootstrap: boolean;
  refreshBootstrap: () => Promise<void>;
  firebaseUser: User | null;
  authLoading: boolean;
  dashboard: DashboardPayload | null;
  refreshDashboard: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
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

  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname + window.location.search;
  });

  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [loadingBootstrap, setLoadingBootstrap] = useState(true);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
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
      const res = await fetch('/api/bootstrap');
      if (res.ok) {
        const data = (await res.json()) as BootstrapData;
        setBootstrap(data);
      }
    } catch (error) {
      console.error('Bootstrap load error:', error);
    } finally {
      setLoadingBootstrap(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  }, []);

  const refreshDashboard = useCallback(async () => {
    if (!auth.currentUser) {
      setDashboard(null);
      return;
    }
    try {
      const token = await auth.currentUser.getIdToken();
      const res = await fetch('/api/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as DashboardPayload;
        setDashboard(data);
      }
    } catch (error) {
      console.error('Failed to sync dashboard:', error);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);
      if (user) {
        await refreshDashboard();
      } else {
        setDashboard(null);
      }
    });
    return () => unsub();
  }, [refreshDashboard]);

  const loginWithGoogle = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleAuthProvider);
      await refreshDashboard();
      showToast(lang === 'hi' ? 'सफलतापूर्वक लॉगिन हो गया' : 'Signed in successfully');
    } catch (error) {
      console.error('Google Sign-In failed:', error);
      showToast(
        lang === 'hi' ? 'लॉगिन नहीं हो सका। कृपया पुनः प्रयास करें।' : 'Sign-in failed. Please allow popups and retry.',
        'error'
      );
    }
  }, [lang, refreshDashboard, showToast]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setDashboard(null);
    showToast(lang === 'hi' ? 'लॉगआउट हो गया' : 'Signed out');
    navigate('/');
  }, [lang, navigate, showToast]);

  const favoriteIds = new Set<number>(
    dashboard?.favorites.map((f) => f.id) || []
  );

  const toggleFavorite = useCallback(
    async (professionalId: number) => {
      if (!auth.currentUser) {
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
        const token = await auth.currentUser.getIdToken();
        const res = await fetch(`/api/favorites/${professionalId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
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
        }
      } catch {
        showToast('Could not update favourites.', 'error');
      }
    },
    [lang, navigate, refreshDashboard, showToast]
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
        refreshBootstrap,
        firebaseUser,
        authLoading,
        dashboard,
        refreshDashboard,
        getIdToken,
        loginWithGoogle,
        logout,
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
