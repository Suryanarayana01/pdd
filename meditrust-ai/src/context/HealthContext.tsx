import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export interface AssessmentData {
  age: number | '';
  gender: string;
  height: number | '';
  weight: number | '';
  bloodPressure: string;
  bloodSugar: number | '';
  heartRate: number | '';
  smokingStatus: string;
  exerciseFrequency: string;
  symptoms: string[];
}

export interface RiskPrediction {
  riskPercentage: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  confidenceScore: number;
  contributingFactors: { name: string; weight: number; color: string; description: string }[];
  primaryInsight: string;
}

export interface PredictionResults {
  diabetes: RiskPrediction;
  hypertension: RiskPrediction;
  heartDisease: RiskPrediction;
  dateGenerated: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  reviews: number;
  experience: string;
  fee: number;
  online: boolean;
  avatar: string;
  bio: string;
}

export interface ConsultationRequest {
  id: string;
  patientName: string;
  patientEmail: string;
  age: number;
  gender: string;
  symptoms: string[];
  predictionName: string;
  predictionProbability: number;
  reportedNotes: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  recommendation?: string;
  prescriptionNotes?: string;
  dateGenerated: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  doctorName: string;
  patientName: string;
  patientEmail: string;
  date: string;
  time: string;
  type: 'Video' | 'Chat';
  status: 'Upcoming' | 'Completed' | 'Cancelled';
}

export interface ChatMessage {
  id: string;
  consultationId: string;
  sender: 'patient' | 'doctor';
  text: string;
  timestamp: string;
  attachment?: string;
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

export interface HealthReminder {
  id: string;
  title: string;
  type: 'Medicine' | 'Exercise' | 'Health assessment' | 'Doctor appointment' | 'Blood pressure check' | 'Blood sugar check';
  date: string;
  time: string;
  repeat: 'None' | 'Daily' | 'Weekly';
  active: boolean;
}

interface HealthContextType {
  assessmentData: AssessmentData | null;
  setAssessmentData: (data: AssessmentData) => void;
  predictionResults: PredictionResults | null;
  setPredictionResults: (results: PredictionResults) => void;
  predictionHistory: PredictionResults[];
  addPredictionToHistory: (results: PredictionResults) => void;
  
  doctors: Doctor[];
  consultationRequests: ConsultationRequest[];
  appointments: Appointment[];
  chatMessages: ChatMessage[];
  reminders: HealthReminder[];
  notifications: NotificationItem[];
  
  addConsultationRequest: (request: Omit<ConsultationRequest, 'id' | 'status' | 'dateGenerated'>) => void;
  updateConsultationRequest: (id: string, status: 'Approved' | 'Rejected', recommendation: string, prescriptionNotes: string) => void;
  bookAppointment: (appointment: Omit<Appointment, 'id' | 'status'>) => void;
  sendChatMessage: (consultationId: string, sender: 'patient' | 'doctor', text: string) => void;
  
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

const DEFAULT_DOCTORS: Doctor[] = [
  {
    id: 'dr_anika',
    name: 'Dr. Anika Verma',
    specialty: 'Neurologist',
    rating: 4.9,
    reviews: 124,
    experience: '12 Yrs',
    fee: 1000,
    online: true,
    avatar: 'https://i.pravatar.cc/150?u=dr_anika',
    bio: 'Dr. Anika Verma is a leading neurologist specializing in cognitive disorders and headache management, with over 12 years of experience at top neurological clinics.'
  },
  {
    id: 'dr_rajesh',
    name: 'Dr. Rajesh Kumar',
    specialty: 'Cardiologist',
    rating: 4.8,
    reviews: 89,
    experience: '15 Yrs',
    fee: 1200,
    online: true,
    avatar: 'https://i.pravatar.cc/150?u=dr_rajesh',
    bio: 'Dr. Rajesh Kumar has extensive experience in cardiovascular health, lipid management, and clinical cardiology. He has practiced internationally for over 15 years.'
  },
  {
    id: 'dr_sarah',
    name: 'Dr. Sarah Lee',
    specialty: 'General Physician',
    rating: 4.7,
    reviews: 210,
    experience: '8 Yrs',
    fee: 800,
    online: false,
    avatar: 'https://i.pravatar.cc/150?u=dr_sarah',
    bio: 'Dr. Sarah Lee is a dedicated family physician passionate about preventative medicine, digital therapeutics, and primary diagnostic checkups.'
  }
];

export const HealthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  const [assessmentData, setAssessmentDataState] = useState<AssessmentData | null>(null);
  const [predictionResults, setPredictionResultsState] = useState<PredictionResults | null>(null);
  const [predictionHistory, setPredictionHistoryState] = useState<PredictionResults[]>([]);
  
