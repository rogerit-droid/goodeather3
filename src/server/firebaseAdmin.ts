import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

let adminApp: App | null = null;
function getAdminApp(): App {
  if (adminApp) return adminApp;
  if (getApps().length) { adminApp = getApps()[0]; return adminApp; }
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not configured.');
  let serviceAccount: any;
  try { serviceAccount = JSON.parse(raw); }
  catch { throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON must be valid JSON.'); }
  const expectedProjectId = process.env.FIREBASE_PROJECT_ID?.trim();
  if (expectedProjectId && serviceAccount.project_id !== expectedProjectId) {
    throw new Error(`Firebase service account project mismatch: expected ${expectedProjectId}, received ${serviceAccount.project_id || 'unknown'}.`);
  }
  adminApp = initializeApp({ credential: cert(serviceAccount), projectId: expectedProjectId || serviceAccount.project_id });
  return adminApp;
}

export function adminAuth() { return getAuth(getAdminApp()); }
export function adminDb() { return getFirestore(getAdminApp()); }
export function isBootstrapAdmin(email?: string | null) {
  const allow = (process.env.ADMIN_EMAILS || '').split(',').map(v => v.trim().toLowerCase()).filter(Boolean);
  return !!email && allow.includes(email.toLowerCase());
}
