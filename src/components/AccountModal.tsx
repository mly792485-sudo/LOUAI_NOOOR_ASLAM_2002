import { useEffect, useState } from 'react';
import { CircleUserRound, KeyRound, LogIn, LogOut, Mail, ShieldCheck, Trash2, UserRound, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import EmailAuthSection from './EmailAuthSection';
import { auth, changePassword, deleteAccount, initAuth, logout, sendVerificationEmail, syncLocalData } from '../utils/firebase';
import { claimLegacyUserData, hasLegacyUserData, safeStorage } from '../utils/safeStorage';

interface AccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  isEn?: boolean;
}

export default function AccountModal({ isOpen, onClose, isEn = false }: AccountModalProps) {
  const [user, setUser] = useState<User | null>(auth?.currentUser ?? null);
  const [busy, setBusy] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [legacyAvailable, setLegacyAvailable] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleStorageScopeChange = () => {
      // React state is initialized from storage once. Reloading after an
      // account switch prevents the previous account's data from remaining
      // visible in memory after the namespace changes.
      if (typeof window !== 'undefined') window.location.reload();
    };
    window.addEventListener('noor-storage-scope-changed', handleStorageScopeChange);
    const unsubscribe = initAuth(setUser, () => setUser(null));
    return () => {
      window.removeEventListener('noor-storage-scope-changed', handleStorageScopeChange);
      unsubscribe();
    };
  }, [isOpen]);

  useEffect(() => {
    setLegacyAvailable(Boolean(user && hasLegacyUserData()));
  }, [user]);

  if (!isOpen) return null;

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
      setUser(null);
    } finally {
      setBusy(false);
    }
  };

  const handleVerification = async () => {
    setBusy(true);
    setMessage('');
    try {
      await sendVerificationEmail();
      setMessage('تم إرسال رابط التحقق إلى بريدك الإلكتروني.');
    } catch (error) {
      setMessage(String((error as { code?: string })?.code || '').includes('too-many-requests') ? 'تم إرسال طلبات كثيرة. حاول لاحقًا.' : 'تعذر إرسال رسالة التحقق الآن.');
    } finally { setBusy(false); }
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 6) { setMessage('كلمة المرور الجديدة يجب أن تكون 6 أحرف أو أكثر.'); return; }
    setBusy(true);
    setMessage('');
    try {
      await changePassword(newPassword);
      setNewPassword('');
      setMessage('تم تغيير كلمة المرور بنجاح.');
    } catch (error) {
      setMessage(String((error as { code?: string })?.code || '').includes('requires-recent-login') ? 'لأسباب أمنية، سجّل الخروج ثم ادخل مجددًا قبل تغيير كلمة المرور.' : 'تعذر تغيير كلمة المرور الآن.');
    } finally { setBusy(false); }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm(isEn ? 'Delete the Firebase account and local app data?' : 'هل تريد حذف حساب Firebase وبيانات التطبيق المحلية؟ لا يمكن التراجع عن ذلك؟')) return;
    setBusy(true);
    setMessage('');
    try {
      // deleteAccount clears local data only after Firestore and Auth succeed.
      // If either remote step fails, the local data remains retryable.
      await deleteAccount();
      setUser(null);
      onClose();
    } catch (error) {
      setMessage(String((error as { code?: string })?.code || '').includes('requires-recent-login') ? 'لأسباب أمنية، سجّل الخروج ثم ادخل مجددًا قبل حذف الحساب.' : 'تعذر حذف الحساب الآن.');
    } finally { setBusy(false); }
  };

  const handleSync = async () => {
    if (!user) return;
    setBusy(true);
    setMessage('');
    try {
      await syncLocalData(user);
      setMessage('تمت مزامنة بياناتك المحلية مع حسابك بنجاح.');
    } catch (error) {
      const code = String((error as { code?: string })?.code || '');
      setMessage(code.includes('permission-denied') ? 'رفضت قواعد Firestore عملية المزامنة. راجع قواعد المشروع.' : 'تعذرت المزامنة. تحقق من الإنترنت وإعدادات Firebase.');
    } finally { setBusy(false); }
  };

  const handleClaimLegacyData = () => {
    if (!window.confirm('توجد بيانات محلية من إصدار قديم. هل تريد نقلها إلى هذا الحساب؟ لن تُستبدل بيانات الحساب الحالية بها.')) return;
    try {
      const result = claimLegacyUserData();
      setMessage(`تمت استعادة ${result.migrated} من عناصر بيانات الجهاز القديمة${result.skipped ? `، وتُركت ${result.skipped} عناصر لأن للحساب بيانات أحدث.` : ''}.`);
      setLegacyAvailable(hasLegacyUserData());
      window.setTimeout(() => window.location.reload(), 250);
    } catch {
      setMessage('تعذر استعادة بيانات الجهاز القديمة. تأكد من تسجيل الدخول ثم حاول مرة أخرى.');
    }
  };

  return (
    <div className="fixed inset-0 z-[1200] flex items-center justify-center overflow-y-auto bg-black/60 p-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={isEn ? 'Account' : 'الحساب'}>
      <div className="my-auto flex max-h-[calc(100dvh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-[2rem] border border-emerald-400/25 bg-[#071719] text-white shadow-2xl shadow-black/60" dir={isEn ? 'ltr' : 'rtl'}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-emerald-300/60 bg-gradient-to-br from-emerald-500/30 to-amber-300/20 text-emerald-200 shadow-[0_0_18px_rgba(52,211,153,0.2)]"><CircleUserRound className="h-7 w-7" /></div>
            <div><h2 className="font-kufi text-lg font-black text-emerald-200">{isEn ? 'My Account' : 'حسابي'}</h2><p className="text-xs text-slate-400">{isEn ? 'Login, logout and account settings' : 'تسجيل الدخول والخروج وإعدادات الحساب'}</p></div>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-white/10 p-2 text-slate-300 hover:bg-white/10" aria-label={isEn ? 'Close' : 'إغلاق'}><X className="h-5 w-5" /></button>
        </div>

        {user ? (
          <div className="space-y-4 p-5">
            <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-4">
              <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-200"><UserRound /></div><div className="min-w-0"><p className="font-kufi font-black text-emerald-100">{user.displayName || (isEn ? 'Signed in' : 'تم تسجيل الدخول')}</p><p className="flex items-center gap-1 truncate text-sm text-slate-300"><Mail className="h-3.5 w-3.5 shrink-0" />{user.email}</p></div></div>
            </div>
            <div className="flex items-start gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-xs leading-6 text-slate-300"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />{isEn ? 'Your password is managed securely by Firebase Authentication.' : 'تتم إدارة كلمة المرور بأمان عبر Firebase Authentication ولا تُحفظ داخل التطبيق.'}</div>
            {message && <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 p-3 text-xs leading-6 text-amber-100">{message}</div>}
            <button type="button" onClick={() => void handleSync()} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sky-300/25 bg-sky-400/10 px-4 py-3 text-sm font-bold text-sky-100 disabled:opacity-60"><ShieldCheck className="h-4 w-4" />مزامنة بياناتي بين الأجهزة</button>
            {legacyAvailable && <button type="button" onClick={handleClaimLegacyData} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-sm font-bold text-amber-100 disabled:opacity-60"><ShieldCheck className="h-4 w-4" />استعادة بيانات الجهاز القديمة</button>}
            {!user.emailVerified && <button type="button" onClick={() => void handleVerification()} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-amber-300/30 bg-amber-400/10 px-4 py-3 text-sm font-bold text-amber-100 disabled:opacity-60"><Mail className="h-4 w-4" />إرسال رابط التحقق من البريد</button>}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-3"><div className="mb-2 flex items-center gap-2 text-sm font-bold text-emerald-100"><KeyRound className="h-4 w-4" />تغيير كلمة المرور</div><div className="flex gap-2"><input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="كلمة المرور الجديدة" autoComplete="new-password" dir="ltr" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-white outline-none focus:border-emerald-400" /><button type="button" onClick={() => void handlePasswordChange()} disabled={busy} className="rounded-xl bg-emerald-500 px-3 py-2 text-xs font-black text-[#061011] disabled:opacity-60">حفظ</button></div></div>
            <button type="button" onClick={handleLogout} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-300/30 bg-red-500/10 px-4 py-3 font-kufi font-bold text-red-200 hover:bg-red-500/20 disabled:opacity-60"><LogOut className="h-5 w-5" />{busy ? (isEn ? 'Signing out…' : 'جارٍ تسجيل الخروج…') : (isEn ? 'Sign out' : 'تسجيل الخروج')}</button>
            <button type="button" onClick={() => void handleDeleteAccount()} disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-500/20 px-4 py-2 text-xs text-red-300 hover:bg-red-500/10 disabled:opacity-60"><Trash2 className="h-4 w-4" />حذف الحساب والبيانات المحلية</button>
          </div>
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto p-5"><div className="mb-4 flex items-center gap-2 rounded-2xl border border-amber-300/20 bg-amber-300/5 p-3 text-xs leading-6 text-amber-100"><LogIn className="h-4 w-4 shrink-0" />{isEn ? 'Login is optional; you can continue as a guest.' : 'تسجيل الدخول اختياري، ويمكنك متابعة استخدام التطبيق كزائر.'}</div><EmailAuthSection onSuccess={() => setUser(auth?.currentUser ?? null)} onGuest={onClose} /></div>
        )}
      </div>
    </div>
  );
}
