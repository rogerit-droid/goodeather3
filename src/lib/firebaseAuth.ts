import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  onAuthStateChanged,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  reload,
  User
} from 'firebase/auth';
import bundledFirebaseConfig from '../../firebase-applet-config.json';

// Vercel deployments can point to an isolated Firebase project without changing source files.
// This value is public client configuration, never a service-account credential.
function resolveFirebaseConfig() {
  const raw = import.meta.env.VITE_FIREBASE_CONFIG;
  if (!raw) return bundledFirebaseConfig;
  try {
    const override = JSON.parse(raw);
    if (!override || typeof override !== 'object' || !override.apiKey || !override.projectId || !override.authDomain) {
      throw new Error('VITE_FIREBASE_CONFIG is missing apiKey, projectId, or authDomain.');
    }
    return { ...bundledFirebaseConfig, ...override };
  } catch (error) {
    console.error('Invalid VITE_FIREBASE_CONFIG.', error);
    throw new Error('VITE_FIREBASE_CONFIG must be valid Firebase web-app JSON.');
  }
}

const firebaseConfig = resolveFirebaseConfig();
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);

// App login and Google Workspace access are deliberately separate.
const appGoogleProvider = new GoogleAuthProvider();
const workspaceProvider = new GoogleAuthProvider();
export const WORKSPACE_SCOPES = [
  'https://www.googleapis.com/auth/calendar',
  'https://www.googleapis.com/auth/calendar.events',
  'https://www.googleapis.com/auth/calendar.readonly',
  'https://mail.google.com/',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.readonly'
];
WORKSPACE_SCOPES.forEach((scope) => workspaceProvider.addScope(scope));

let cachedAccessToken: string | null = null;
let currentUser: User | null = null;
let isSigningIn = false;

export async function registerWithEmail(email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await sendEmailVerification(credential.user);
  currentUser = credential.user;
  return credential.user;
}

export async function googleAppSignIn() {
  const result = await signInWithPopup(auth, appGoogleProvider);
  currentUser = result.user;
  return result.user;
}

export async function loginWithEmail(email: string, password: string) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
  currentUser = credential.user;
  return credential.user;
}

export async function resendVerificationEmail() {
  if (!auth.currentUser) throw new Error('Bạn cần đăng nhập trước.');
  await reload(auth.currentUser);
  if (!auth.currentUser.emailVerified) await sendEmailVerification(auth.currentUser);
  currentUser = auth.currentUser;
}

export async function refreshCurrentUser() {
  if (auth.currentUser) {
    await reload(auth.currentUser);
    currentUser = auth.currentUser;
  }
  return currentUser;
}

export async function requestPasswordReset(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void
) => onAuthStateChanged(auth, async (user) => {
  currentUser = user;
  if (user && cachedAccessToken) onAuthSuccess?.(user, cachedAccessToken);
  else if (!user) { cachedAccessToken = null; onAuthFailure?.(); }
});

// This popup is exclusively for optional Gmail/Calendar operations.
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, workspaceProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) throw new Error('Không lấy được quyền truy cập Google Workspace.');
    cachedAccessToken = credential.accessToken;
    currentUser = result.user;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getAccessToken = async () => cachedAccessToken;
export const getCurrentUser = () => currentUser;
export const getFirebaseIdToken = async () => auth.currentUser ? auth.currentUser.getIdToken() : null;
export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
  currentUser = null;
};

export async function recordActivity(action: string, details: Record<string, unknown> = {}) {
  if (!auth.currentUser) return;
  try {
    const token = await auth.currentUser.getIdToken();
    await fetch('/api/activity', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ action, details }) });
  } catch { /* Activity logging must not block sign-in or core app use. */ }
}
