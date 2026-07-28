import React, { useState } from 'react';
import { ShieldCheck, Lock, KeyRound, AlertCircle, Eye, EyeOff, CheckCircle2, Shield, Mail } from 'lucide-react';
import { ensureAdminCredentialRecord, loadStoredAdminAuth, verifyAdminCredentials } from '../lib/adminAuth';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const DEFAULT_PIN = 'KMC2026!';

export const AdminAuthModal: React.FC<AdminAuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState('admin@kapiomind.com');
  const [passcode, setPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  if (!isOpen) return null;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    const normalizedEmail = email.trim();
    if (!normalizedEmail || !passcode.trim()) {
      setErrorMsg('Please enter the admin email and security passcode.');
      return;
    }

    const storedAuth = await loadStoredAdminAuth();
    const fallbackAuth = await ensureAdminCredentialRecord();
    const isValid = await verifyAdminCredentials(storedAuth || fallbackAuth, normalizedEmail, passcode.trim());

    if (isValid) {
      setErrorMsg('');
      setResetMsg('');
      setEmail('admin@kapiomind.com');
      setPasscode('');
      setAttempts(0);
      onSuccess();
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 5) {
        setIsLocked(true);
        setErrorMsg('Too many failed attempts. Security lock activated. Try again later.');
      } else {
        setErrorMsg(`Invalid credentials. ${5 - newAttempts} attempts remaining.`);
      }
    }
  };

  const handleResetToDefaults = async () => {
    setErrorMsg('');
    setResetMsg('');

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('kmc_admin_auth_v2');
      window.localStorage.removeItem('kmc_admin_email');
      window.localStorage.removeItem('kmc_admin_pass_hash');
    }

    await ensureAdminCredentialRecord();
    setResetMsg('Admin credentials reset to the defaults. Use admin@kapiomind.com and KMC2026!.');
    setEmail('admin@kapiomind.com');
    setPasscode('');
    setAttempts(0);
    setIsLocked(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 text-white shadow-2xl relative overflow-hidden">
        {/* Glowing Security Badge Header */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>

        <div className="flex items-center space-x-3 mb-4">
          <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-bold font-mono tracking-tight text-white flex items-center space-x-2">
              <span>Admin Authentication</span>
              <span className="text-[10px] bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-full font-mono border border-amber-400/30">
                AES-256
              </span>
            </h3>
            <p className="text-xs text-slate-400">Encrypted portal access control for KAPIO Mind CMS</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl text-xs flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {resetMsg && (
          <div className="mb-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 p-3 rounded-xl text-xs flex items-start space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
            <span>{resetMsg}</span>
          </div>
        )}

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5 flex items-center justify-between">
              <span>Admin Email</span>
              <span className="text-[10px] text-slate-500">Required</span>
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email..."
                disabled={isLocked}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-slate-600 focus:outline-none pr-10"
                autoFocus
              />
              <Mail className="absolute right-3 top-3.5 w-4 h-4 text-slate-500" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1.5 flex items-center justify-between">
              <span>Security Passcode / PIN</span>
              <span className="text-[10px] text-slate-500">Default PIN: {DEFAULT_PIN}</span>
            </label>
            <div className="relative">
              <input
                type={showPasscode ? 'text' : 'password'}
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter admin passcode..."
                disabled={isLocked}
                className="w-full bg-slate-950 border border-slate-800 focus:border-amber-400 rounded-xl px-4 py-3 text-sm font-mono text-white placeholder:text-slate-600 focus:outline-none pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPasscode(!showPasscode)}
                className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300"
              >
                {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/80 text-[11px] text-slate-400 space-y-1 font-mono">
            <div className="flex items-center space-x-1 text-slate-300 font-semibold">
              <Lock className="w-3.5 h-3.5 text-amber-400" />
              <span>SHA-256 Salted Encryption Active</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-normal">
              Admin sessions are protected with salted PBKDF2 verification using the admin email and passcode. Credentials can be updated inside CMS Settings.
            </p>
          </div>

          <button
            type="button"
            onClick={handleResetToDefaults}
            className="w-full rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm font-semibold text-amber-300 transition hover:bg-amber-500/20"
          >
            Reset to default admin credentials
          </button>

          <div className="flex space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs py-2.5 rounded-xl transition-colors font-bold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLocked}
              className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono text-xs py-2.5 rounded-xl transition-colors font-bold flex items-center justify-center space-x-1.5 shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              <KeyRound className="w-4 h-4" />
              <span>Authenticate</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
