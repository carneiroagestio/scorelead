import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Placeholders permitem rodar localmente em DEMO_MODE sem credenciais —
// qualquer chamada real ao banco/auth falhará com erro claro.
const firebaseConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY as string) || 'demo-placeholder-key',
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string) || 'demo.firebaseapp.com',
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID as string) || 'demo-project',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string,
  appId: (import.meta.env.VITE_FIREBASE_APP_ID as string) || 'demo-app-id',
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
