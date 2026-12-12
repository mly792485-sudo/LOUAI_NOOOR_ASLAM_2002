import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  browserLocalPersistence,
  createUserWithEmailAndPassword,
  deleteUser,
  FacebookAuthProvider,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  sendEmailVerification,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updatePassword,
  updateProfile,
  OAuthProvider,
  type Auth,
  type User,
} from 'firebase/auth';
import { deleteDoc, doc, getFirestore, setDoc, type Firestore } from 'firebase/firestore';
import { clearUserData, safeStorage, setActiveUser } from './safeStorage';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Object.values(config).every(
  (value) => typeof value === 'string' && value.trim().length > 0,
);

let firebaseApp: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let firestoreInstance: Firestore | null = null;
let cachedAccessToken: string | null = null;

if (isFirebaseConfigured) {
  firebaseApp = getApps().length > 0 ? getApp() : initializeApp(config);
  authInstance = getAuth(firebaseApp);
  firestoreInstance = getFirestore(firebaseApp);
  void setPersistence(authInstance, browserLocalPersistence);
}

export const auth = authInstance;
export const db = firestoreInstance;
export const firebaseSetupMessage = 'لم تُضمَّن إعدادات Firebase في نسخة التطبيق الحالية. أضف إعدادات مشروع Firebase ومكّن تسجيل الدخول ثم أعد البناء. يمكنك المتابعة كزائر.';
export const oauthNativeMessage = 'تسجيل OAuth داخل تطبيق الهاتف يحتاج إعدادات المزود وملفات المنصة الخاصة به. البريد الإلكتروني والزائر متاحان الآن، ولا يظهر هذا الخيار كمكتمل قبل إضافة تلك الملفات.';

const requireAuth = (): Auth => {
  if (!authInstance) throw new Error(firebaseSetupMessage);
  return authInstance;
};

const requireDb = (): Firestore => {
  if (!firestoreInstance) throw new Error(firebaseSetupMessage);
  return firestoreInstance;
};

export const initAuth = (
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthFailure?: () => void,
) => {
  if (!authInstance) {
    onAuthFailure?.();
    return () => undefined;
  }
  return onAuthStateChanged(authInstance, async (user) => {
    if (!user) {
      // Do not reload the UI before an explicit account-delete flow has
      // cleaned the account namespace.
      setActiveUser(null, { notify: false });
      cachedAccessToken = null;
      onAuthFailure?.();
      return;
    }
    setActiveUser(user.uid);
    cachedAccessToken = await user.getIdToken();
    onAuthSuccess?.(user, cachedAccessToken);
    void restoreRemoteData(user).catch(() => undefined);
  });
};

export const registerWithEmail = async (name: string, email: string, password: string) => {
  const credential = await createUserWithEmailAndPassword(requireAuth(), email.trim(), password);
  setActiveUser(credential.user.uid);
  if (name.trim()) await updateProfile(credential.user, { displayName: name.trim() });
  cachedAccessToken = await credential.user.getIdToken();
  await syncLocalData(credential.user);
  return credential.user;
};

export const loginWithEmail = async (email: string, password: string) => {
  const credential = await signInWithEmailAndPassword(requireAuth(), email.trim(), password);
  setActiveUser(credential.user.uid);
  cachedAccessToken = await credential.user.getIdToken();
  await restoreRemoteData(credential.user);
  return credential.user;
};

export type OAuthProviderId = 'google' | 'apple' | 'facebook';

export const signInWithOAuth = async (providerId: OAuthProviderId) => {
  const currentAuth = requireAuth();
  if (typeof window === 'undefined' || typeof window.open !== 'function') throw new Error(oauthNativeMessage);
  const provider = providerId === 'google'
    ? new GoogleAuthProvider()
    : providerId === 'apple'
      ? new OAuthProvider('apple.com')
      : new FacebookAuthProvider();
  if (providerId === 'apple') {
    provider.addScope('name');
    provider.addScope('email');
  }
  const credential = await signInWithPopup(currentAuth, provider);
  setActiveUser(credential.user.uid);
  cachedAccessToken = await credential.user.getIdToken();
  await restoreRemoteData(credential.user);
  return credential.user;
};

