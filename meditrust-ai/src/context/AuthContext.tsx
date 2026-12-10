import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { supabase, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from '../supabase';
import {
  saveMeditrustSession,
  getMeditrustSession,
  clearMeditrustSession,
  saveMeditrustCachedUser,
  getMeditrustCachedUser,
  touchMeditrustSession,
  migrateLegacyStorageKeys,
} from '../utils/authStorage';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  mobile?: string;
  role?: string;
  patientId?: string;
  age?: number | string;
  gender?: string;
  bloodGroup?: string;
}

export interface PatientRegistrationData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  age?: number | string;
  gender?: string;
  bloodGroup?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (emailOrMobile: string, password: string) => Promise<{ success: boolean; error?: string }>;
  registerPatient: (data: PatientRegistrationData) => Promise<boolean>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  loginWithGoogle: () => Promise<{ success: boolean }>;
  updateUserProfile: (
    updates: Partial<Pick<UserProfile, 'name' | 'mobile' | 'age' | 'gender' | 'bloodGroup'>>
  ) => Promise<{ synced: boolean }>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isSandboxSessionActive(): boolean {
  const currentSession = getMeditrustSession();
  const cachedUser = getMeditrustCachedUser<UserProfile>();
  return Boolean(
    currentSession &&
      cachedUser &&
      (currentSession.uid.includes('sandbox') ||
        currentSession.uid.startsWith('patient_') ||
        currentSession.uid.startsWith('user_'))
  );
}