  const [doctors] = useState<Doctor[]>(DEFAULT_DOCTORS);
  
  // Shared database keys in localStorage
  const [consultationRequests, setConsultationRequests] = useState<ConsultationRequest[]>(() => {
    const saved = localStorage.getItem('medi_global_consultation_requests');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('medi_global_appointments');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('medi_global_chat_messages');
    return saved ? JSON.parse(saved) : [];
  });

  // User-isolated states
  const [reminders, setReminders] = useState<HealthReminder[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  // Synchronize dynamic states when user changes
  useEffect(() => {
    if (user) {
      const email = user.email.toLowerCase();
      
      // Load user-isolated assessment, prediction results, prediction history
      try {
        const savedAssessment = localStorage.getItem(`medi_assessment_${email}`);
        setAssessmentDataState(savedAssessment ? JSON.parse(savedAssessment) : null);
      } catch {
        setAssessmentDataState(null);
      }

      try {
        const savedPredictions = localStorage.getItem(`medi_predictions_${email}`);
        setPredictionResultsState(savedPredictions ? JSON.parse(savedPredictions) : null);
      } catch {
        setPredictionResultsState(null);
      }

      try {
        const savedHistory = localStorage.getItem(`medi_history_${email}`);
        setPredictionHistoryState(savedHistory ? JSON.parse(savedHistory) : []);
      } catch {
        setPredictionHistoryState([]);
      }

      // Load user-isolated reminders
      try {
        const savedReminders = localStorage.getItem(`medi_reminders_${email}`);
        setReminders(savedReminders ? JSON.parse(savedReminders) : []);
      } catch {
        setReminders([]);
      }

      // Load user-isolated notifications
      try {
        const savedNotifications = localStorage.getItem(`medi_notifications_${email}`);
        setNotifications(savedNotifications ? JSON.parse(savedNotifications) : []);
      } catch {
        setNotifications([]);
      }
    } else {
      setAssessmentDataState(null);
      setPredictionResultsState(null);
      setPredictionHistoryState([]);
      setReminders([]);
      setNotifications([]);
    }
  }, [user]);

  // Sync shared lists to localStorage
  useEffect(() => {
    localStorage.setItem('medi_global_consultation_requests', JSON.stringify(consultationRequests));
  }, [consultationRequests]);

  useEffect(() => {
    localStorage.setItem('medi_global_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('medi_global_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  const setAssessmentData = (data: AssessmentData) => {
    setAssessmentDataState(data);
    if (user) {
      localStorage.setItem(`medi_assessment_${user.email.toLowerCase()}`, JSON.stringify(data));
    }
  };

  const setPredictionResults = (results: PredictionResults) => {
    setPredictionResultsState(results);
    if (user) {
      localStorage.setItem(`medi_predictions_${user.email.toLowerCase()}`, JSON.stringify(results));
    }
  };

  const addPredictionToHistory = (results: PredictionResults) => {
    setPredictionHistoryState(prev => {
      const updated = [results, ...prev];
      if (user) {
        localStorage.setItem(`medi_history_${user.email.toLowerCase()}`, JSON.stringify(updated));
      }
      return updated;
    });
  };

  const addConsultationRequest = (request: Omit<ConsultationRequest, 'id' | 'status' | 'dateGenerated'>) => {
    const newReq: ConsultationRequest = {
      ...request,
      id: `req_${Date.now()}`,
      status: 'Pending',
      dateGenerated: new Date().toLocaleDateString()
    };
    setConsultationRequests(prev => [newReq, ...prev]);
  };

  const updateConsultationRequest = (id: string, status: 'Approved' | 'Rejected', recommendation: string, prescriptionNotes: string) => {
    setConsultationRequests(prev =>
      prev.map(req =>
        req.id === id
          ? { ...req, status, recommendation, prescriptionNotes }
          : req
      )
    );
  };

  const bookAppointment = (appointment: Omit<Appointment, 'id' | 'status'>) => {
    const newApt: Appointment = {
      ...appointment,
      id: `apt_${Date.now()}`,
      status: 'Upcoming'
    };
    setAppointments(prev => [newApt, ...prev]);
  };

  const sendChatMessage = (consultationId: string, sender: 'patient' | 'doctor', text: string) => {
    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      consultationId,
      sender,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatMessages(prev => [...prev, newMsg]);
  };

  // Reminders Actions
  const addReminder = (rem: Omit<HealthReminder, 'id'>) => {
    if (!user) return;
    const email = user.email.toLowerCase();
    const newRem: HealthReminder = {
      ...rem,
      id: `rem_${Date.now()}`
    };
    setReminders(prev => {
      const updated = [...prev, newRem];
      localStorage.setItem(`medi_reminders_${email}`, JSON.stringify(updated));
      return updated;
    });
    
    // Auto-notify reminder created
    addNotification(
      'Health Reminder Created',
      `You will be notified for "${rem.title}" at ${rem.time}.`,
      'reminder',
      'info'
    );
  };

  const toggleReminder = (id: string) => {
    if (!user) return;
    const email = user.email.toLowerCase();
    setReminders(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, active: !r.active } : r);
      localStorage.setItem(`medi_reminders_${email}`, JSON.stringify(updated));
      return updated;
    });
  };

  const deleteReminder = (id: string) => {
    if (!user) return;
    const email = user.email.toLowerCase();
    setReminders(prev => {
      const updated = prev.filter(r => r.id !== id);
      localStorage.setItem(`medi_reminders_${email}`, JSON.stringify(updated));
      return updated;
    });
  };

  const updateReminder = (id: string, updatedFields: Partial<HealthReminder>) => {
    if (!user) return;
    const email = user.email.toLowerCase();
    setReminders(prev => {
      const updated = prev.map(r => r.id === id ? { ...r, ...updatedFields } : r);
      localStorage.setItem(`medi_reminders_${email}`, JSON.stringify(updated));
      return updated;
    });
  };

  // Notifications Actions (isolated per user)
  const addNotification = (
    title: string, 
    description: string, 
    type: NotificationItem['type'], 
    severity: NotificationItem['severity']
  ) => {
    if (!user) return;
    const email = user.email.toLowerCase();
    const newNotif: NotificationItem = {
      id: `notif_${Date.now()}`,
      title,
      description,
      type,
      severity,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false
    };
    setNotifications(prev => {
      const updated = [newNotif, ...prev];
      localStorage.setItem(`medi_notifications_${email}`, JSON.stringify(updated));
      return updated;
    });
  };

  const markNotificationRead = (id: string) => {
    if (!user) return;
    const email = user.email.toLowerCase();
    setNotifications(prev => {
      const updated = prev.map(n => n.id === id ? { ...n, read: true } : n);
      localStorage.setItem(`medi_notifications_${email}`, JSON.stringify(updated));
      return updated;
    });
  };

  const markAllNotificationsRead = () => {
    if (!user) return;
    const email = user.email.toLowerCase();
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, read: true }));
      localStorage.setItem(`medi_notifications_${email}`, JSON.stringify(updated));
      return updated;
    });
  };

  const clearNotifications = () => {
    if (!user) return;
    const email = user.email.toLowerCase();
    setNotifications([]);
    localStorage.setItem(`medi_notifications_${email}`, JSON.stringify([]));
  };

  return (
    <HealthContext.Provider value={{
      assessmentData,
      setAssessmentData,
      predictionResults,
      setPredictionResults,
      predictionHistory,
      addPredictionToHistory,
      doctors,
      consultationRequests,
      appointments,
      chatMessages,
      reminders,
      notifications,
      addConsultationRequest,
      updateConsultationRequest,
      bookAppointment,
      sendChatMessage,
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
