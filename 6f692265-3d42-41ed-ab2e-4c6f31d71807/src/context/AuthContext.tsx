import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  onAuthStateChanged, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile,
  sendPasswordResetEmail
} from 'firebase/auth';
import { auth } from '../firebase';

export interface UserProfile {
  name: string;
  email: string;
  mobile: string;
  role?: 'patient' | 'doctor';
  uid?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  login: (emailOrMobile: string, password: string, selectedRole: 'patient' | 'doctor') => Promise<{ success: boolean; message?: string }>;
  register: (name: string, email: string, mobile: string, password: string, role: 'patient' | 'doctor') => Promise<{ success: boolean; message?: string }>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ success: boolean; message?: string }>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const isFirebaseConfigured = (): boolean => {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  return !!(apiKey && !apiKey.includes('your_') && apiKey !== 'undefined' && apiKey.trim() !== '');
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const firebaseActive = isFirebaseConfigured();

  // Monitor Firebase Authentication State
  useEffect(() => {
    if (!firebaseActive) {
      // Mock Auth initialization from localStorage
      const savedSession = localStorage.getItem('medi_mock_session');
      if (savedSession) {
        setUser(JSON.parse(savedSession));
      }
      setLoading(false);
      return;
    }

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
          uid: firebaseUser.uid,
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
  }, [firebaseActive]);

  const register = async (
    name: string, 
    email: string, 
    mobile: string, 
    password: string, 
    role: 'patient' | 'doctor' = 'patient'
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const emailLower = email.toLowerCase().trim();
      if (firebaseActive) {
        // Create Firebase Auth user
        const userCredential = await createUserWithEmailAndPassword(auth, emailLower, password);
        
        // Store name, mobile, and role using updateProfile (serializing metadata to photoURL)
        const profileData = { role, mobile };
        await updateProfile(userCredential.user, {
          displayName: name,
          photoURL: JSON.stringify(profileData)
        });

        // Update state
        setUser({
          uid: userCredential.user.uid,
          name,
          email: emailLower,
          mobile,
          role
        });
        return { success: true };
      } else {
        // Mock Auth registration
        const mockUsers = JSON.parse(localStorage.getItem('medi_mock_users') || '[]');
        if (mockUsers.some((u: any) => u.email === emailLower)) {
          return { success: false, message: 'Account already exists' };
        }
        const newUser = { uid: `mock_${Date.now()}`, name, email: emailLower, mobile, password, role };
        mockUsers.push(newUser);
        localStorage.setItem('medi_mock_users', JSON.stringify(mockUsers));
        
        const profile = { uid: newUser.uid, name, email: emailLower, mobile, role };
        localStorage.setItem('medi_mock_session', JSON.stringify(profile));
        setUser(profile);
        return { success: true };
      }
    } catch (err: any) {
      console.error(err);
      return { success: false, message: err.message || 'Registration failed' };
    }
  };

  const login = async (
    emailOrMobile: string, 
    password: string,
    selectedRole: 'patient' | 'doctor'
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const input = emailOrMobile.toLowerCase().trim();
      
      if (firebaseActive) {
        // Silent Sandbox Clinician Seeding in Firebase
        if (input === 'doctor.sandbox@meditrust.ai' && password === 'sandbox123') {
          try {
            await signInWithEmailAndPassword(auth, input, password);
          } catch (err: any) {
            if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
              await register('SANDBOX CLINICIAN', input, '9876543210', password, 'doctor');
            } else {
              throw err;
            }
          }
        } else {
          // Normal Firebase authentication
          await signInWithEmailAndPassword(auth, input, password);
        }

        // Wait a tiny bit for state monitor or fetch directly
        const firebaseUser = auth.currentUser;
        if (firebaseUser) {
          let role: 'patient' | 'doctor' = 'patient';
          if (firebaseUser.photoURL) {
            try {
              const profileData = JSON.parse(firebaseUser.photoURL);
              if (profileData.role) role = profileData.role;
            } catch (e) {}
          }
          
          if (role !== selectedRole) {
            await signOut(auth);
            return { success: false, message: `This account is registered as a ${role}. Access denied.` };
          }
        }
        return { success: true };
      } else {
        // Seed sandbox doctor in mock mode
        const mockUsers = JSON.parse(localStorage.getItem('medi_mock_users') || '[]');
        if (!mockUsers.some((u: any) => u.email === 'doctor.sandbox@meditrust.ai')) {
          mockUsers.push({
            uid: 'mock_sandbox',
            name: 'SANDBOX CLINICIAN',
            email: 'doctor.sandbox@meditrust.ai',
            mobile: '9876543210',
            password: 'sandbox123',
            role: 'doctor'
          });
          localStorage.setItem('medi_mock_users', JSON.stringify(mockUsers));
        }

        // Mock Auth check
        const found = mockUsers.find((u: any) => u.email === input || u.mobile === input);
        if (!found) {
          return { success: false, message: 'Account not found' };
        }
        if (found.password !== password) {
          return { success: false, message: 'Invalid password' };
        }
        if (found.role !== selectedRole) {
          return { success: false, message: `This account is registered as a ${found.role}. Access denied.` };
        }

        const profile = { uid: found.uid, name: found.name, email: found.email, mobile: found.mobile, role: found.role };
        localStorage.setItem('medi_mock_session', JSON.stringify(profile));
        setUser(profile);
        return { success: true };
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = 'Login failed';
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        errMsg = 'Invalid email or password';
      } else if (err.message) {
        errMsg = err.message;
      }
      return { success: false, message: errMsg };
    }
  };

  const logout = async () => {
    if (firebaseActive) {
      await signOut(auth);
    } else {
      localStorage.removeItem('medi_mock_session');
    }
    setUser(null);
  };

  const resetPassword = async (email: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const emailLower = email.toLowerCase().trim();
      if (firebaseActive) {
        const actionCodeSettings = {
          url: 'http://localhost:5173/reset-password',
          handleCodeInApp: true,
        };
        await sendPasswordResetEmail(auth, emailLower, actionCodeSettings);
        return { success: true };
      } else {
        const mockUsers = JSON.parse(localStorage.getItem('medi_mock_users') || '[]');
        const exists = mockUsers.some((u: any) => u.email === emailLower);
        if (!exists) {
          return { success: false, message: 'Email address not found' };
        }
        return { success: true };
      }
    } catch (err: any) {
      console.error(err);
      return { success: false, message: err.message || 'Failed to send reset email' };
    }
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