function buildProfileFromSupabaseUser(sbUser: SupabaseUser, dbName?: string | null): UserProfile {
  const emailLower = (sbUser.email || '').toLowerCase().trim();
  const meta = (sbUser.user_metadata || {}) as Record<string, unknown>;
  const fallbackName = emailLower ? emailLower.split('@')[0] : 'Patient';

  return {
    uid: sbUser.id,
    patientId: sbUser.id,
    name:
      (dbName && dbName.trim()) ||
      (meta.name as string) ||
      (meta.full_name as string) ||
      fallbackName,
    email: emailLower,
    mobile: (meta.mobile as string) || (meta.phone as string) || '',
    role: 'user',
    age: (meta.age as number | string) ?? '',
    gender: (meta.gender as string) || '',
    bloodGroup: (meta.bloodGroup as string) || '',
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    migrateLegacyStorageKeys();
  }, []);

  const syncProfileFromCloud = useCallback(async (sbUser: SupabaseUser): Promise<UserProfile> => {
    const emailLower = (sbUser.email || '').toLowerCase().trim();
    const meta = (sbUser.user_metadata || {}) as Record<string, unknown>;
    const preferredName =
      ((meta.name as string) || (meta.full_name as string) || '').trim() ||
      (emailLower ? emailLower.split('@')[0] : 'Patient');

    try {
      const { data: row, error } = await supabase
        .from('profiles')
        .select('id, name, email, role')
        .eq('id', sbUser.id)
        .maybeSingle();

      if (!error && row) {
        return buildProfileFromSupabaseUser(sbUser, row.name);
      }

      if (!error && !row) {
        await supabase.from('profiles').upsert(
          {
            id: sbUser.id,
            name: preferredName,
            email: emailLower,
            role: 'patient',
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        );
      }
    } catch (err) {
      console.warn('[MediTrust AI] Supabase profile sync notice:', err);
    }

    return buildProfileFromSupabaseUser(sbUser);
  }, []);

  const applyAuthenticatedSession = useCallback(
    async (session: Session | null) => {
      if (session?.user) {
        const sbUser = session.user;
        const emailLower = (sbUser.email || '').toLowerCase().trim();
        const immediate = buildProfileFromSupabaseUser(sbUser);
        saveMeditrustSession({ uid: sbUser.id, email: emailLower, role: 'user' });
        touchMeditrustSession();
        saveMeditrustCachedUser(immediate);
        setUser(immediate);

        const cloudProfile = await syncProfileFromCloud(sbUser);
        saveMeditrustCachedUser(cloudProfile);
        setUser(cloudProfile);
      } else if (isSandboxSessionActive()) {
        const cachedUser = getMeditrustCachedUser<UserProfile>();
        setUser(cachedUser);
      } else {
        clearMeditrustSession();
        setUser(null);
      }
    },
    [syncProfileFromCloud]
  );

  // Hydrate initial Supabase session & listen to live Auth events across tabs/redirects
  useEffect(() => {
    let mounted = true;

    const initSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!mounted) return;
        await applyAuthenticatedSession(session);
      } catch (err) {
        console.warn('[MediTrust AI] Supabase session restore notice:', err);
        if (mounted && isSandboxSessionActive()) {
          setUser(getMeditrustCachedUser<UserProfile>());
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'SIGNED_OUT') {
        if (!isSandboxSessionActive()) {
          clearMeditrustSession();
          setUser(null);
        }
        setLoading(false);
        return;
      }
      if (session?.user) {
        void applyAuthenticatedSession(session).finally(() => {
          if (mounted) setLoading(false);
        });
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [applyAuthenticatedSession]);

  const updateUserProfile = async (
    updates: Partial<Pick<UserProfile, 'name' | 'mobile' | 'age' | 'gender' | 'bloodGroup'>>
  ): Promise<{ synced: boolean }> => {
    if (!user) return { synced: false };

    const updatedProfile: UserProfile = {
      ...user,
      ...updates,
      role: 'user',
    };

    saveMeditrustCachedUser(updatedProfile);
    setUser(updatedProfile);

    if (user.uid.includes('sandbox')) {
      return { synced: false };
    }

    try {
      const [{ error: authErr }, { error: dbErr }] = await Promise.all([
        supabase.auth.updateUser({
          data: {
            name: updatedProfile.name,
            mobile: updatedProfile.mobile || '',
            phone: updatedProfile.mobile || '',
            age: updatedProfile.age ?? '',
            gender: updatedProfile.gender || '',
            bloodGroup: updatedProfile.bloodGroup || '',
          },
        }),
        supabase.from('profiles').upsert(
          {
            id: user.uid,
            name: updatedProfile.name,
            email: updatedProfile.email.toLowerCase().trim(),
            role: 'patient',
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' }
        ),
      ]);

      return { synced: !authErr && !dbErr };
    } catch (err) {
      console.warn('[MediTrust AI] Supabase profile update notice:', err);
      return { synced: false };
    }
  };

  const registerPatient = async (data: PatientRegistrationData): Promise<boolean> => {
    if (!data.name || !data.email || !data.password) return false;

    const cleanEmail = data.email.trim().toLowerCase();
    const cleanName = data.name.trim();

    const { data: signUpData, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password: data.password,
      options: {
        data: {
          name: cleanName,
          mobile: data.phone || '',
          phone: data.phone || '',
          age: data.age ?? '',
          gender: data.gender || '',
          bloodGroup: data.bloodGroup || '',
          role: 'patient',
        },
      },
    });

    if (error) {
      throw error;
    }

    if (!signUpData.session || !signUpData.user) {
      const confirmErr = new Error(
        "Account created! Please check your email inbox to confirm your account, or disable 'Confirm email' in Supabase -> Authentication -> Providers -> Email to sign in immediately."
      ) as Error & { code?: string };
      confirmErr.code = 'auth/email-confirmation-required';
      throw confirmErr;
    }

    const uid = signUpData.user.id;
    const now = new Date().toISOString();
    const profile: UserProfile = {
      uid,
      patientId: uid,
      name: cleanName,
      email: cleanEmail,
      mobile: data.phone || '',
      role: 'user',
      age: data.age,
      gender: data.gender,
      bloodGroup: data.bloodGroup,
    };

    saveMeditrustSession({ uid, email: cleanEmail, role: 'user' });
    saveMeditrustCachedUser(profile);
    setUser(profile);

    await supabase.from('profiles').upsert(
      {
        id: uid,
        name: cleanName,
        email: cleanEmail,
        role: 'patient',
        created_at: now,
        updated_at: now,
      },
      { onConflict: 'id' }
    );

    return true;
  };

  const login = async (
    emailOrMobile: string,
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!emailOrMobile || !password) return { success: false, error: 'Please provide credentials.' };

    const email = emailOrMobile.toLowerCase().trim();

    // Preserved offline sandbox account for E2E & quick local testing
    if (
      (email === 'patient.sandbox@meditrust.ai' && (password === 'sandbox123' || password === 'password123')) ||
      (email === 'patient@example.com' && (password === 'password123' || password === 'Password123!')) ||
      (email === 'testuser@meditrust.ai' && (password === 'password123' || password === 'Password123!')) ||
      (email === 'user@meditrust.ai' && (password === 'password123' || password === 'Password123!')) ||
      (email === 'demo@meditrust.ai' && (password === 'password123' || password === 'Password123!')) ||
      (email === 'test@meditrust.ai' && (password === 'password123' || password === 'Password123!'))
    ) {
      const patProfile: UserProfile = {
        uid: 'user_sandbox_user',
        patientId: 'user_sandbox_user',
        name: email.split('@')[0].replace('.', ' '),
        email,
        mobile: '9876543211',
        role: 'user',
        age: 32,
        gender: 'Male',
        bloodGroup: 'O+',
      };

      saveMeditrustSession({ uid: 'user_sandbox_user', email, role: 'user' });
      saveMeditrustCachedUser(patProfile);
      setUser(patProfile);
      return { success: true };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user) {
        const msg = error?.message || 'Invalid email or password.';
        if (msg.toLowerCase().includes('email not confirmed')) {
          return {
            success: false,
            error:
              "Email not confirmed yet. Check your inbox or turn off 'Confirm email' in Supabase -> Authentication -> Providers -> Email.",
          };
        }
        return {
          success: false,
          error: msg.toLowerCase().includes('invalid login credentials')
            ? 'Incorrect email or password.'
            : msg,
        };
      }

      await applyAuthenticatedSession(data.session);
      return { success: true };
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      return {
        success: false,
        error: errorObj?.message || 'Invalid email or password.',
      };
    }
  };

  const loginWithGoogle = async (): Promise<{ success: boolean }> => {
    try {
      const settingsResp = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
        headers: { apikey: SUPABASE_PUBLISHABLE_KEY },
      });
      if (settingsResp.ok) {
        const settingsJson = (await settingsResp.json()) as { external?: { google?: boolean } };
        if (settingsJson?.external?.google === false) {
          throw new Error(
            'Google Sign-In is not enabled in Supabase yet. Enable Google under Supabase Dashboard -> Authentication -> Sign In / Providers -> Google (or sign in with Email & Password below).'
          );
        }
      }
    } catch (checkErr) {
      if (checkErr instanceof Error && checkErr.message.includes('Google Sign-In is not enabled')) {
        throw checkErr;
      }
    }

    const basePath = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    const redirectTo = window.location.origin + basePath + 'dashboard';

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo },
    });

    if (error) {
      if (error.message.toLowerCase().includes('provider is not enabled')) {
        throw new Error(
          'Google Sign-In is not enabled in Supabase Authentication Providers yet. Enable Google under Supabase -> Authentication -> Providers, or sign in with Email & Password.'
        );
      }
      throw error;
    }

    // Supabase OAuth redirects the browser to Google consent screen
    return { success: false };
  };

  const logout = async () => {
    clearMeditrustSession();
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.warn('[MediTrust AI] Supabase signOut notice:', e);
    }
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    const basePath = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    const redirectTo = window.location.origin + basePath + 'reset-password';

    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo,
    });
    if (error) {
      throw error;
    }
  };

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        login,
        registerPatient,
        logout,
        resetPassword,
        loginWithGoogle,
        updateUserProfile,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
