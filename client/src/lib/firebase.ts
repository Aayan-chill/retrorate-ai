import { DEMO_MODE } from '../config';
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

// Read Firebase config from Vite env — API key is required for auth to work.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const hasFirebase = !DEMO_MODE && Boolean(firebaseConfig.apiKey);

let app: any = null;
let _auth: any = null;

if (hasFirebase) {
  app = initializeApp(firebaseConfig);
  _auth = getAuth(app);
} else if (!DEMO_MODE) {
  // In some deployment flows the Firebase web app isn't registered yet
  // (or env vars weren't provided). Make the absence explicit so callers
  // can avoid calling Firebase functions and crashing the app.
  console.warn('Firebase not configured — auth disabled (no VITE_FIREBASE_API_KEY)');
}

export const auth = _auth;

/**
 * Safely return a current user's ID token or null when Firebase isn't configured
 */
export async function getIdToken(): Promise<string | null> {
  if (!auth) return null;
  try {
    const user = auth.currentUser;
    if (!user) return null;
    return await user.getIdToken();
  } catch (e) {
    console.warn('getIdToken failed', e);
    return null;
  }
}

/**
 * Convenience helper to sign in with Google (used by the sign-in gate)
 */
export async function signInWithGoogle(): Promise<void> {
  if (!auth) throw new Error('Firebase auth not configured');
  try {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  } catch (e) {
    console.warn('signInWithGoogle failed', e);
    throw e;
  }
}
