import React, { createContext, useContext, useState, useEffect } from 'react';
import { onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, updateProfile, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';

export interface UserProfile {
  name: string;
  email: string;
  mobile: string;
  role?: 'patient' | 'doctor';
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (emailOrMobile: string, password: string, role?: 'patient' | 'doctor') => Promise<boolean>;
  register: (name: string, email: string, mobile: string, password: string, role?: 'patient' | 'doctor') => Promise<boolean>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Monitor Firebase Authentication State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        let role: 'patient' | 'doctor' = 'patient';
        let mobile = '';
        if (firebaseUser.photoURL) {
          try {
            const profileData = JSON.parse(firebaseUser.photoURL);
            if (profileData.role) role = profileData.role;
            if (profileData.mobile) mobile = profileData.mobile;
          } catch (e) {
            console.error("Failed to parse profile data from photoURL", e);
          }
        }
        setUser({
          name: firebaseUser.displayName || '',
          email: firebaseUser.email || '',
          mobile: mobile,
          role: role,
        });
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const register = async (
    name: string, 
    email: string, 
    mobile: string, 
    password: string, 
    role: 'patient' | 'doctor' = 'patient'
  ): Promise<boolean> => {
    if (name && email && password) {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Store name, mobile, and role using updateProfile (serializing metadata to photoURL)
      const profileData = { role, mobile };
      await updateProfile(userCredential.user, {
        displayName: name,
        photoURL: JSON.stringify(profileData)
      });

      // Update state
      setUser({
        name,
        email,
        mobile,
        role
      });
      return true;
    }
    return false;
  };

  const login = async (
    emailOrMobile: string, 
    password: string, 
    _role?: 'patient' | 'doctor'
  ): Promise<boolean> => {
    if (emailOrMobile && password) {
      const email = emailOrMobile.toLowerCase().trim();

      // Silent Sandbox Clinician Seeding in Firebase
      if (email === 'doctor.sandbox@meditrust.ai' && password === 'sandbox123') {
        try {
          await signInWithEmailAndPassword(auth, email, password);
          return true;
        } catch (err: any) {
          if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
            try {
              await register('SANDBOX CLINICIAN', email, '9876543210', password, 'doctor');
              return true;
            } catch (regErr) {
              console.error("Failed to auto-seed sandbox clinician in Firebase", regErr);
            }
          }
        }
      }

      // Normal authentication
      await signInWithEmailAndPassword(auth, email, password);
      return true;
    }
    return false;
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    const actionCodeSettings = {
      url: window.location.origin + '/reset-password',
      handleCodeInApp: true,
    };
    await sendPasswordResetEmail(auth, email, actionCodeSettings);
  };

  const isAuthenticated = user !== null;

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout, resetPassword, loading }}>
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
