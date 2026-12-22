import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendPasswordResetEmail,
  signOut,
  Auth,
  User as FirebaseUser,
} from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL, FirebaseStorage } from 'firebase/storage';
import { getAnalytics, isSupported as isAnalyticsSupported, Analytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || '',
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || '',
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || '',
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || '',
};

function isRealFirebaseValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes('<') || trimmed.includes('>')) return false;
  if (trimmed.includes('your-firebase-')) return false;
  if (trimmed.includes('ExampleKey')) return false;
  if (trimmed.includes('AIzaSyA0B1C2')) return false;
  if (trimmed.includes('replace-with')) return false;
  return true;
}

export const isFirebaseConfigured = Boolean(
  isRealFirebaseValue(firebaseConfig.apiKey) &&
  isRealFirebaseValue(firebaseConfig.projectId) &&
  isRealFirebaseValue(firebaseConfig.authDomain)
);

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let storage: FirebaseStorage | undefined;
let analytics: Analytics | undefined;
let googleProvider: GoogleAuthProvider | undefined;

if (typeof window !== 'undefined') {
  try {
    if (getApps().length > 0) {
      app = getApp();
    } else if (isFirebaseConfigured) {
      app = initializeApp(firebaseConfig);
    }

    if (app) {
      auth = getAuth(app);
      storage = getStorage(app);
      googleProvider = new GoogleAuthProvider();
      googleProvider.setCustomParameters({ prompt: 'select_account' });

      if (firebaseConfig.measurementId) {
        isAnalyticsSupported()
          .then((supported) => {
            if (supported && app) {
              analytics = getAnalytics(app);
            }
          })
          .catch(() => {
            // Analytics is optional and may be blocked by browser privacy settings.
          });
      }
    }
  } catch (err) {
    console.warn('Firebase initialization notice:', err);
  }
}

export { app, auth, storage, analytics, googleProvider };

export interface FirebaseUserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified: boolean;
}

export interface FirebaseSignInResult {
  user: FirebaseUserProfile;
  idToken: string;
}

function mapFirebaseUser(fbUser: FirebaseUser, idToken: string): FirebaseSignInResult {
  return {
    user: {
      uid: fbUser.uid,
      email: fbUser.email,
      displayName: fbUser.displayName,
      photoURL: fbUser.photoURL,
      emailVerified: fbUser.emailVerified,
    },
    idToken,
  };
}

function formatFirebaseAuthError(err: any): Error {
  const code = err?.code as string | undefined;
  const message = (err?.message as string | undefined) || '';

  if (code === 'auth/popup-blocked' || message.toLowerCase().includes('popup blocked')) {
    const wrapped = new Error(
      'Google sign-in popup was blocked by your browser or extension. Allow popups for this site or allow redirect login.'
    ) as Error & { code?: string };
    wrapped.code = 'auth/popup-blocked';
    return wrapped;
  }
  if (code === 'auth/popup-closed-by-user') {
    const wrapped = new Error('Google sign-in popup was closed before completion.') as Error & { code?: string };
    wrapped.code = code;
    return wrapped;
  }
  if (code === 'auth/unauthorized-domain') {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    const wrapped = new Error(
      `Domain "${host}" is not authorized in Firebase Console (Authentication > Settings > Authorized domains). Add "${host}" there and try again.`
    ) as Error & { code?: string };
    wrapped.code = code;
    return wrapped;
  }
  if (code === 'auth/api-key-not-valid' || code === 'auth/invalid-api-key') {
    const wrapped = new Error(
      'Invalid Firebase API Key. Please verify NEXT_PUBLIC_FIREBASE_API_KEY in environment variables.'
    ) as Error & { code?: string };
    wrapped.code = code;
    return wrapped;
  }
  if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
    const wrapped = new Error(
      'This sign-in provider is disabled in Firebase Console (Authentication > Sign-in method). Enable Google and Email/Password there.'
    ) as Error & { code?: string };
    wrapped.code = code;
    return wrapped;
  }
  if (code === 'auth/email-already-in-use') {
    const wrapped = new Error('An account with this email already exists. Try signing in instead.') as Error & {
      code?: string;
    };
    wrapped.code = code;
    return wrapped;
  }
  if (code === 'auth/weak-password') {
    const wrapped = new Error('Password must be at least 6 characters long.') as Error & { code?: string };
    wrapped.code = code;
    return wrapped;
  }
  if (message.toLowerCase().includes('illegal url for new iframe')) {
    return new Error(
      'Invalid Firebase Auth Domain or API Key (looks like a placeholder value). Replace NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN and NEXT_PUBLIC_FIREBASE_API_KEY in Vercel Environment Variables with your real Firebase Console values, then redeploy.'
    );
  }
  return new Error(message || 'Firebase authentication failed.');
}

