import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const requiredEnvVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
];

const missingOrPlaceholder: string[] = [];

requiredEnvVars.forEach((varName) => {
  const value = import.meta.env[varName];
  if (
    !value || 
    value.includes('your_') || 
    value.includes('here') || 
    value === 'undefined' || 
    value.trim() === ''
  ) {
    missingOrPlaceholder.push(varName);
  }
});

if (missingOrPlaceholder.length > 0) {
  console.error(
    `❌ Firebase Configuration Error: The following environment variables are missing or contain placeholder values in your .env file:\n` +
    missingOrPlaceholder.map(v => `  - ${v}`).join('\n') +
    `\n\nPlease create or update the .env file in the Vite project root (meditrust-ai/) with your actual Firebase project settings.`
  );
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);
