import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { doc, setDoc, getDocs, collection, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import { STORAGE_KEYS } from '../utils/authStorage';

export interface AssessmentData {
  age: number | string;
  gender: string;
  height: number | string;
  weight: number | string;
  bloodPressure: string;
  bloodSugar: number | string;
  heartRate: number | string;
  smokingStatus: string;
  exerciseFrequency: string;
  symptoms: string[];
}

export interface RiskPrediction {
  riskPercentage: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  confidenceScore: number;
  primaryInsight: string;
  recommendation?: string;
  contributingFactors: {
    name: string;
    weight: number;
    color: string;
    description: string;
  }[];
}

export interface PredictionResults {
  diabetes: RiskPrediction;
  hypertension: RiskPrediction;
  heartDisease: RiskPrediction;
  stroke?: RiskPrediction;
  kidneyDisease?: RiskPrediction;
  respiratory?: RiskPrediction;
  dateGenerated?: string;
  disclaimer?: string;
}

export interface HealthAssessmentRecord {
  id: string;
  userId: string;
  userEmail: string;
  createdAt: string;
  dateFormatted: string;
  assessmentData: AssessmentData;
  predictionResults: PredictionResults;
  bmi: number;
}

export interface HealthReminder {
  id: string;
  title: string;
  time: string;
  type: 'Medication' | 'Measurement' | 'Exercise' | 'Consultation';
  completed: boolean;
  date?: string;
  dosage?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type: 'password_reset' | 'prediction' | 'risk_alert' | 'assessment' | 'reminder';
  severity: 'info' | 'success' | 'warning' | 'error';
  timestamp: string;
  read: boolean;
}

interface HealthContextType {
  assessmentData: AssessmentData | null;
  setAssessmentData: (data: AssessmentData) => void;
  predictionResults: PredictionResults | null;
  setPredictionResults: (results: PredictionResults) => void;
  predictionHistory: PredictionResults[];
  addPredictionToHistory: (results: PredictionResults) => void;

  // Unified Assessment & Prediction Records
  assessmentRecords: HealthAssessmentRecord[];
  activeRecord: HealthAssessmentRecord | null;
  selectAssessmentRecord: (record: HealthAssessmentRecord) => void;
  saveAssessmentAndPrediction: (data: AssessmentData, results: PredictionResults) => Promise<HealthAssessmentRecord>;

  reminders: HealthReminder[];
  notifications: NotificationItem[];
  addReminder: (reminder: Omit<HealthReminder, 'id'>) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;
  updateReminder: (id: string, updatedFields: Partial<HealthReminder>) => void;
  addNotification: (title: string, description: string, type: NotificationItem['type'], severity: NotificationItem['severity']) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
}

const HealthContext = createContext<HealthContextType | undefined>(undefined);

export const HealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const [assessmentData, setAssessmentDataState] = useState<AssessmentData | null>(null);
  const [predictionResults, setPredictionResultsState] = useState<PredictionResults | null>(null);
  const [predictionHistory, setPredictionHistoryState] = useState<PredictionResults[]>([]);
  const [assessmentRecords, setAssessmentRecords] = useState<HealthAssessmentRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<HealthAssessmentRecord | null>(null);

  // User-isolated states
  const [reminders, setReminders] = useState<HealthReminder[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // 1. Sync User-Isolated Data from Local Storage and Cloud Firestore
  useEffect(() => {
    if (!user || !user.email) {
      setAssessmentDataState(null);
      setPredictionResultsState(null);
      setPredictionHistoryState([]);
      setAssessmentRecords([]);
      setActiveRecord(null);
      setReminders([]);
      setNotifications([]);
      return;
    }

    const email = user.email.toLowerCase().trim();

    // Load from user-isolated local storage first
    try {
      const storedData = localStorage.getItem(STORAGE_KEYS.assessmentKey(email));
      if (storedData) setAssessmentDataState(JSON.parse(storedData));

      const storedResults = localStorage.getItem(STORAGE_KEYS.predictionsKey(email));
      if (storedResults) setPredictionResultsState(JSON.parse(storedResults));

      const storedHistory = localStorage.getItem(STORAGE_KEYS.historyKey(email));
      if (storedHistory) setPredictionHistoryState(JSON.parse(storedHistory));

      const storedRecords = localStorage.getItem(STORAGE_KEYS.recordsKey(email));
      if (storedRecords) {
        const parsedRecords: HealthAssessmentRecord[] = JSON.parse(storedRecords);
        setAssessmentRecords(parsedRecords);
        if (parsedRecords.length > 0 && !activeRecord) {
          setActiveRecord(parsedRecords[0]);
          if (!storedData) setAssessmentDataState(parsedRecords[0].assessmentData);
          if (!storedResults) setPredictionResultsState(parsedRecords[0].predictionResults);
        }
      }

      const storedReminders = localStorage.getItem(STORAGE_KEYS.remindersKey(email));
      if (storedReminders) setReminders(JSON.parse(storedReminders));

      const storedNotifs = localStorage.getItem(STORAGE_KEYS.notificationsKey(email));
      if (storedNotifs) setNotifications(JSON.parse(storedNotifs));
    } catch (e) {
      console.warn('[MediTrust AI] Local storage initialization note:', e);
    }

    // Load Assessments from Cloud Firestore
    const loadFirestoreAssessments = async () => {
      try {
        const assessmentsRef = collection(db, 'assessments');
        const q = query(assessmentsRef, where('userId', '==', user.uid));
        const querySnapshot = await Promise.race([
          getDocs(q),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500))
        ]);
        if (!querySnapshot) return;

        const cloudRecords: HealthAssessmentRecord[] = [];
        querySnapshot.forEach((docSnap) => {
          const data = docSnap.data() as HealthAssessmentRecord;
          cloudRecords.push(data);
        });

        // Also check user subcollection
        try {
          const userAssessmentsRef = collection(db, 'users', user.uid, 'assessments');
          const subSnapshot = await Promise.race([
            getDocs(userAssessmentsRef),
            new Promise<null>((resolve) => setTimeout(() => resolve(null), 1500))
          ]);
          subSnapshot?.forEach((docSnap) => {
            const data = docSnap.data() as HealthAssessmentRecord;
            if (!cloudRecords.some(r => r.id === data.id)) {
              cloudRecords.push(data);
            }
          });
        } catch {
          // Subcollection fallback
        }

        if (cloudRecords.length > 0) {
          // Sort descending by date
          cloudRecords.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

          setAssessmentRecords(prev => {
            const merged = [...cloudRecords];
            prev.forEach(p => {
              if (!merged.some(m => m.id === p.id)) {
                merged.push(p);
              }
            });
            merged.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            return merged;
          });

          setActiveRecord(cloudRecords[0]);
          setAssessmentDataState(cloudRecords[0].assessmentData);
          setPredictionResultsState(cloudRecords[0].predictionResults);
          setPredictionHistoryState(cloudRecords.map(r => r.predictionResults));

          // Sync to localStorage
          try {
            localStorage.setItem(STORAGE_KEYS.recordsKey(email), JSON.stringify(cloudRecords));
            localStorage.setItem(STORAGE_KEYS.assessmentKey(email), JSON.stringify(cloudRecords[0].assessmentData));
            localStorage.setItem(STORAGE_KEYS.predictionsKey(email), JSON.stringify(cloudRecords[0].predictionResults));
            localStorage.setItem(STORAGE_KEYS.historyKey(email), JSON.stringify(cloudRecords.map(r => r.predictionResults)));
          } catch {
            // LocalStorage fallback
          }
        }
      } catch (err) {
        console.warn('[MediTrust AI] Firestore assessments fetch note:', err);
      }
    };

    loadFirestoreAssessments();
  }, [user]);

  const setAssessmentData = (data: AssessmentData) => {
    setAssessmentDataState(data);
    if (user?.email) {
      localStorage.setItem(STORAGE_KEYS.assessmentKey(user.email), JSON.stringify(data));
    }
  };

  const setPredictionResults = (results: PredictionResults) => {
    setPredictionResultsState(results);
    if (user?.email) {
      localStorage.setItem(STORAGE_KEYS.predictionsKey(user.email), JSON.stringify(results));
    }
  };

  const addPredictionToHistory = (results: PredictionResults) => {
    setPredictionHistoryState(prev => {
      const updated = [results, ...prev];
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.historyKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const selectAssessmentRecord = (record: HealthAssessmentRecord) => {
    setActiveRecord(record);
    setAssessmentDataState(record.assessmentData);
    setPredictionResultsState(record.predictionResults);
  };

  const saveAssessmentAndPrediction = async (
    data: AssessmentData, 
    results: PredictionResults
  ): Promise<HealthAssessmentRecord> => {
    const heightCm = Number(data.height) || 170;
    const weightKg = Number(data.weight) || 70;
    const bmi = heightCm > 0 ? Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1)) : 22.0;

    const recordId = `assessment_${user?.uid || 'patient'}_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const dateFormatted = new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit', 
      minute: '2-digit' 
    });

    const newRecord: HealthAssessmentRecord = {
      id: recordId,
      userId: user?.uid || 'guest_patient',
      userEmail: user?.email || '',
      createdAt: nowIso,
      dateFormatted,
      assessmentData: data,
      predictionResults: results,
      bmi
    };

    // 1. Update React states
    setActiveRecord(newRecord);
    setAssessmentDataState(data);
    setPredictionResultsState(results);
    setPredictionHistoryState(prev => [results, ...prev]);
    setAssessmentRecords(prev => [newRecord, ...prev.filter(r => r.id !== recordId)]);

    // 2. Persist to user-isolated localStorage
    if (user?.email) {
      const email = user.email.toLowerCase();
      try {
        localStorage.setItem(STORAGE_KEYS.assessmentKey(email), JSON.stringify(data));
        localStorage.setItem(STORAGE_KEYS.predictionsKey(email), JSON.stringify(results));
        
        const existingStored = localStorage.getItem(STORAGE_KEYS.recordsKey(email));
        const list: HealthAssessmentRecord[] = existingStored ? JSON.parse(existingStored) : [];
        const filtered = list.filter(r => r.id !== recordId);
        filtered.unshift(newRecord);
        localStorage.setItem(STORAGE_KEYS.recordsKey(email), JSON.stringify(filtered));
        localStorage.setItem(STORAGE_KEYS.historyKey(email), JSON.stringify([results, ...predictionHistory]));
      } catch (err) {
        console.warn("[MediTrust AI] Local storage write notice:", err);
      }
    }

    // 3. Persist to Firebase Firestore in background with non-blocking timeout
    // so offline/unprovisioned Firestore never stalls the Saving -> Prediction transition.
    if (user && user.uid) {
      const firestoreWrite = Promise.all([
        setDoc(doc(db, 'assessments', recordId), newRecord),
        setDoc(doc(db, 'users', user.uid, 'assessments', recordId), newRecord)
      ]).catch((err) => {
        console.warn("[MediTrust AI] Firestore assessment write notice:", err);
      });

      await Promise.race([
        firestoreWrite,
        new Promise<void>((resolve) => setTimeout(resolve, 1200))
      ]);
    }

    // 4. Send Notifications
    addNotification(
      'Assessment Completed',
      `Your health assessment was recorded successfully with BMI of ${bmi} kg/m².`,
      'assessment',
      'success'
    );
    addNotification(
      'AI Risk Prediction Ready',
      `Evaluated 6 condition profiles — Diabetes (${results.diabetes.riskLevel}), Hypertension (${results.hypertension.riskLevel}), Heart (${results.heartDisease.riskLevel}), Stroke (${results.stroke?.riskLevel || 'Low'}), Kidney (${results.kidneyDisease?.riskLevel || 'Low'}), Respiratory (${results.respiratory?.riskLevel || 'Low'}).`,
      'prediction',
      'info'
    );

    return newRecord;
  };

  const addReminder = (reminder: Omit<HealthReminder, 'id'>) => {
    const newReminder: HealthReminder = {
      ...reminder,
      id: `rem_${Date.now()}`
    };
    setReminders(prev => {
      const updated = [...prev, newReminder];
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.remindersKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const toggleReminder = (id: string) => {
    setReminders(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r);
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.remindersKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const deleteReminder = (id: string) => {
    setReminders(prev => {
      const updated = prev.filter(r => r.id !== id);
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.remindersKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const updateReminder = (id: string, updatedFields: Partial<HealthReminder>) => {
    setReminders(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...updatedFields } : r);
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.remindersKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const addNotification = useCallback((
    title: string,
    description: string,
    type: NotificationItem['type'],
    severity: NotificationItem['severity']
  ) => {
    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      title,
      description,
      type,
      severity,
      timestamp: 'Just now',
      read: false
    };

    setNotifications(prev => {
      const updated = [newNotif, ...prev];
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.notificationsKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  }, [user]);

  const markNotificationRead = (id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.notificationsKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.notificationsKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const clearNotifications = () => {
    setNotifications([]);
    if (user?.email) {
      localStorage.removeItem(STORAGE_KEYS.notificationsKey(user.email));
    }
  };

  return (
    <HealthContext.Provider value={{
      assessmentData,
      setAssessmentData,
      predictionResults,
      setPredictionResults,
      predictionHistory,
      addPredictionToHistory,
      assessmentRecords,
      activeRecord,
      selectAssessmentRecord,
      saveAssessmentAndPrediction,
      reminders,
      notifications,
      addReminder,
      toggleReminder,
      deleteReminder,
      updateReminder,
      addNotification,
      markNotificationRead,
      markAllNotificationsRead,
      clearNotifications
    }}>
      {children}
    </HealthContext.Provider>
  );
};

export const useHealthContext = () => {
  const context = useContext(HealthContext);
  if (context === undefined) {
    throw new Error('useHealthContext must be used within a HealthProvider');
  }
  return context;
};
