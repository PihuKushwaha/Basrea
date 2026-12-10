import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// No keys => demo mode (browser-only data) so the site can be previewed without Firebase.
export const DEMO_MODE = !config.apiKey

export const app = DEMO_MODE ? null : initializeApp(config)
export const auth = DEMO_MODE ? null : getAuth(app)
export const db = DEMO_MODE ? null : getFirestore(app)
export const storage = DEMO_MODE ? null : getStorage(app)
