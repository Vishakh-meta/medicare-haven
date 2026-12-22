import React, { useState } from 'react';
import { RotateCcw, Save, ShieldCheck, Info, LogOut, ScanFace, Fingerprint } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Avatar from '../components/ui/Avatar';
import Badge from '../components/ui/Badge';
import ActionGuard from '../components/ui/ActionGuard';
import ConfirmModal from '../components/ui/ConfirmModal';
import FaceDetectionModal from '../components/modals/FaceDetectionModal';
import FingerprintModal from '../components/modals/FingerprintModal';
import { getEnrolledFace, getStoredPasskey } from '../utils/biometrics';

export default function SettingsPage() {
  const { user, updateProfile, resetDemoData, logout, permissions, data, showToast } = useApp();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [confirmReset, setConfirmReset] = useState(false);
  const [bioModal, setBioModal] = useState(null);
  const [enrolledFace, setEnrolledFace] = useState(() => getEnrolledFace());
  const [storedPasskey, setStoredPasskey] = useState(() => getStoredPasskey());

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({ name: name.trim(), phone: phone.trim() });
  };

  return (
    <div className="max-w-4xl space-y-6">
      {/* Profile Section */}
      <section className="bg-white rounded-2xl border border-[#dce8e7] p-6 card-shadow">
        <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#ebf2f1]">
          <Avatar name={user?.name} size="xl" />
          <div className="flex-1 min-w-[180px]">
            <div className="flex items-center gap-2">
              <h2 className="font-display font-bold text-xl text-[#17323b]">{user?.name}</h2>
              <Badge variant="teal">{user?.role}</Badge>
            </div>
            <p className="text-sm text-[#526c76]">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#f5d0ca] text-[#c0392b] hover:bg-[#fde9e6] text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>

        <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#17323b] mb-1">
              Display Name
            </label>
            <input
              id="prof-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
          </div>
          <div>
            <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#17323b] mb-1">
              Phone Number
            </label>
            <input
              id="prof-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-[#cfdfdf] text-sm focus:border-[#0e9594] outline-none"
            />
          </div>
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Profile
            </button>
          </div>
        </form>
      </section>

      {/* Biometric Security */}
      <section className="bg-white rounded-2xl border border-[#dce8e7] p-6 card-shadow">
        <div className="flex items-center gap-2 mb-1">
          <Fingerprint className="w-5 h-5 text-[#0e9594]" />
          <h3 className="font-display font-bold text-base text-[#17323b]">
            Biometric Security (Face Detection &amp; Fingerprint)
          </h3>
        </div>
        <p className="text-xs text-[#526c76] mb-4">
          Enroll your face via live MediaPipe AI webcam or register your device’s real WebAuthn fingerprint/Windows Hello sensor for quick sign-in.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-4 rounded-xl bg-[#f7fbfb] border border-[#dce8e7] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#17323b]">
                  <ScanFace className="w-4 h-4 text-[#0e9594]" />
                  Face Detection (AI)
                </span>
                <Badge variant={enrolledFace ? 'green' : 'slate'}>
                  {enrolledFace ? 'Enrolled' : 'Not set'}
                </Badge>
              </div>
              <p className="text-xs text-[#526c76] mt-1">
                {enrolledFace
                  ? `Linked to ${enrolledFace.name} (${enrolledFace.role}).`
                  : 'Enroll your webcam landmark signature for instant verification.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBioModal('face')}
              className="px-3.5 py-2 rounded-xl bg-[#0e9594] hover:bg-[#0b7877] text-white text-xs font-semibold cursor-pointer"
            >
              {enrolledFace ? 'Manage / Re-enroll Face' : 'Enroll Face via Webcam'}
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#f7fbfb] border border-[#dce8e7] flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#17323b]">
                  <Fingerprint className="w-4 h-4 text-[#1d6fb8]" />
                  Fingerprint (WebAuthn)
                </span>
                <Badge variant={storedPasskey ? 'green' : 'slate'}>
                  {storedPasskey ? 'Registered' : 'Not set'}
                </Badge>
              </div>
              <p className="text-xs text-[#526c76] mt-1">
                {storedPasskey
                  ? `Linked to ${storedPasskey.name} (${storedPasskey.role}).`
                  : 'Register Windows Hello, Touch ID, or mobile fingerprint sensor.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setBioModal('finger')}
              className="px-3.5 py-2 rounded-xl bg-[#1d6fb8] hover:bg-[#155894] text-white text-xs font-semibold cursor-pointer"
            >
              {storedPasskey ? 'Manage Fingerprint' : 'Register Device Fingerprint'}
            </button>
          </div>
        </div>
      </section>

      {/* Role Permissions Summary */}
      <section className="bg-white rounded-2xl border border-[#dce8e7] p-6 card-shadow">
        <div className="flex items-center gap-2 mb-3">
          <ShieldCheck className="w-5 h-5 text-[#1d6fb8]" />
          <h3 className="font-display font-bold text-base text-[#17323b]">
            Role Access Matrix
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#f4f9f9] text-[#526c76] uppercase tracking-wider">
              <tr>
                <th className="px-3 py-2">Module / Action</th>
                <th className="px-3 py-2">Admin</th>
                <th className="px-3 py-2">Doctor</th>
                <th className="px-3 py-2">Nurse</th>
                <th className="px-3 py-2">Caregiver</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ebf2f1] text-[#35505a]">
              <tr><td className="px-3 py-2 font-semibold">Staff Management</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">—</td><td className="px-3 py-2">—</td><td className="px-3 py-2">—</td></tr>
              <tr><td className="px-3 py-2 font-semibold">Residents &amp; Medicines CRUD</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">View</td><td className="px-3 py-2">View</td><td className="px-3 py-2">View</td></tr>
              <tr><td className="px-3 py-2 font-semibold">Prescriptions</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">View</td><td className="px-3 py-2">View</td></tr>
              <tr><td className="px-3 py-2 font-semibold">Mark Doses &amp; Undo</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">View</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">Full</td></tr>
              <tr><td className="px-3 py-2 font-semibold">Behaviour Observations</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">Review</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">Add</td></tr>
              <tr><td className="px-3 py-2 font-semibold">Reports &amp; MediBot</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">Full</td><td className="px-3 py-2">Full</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Reset Demo Data */}
      <section className="bg-white rounded-2xl border border-[#f5d0ca] p-6 card-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-base text-[#17323b]">Reset Demo Data</h3>
          <p className="text-xs text-[#526c76] mt-0.5 max-w-lg">
            Restores the original demo seed in localStorage: 7 residents, 15 medicines, 16 prescriptions, 18 doses for today (9 given, 1 missed, 8 pending → 90% adherence), 8 staff members, 3 paranoia episodes, and 4 sundown observations.
          </p>
        </div>
        <ActionGuard
          allowed={permissions.resetDemoData}
          reason={permissions.reasons.resetDemoData}
        >
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#c0392b] hover:bg-[#a52f22] text-white text-sm font-semibold shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </button>
        </ActionGuard>
      </section>

      {/* About the Project */}
      <section className="bg-white rounded-2xl border border-[#dce8e7] p-6 card-shadow">
        <div className="flex items-center gap-2 mb-2.5">
          <Info className="w-5 h-5 text-[#0e9594]" />
          <h3 className="font-display font-bold text-base text-[#17323b]">
            About MediCare Haven
          </h3>
        </div>
        <p className="text-sm text-[#425e68] leading-relaxed">
          <strong>MediCare Haven – Smart Medication Management System for Old-Age Homes</strong> is a college engineering project demonstration showcasing how modern healthcare software helps senior living homes eliminate missed doses, track medicine inventory and expiry dates, support residents experiencing paranoia or sundowning, and keep doctors, nurses, caregivers and administrators aligned.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-xs">
          <div className="p-3 rounded-xl bg-[#f4f9f9]">
            <div className="text-[#6b828c]">Residents</div>
            <div className="font-bold text-[#17323b] text-base">{data.residents.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#f4f9f9]">
            <div className="text-[#6b828c]">Medicines</div>
            <div className="font-bold text-[#17323b] text-base">{data.medicines.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#f4f9f9]">
            <div className="text-[#6b828c]">Prescriptions</div>
            <div className="font-bold text-[#17323b] text-base">{data.prescriptions.length}</div>
          </div>
          <div className="p-3 rounded-xl bg-[#f4f9f9]">
            <div className="text-[#6b828c]">Persistence</div>
            <div className="font-bold text-[#0e9594] text-sm mt-0.5">localStorage</div>
          </div>
        </div>
        <p className="text-[11px] text-[#6b828c] mt-4">
          All names, prescriptions, contacts and events in this demonstration are fictional. Built with React, Vite, Tailwind CSS, Recharts, MediaPipe Vision AI, WebAuthn and Lucide Icons.
        </p>
      </section>

      <FaceDetectionModal
        isOpen={bioModal === 'face'}
        onClose={() => {
          setBioModal(null);
          setEnrolledFace(getEnrolledFace());
        }}
        initialAccountEmail={user?.email || 'admin@medicarehaven.in'}
        onAuthenticated={() => {
          setEnrolledFace(getEnrolledFace());
          showToast('Face verification succeeded!');
        }}
      />

      <FingerprintModal
        isOpen={bioModal === 'finger'}
        onClose={() => {
          setBioModal(null);
          setStoredPasskey(getStoredPasskey());
        }}
        initialAccountEmail={user?.email || 'admin@medicarehaven.in'}
        onAuthenticated={() => {
          setStoredPasskey(getStoredPasskey());
          showToast('Fingerprint verification succeeded!');
        }}
      />

      <ConfirmModal
        isOpen={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={resetDemoData}
        title="Restore Original Demo Data?"
        confirmLabel="Yes, Reset Data"
        message="All your custom edits, added residents, dose actions and observations stored in localStorage will be replaced with the original demonstration seed data."
      />
    </div>
  );
}
