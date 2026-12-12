import type { Request, Response, NextFunction } from 'express';
import { FieldValue } from 'firebase-admin/firestore';
import { adminAuth, adminDb, isBootstrapAdmin } from './firebaseAdmin';

export interface AuthenticatedRequest extends Request {
  user?: { uid: string; email?: string; emailVerified?: boolean; role: 'admin' | 'user'; token: any };
}

export async function requireUser(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.header('authorization') || '';
    const match = header.match(/^Bearer\s+(.+)$/i);
    if (!match) return res.status(401).json({ error: 'Authentication required.' });
    const decoded = await adminAuth().verifyIdToken(match[1], true);
    const role = decoded.email_verified && (decoded.role === 'admin' || isBootstrapAdmin(decoded.email)) ? 'admin' : 'user';
    (req as AuthenticatedRequest).user = { uid: decoded.uid, email: decoded.email, emailVerified: decoded.email_verified, role, token: decoded };
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as AuthenticatedRequest).user;
  if (!user || user.role !== 'admin') return res.status(403).json({ error: 'Administrator permission required.' });
  next();
}

export async function writeActivity(uid: string, email: string | undefined, action: string, details: Record<string, unknown> = {}) {
  await adminDb().collection('activityLogs').add({
    uid, email: email || null, action: action.slice(0, 80), details,
    createdAt: FieldValue.serverTimestamp()
  });
}

export function registerAdminRoutes(app: any) {
  app.get('/api/me', requireUser, async (req: Request, res: Response) => {
    const user = (req as AuthenticatedRequest).user!;
    const profileRef = adminDb().collection('users').doc(user.uid);
    const snap = await profileRef.get();
    const profile = snap.exists ? snap.data() : {};
    if (!snap.exists) await profileRef.set({ uid: user.uid, email: user.email || null, role: user.role, createdAt: FieldValue.serverTimestamp(), lastSeenAt: FieldValue.serverTimestamp() }, { merge: true });
    else await profileRef.set({ email: user.email || null, role: user.role, lastSeenAt: FieldValue.serverTimestamp() }, { merge: true });
    res.json({ uid: user.uid, email: user.email, emailVerified: user.emailVerified, role: user.role, displayName: profile?.displayName || null });
  });

  app.post('/api/activity', requireUser, async (req: Request, res: Response) => {
    const user = (req as AuthenticatedRequest).user!;
    const action = typeof req.body?.action === 'string' ? req.body.action : '';
    const allowed = new Set(['login', 'logout', 'register', 'reader_open', 'reader_process', 'weather_consult', 'profile_update']);
    if (!allowed.has(action)) return res.status(400).json({ error: 'Unsupported activity action.' });
    await adminDb().collection('users').doc(user.uid).set({ uid: user.uid, email: user.email || null, role: user.role, lastSeenAt: FieldValue.serverTimestamp() }, { merge: true });
    await writeActivity(user.uid, user.email, action, typeof req.body?.details === 'object' && req.body.details ? req.body.details : {});
    res.status(201).json({ success: true });
  });

  app.get('/api/admin/overview', requireUser, requireAdmin, async (_req: Request, res: Response) => {
    const db = adminDb();
    const [users, logs] = await Promise.all([
      db.collection('users').count().get(),
      db.collection('activityLogs').orderBy('createdAt', 'desc').limit(8).get()
    ]);
    res.json({ users: users.data().count, recentActivity: logs.docs.map(d => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate?.()?.toISOString?.() || null })) });
  });

  app.get('/api/admin/users', requireUser, requireAdmin, async (req: Request, res: Response) => {
    const pageToken = typeof req.query.pageToken === 'string' ? req.query.pageToken : undefined;
    const result = await adminAuth().listUsers(100, pageToken);
    res.json({ users: result.users.map(u => ({ uid: u.uid, email: u.email, displayName: u.displayName, disabled: u.disabled, emailVerified: u.emailVerified, role: u.emailVerified && (u.customClaims?.role === 'admin' || isBootstrapAdmin(u.email)) ? 'admin' : 'user', createdAt: u.metadata.creationTime, lastSignInAt: u.metadata.lastSignInTime })), nextPageToken: result.pageToken || null });
  });

  app.patch('/api/admin/users/:uid/role', requireUser, requireAdmin, async (req: Request, res: Response) => {
    const actor = (req as AuthenticatedRequest).user!;
    const role = req.body?.role;
    if (!['admin', 'user'].includes(role)) return res.status(400).json({ error: 'Role must be admin or user.' });
    if (req.params.uid === actor.uid && role !== 'admin') return res.status(400).json({ error: 'You cannot remove your own administrator role.' });
    const target = await adminAuth().getUser(req.params.uid);
    if (isBootstrapAdmin(target.email) && role !== 'admin') return res.status(400).json({ error: 'Bootstrap administrators are managed through ADMIN_EMAILS.' });
    if (role === 'admin' && !target.emailVerified) return res.status(400).json({ error: 'The user must verify their email before receiving administrator access.' });
    const claims = { ...(target.customClaims || {}), role };
    await adminAuth().setCustomUserClaims(target.uid, claims);
    await adminAuth().revokeRefreshTokens(target.uid);
    await adminDb().collection('users').doc(target.uid).set({ uid: target.uid, email: target.email || null, role, roleUpdatedAt: FieldValue.serverTimestamp(), roleUpdatedBy: actor.uid }, { merge: true });
    await writeActivity(actor.uid, actor.email, 'admin_role_changed', { targetUid: target.uid, role });
    res.json({ success: true, uid: target.uid, role, note: 'The user must refresh their ID token to receive the updated custom claim.' });
  });

  app.get('/api/admin/activity', requireUser, requireAdmin, async (req: Request, res: Response) => {
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));
    const snap = await adminDb().collection('activityLogs').orderBy('createdAt', 'desc').limit(limit).get();
    res.json({ logs: snap.docs.map(d => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate?.()?.toISOString?.() || null })) });
  });
}
