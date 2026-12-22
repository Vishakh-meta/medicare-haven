import React, { useState, useEffect } from 'react';
import {
  Fingerprint,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Trash2,
  KeyRound,
} from 'lucide-react';
import Modal from '../ui/Modal';
import Badge from '../ui/Badge';
import { ACCOUNTS } from '../../data/seedData';
import {
  isWebAuthnSupported,
  isPlatformAuthenticatorAvailable,
  getStoredPasskey,
  clearStoredPasskey,
  registerFingerprintPasskey,
  authenticateFingerprintPasskey,
} from '../../utils/biometrics';

const ACCOUNT_OPTIONS = Object.entries(ACCOUNTS).map(([email, info]) => ({
  email,
  name: info.name,
  role: info.role,
}));

export default function FingerprintModal({
  isOpen,
  onClose,
  onAuthenticated,
  initialAccountEmail = 'ananya@medicarehaven.in',
}) {
  const [hwStatus, setHwStatus] = useState('checking'); // checking | available | unavailable
  const [storedKey, setStoredKey] = useState(() => getStoredPasskey());
  const [selectedEmail, setSelectedEmail] = useState(initialAccountEmail);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!isOpen) return;
    setStoredKey(getStoredPasskey());
    setMessage({ type: '', text: '' });
    setBusy(false);

    if (!isWebAuthnSupported()) {
      setHwStatus('unavailable');
      return;
    }

    let cancelled = false;
    setHwStatus('checking');
    isPlatformAuthenticatorAvailable().then((avail) => {
      if (!cancelled) setHwStatus(avail ? 'available' : 'unavailable');
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const handleRegister = async () => {
    setBusy(true);
    setMessage({ type: '', text: '' });
    try {
      const acc = ACCOUNTS[selectedEmail] || ACCOUNTS['ananya@medicarehaven.in'];
      const rec = await registerFingerprintPasskey({
        email: selectedEmail,
        name: acc.name,
        role: acc.role,
      });
      setStoredKey(rec);
      setMessage({
        type: 'success',
        text: `Fingerprint / biometric passkey registered for ${rec.name} (${rec.role}). You can now tap "Scan to Sign In"!`,
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          err?.name === 'NotAllowedError'
            ? 'Prompt was cancelled or timed out. Try again when ready.'
            : err?.message || 'Could not register biometric credential on this device.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    setBusy(true);
    setMessage({ type: '', text: '' });
    try {
      const matched = await authenticateFingerprintPasskey();
      setMessage({
        type: 'success',
        text: `Verified via device biometric! Signing in as ${matched.name}…`,
      });
      setTimeout(() => {
        onAuthenticated?.(matched.email, 'fingerprint');
        onClose?.();
      }, 600);
    } catch (err) {
      setMessage({
        type: 'error',
        text:
          err?.name === 'NotAllowedError'
            ? 'Fingerprint verification cancelled or failed. Please try again.'
            : err?.message || 'Biometric verification failed.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleFallbackDemo = () => {
    onAuthenticated?.('ananya@medicarehaven.in', 'fingerprint-demo');
    onClose?.();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Fingerprint / Biometric Login (WebAuthn)"
      subtitle="Uses your device's real OS biometric prompt (Windows Hello, Touch ID, Android Fingerprint)."
      size="md"
    >
      <div className="space-y-4">
        {/* Hardware Status */}
        <div className="flex flex-col items-center text-center py-4 px-4 rounded-2xl bg-[#f4f9f9] border border-[#dce8e7]">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center mb-3 border-4 ${
              hwStatus === 'available'
                ? 'bg-[#e3f4ea] border-[#2e9e62] text-[#2e9e62]'
                : hwStatus === 'checking'
                ? 'bg-[#e6f5f4] border-[#0e9594] text-[#0e9594]'
                : 'bg-[#fef3dc] border-[#d98c14] text-[#b97a12]'
            }`}
          >
            {busy ? (
              <Loader2 className="w-10 h-10 animate-spin" />
            ) : (
              <Fingerprint className={`w-10 h-10 ${hwStatus === 'available' ? 'animate-finger-pulse' : ''}`} />
            )}
          </div>

          {hwStatus === 'checking' && (
            <Badge variant="teal">Checking device biometric sensor…</Badge>
          )}
          {hwStatus === 'available' && (
            <Badge variant="green" dot>
              Real Biometric Hardware Detected
            </Badge>
          )}
          {hwStatus === 'unavailable' && (
            <Badge variant="amber" dot>
              No Platform Fingerprint Sensor Found
            </Badge>
          )}

          <p className="text-xs text-[#526c76] mt-2.5 max-w-sm leading-relaxed">
            {hwStatus === 'available'
              ? 'This device supports real WebAuthn platform biometrics. Register your fingerprint once, then sign in with a single touch.'
              : 'Modern browsers protect raw fingerprint data and require Windows Hello, Touch ID, or a mobile fingerprint sensor. You can use the demo sign-in fallback below.'}
          </p>
        </div>

        {/* Status Feedback */}
        {message.text && (
          <div
            className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium border ${
              message.type === 'success'
                ? 'bg-[#e3f4ea] border-[#bfe5cf] text-[#1f7a4a]'
                : 'bg-[#fde9e6] border-[#f7c8c0] text-[#b42f22]'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Registered Passkey Info */}
        {storedKey && (
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#e6f5f4]/70 border border-[#bee3e1]">
            <div className="flex items-center gap-2.5 min-w-0">
              <ShieldCheck className="w-5 h-5 text-[#0e9594] shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#17323b] truncate">
                  Registered: {storedKey.name} ({storedKey.role})
                </div>
                <div className="text-[11px] text-[#526c76] truncate">{storedKey.email}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                clearStoredPasskey();
                setStoredKey(null);
                setMessage({ type: '', text: '' });
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#f5d0ca] text-[#c0392b] hover:bg-[#fde9e6] text-[11px] font-semibold shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" /> Reset
            </button>
          </div>
        )}

        {/* Actions */}
        {hwStatus === 'available' && (
          <div className="space-y-3">
            {!storedKey && (
              <div>
                <label htmlFor="fp-account" className="block text-xs font-semibold text-[#17323b] mb-1">
                  Account to bind with device fingerprint
                </label>
                <select
                  id="fp-account"
                  value={selectedEmail}
                  onChange={(e) => setSelectedEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#cfdfdf] bg-white text-xs sm:text-sm outline-none"
                >
                  {ACCOUNT_OPTIONS.map((opt) => (
                    <option key={opt.email} value={opt.email}>
                      {opt.name} — {opt.role}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {storedKey && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleVerify}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer sm:col-span-2"
                >
                  <Fingerprint className="w-4 h-4" />
                  Scan Fingerprint to Sign In
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={handleRegister}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-sm font-semibold cursor-pointer ${
                  storedKey
                    ? 'border border-[#dce8e7] bg-white hover:bg-[#f0f6f6] text-[#17323b] sm:col-span-2'
                    : 'bg-[#1d6fb8] hover:bg-[#155894] text-white sm:col-span-2'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                {storedKey ? 'Re-register Device Fingerprint' : 'Register Fingerprint Now'}
              </button>
            </div>
          </div>
        )}

        {/* Fallback for examiners on PCs without biometric hardware */}
        <div className="pt-3 border-t border-[#ebf2f1] flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleFallbackDemo}
            className="text-xs font-semibold text-[#1d6fb8] hover:underline cursor-pointer"
          >
            Fallback: Sign in as Caregiver (Demo)
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#425e68] bg-[#f0f6f6] hover:bg-[#e2ecec] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
