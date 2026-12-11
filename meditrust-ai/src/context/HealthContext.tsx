import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from './AuthContext';
import { supabase } from '../supabase';
import { STORAGE_KEYS } from '../utils/authStorage';
import type { EmergencyEvaluation, MentalWellnessEvaluation, MLValidationMetrics, VitalInterpretations } from '../utils/clinicalEvaluation';

export type CloudSyncStatus = 'idle' | 'syncing' | 'synced' | 'db-not-created' | 'offline';

export interface AssessmentData {
  age: number | string;
  gender: string;
  height: number | string;
  weight: number | string;
  bloodPressure: string;
  bloodSugar: number | string;
  glucoseType?: 'Fasting' | 'Random';
  heartRate: number | string;
  smokingStatus: string;
  exerciseFrequency: string;
  symptoms: string[];
  // Optional extended clinical & laboratory parameters
  familyHistory?: string;
  totalCholesterol?: number | string;
  hdlCholesterol?: number | string;
  ldlCholesterol?: number | string;
  hba1c?: number | string;
  serumCreatinine?: number | string;
  egfr?: number | string;
  uacr?: number | string;
  spo2?: number | string;
  previousMedicalHistory?: string;
  medicationHistory?: string;
  strokeTiaHistory?: boolean;
  atrialFibrillationHistory?: boolean;
  respiratoryHistory?: string;
  // Mental health, mood & behavioral real-time monitoring inputs
  moodState?: string;
  stressLevel?: number | string;
  sleepHours?: number | string;
  sleepQuality?: string;
  socialEngagement?: string;
  focusEnergy?: string;
  behavioralTriggers?: string;
}

