import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, KeyRound, AlertCircle, Mail, CheckCircle } from 'lucide-react';
import { adminAuthLogin, adminAuthRegister } from '../lib/adminAuth';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [pendingUserId, setPendingUserId] = useState<string | null>(null);
  const [isSubmitting, setSubmitting] = useState(false);
  const mounted = useRef(true);

  useEffect(() => () => { mounted.current = false; }, []);
  useEffect(() => {
    if (!isOpen) return;
    setEmail(''); setPassword(''); setError(''); setSuccess('');
    setPendingUserId(null); setSubmitting(false);
    document.body.style.overflow = 'hidden';
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', esc);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    const em = email.trim().toLowerCase();
    if (!em || password.length < 8) { setError('Enter a valid email and password (min 8 chars).'); return; }
    setSubmitting(true); setError(''); setSuccess(''); setPendingUserId(null);

    try {
      const r = await adminAuthLogin(em, password);
      if (r.success) {
        setSuccess('Authenticated successfully.');
        onSuccess(); onClose();
      } else {
        setError(r.message || 'Authentication failed.');
        if (r.userId) setPendingUserId(r.userId);
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed.');
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  }

  async function handleRegister() {
    if (isSubmitting) return;
    const em = email.trim().toLowerCase();
    if (!em || password.length < 8) { setError('Enter a valid email and password (min 8 chars).'); return; }
    setSubmitting(true); setError(''); setSuccess('');

    try {
      const r = await adminAuthRegister(em, password);
      if (r.success) {
        setSuccess(r.message || 'Admin account created.');
        setPendingUserId(r.manualApprovalRequired ? (r.userId ?? null) : null);
      } else setError(r.message || 'Registration failed.');
    } catch (err: any) {
      setError(err?.message || 'Registration failed.');
    } finally {
      if (mounted.current) setSubmitting(false);
    }
  }

  async function copySQL() {
    if (!pendingUserId) return;
    const sql = `INSERT INTO admins (user_id, role)
VALUES ('${pendingUserId}','super_admin')
ON CONFLICT (user_id)
DO UPDATE SET role=EXCLUDED.role;`;
    try {
      await navigator.clipboard.writeText(sql);
      setSuccess('SQL copied to clipboard.');
    } catch {
      setError('Clipboard permission denied.');
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-slate-900 rounded-2xl w-full max-w-md p-6 text-white" onClick={e => e.stopPropagation()}>
        <div className="flex gap-3 mb-5">
          <ShieldCheck className="text-amber-400" />
          <div><h2 className="font-bold">Admin Authentication</h2></div>
        </div>

        {error && <div className="mb-3 p-3 rounded bg-red-900/30 border border-red-500 flex gap-2"><AlertCircle size={18} /><span>{error}</span></div>}
        {success && <div className="mb-3 p-3 rounded bg-green-900/30 border border-green-500 flex gap-2"><CheckCircle size={18} /><span>{success}</span></div>}

        {pendingUserId && <div className="mb-3 p-3 rounded border border-amber-600">
          <div className="font-mono text-xs break-all">{pendingUserId}</div>
          <button onClick={copySQL} className="mt-2 w-full bg-amber-500 text-black rounded p-2">Copy SQL</button>
        </div>}

        <form onSubmit={handleVerify} className="space-y-4">
          <input className="w-full p-3 rounded bg-slate-950" placeholder="Admin email"
            value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" className="w-full p-3 rounded bg-slate-950" placeholder="Password"
            value={password} onChange={e => setPassword(e.target.value)} />
          <button type="button" onClick={handleRegister} className="w-full bg-blue-600 rounded p-3">Register Admin</button>
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="flex-1 bg-slate-700 rounded p-3">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 bg-amber-500 text-black rounded p-3">
              {isSubmitting ? 'Please wait...' : 'Authenticate'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