function assertFirebaseAuthReady(): Auth {
  if (!isFirebaseConfigured) {
    throw new Error(
      'Firebase Authentication is not configured in this environment. Add NEXT_PUBLIC_FIREBASE_* variables in Vercel Project Settings (or frontend/.env.local) and redeploy.'
    );
  }
  if (!auth) {
    throw new Error('Firebase Authentication failed to initialize in the browser.');
  }
  return auth;
}

/**
 * Sign in with Google using Firebase Authentication popup.
 */
export async function signInWithGooglePopup(): Promise<FirebaseSignInResult> {
  const fbAuth = assertFirebaseAuthReady();
  if (!googleProvider) {
    throw new Error('Google Sign-In provider is not initialized.');
  }

  try {
    const credential = await signInWithPopup(fbAuth, googleProvider);
    const idToken = await credential.user.getIdToken();
    return mapFirebaseUser(credential.user, idToken);
  } catch (err: any) {
    throw formatFirebaseAuthError(err);
  }
}

/**
 * Trigger a full-page redirect for Google Sign-In (popup-free fallback).
 */
export async function signInWithGoogleRedirect(): Promise<'redirect-initiated'> {
  const fbAuth = assertFirebaseAuthReady();
  if (!googleProvider) {
    throw new Error('Google Sign-In provider is not initialized.');
  }

  try {
    await signInWithRedirect(fbAuth, googleProvider);
    return 'redirect-initiated';
  } catch (err: any) {
    throw formatFirebaseAuthError(err);
  }
}

/**
 * Complete Google Sign-In after returning from a Firebase redirect flow.
 */
export async function getGoogleRedirectResult(): Promise<{
  user?: FirebaseUserProfile;
  idToken?: string;
  error?: string;
}> {
  if (!auth) {
    return {};
  }

  try {
    const result = await getRedirectResult(auth);
    if (!result?.user) {
      return {};
    }
    const idToken = await result.user.getIdToken();
    return mapFirebaseUser(result.user, idToken);
  } catch (err: any) {
    return { error: formatFirebaseAuthError(err).message };
  }
}

/**
 * Sign in with Google using popup, automatically falling back to redirect if popups are blocked.
 */
export async function signInWithGoogleWithFallback(): Promise<{
  success: boolean;
  user?: FirebaseUserProfile;
  idToken?: string;
  error?: string;
  usedRedirect: boolean;
}> {
  try {
    const result = await signInWithGooglePopup();
    return {
      success: true,
      user: result.user,
      idToken: result.idToken,
      usedRedirect: false,
    };
  } catch (popupErr: any) {
    const isPopupBlocked =
      popupErr?.code === 'auth/popup-blocked' ||
      (typeof popupErr?.message === 'string' &&
        popupErr.message.toLowerCase().includes('popup blocked'));

    if (isPopupBlocked) {
      await signInWithGoogleRedirect();
      return {
        success: false,
        usedRedirect: true,
      };
    }
    throw popupErr;
  }
}

/**
 * Sign in with email & password via Firebase Auth.
 */
export async function signInWithFirebaseEmail(email: string, pass: string): Promise<FirebaseSignInResult> {
  const fbAuth = assertFirebaseAuthReady();
  try {
    const credential = await signInWithEmailAndPassword(fbAuth, email, pass);
    const idToken = await credential.user.getIdToken();
    return mapFirebaseUser(credential.user, idToken);
  } catch (err: any) {
    throw formatFirebaseAuthError(err);
  }
}

/**
 * Register with email & password via Firebase Auth.
 */
export async function registerWithFirebaseEmail(
  email: string,
  pass: string,
  fullName?: string
): Promise<FirebaseSignInResult> {
  const fbAuth = assertFirebaseAuthReady();
  try {
    const credential = await createUserWithEmailAndPassword(fbAuth, email, pass);
    if (fullName && fullName.trim()) {
      await updateProfile(credential.user, { displayName: fullName.trim() }).catch(() => {});
    }
    const idToken = await credential.user.getIdToken();
    return mapFirebaseUser(credential.user, idToken);
  } catch (err: any) {
    throw formatFirebaseAuthError(err);
  }
}

/**
 * Send password reset email via Firebase Auth.
 */
export async function sendFirebasePasswordReset(email: string): Promise<void> {
  if (!auth) throw new Error('Firebase Authentication is not initialized.');
  await sendPasswordResetEmail(auth, email);
}

/**
 * Sign out from Firebase Auth.
 */
export async function signOutFirebase(): Promise<void> {
  if (auth) {
    await signOut(auth);
  }
}

/**
 * Upload a file (e.g. business logo or receipt) to Firebase Cloud Storage and return its download URL.
 */
export async function uploadToFirebaseStorage(file: File, folder = 'uploads'): Promise<string> {
  if (!storage || !isFirebaseConfigured) {
    throw new Error('Firebase Cloud Storage is not configured.');
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const objectRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);
  const snapshot = await uploadBytes(objectRef, file, {
    contentType: file.type || 'application/octet-stream',
  });
  return getDownloadURL(snapshot.ref);
}
