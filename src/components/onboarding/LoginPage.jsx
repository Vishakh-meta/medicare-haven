import React, { useState } from 'react';
import {
  Shield,
  Heart,
  Plus,
  Stethoscope,
  Clock,
  CheckCircle2,
  Bell,
  Fingerprint,
  ScanFace,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import { ACCOUNTS } from '../../data/seedData';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/Logo';
import Modal from '../ui/Modal';

const ROLE_CARDS = [
  { role: 'Admin', email: 'admin@medicarehaven.in', icon: Shield },
  { role: 'Caregiver', email: 'ananya@medicarehaven.in', icon: Heart },
  { role: 'Doctor', email: 'meera@medicarehaven.in', icon: Stethoscope },
  { role: 'Nurse', email: 'kavita@medicarehaven.in', icon: Plus },
];

export default function LoginPage({ onReplayIntro }) {
  const { login, data } = useApp();
  const [email, setEmail] = useState('admin@medicarehaven.in');
  const [password, setPassword] = useState('haven123');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [bioModal, setBioModal] = useState(null); // 'face' | 'finger' | null
  const [forgotOpen, setForgotOpen] = useState(false);

  const handleSelectDemo = (accEmail) => {
    const acc = ACCOUNTS[accEmail];
    if (!acc) return;
    setEmail(accEmail);
    setPassword(acc.pass);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }
    const acc = ACCOUNTS[cleanEmail];
    if (!acc || acc.pass !== password) {
      setError('Invalid email or password. Click any demo account below to autofill.');
      return;
    }
    // Check if deactivated in staff list
    const staffRecord = data.staff.find((s) => s.email.toLowerCase() === cleanEmail);
    if (staffRecord && !staffRecord.active) {
      setError('This staff account has been deactivated by the Administrator.');
      return;
    }
    setError('');
    login({
      name: staffRecord?.name || acc.name,
      role: acc.role,
      title: acc.title,
      email: cleanEmail,
      phone: staffRecord?.phone || acc.phone,
    });
  };

  const handleBiometricDemo = (kind) => {
    setBioModal(kind);
    setTimeout(() => {
      setBioModal(null);
      const acc = ACCOUNTS['ananya@medicarehaven.in'];
      const staffRec = data.staff.find((s) => s.email === 'ananya@medicarehaven.in');
      login({
        name: staffRec?.name || acc.name,
        role: acc.role,
        title: acc.title,
        email: 'ananya@medicarehaven.in',
        phone: staffRec?.phone || acc.phone,
      });
    }, 1500);
  };

  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-12 bg-[#f4f8f8]">
      {/* Left Hero Panel */}
      <div
        className="hidden lg:flex lg:col-span-6 xl:col-span-5 flex-col justify-between p-10 xl:p-12 text-white relative overflow-hidden"
        style={{
          background: 'linear-gradient(150deg, #0b7877 0%, #0e9594 42%, #1d6fb8 100%)',
        }}
      >
        <div className="absolute -right-24 -bottom-24 w-80 h-80 rounded-full bg-white/10 pointer-events-none" />
        <div className="absolute -left-20 top-1/3 w-56 h-56 rounded-full bg-white/10 pointer-events-none" />

        <div className="relative z-10">
          <BrandLogo size={38} dark showTagline />
        </div>

        <div className="relative z-10 max-w-md my-auto py-8">
          <h1 className="font-display font-extrabold text-3xl xl:text-4xl leading-tight">
            Every dose, on time, for every senior.
          </h1>
          <p className="text-teal-50/90 mt-4 text-base leading-relaxed">
            A smart medication and behaviour care management system built for old-age homes — fewer missed doses, crystal-clear records, and calmer care teams.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: Clock, text: 'Morning, Afternoon, Evening & Night dose rounds' },
              { icon: CheckCircle2, text: 'One-tap tracking with automatic stock sync & undo' },
              { icon: Bell, text: 'Real-time alerts for missed doses, low stock & expiry' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.text}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/12 border border-white/20 text-sm font-medium"
                >
                  <span className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4 text-white" />
                  </span>
                  <span>{item.text}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-teal-100/80">
          <span>College Engineering Project Demo · Fictional Data</span>
          <button
            type="button"
            onClick={onReplayIntro}
            className="inline-flex items-center gap-1 hover:text-white font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay Intro
          </button>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-6 xl:col-span-7 flex flex-col items-center justify-center p-5 sm:p-8 lg:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#dce8e7] card-shadow p-6 sm:p-8 animate-slide-up">
          <div className="lg:hidden mb-5 flex items-center justify-between gap-2">
            <BrandLogo size={32} />
            <button
              type="button"
              onClick={onReplayIntro}
              className="text-xs font-semibold text-[#0e9594] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Intro
            </button>
          </div>

          <h2 className="font-display font-bold text-2xl text-[#17323b]">Welcome back</h2>
          <p className="text-sm text-[#526c76] mt-1">
            Sign in to access MediCare Haven’s medication dashboard.
          </p>

          {/* Role Quick Selector */}
          <div className="mt-5">
            <span className="block text-xs font-semibold text-[#526c76] mb-2">
              Quick role selector
            </span>
            <div className="grid grid-cols-4 gap-2">
              {ROLE_CARDS.map(({ role, email: accEmail, icon: Icon }) => {
                const selected = email.toLowerCase() === accEmail;
                return (
                  <button
                    key={role}
                    type="button"
                    onClick={() => handleSelectDemo(accEmail)}
                    className={`flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      selected
                        ? 'border-[#0e9594] bg-[#e6f5f4] text-[#0b7877] shadow-sm'
                        : 'border-[#dce8e7] bg-[#f8fbfb] text-[#526c76] hover:bg-[#edf5f4]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{role}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-4 px-3.5 py-2.5 rounded-xl bg-[#fde9e6] border border-[#f7c8c0] text-xs font-semibold text-[#b42f22]"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#17323b] mb-1.5">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@medicarehaven.in"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#cfdfdf] bg-white text-sm text-[#17323b] focus:border-[#0e9594] transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#17323b]">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setForgotOpen(true)}
                  className="text-xs font-semibold text-[#1d6fb8] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-[#cfdfdf] bg-white text-sm text-[#17323b] focus:border-[#0e9594] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6b828c] hover:text-[#17323b] p-1 cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#1d6fb8] hover:bg-[#155894] text-white font-semibold text-sm shadow-sm active:scale-[0.99] transition-all cursor-pointer"
            >
              Sign in to Dashboard
            </button>
          </form>

          {/* Biometric Demo Login */}
          <div className="mt-4 pt-4 border-t border-[#e8f0ef]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6b828c] text-center mb-2.5">
              Biometric Demo Login (Signs in as Caregiver)
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleBiometricDemo('face')}
                className="flex flex-col items-center gap-1 py-2.5 px-3 rounded-xl border border-dashed border-[#0e9594] bg-[#f4fbfa] hover:bg-[#e6f5f4] text-[#17323b] transition-colors cursor-pointer"
              >
                <ScanFace className="w-5 h-5 text-[#0e9594]" />
                <span className="text-xs font-bold">Face Recognition</span>
                <span className="text-[10px] font-medium text-[#526c76]">Demo only</span>
              </button>
              <button
                type="button"
                onClick={() => handleBiometricDemo('finger')}
                className="flex flex-col items-center gap-1 py-2.5 px-3 rounded-xl border border-dashed border-[#0e9594] bg-[#f4fbfa] hover:bg-[#e6f5f4] text-[#17323b] transition-colors cursor-pointer"
              >
                <Fingerprint className="w-5 h-5 text-[#0e9594]" />
                <span className="text-xs font-bold">Fingerprint</span>
                <span className="text-[10px] font-medium text-[#526c76]">Demo only</span>
              </button>
            </div>
          </div>

          {/* Demo Accounts Table */}
          <div className="mt-4 p-3.5 rounded-2xl bg-[#f3f8f8] border border-[#dce8e7]">
            <p className="text-xs font-bold text-[#17323b] mb-2">
              Demo credentials (click to autofill)
            </p>
            <div className="space-y-1.5">
              {Object.entries(ACCOUNTS).map(([accEmail, info]) => (
                <button
                  key={accEmail}
                  type="button"
                  onClick={() => handleSelectDemo(accEmail)}
                  className={`w-full flex items-center justify-between gap-2 text-left px-2.5 py-1.5 rounded-lg text-[11px] transition-colors cursor-pointer ${
                    email.toLowerCase() === accEmail
                      ? 'bg-white border border-[#0e9594]/40 text-[#0b7877] shadow-xs'
                      : 'hover:bg-white/80 text-[#35505a]'
                  }`}
                >
                  <span className="font-bold shrink-0">{info.role}</span>
                  <span className="truncate font-mono text-[10.5px] text-[#526c76]">
                    {accEmail}
                  </span>
                  <span className="font-mono font-semibold bg-[#e6f5f4] text-[#0b7877] px-1.5 py-0.5 rounded shrink-0">
                    {info.pass}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Biometric Simulation Modal */}
      <Modal
        isOpen={Boolean(bioModal)}
        onClose={() => setBioModal(null)}
        title={bioModal === 'face' ? 'Face Recognition (Demo)' : 'Fingerprint Scan (Demo)'}
        size="sm"
      >
        <div className="flex flex-col items-center text-center py-4">
          {bioModal === 'face' ? (
            <div className="relative w-32 h-32 rounded-full border-4 border-[#0e9594] bg-[#e6f5f4] flex items-center justify-center overflow-hidden mb-4">
              <ScanFace className="w-16 h-16 text-[#0e9594]" />
              <div className="absolute left-0 right-0 h-10 bg-gradient-to-b from-transparent via-[#0e9594]/40 to-transparent animate-scan-sweep" />
            </div>
          ) : (
            <div className="w-32 h-32 rounded-full border-4 border-[#0e9594] bg-[#e6f5f4] flex items-center justify-center mb-4">
              <Fingerprint className="w-16 h-16 text-[#0e9594] animate-finger-pulse" />
            </div>
          )}
          <p className="font-display font-semibold text-[#17323b]">
            Verifying Caregiver Identity…
          </p>
          <p className="text-xs text-[#526c76] mt-1">
            Demo simulation only — no biometric data is captured. Signing in as Ananya Desai.
          </p>
        </div>
      </Modal>

      {/* Forgot Password Modal */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset Password (Demo)"
        size="sm"
      >
        <p className="text-sm text-[#35505a] leading-relaxed">
          In a live deployment, a password reset link would be sent to the administrator email. For this college project demonstration, please use the demo credentials shown on the login card.
        </p>
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={() => setForgotOpen(false)}
            className="px-4 py-2 rounded-xl bg-[#0e9594] text-white text-sm font-semibold hover:bg-[#0b7877] cursor-pointer"
          >
            Got it
          </button>
        </div>
      </Modal>
    </div>
  );
}