export const resetEmailPassword = async (email: string) => {
  await sendPasswordResetEmail(requireAuth(), email.trim());
};

export const sendVerificationEmail = async (): Promise<void> => {
  const currentUser = requireAuth().currentUser;
  if (!currentUser) throw new Error('يجب تسجيل الدخول أولاً.');
  await sendEmailVerification(currentUser);
};

export const changePassword = async (newPassword: string): Promise<void> => {
  const currentUser = requireAuth().currentUser;
  if (!currentUser) throw new Error('يجب تسجيل الدخول أولاً.');
  await updatePassword(currentUser, newPassword);
};

const SYNC_KEYS = [
  'noor_settings', 'noor_mushaf_last_page', 'noor_quran_bookmark', 'noor_quran_fav_ayahs',
  'noor_favorite_azkar_ids', 'azkar_favorites', 'noor_library_favorites', 'khatma_current_page',
  'khatma_history', 'khatma_target_pages_per_day', 'khatma_target_days', 'tasbih_current_count',
  'tasbih_completed_rounds', 'tasbih_daily_history', 'tasbih_dhikr_list', 'tasbih_total_all_time',
  'noor_quick_tasbih_count', 'noor_quiz_points', 'noor_challenges_done', 'noor_hifz_progress',
] as const;
const SYNC_UPDATED_AT_KEY = 'noor_sync_updated_at';

const readSyncPayload = () => Object.fromEntries(SYNC_KEYS.map((key) => {
  const value = safeStorage.getItem(key);
  if (value === null) return [key, null];
  try { return [key, JSON.parse(value)]; } catch { return [key, value]; }
}));

const writeSyncPayload = (payload: Record<string, unknown>) => {
  for (const key of SYNC_KEYS) {
    if (!(key in payload) || payload[key] === null || payload[key] === undefined) continue;
    safeStorage.setItem(key, typeof payload[key] === 'string' ? payload[key] as string : JSON.stringify(payload[key]));
  }
};

export const syncLocalData = async (user: User): Promise<void> => {
  const firestore = requireDb();
  const updatedAt = new Date().toISOString();
  await setDoc(doc(firestore, 'users', user.uid), {
    uid: user.uid,
    email: user.email || null,
    displayName: user.displayName || null,
    data: readSyncPayload(),
    updatedAt,
  }, { merge: true });
  safeStorage.setItem(SYNC_UPDATED_AT_KEY, updatedAt);
};

export const restoreRemoteData = async (user: User): Promise<boolean> => {
  if (!firestoreInstance) return false;
  const { getDoc } = await import('firebase/firestore');
  const snapshot = await getDoc(doc(firestoreInstance, 'users', user.uid));
  const remoteDocument = snapshot.data();
  const remote = remoteDocument?.data;
  if (!remote || typeof remote !== 'object') {
    await syncLocalData(user);
    return false;
  }
  const remoteUpdatedAt = Date.parse(String(remoteDocument?.updatedAt || ''));
  const localUpdatedAt = Date.parse(safeStorage.getItem(SYNC_UPDATED_AT_KEY) || '');
  if (Number.isFinite(localUpdatedAt) && Number.isFinite(remoteUpdatedAt) && localUpdatedAt > remoteUpdatedAt) {
    await syncLocalData(user);
    return false;
  }
  writeSyncPayload(remote as Record<string, unknown>);
  if (remoteDocument?.updatedAt) safeStorage.setItem(SYNC_UPDATED_AT_KEY, String(remoteDocument.updatedAt));
  return true;
};

export const deleteAccount = async (): Promise<void> => {
  const currentUser = requireAuth().currentUser;
  if (!currentUser) throw new Error('يجب تسجيل الدخول أولاً.');
  if (firestoreInstance) await deleteDoc(doc(firestoreInstance, 'users', currentUser.uid));
  await deleteUser(currentUser);
  clearUserData(currentUser.uid);
  setActiveUser(null, { forceNotify: true });
  cachedAccessToken = null;
};

export const getAccessToken = (): string | null => cachedAccessToken;

export const logout = async (): Promise<void> => {
  if (authInstance) await signOut(authInstance);
  setActiveUser(null, { forceNotify: true });
  cachedAccessToken = null;
};
