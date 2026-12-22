'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Business } from '@/lib/types';
import { api } from '@/lib/api';
import {
  isFirebaseConfigured,
  signInWithGoogleWithFallback,
  getGoogleRedirectResult,
  signInWithFirebaseEmail,
  registerWithFirebaseEmail,
  signOutFirebase,
  FirebaseUserProfile,
} from '@/lib/firebase';

export interface GoogleLoginOutcome {
  success: boolean;
  hasWorkspace: boolean;
  redirected?: boolean;
}

interface AuthContextType {
  user: User | null;
  businesses: Business[];
  activeBusiness: Business | null;
  loading: boolean;
  token: string | null;
  error: string | null;
  setError: (err: string | null) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  loginWithGoogle: () => Promise<GoogleLoginOutcome>;
  register: (payload: any) => Promise<void>;
  logout: () => void;
  switchBusiness: (businessId: number) => Promise<void>;
  refreshBusinesses: () => Promise<void>;
  hasModule: (moduleKey: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [activeBusiness, setActiveBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Initialize theme and load session (including any Firebase OAuth redirect return)
  useEffect(() => {
    const savedTheme = localStorage.getItem('bizradar_theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark');
      }
    }

    const initSession = async () => {
      const savedToken = localStorage.getItem('bizradar_token');
      if (savedToken) {
        setToken(savedToken);
        await fetchSessionData();
        return;
      }

      // Check if user just returned from a Google Sign-In redirect flow
      const redirectOutcome = await getGoogleRedirectResult();
      if (redirectOutcome.error) {
        setError(redirectOutcome.error);
        setLoading(false);
        return;
      }
      if (redirectOutcome.user && redirectOutcome.idToken && redirectOutcome.user.email) {
        try {
          const hasWorkspace = await exchangeFirebaseSession(redirectOutcome.user, redirectOutcome.idToken);
          window.location.href = hasWorkspace ? '/dashboard' : '/onboarding';
          return;
        } catch (err: any) {
          setError(err.message || 'Google authentication failed.');
        }
      }

      setLoading(false);
    };

    initSession();
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('bizradar_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const fetchSessionData = async () => {
    try {
      setLoading(true);
      const profile = await api.getProfile();
      setUser(profile.user);

      const bizList = await api.listBusinesses();
      setBusinesses(bizList);

      const storedBizId = localStorage.getItem('bizradar_active_business_id');
      let targetBiz = bizList.find((b: Business) => b.id === Number(storedBizId));

      if (!targetBiz && bizList.length > 0) {
        targetBiz = bizList[0];
        localStorage.setItem('bizradar_active_business_id', targetBiz.id.toString());
      }

      setActiveBusiness(targetBiz || null);
    } catch (err) {
      console.error('Session restoration failed:', err);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials: { email: string; password: string }) => {
    try {
      const res = await api.login(credentials);
      localStorage.setItem('bizradar_token', res.access_token);
      setToken(res.access_token);
      setUser(res.user);

      const bizList =
        Array.isArray(res.businesses) && res.businesses.length > 0
          ? res.businesses
          : await api.listBusinesses();
      setBusinesses(bizList);

      if (bizList.length > 0) {
        const activeBiz =
          (res.active_business_id && bizList.find((b: Business) => b.id === res.active_business_id)) ||
          bizList[0];
        localStorage.setItem('bizradar_active_business_id', activeBiz.id.toString());
        setActiveBusiness(activeBiz);
      }
    } catch (backendErr: any) {
      // Fall back to Firebase Email/Password auth if user exists in Firebase
      if (isFirebaseConfigured) {
        try {
          const fbRes = await signInWithFirebaseEmail(credentials.email, credentials.password);
          await exchangeFirebaseSession(fbRes.user, fbRes.idToken);
          return;
        } catch (fbErr: any) {
          // Re-throw the original backend error if Firebase sign-in also fails
          throw backendErr;
        }
      }
      throw backendErr;
    }
  };

  const exchangeFirebaseSession = async (
    fbUser: FirebaseUserProfile,
    idToken: string
  ): Promise<boolean> => {
    if (!fbUser.email) {
      throw new Error('Google account must have an associated email address.');
    }

    const res = await api.firebaseLogin({
      id_token: idToken,
      email: fbUser.email,
      full_name: fbUser.displayName || fbUser.email.split('@')[0],
      photo_url: fbUser.photoURL || undefined,
      uid: fbUser.uid,
    });

    localStorage.setItem('bizradar_token', res.access_token);
    setToken(res.access_token);
    setUser(res.user);

    const bizList =
      Array.isArray(res.businesses) && res.businesses.length > 0
        ? res.businesses
        : await api.listBusinesses();
    setBusinesses(bizList);

    if (bizList.length > 0) {
      const activeBiz =
        (res.active_business_id && bizList.find((b: Business) => b.id === res.active_business_id)) ||
        bizList[0];
      localStorage.setItem('bizradar_active_business_id', activeBiz.id.toString());
      setActiveBusiness(activeBiz);
      return true;
    }

    return false;
  };

  const loginWithGoogle = async (): Promise<GoogleLoginOutcome> => {
    try {
      setError(null);
      const fbResult = await signInWithGoogleWithFallback();

      if (fbResult.usedRedirect) {
        return { success: false, hasWorkspace: false, redirected: true };
      }

      if (!fbResult.user || !fbResult.idToken) {
        throw new Error(fbResult.error || 'Google authentication did not return credentials.');
      }

      const hasWorkspace = await exchangeFirebaseSession(fbResult.user, fbResult.idToken);
      return { success: true, hasWorkspace };
    } catch (err: any) {
      setError(err.message || 'Google authentication failed.');
      return { success: false, hasWorkspace: false };
    }
  };

  const register = async (payload: any) => {
    if (isFirebaseConfigured && payload?.email && payload?.password) {
      await registerWithFirebaseEmail(payload.email, payload.password, payload.full_name);
    }
    const res = await api.register(payload);
    localStorage.setItem('bizradar_token', res.access_token);
    setToken(res.access_token);
    setUser(res.user);
    setBusinesses([]);
    setActiveBusiness(null);
  };

  const logout = () => {
    try {
      signOutFirebase();
    } catch (e) {
      // Ignore background signOut errors
    }
    localStorage.removeItem('bizradar_token');
    localStorage.removeItem('bizradar_active_business_id');
    setToken(null);
    setUser(null);
    setBusinesses([]);
    setActiveBusiness(null);
    setLoading(false);
  };

  const switchBusiness = async (businessId: number) => {
    localStorage.setItem('bizradar_active_business_id', businessId.toString());
    const target = businesses.find((b) => b.id === businessId);
    if (target) {
      setActiveBusiness(target);
    } else {
      await fetchSessionData();
    }
    // Re-render components with fresh business context
    window.location.reload();
  };

  const refreshBusinesses = async () => {
    const bizList = await api.listBusinesses();
    setBusinesses(bizList);
    const storedBizId = localStorage.getItem('bizradar_active_business_id');
    const target = bizList.find((b: Business) => b.id === Number(storedBizId)) || bizList[0];
    setActiveBusiness(target || null);
  };

  const hasModule = (moduleKey: string): boolean => {
    if (!activeBusiness) return true; // default open
    return activeBusiness.enabled_modules?.includes(moduleKey) ?? true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        businesses,
        activeBusiness,
        loading,
        token,
        error,
        setError,
        theme,
        toggleTheme,
        login,
        loginWithGoogle,
        register,
        logout,
        switchBusiness,
        refreshBusinesses,
        hasModule,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