export interface RiskPrediction {
  riskPercentage: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  confidenceScore: number;
  predictionMethod?: string;
  isExperimental?: boolean;
  insufficientDataForReliableScreening?: boolean;
  missingMeasurements?: string[];
  clinicalLimitations?: string;
  validationMetrics?: Partial<MLValidationMetrics>;
  primaryInsight: string;
  recommendation?: string;
  contributingFactors: {
    name: string;
    weight: number;
    shapValue?: number;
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
  emergencyEvaluation?: EmergencyEvaluation;
  vitalInterpretations?: VitalInterpretations;
  mentalWellness?: MentalWellnessEvaluation;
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

interface SupabaseAssessmentRow {
  id: string;
  user_id: string;
  age: string | null;
  gender: string | null;
  height: string | null;
  weight: string | null;
  blood_pressure: string | null;
  blood_sugar: string | null;
  heart_rate: string | null;
  smoking_status: string | null;
  exercise_frequency: string | null;
  symptoms: string[] | null;
  prediction: (PredictionResults & { _clinicalDetails?: Partial<AssessmentData> }) | null;
  clinical_details?: Partial<AssessmentData> | null;
  date_generated: string | null;
  report_exported_at?: string | null;
  created_at: string;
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

  // Cloud Sync State & Metadata Actions
  cloudSyncStatus: CloudSyncStatus;
  refreshCloudData: () => Promise<void>;
  recordReportExport: (info: { assessmentId: string; filename: string }) => Promise<void>;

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

function computeBmiValue(heightRaw: string | number, weightRaw: string | number): number {
  const heightCm = Number(heightRaw) || 170;
  const weightKg = Number(weightRaw) || 70;
  return heightCm > 0 ? Number((weightKg / Math.pow(heightCm / 100, 2)).toFixed(1)) : 22.0;
}

function extractClinicalDetails(data: AssessmentData): Partial<AssessmentData> {
  return {
    glucoseType: data.glucoseType || 'Fasting',
    familyHistory: data.familyHistory || '',
    totalCholesterol: data.totalCholesterol ?? '',
    hdlCholesterol: data.hdlCholesterol ?? '',
    ldlCholesterol: data.ldlCholesterol ?? '',
    hba1c: data.hba1c ?? '',
    serumCreatinine: data.serumCreatinine ?? '',
    egfr: data.egfr ?? '',
    uacr: data.uacr ?? '',
    spo2: data.spo2 ?? '',
    previousMedicalHistory: data.previousMedicalHistory || '',
    medicationHistory: data.medicationHistory || '',
    strokeTiaHistory: Boolean(data.strokeTiaHistory),
    atrialFibrillationHistory: Boolean(data.atrialFibrillationHistory),
    respiratoryHistory: data.respiratoryHistory || '',
    moodState: data.moodState || 'Balanced / Neutral',
    stressLevel: data.stressLevel ?? '',
    sleepHours: data.sleepHours ?? '',
    sleepQuality: data.sleepQuality || 'Restful',
    socialEngagement: data.socialEngagement || 'Moderate',
    focusEnergy: data.focusEnergy || 'Moderate',
    behavioralTriggers: data.behavioralTriggers || '',
  };
}

function rowToRecord(row: SupabaseAssessmentRow, email: string): HealthAssessmentRecord | null {
  if (!row?.id || !row.prediction) return null;
  const details = row.clinical_details || row.prediction._clinicalDetails || {};
  const assessmentData: AssessmentData = {
    age: row.age ?? '',
    gender: row.gender ?? 'Male',
    height: row.height ?? '',
    weight: row.weight ?? '',
    bloodPressure: row.blood_pressure ?? '',
    bloodSugar: row.blood_sugar ?? '',
    glucoseType: details.glucoseType === 'Random' ? 'Random' : 'Fasting',
    heartRate: row.heart_rate ?? '',
    smokingStatus: row.smoking_status ?? 'Never',
    exerciseFrequency: row.exercise_frequency ?? 'Weekly',
    symptoms: Array.isArray(row.symptoms) ? row.symptoms : [],
    familyHistory: details.familyHistory ?? '',
    totalCholesterol: details.totalCholesterol ?? '',
    hdlCholesterol: details.hdlCholesterol ?? '',
    ldlCholesterol: details.ldlCholesterol ?? '',
    hba1c: details.hba1c ?? '',
    serumCreatinine: details.serumCreatinine ?? '',
    egfr: details.egfr ?? '',
    uacr: details.uacr ?? '',
    spo2: details.spo2 ?? '',
    previousMedicalHistory: details.previousMedicalHistory ?? '',
    medicationHistory: details.medicationHistory ?? '',
    strokeTiaHistory: Boolean(details.strokeTiaHistory),
    atrialFibrillationHistory: Boolean(details.atrialFibrillationHistory),
    respiratoryHistory: details.respiratoryHistory ?? '',
    moodState: details.moodState ?? 'Balanced / Neutral',
    stressLevel: details.stressLevel ?? '',
    sleepHours: details.sleepHours ?? '',
    sleepQuality: details.sleepQuality ?? 'Restful',
    socialEngagement: details.socialEngagement ?? 'Moderate',
    focusEnergy: details.focusEnergy ?? 'Moderate',
    behavioralTriggers: details.behavioralTriggers ?? '',
  };
  const createdAt = row.created_at || new Date().toISOString();
  const dateFormatted =
    row.date_generated ||
    row.prediction.dateGenerated ||
    new Date(createdAt).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  return {
    id: row.id,
    userId: row.user_id,
    userEmail: email,
    createdAt,
    dateFormatted,
    assessmentData,
    predictionResults: {
      ...row.prediction,
      dateGenerated: row.prediction.dateGenerated || dateFormatted,
    },
    bmi: computeBmiValue(assessmentData.height, assessmentData.weight),
  };
}

function recordToSupabaseRow(uid: string, record: HealthAssessmentRecord, includeClinicalCol = true) {
  const clinicalDetails = extractClinicalDetails(record.assessmentData);
  const base = {
    id: record.id,
    user_id: uid,
    age: String(record.assessmentData.age ?? ''),
    gender: String(record.assessmentData.gender ?? ''),
    height: String(record.assessmentData.height ?? ''),
    weight: String(record.assessmentData.weight ?? ''),
    blood_pressure: String(record.assessmentData.bloodPressure ?? ''),
    blood_sugar: String(record.assessmentData.bloodSugar ?? ''),
    heart_rate: String(record.assessmentData.heartRate ?? ''),
    smoking_status: String(record.assessmentData.smokingStatus ?? 'Never'),
    exercise_frequency: String(record.assessmentData.exerciseFrequency ?? 'Weekly'),
    symptoms: record.assessmentData.symptoms ?? [],
    prediction: {
      ...record.predictionResults,
      _clinicalDetails: clinicalDetails,
    },
    date_generated: record.predictionResults.dateGenerated || record.dateFormatted,
    created_at: record.createdAt,
  };
  return includeClinicalCol ? { ...base, clinical_details: clinicalDetails } : base;
}

export const HealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();

  const [assessmentData, setAssessmentDataState] = useState<AssessmentData | null>(null);
  const [predictionResults, setPredictionResultsState] = useState<PredictionResults | null>(null);
  const [predictionHistory, setPredictionHistoryState] = useState<PredictionResults[]>([]);
  const [assessmentRecords, setAssessmentRecords] = useState<HealthAssessmentRecord[]>([]);
  const [activeRecord, setActiveRecord] = useState<HealthAssessmentRecord | null>(null);

  const [reminders, setReminders] = useState<HealthReminder[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<CloudSyncStatus>('idle');
  const migratedIdsRef = useRef<Set<string>>(new Set());

  const persistRecordToSupabase = useCallback(async (uid: string, record: HealthAssessmentRecord) => {
    const rowWithCol = recordToSupabaseRow(uid, record, true);
    const { error } = await supabase.from('assessments').upsert(rowWithCol, { onConflict: 'id' });
    if (error) {
      if (error.code === 'PGRST204' || (error.message || '').includes('clinical_details')) {
        const fallbackRow = recordToSupabaseRow(uid, record, false);
        const { error: retryErr } = await supabase.from('assessments').upsert(fallbackRow, { onConflict: 'id' });
        if (retryErr) throw retryErr;
        return;
      }
      throw error;
    }
  }, []);

  const mergeAndApplyRecords = useCallback(
    (cloudList: HealthAssessmentRecord[], email: string, uid?: string) => {
      let cachedLocal: HealthAssessmentRecord[] = [];
      try {
        const storedRecords = localStorage.getItem(STORAGE_KEYS.recordsKey(email));
        if (storedRecords) cachedLocal = JSON.parse(storedRecords);
      } catch {
        // Ignore corrupt cache
      }

      const byId = new Map<string, HealthAssessmentRecord>();
      cloudList.forEach((r) => {
        if (r && r.id) byId.set(r.id, r);
      });
      cachedLocal.forEach((r) => {
        if (r && r.id && !byId.has(r.id)) byId.set(r.id, r);
      });

      const merged = Array.from(byId.values()).sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );

      if (uid && !uid.includes('sandbox')) {
        const cloudIds = new Set(cloudList.map((r) => r.id));
        const pendingLocal = cachedLocal.filter(
          (r) => r?.id && !cloudIds.has(r.id) && !migratedIdsRef.current.has(r.id)
        );
        pendingLocal.forEach((localRec) => {
          migratedIdsRef.current.add(localRec.id);
          const normalizedRec: HealthAssessmentRecord = { ...localRec, userId: uid, userEmail: email };
          void persistRecordToSupabase(uid, normalizedRec).catch(() => {});
        });
      }

      if (merged.length > 0) {
        setAssessmentRecords(merged);
        setActiveRecord((curr) => (curr ? merged.find((m) => m.id === curr.id) || merged[0] : merged[0]));
        setAssessmentDataState(merged[0].assessmentData);
        setPredictionResultsState(merged[0].predictionResults);
        setPredictionHistoryState(merged.map((r) => r.predictionResults));

        try {
          localStorage.setItem(STORAGE_KEYS.recordsKey(email), JSON.stringify(merged));
          localStorage.setItem(STORAGE_KEYS.assessmentKey(email), JSON.stringify(merged[0].assessmentData));
          localStorage.setItem(STORAGE_KEYS.predictionsKey(email), JSON.stringify(merged[0].predictionResults));
          localStorage.setItem(STORAGE_KEYS.historyKey(email), JSON.stringify(merged.map((r) => r.predictionResults)));
        } catch {
          // LocalStorage quota fallback
        }
      }
    },
    [persistRecordToSupabase]
  );

  const fetchAssessmentsFromSupabase = useCallback(
    async (uid: string, email: string) => {
      setCloudSyncStatus('syncing');
      try {
        const { data, error } = await supabase
          .from('assessments')
          .select('*')
          .eq('user_id', uid)
          .order('created_at', { ascending: false });

        if (error) {
          const msg = (error.message || '').toLowerCase();
          if (error.code === 'PGRST205' || error.code === '42P01' || msg.includes('does not exist')) {
            setCloudSyncStatus('db-not-created');
          } else {
            setCloudSyncStatus('offline');
          }
          console.warn('[MediTrust AI] Supabase assessments sync notice:', error.message);
          return;
        }

        const records = ((data || []) as SupabaseAssessmentRow[])
          .map((row) => rowToRecord(row, email))
          .filter((r): r is HealthAssessmentRecord => r !== null);

        setCloudSyncStatus('synced');
        mergeAndApplyRecords(records, email, uid);
      } catch (err) {
        setCloudSyncStatus('offline');
        console.warn('[MediTrust AI] Supabase fetch error:', err);
      }
    },
    [mergeAndApplyRecords]
  );

  // 1. Real-time Supabase Postgres + Local Cache Synchronization
  useEffect(() => {
    if (!user || !user.email) {
      Promise.resolve().then(() => {
        setAssessmentDataState(null);
        setPredictionResultsState(null);
        setPredictionHistoryState([]);
        setAssessmentRecords([]);
        setActiveRecord(null);
        setReminders([]);
        setNotifications([]);
        setCloudSyncStatus('idle');
      });
      return;
    }

    const email = user.email.toLowerCase().trim();

    Promise.resolve().then(() => {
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
          if (parsedRecords.length > 0) {
            setActiveRecord((curr) => curr || parsedRecords[0]);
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
    });

    if (!user.uid || user.uid.includes('sandbox')) {
      return;
    }

    void fetchAssessmentsFromSupabase(user.uid, email);

    const channel = supabase
      .channel(`meditrust_assessments_${user.uid}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'assessments',
          filter: `user_id=eq.${user.uid}`,
        },
        () => {
          void fetchAssessmentsFromSupabase(user.uid, email);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [user, fetchAssessmentsFromSupabase]);

  const refreshCloudData = useCallback(async () => {
    if (!user?.uid || !user.email || user.uid.includes('sandbox')) return;
    await fetchAssessmentsFromSupabase(user.uid, user.email.toLowerCase().trim());
  }, [user, fetchAssessmentsFromSupabase]);

  const recordReportExport = useCallback(
    async (info: { assessmentId: string; filename: string }) => {
      if (!user?.uid || user.uid.includes('sandbox')) return;
      try {
        await supabase
          .from('assessments')
          .update({ report_exported_at: new Date().toISOString() })
          .eq('id', info.assessmentId)
          .eq('user_id', user.uid);
      } catch {
        // Non-blocking report metadata note
      }
    },
    [user]
  );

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
    setPredictionHistoryState((prev) => {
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
    const bmi = computeBmiValue(data.height, data.weight);

    const recordId = `assessment_${user?.uid || 'patient'}_${Date.now()}`;
    const nowIso = new Date().toISOString();
    const dateFormatted = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const newRecord: HealthAssessmentRecord = {
      id: recordId,
      userId: user?.uid || 'guest_patient',
      userEmail: user?.email || '',
      createdAt: nowIso,
      dateFormatted,
      assessmentData: data,
      predictionResults: results,
      bmi,
    };

    setActiveRecord(newRecord);
    setAssessmentDataState(data);
    setPredictionResultsState(results);
    setPredictionHistoryState((prev) => [results, ...prev]);
    setAssessmentRecords((prev) => [newRecord, ...prev.filter((r) => r.id !== recordId)]);

    if (user?.email) {
      const email = user.email.toLowerCase();
      try {
        localStorage.setItem(STORAGE_KEYS.assessmentKey(email), JSON.stringify(data));
        localStorage.setItem(STORAGE_KEYS.predictionsKey(email), JSON.stringify(results));

        const existingStored = localStorage.getItem(STORAGE_KEYS.recordsKey(email));
        const list: HealthAssessmentRecord[] = existingStored ? JSON.parse(existingStored) : [];
        const filtered = list.filter((r) => r.id !== recordId);
        filtered.unshift(newRecord);
        localStorage.setItem(STORAGE_KEYS.recordsKey(email), JSON.stringify(filtered));
        localStorage.setItem(STORAGE_KEYS.historyKey(email), JSON.stringify([results, ...predictionHistory]));
      } catch (err) {
        console.warn('[MediTrust AI] Local storage write notice:', err);
      }
    }

    if (user && user.uid && !user.uid.includes('sandbox')) {
      const cloudWrite = persistRecordToSupabase(user.uid, newRecord)
        .then(() => setCloudSyncStatus('synced'))
        .catch((err) => {
          console.warn('[MediTrust AI] Supabase assessment write notice:', err);
        });

      await Promise.race([
        cloudWrite,
        new Promise<void>((resolve) => setTimeout(resolve, 1500)),
      ]);
    }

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
      id: `rem_${Date.now()}`,
    };
    setReminders((prev) => {
      const updated = [...prev, newReminder];
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.remindersKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const toggleReminder = (id: string) => {
    setReminders((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r));
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.remindersKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const deleteReminder = (id: string) => {
    setReminders((prev) => {
      const updated = prev.filter((r) => r.id !== id);
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.remindersKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const updateReminder = (id: string, updatedFields: Partial<HealthReminder>) => {
    setReminders((prev) => {
      const updated = prev.map((r) => (r.id === id ? { ...r, ...updatedFields } : r));
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.remindersKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const addNotification = useCallback(
    (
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
        read: false,
      };

      setNotifications((prev) => {
        const updated = [newNotif, ...prev];
        if (user?.email) {
          localStorage.setItem(STORAGE_KEYS.notificationsKey(user.email), JSON.stringify(updated));
        }
        return updated;
      });
    },
    [user]
  );

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      if (user?.email) {
        localStorage.setItem(STORAGE_KEYS.notificationsKey(user.email), JSON.stringify(updated));
      }
      return updated;
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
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
    <HealthContext.Provider
      value={{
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
        cloudSyncStatus,
        refreshCloudData,
        recordReportExport,
        reminders,
        notifications,
        addReminder,
        toggleReminder,
        deleteReminder,
        updateReminder,
        addNotification,
        markNotificationRead,
        markAllNotificationsRead,
        clearNotifications,
      }}
    >
      {children}
    </HealthContext.Provider>
  );
};

export const useHealthContext = () => {
  const context = useContext(HealthContext);
  if (context === undefined) {
    throw new Error('useHealthContext must be used within an AuthProvider');
  }
  return context;
};
