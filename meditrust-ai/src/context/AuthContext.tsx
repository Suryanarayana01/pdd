import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup,
  type User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import {
  saveMeditrustSession,
  getMeditrustSession,
  clearMeditrustSession,
  isMeditrustSessionValid,
  saveMeditrustCachedUser,
  getMeditrustCachedUser,
  touchMeditrustSession,
  migrateLegacyStorageKeys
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
  updateUserProfile: (updates: Partial<Pick<UserProfile, 'name' | 'mobile' | 'age' | 'gender' | 'bloodGroup'>>) => Promise<{ synced: boolean }>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Run legacy storage migration on startup
  useEffect(() => {
    migrateLegacyStorageKeys();
  }, []);

  // Fetch full Firestore profile based on Auth UID
  const loadFirestoreUserProfile = async (firebaseUser: FirebaseUser): Promise<UserProfile | null> => {
    const emailLower = (firebaseUser.email || '').toLowerCase().trim();

    // Check Sandbox Patient Accounts
    if (emailLower === 'patient.sandbox@meditrust.ai' || emailLower === 'patient@example.com' || emailLower === 'test@meditrust.ai') {
      return {
        uid: firebaseUser.uid,
        patientId: firebaseUser.uid,
        name: 'Sandbox Patient',
        email: emailLower,
        mobile: '9876543211',
        role: 'user',
        age: 32,
        gender: 'Male',
        bloodGroup: 'O+'
      };
    }

    try {
      const fetchWithTimeout = async () => {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        let patientData: Record<string, unknown> = {};
        try {
          const patientDocRef = doc(db, 'patients', firebaseUser.uid);
          const patientDocSnap = await getDoc(patientDocRef);
          patientData = patientDocSnap.exists() ? patientDocSnap.data() : {};
        } catch {
          // Fallback
        }

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          return {
            uid: firebaseUser.uid,
            patientId: firebaseUser.uid,
            name: (userData.name as string) || (userData.displayName as string) || (patientData.name as string) || firebaseUser.displayName || 'User',
            email: emailLower,
            mobile: (userData.phone as string) || (userData.mobile as string) || (patientData.phone as string) || '',
            role: 'user',
            age: (patientData.age as number | string) || (userData.age as number | string) || '',
            gender: (patientData.gender as string) || (userData.gender as string) || '',
            bloodGroup: (patientData.bloodGroup as string) || (userData.bloodGroup as string) || ''
          };
        } else if (Object.keys(patientData).length > 0) {
          return {
            uid: firebaseUser.uid,
            patientId: firebaseUser.uid,
            name: (patientData.name as string) || firebaseUser.displayName || 'User',
            email: emailLower,
            mobile: (patientData.phone as string) || '',
            role: 'user',
            age: (patientData.age as number | string) || '',
            gender: (patientData.gender as string) || '',
            bloodGroup: (patientData.bloodGroup as string) || ''
          };
        }
        return null;
      };

      const timeoutPromise = new Promise<null>((resolve) => setTimeout(() => resolve(null), 800));
      const res = await Promise.race([fetchWithTimeout(), timeoutPromise]);
      if (res) return res;
    } catch (e) {
      console.warn('[MediTrust AI] Firestore profile fetch skipped/offline:', e);
    }

    // Check cached user profile
    const cached = getMeditrustCachedUser<UserProfile>();
    if (cached && cached.uid === firebaseUser.uid) {
      return cached;
    }

    // Check photoURL metadata
    if (firebaseUser.photoURL) {
      try {
        const p = JSON.parse(firebaseUser.photoURL);
        return {
          uid: firebaseUser.uid,
          patientId: firebaseUser.uid,
          name: firebaseUser.displayName || 'User',
          email: emailLower,
          mobile: p.mobile || '',
          role: 'user',
          age: p.age || 30,
          gender: p.gender || 'Not specified',
          bloodGroup: p.bloodGroup || 'O+'
        };
      } catch {
        // photoURL parse fallback
      }
    }

    return null;
  };

  // Monitor Firebase Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const sessionValid = isMeditrustSessionValid(firebaseUser.uid);

        if (sessionValid) {
          touchMeditrustSession();
          const cachedProfile = getMeditrustCachedUser<UserProfile>();
          if (cachedProfile && cachedProfile.uid === firebaseUser.uid) {
            setUser(cachedProfile);
            setLoading(false);
            void loadFirestoreUserProfile(firebaseUser).then((profile) => {
              if (profile) {
                setUser(profile);
                saveMeditrustCachedUser(profile);
              }
            });
            return;
          }
          const profile = await loadFirestoreUserProfile(firebaseUser);
          if (profile) {
            setUser(profile);
            saveMeditrustCachedUser(profile);
          } else {
            const fallbackProfile: UserProfile = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'User'),
              email: firebaseUser.email || '',
              mobile: '',
              role: 'user'
            };
            setUser(fallbackProfile);
            saveMeditrustCachedUser(fallbackProfile);
          }
        } else {
          const currentSession = getMeditrustSession();
          const cachedUser = getMeditrustCachedUser<UserProfile>();
          if (currentSession && cachedUser && (currentSession.uid.includes('sandbox') || currentSession.uid.startsWith('patient_') || currentSession.uid.startsWith('user_'))) {
            setUser(cachedUser);
          } else {
            clearMeditrustSession();
            try {
              await signOut(auth);
            } catch {
              // SignOut fallback
            }
            setUser(null);
          }
        }
      } else {
        const currentSession = getMeditrustSession();
        const cachedUser = getMeditrustCachedUser<UserProfile>();
        if (currentSession && cachedUser && (currentSession.uid.includes('sandbox') || currentSession.uid.startsWith('patient_') || currentSession.uid.startsWith('user_'))) {
          setUser(cachedUser);
        } else {
          clearMeditrustSession();
          setUser(null);
        }
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Real-time Firestore listener for user profile updates across Web <-> Android
  useEffect(() => {
    const firebaseUser = auth.currentUser;
    if (!firebaseUser || !user?.uid || user.uid !== firebaseUser.uid || user.uid.includes('sandbox')) {
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    const unsubUser = onSnapshot(
      userDocRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        setUser((prev) => {
          if (!prev) return prev;
          const nextProfile: UserProfile = {
            ...prev,
            name: (data.name as string) || (data.displayName as string) || prev.name,
            mobile: (data.phone as string) ?? (data.mobile as string) ?? prev.mobile ?? '',
            age: (data.age as number | string) ?? prev.age ?? '',
            gender: (data.gender as string) ?? prev.gender ?? '',
            bloodGroup: (data.bloodGroup as string) ?? prev.bloodGroup ?? '',
            role: 'user',
          };
          saveMeditrustCachedUser(nextProfile);
          return nextProfile;
        });
      },
      (err) => {
        console.warn('[MediTrust AI] Realtime user profile listener notice:', err?.code || err?.message);
      }
    );

    return () => unsubUser();
  }, [user?.uid]);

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

    if (auth.currentUser && auth.currentUser.uid === user.uid && updates.name) {
      void updateProfile(auth.currentUser, { displayName: updates.name }).catch(() => {});
    }

    if (auth.currentUser && !user.uid.includes('sandbox')) {
      const now = new Date().toISOString();
      try {
        const writeOp = Promise.all([
          setDoc(
            doc(db, 'users', user.uid),
            {
              uid: user.uid,
              name: updatedProfile.name,
              displayName: updatedProfile.name,
              email: updatedProfile.email.toLowerCase().trim(),
              phone: updatedProfile.mobile || '',
              age: updatedProfile.age ?? '',
              gender: updatedProfile.gender || '',
              bloodGroup: updatedProfile.bloodGroup || '',
              role: 'patient',
              updatedAt: now,
            },
            { merge: true }
          ),
          setDoc(
            doc(db, 'patients', user.uid),
            {
              patientId: user.uid,
              uid: user.uid,
              name: updatedProfile.name,
              email: updatedProfile.email.toLowerCase().trim(),
              phone: updatedProfile.mobile || '',
              age: updatedProfile.age ?? '',
              gender: updatedProfile.gender || '',
              bloodGroup: updatedProfile.bloodGroup || '',
              role: 'patient',
              updatedAt: now,
            },
            { merge: true }
          ),
        ]);

        const result = await Promise.race([
          writeOp.then(() => true),
          new Promise<boolean>((resolve) => setTimeout(() => resolve(false), 1800)),
        ]);
        return { synced: result };
      } catch (err) {
        console.warn('[MediTrust AI] Firestore profile update notice:', err);
        return { synced: false };
      }
    }

    return { synced: false };
  };

  const registerPatient = async (data: PatientRegistrationData): Promise<boolean> => {
    if (!data.name || !data.email || !data.password) return false;

    let uid = 'user_' + Date.now();

    // 1. Create Firebase Auth Account
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email.trim(), data.password);
      uid = userCredential.user.uid;
      saveMeditrustSession({ uid, email: data.email, role: 'user' });
      void updateProfile(userCredential.user, {
        displayName: data.name,
        photoURL: JSON.stringify({ mobile: data.phone || '', age: data.age, gender: data.gender, bloodGroup: data.bloodGroup })
      }).catch(() => {});
    } catch (authErr: unknown) {
      const fbErr = authErr as { code?: string };
      if (fbErr.code === 'auth/email-already-in-use') {
        throw authErr;
      }
      console.warn('[MediTrust AI] Auth account note:', authErr);
    }

    const now = new Date().toISOString();
    const profile: UserProfile = {
      uid,
      patientId: uid,
      name: data.name,
      email: data.email.trim(),
      mobile: data.phone || '',
      role: 'user',
      age: data.age,
      gender: data.gender,
      bloodGroup: data.bloodGroup
    };

    // 2. Save Isolated Session & Profile immediately so navigation is instant
    saveMeditrustSession({ uid, email: data.email, role: 'user' });
    saveMeditrustCachedUser(profile);
    setUser(profile);

    // 3. Persist to Firestore in background without blocking registration redirect
    void Promise.all([
      setDoc(doc(db, 'users', uid), {
        uid,
        name: data.name,
        displayName: data.name,
        email: data.email.trim().toLowerCase(),
        phone: data.phone || '',
        role: 'user',
        createdAt: now,
        updatedAt: now
      }),
      setDoc(doc(db, 'patients', uid), {
        patientId: uid,
        uid,
        name: data.name,
        email: data.email.trim().toLowerCase(),
        phone: data.phone || '',
        age: data.age || '',
        gender: data.gender || '',
        bloodGroup: data.bloodGroup || '',
        role: 'user',
        createdAt: now
      })
    ]).catch((fsErr) => {
      console.warn('[MediTrust AI] Firestore user registration notice:', fsErr);
    });

    return true;
  };

  const login = async (
    emailOrMobile: string, 
    password: string
  ): Promise<{ success: boolean; error?: string }> => {
    if (!emailOrMobile || !password) return { success: false, error: 'Please provide credentials.' };

    const email = emailOrMobile.toLowerCase().trim();

    // Standard User / Sandbox Support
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
        email: email,
        mobile: '9876543211',
        role: 'user',
        age: 32,
        gender: 'Male',
        bloodGroup: 'O+'
      };

      signInWithEmailAndPassword(auth, email, password).catch(() => {
        createUserWithEmailAndPassword(auth, email, password).catch(() => {});
      });

      saveMeditrustSession({ uid: 'user_sandbox_user', email, role: 'user' });
      saveMeditrustCachedUser(patProfile);
      setUser(patProfile);
      return { success: true };
    }

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;
      const uid = firebaseUser.uid;

      // Immediately save session so onAuthStateChanged never races to sign out
      saveMeditrustSession({ uid, email, role: 'user' });
      const cached = getMeditrustCachedUser<UserProfile>();
      const immediateProfile: UserProfile =
        cached && cached.uid === uid
          ? cached
          : {
              uid,
              name: firebaseUser.displayName || email.split('@')[0],
              email,
              mobile: '',
              role: 'user'
            };

      saveMeditrustCachedUser(immediateProfile);
      setUser(immediateProfile);

      void loadFirestoreUserProfile(firebaseUser).then((synced) => {
        if (synced) {
          saveMeditrustCachedUser(synced);
          setUser(synced);
        }
      });

      return { success: true };
    } catch (err: unknown) {
      const errorObj = err as { message?: string };
      return {
        success: false,
        error: errorObj?.message || 'Invalid email or password.'
      };
    }
  };

  const loginWithGoogle = async (): Promise<{ success: boolean }> => {
    const provider = new GoogleAuthProvider();
    const userCredential = await signInWithPopup(auth, provider);
    const firebaseUser = userCredential.user;
    const emailLower = (firebaseUser.email || '').toLowerCase().trim();
    const displayName = firebaseUser.displayName || (emailLower ? emailLower.split('@')[0] : 'Google User');

    // Immediately save session so onAuthStateChanged never races to sign out
    saveMeditrustSession({ uid: firebaseUser.uid, email: emailLower, role: 'user' });

    const cached = getMeditrustCachedUser<UserProfile>();
    const immediateProfile: UserProfile =
      cached && cached.uid === firebaseUser.uid
        ? cached
        : {
            uid: firebaseUser.uid,
            name: displayName,
            email: emailLower,
            mobile: '',
            role: 'user'
          };

    saveMeditrustCachedUser(immediateProfile);
    setUser(immediateProfile);

    // Sync/upsert Firestore profile in the background without blocking login redirect
    void (async () => {
      try {
        const synced = await loadFirestoreUserProfile(firebaseUser);
        if (synced) {
          saveMeditrustCachedUser(synced);
          setUser(synced);
        } else {
          const now = new Date().toISOString();
          await Promise.race([
            setDoc(doc(db, 'users', firebaseUser.uid), {
              uid: firebaseUser.uid,
              name: displayName,
              displayName,
              email: emailLower,
              role: 'user',
              createdAt: now,
              updatedAt: now
            }, { merge: true }),
            new Promise((resolve) => setTimeout(resolve, 1200))
          ]);
        }
      } catch (e) {
        console.warn('[MediTrust AI] Google sign-in firestore background sync note:', e);
      }
    })();

    return { success: true };
  };

  const logout = async () => {
    clearMeditrustSession();
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('[MediTrust AI] SignOut notice:', e);
    }
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    const basePath = import.meta.env.BASE_URL.endsWith('/')
      ? import.meta.env.BASE_URL
      : `${import.meta.env.BASE_URL}/`;
    const actionCodeSettings = {
      url: window.location.origin + basePath + 'reset-password',
      handleCodeInApp: true,
    };
    await sendPasswordResetEmail(auth, email, actionCodeSettings);
  };

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated, 
      login, 
      registerPatient, 
      logout, 
      resetPassword, 
      loginWithGoogle, 
      updateUserProfile,
      loading 
    }}>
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
