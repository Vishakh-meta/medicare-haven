import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { createInitialData, getRelativeDate } from '../data/seedData';
import { formatTimeNow, getPermissions, buildAlerts } from '../utils/helpers';

const STORAGE_KEY = 'medicare_haven_data_v1';
const USER_KEY = 'medicare_haven_user_v1';

const AppContext = createContext(null);

function loadStoredData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialData();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.residents) || !Array.isArray(parsed.doses)) {
      return createInitialData();
    }
    return parsed;
  } catch {
    return createInitialData();
  }
}

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function nextId(list) {
  return list.length ? Math.max(...list.map((item) => Number(item.id) || 0)) + 1 : 1;
}

export function AppProvider({ children }) {
  const [data, setData] = useState(loadStoredData);
  const [user, setUser] = useState(loadStoredUser);
  const [activeView, setActiveView] = useState('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);

  // Persist data to localStorage on every update
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [data]);

  // Persist current logged-in user
  useEffect(() => {
    try {
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_KEY);
    } catch {
      // Ignore
    }
  }, [user]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const permissions = useMemo(() => getPermissions(user?.role), [user?.role]);
  const allAlerts = useMemo(() => buildAlerts(data), [data]);
  const activeAlerts = useMemo(
    () => allAlerts.filter((a) => !data.dismissedAlerts?.includes(a.id)),
    [allAlerts, data.dismissedAlerts]
  );

  // Auth actions
  const login = useCallback(
    (accountUser) => {
      setUser(accountUser);
      setActiveView('dashboard');
      showToast(`Welcome back, ${accountUser.name} (${accountUser.role})`);
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    setChatOpen(false);
    setGlobalSearch('');
    showToast('Signed out safely', 'info');
  }, [showToast]);

  const updateProfile = useCallback(
    (updates) => {
      setUser((prev) => (prev ? { ...prev, ...updates } : prev));
      setData((prev) => ({
        ...prev,
        staff: prev.staff.map((s) =>
          user && s.email.toLowerCase() === user.email.toLowerCase()
            ? { ...s, name: updates.name ?? s.name, phone: updates.phone ?? s.phone }
            : s
        ),
      }));
      showToast('Profile updated successfully');
    },
    [showToast, user]
  );

  // Residents CRUD
  const addResident = useCallback(
    (payload) => {
      if (!permissions.manageResidents) {
        showToast(permissions.reasons.manageResidents, 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        residents: [
          ...prev.residents,
          {
            ...payload,
            id: nextId(prev.residents),
            admitted: payload.admitted || getRelativeDate(0),
          },
        ],
      }));
      showToast(`Added resident: ${payload.name}`);
      return true;
    },
    [permissions, showToast]
  );

  const updateResident = useCallback(
    (id, payload) => {
      if (!permissions.manageResidents) {
        showToast(permissions.reasons.manageResidents, 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        residents: prev.residents.map((r) => (r.id === id ? { ...r, ...payload } : r)),
      }));
      showToast(`Updated resident: ${payload.name}`);
      return true;
    },
    [permissions, showToast]
  );

  const deleteResident = useCallback(
    (id) => {
      if (!permissions.deleteResidents) {
        showToast(permissions.reasons.deleteResidents, 'error');
        return false;
      }
      const target = data.residents.find((r) => r.id === id);
      setData((prev) => {
        const removedRxIds = new Set(
          prev.prescriptions.filter((p) => p.residentId === id).map((p) => p.id)
        );
        return {
          ...prev,
          residents: prev.residents.filter((r) => r.id !== id),
          prescriptions: prev.prescriptions.filter((p) => p.residentId !== id),
          doses: prev.doses.filter((d) => !removedRxIds.has(d.rxId)),
          paranoiaEpisodes: prev.paranoiaEpisodes.filter((ep) => ep.residentId !== id),
          sundownObs: prev.sundownObs.filter((o) => o.residentId !== id),
          sundownWatch: prev.sundownWatch.filter((wid) => wid !== id),
        };
      });
      showToast(`Removed ${target?.name || 'resident'} and linked records`);
      return true;
    },
    [data.residents, permissions, showToast]
  );

  // Medicines CRUD
  const addMedicine = useCallback(
    (payload) => {
      if (!permissions.manageMedicines) {
        showToast(permissions.reasons.manageMedicines, 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        medicines: [...prev.medicines, { ...payload, id: nextId(prev.medicines) }],
      }));
      showToast(`Added medicine: ${payload.name} ${payload.strength}`);
      return true;
    },
    [permissions, showToast]
  );

  const updateMedicine = useCallback(
    (id, payload) => {
      if (!permissions.manageMedicines) {
        showToast(permissions.reasons.manageMedicines, 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) => (m.id === id ? { ...m, ...payload } : m)),
      }));
      showToast(`Updated medicine: ${payload.name} ${payload.strength}`);
      return true;
    },
    [permissions, showToast]
  );

  const restockMedicine = useCallback(
    (id, amount = 20) => {
      if (!permissions.manageMedicines) {
        showToast(permissions.reasons.manageMedicines, 'error');
        return false;
      }
      const med = data.medicines.find((m) => m.id === id);
      setData((prev) => ({
        ...prev,
        medicines: prev.medicines.map((m) =>
          m.id === id ? { ...m, stock: Number(m.stock) + amount } : m
        ),
      }));
      showToast(`Restocked ${med?.name || 'medicine'} (+${amount} units)`);
      return true;
    },
    [data.medicines, permissions, showToast]
  );

  const deleteMedicine = useCallback(
    (id) => {
      if (!permissions.deleteMedicines) {
        showToast(permissions.reasons.deleteMedicines, 'error');
        return false;
      }
      const target = data.medicines.find((m) => m.id === id);
      setData((prev) => {
        const removedRxIds = new Set(
          prev.prescriptions.filter((p) => p.medicineId === id).map((p) => p.id)
        );
        return {
          ...prev,
          medicines: prev.medicines.filter((m) => m.id !== id),
          prescriptions: prev.prescriptions.filter((p) => p.medicineId !== id),
          doses: prev.doses.filter((d) => !removedRxIds.has(d.rxId)),
        };
      });
      showToast(`Deleted medicine: ${target?.name || 'medicine'}`);
      return true;
    },
    [data.medicines, permissions, showToast]
  );

  // Prescriptions CRUD (regenerates today's pending doses accurately)
  const addPrescription = useCallback(
    (payload) => {
      if (!permissions.managePrescriptions) {
        showToast(permissions.reasons.managePrescriptions, 'error');
        return false;
      }
      const today = getRelativeDate(0);
      setData((prev) => {
        const newRxId = nextId(prev.prescriptions);
        const newRx = { ...payload, id: newRxId };
        const isActiveToday = (!newRx.start || newRx.start <= today) && (!newRx.end || newRx.end >= today);
        let maxDoseId = nextId(prev.doses);
        const newDoses = isActiveToday
          ? [...new Set(newRx.times)].sort().map((time) => ({
              id: maxDoseId++,
              date: today,
              rxId: newRxId,
              time,
              status: 'pending',
              by: '',
              at: '',
              reason: '',
            }))
          : [];
        return {
          ...prev,
          prescriptions: [...prev.prescriptions, newRx],
          doses: [...prev.doses, ...newDoses],
        };
      });
      showToast('Prescription added and today’s schedule updated');
      return true;
    },
    [permissions, showToast]
  );

  const updatePrescription = useCallback(
    (id, payload) => {
      if (!permissions.managePrescriptions) {
        showToast(permissions.reasons.managePrescriptions, 'error');
        return false;
      }
      const today = getRelativeDate(0);
      setData((prev) => {
        const updatedRx = { ...payload, id };
        const keptDoses = prev.doses.filter(
          (d) => !(d.rxId === id && d.date === today && d.status === 'pending')
        );
        const recordedTimesToday = new Set(
          keptDoses.filter((d) => d.rxId === id && d.date === today).map((d) => d.time)
        );
        const isActiveToday =
          (!updatedRx.start || updatedRx.start <= today) &&
          (!updatedRx.end || updatedRx.end >= today);

        let maxDoseId = nextId(keptDoses);
        const regenerated = isActiveToday
          ? [...new Set(updatedRx.times)]
              .sort()
              .filter((time) => !recordedTimesToday.has(time))
              .map((time) => ({
                id: maxDoseId++,
                date: today,
                rxId: id,
                time,
                status: 'pending',
                by: '',
                at: '',
                reason: '',
              }))
          : [];

        return {
          ...prev,
          prescriptions: prev.prescriptions.map((p) => (p.id === id ? updatedRx : p)),
          doses: [...keptDoses, ...regenerated],
        };
      });
      showToast('Prescription updated & today’s pending doses regenerated');
      return true;
    },
    [permissions, showToast]
  );

  const deletePrescription = useCallback(
    (id) => {
      if (!permissions.managePrescriptions) {
        showToast(permissions.reasons.managePrescriptions, 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        prescriptions: prev.prescriptions.filter((p) => p.id !== id),
        doses: prev.doses.filter((d) => !(d.rxId === id && d.status === 'pending')),
      }));
      showToast('Prescription removed and pending doses cleared');
      return true;
    },
    [permissions, showToast]
  );

  // Dose tracking (with stock decrement & undo restoration)
  const recordDose = useCallback(
    (doseId, newStatus, reason = '') => {
      if (!permissions.markDoses) {
        showToast(permissions.reasons.markDoses, 'error');
        return false;
      }
      const timeNow = formatTimeNow();
      let toastMsg = '';
      let toastType = 'success';

      setData((prev) => {
        const dose = prev.doses.find((d) => d.id === doseId);
        if (!dose || dose.status === newStatus) return prev;
        const rx = prev.prescriptions.find((p) => p.id === dose.rxId);
        const med = rx ? prev.medicines.find((m) => m.id === rx.medicineId) : null;
        const res = rx ? prev.residents.find((r) => r.id === rx.residentId) : null;

        let stockDelta = 0;
        if (dose.status !== 'given' && newStatus === 'given') stockDelta = -1;
        if (dose.status === 'given' && newStatus !== 'given') stockDelta = 1;

        const updatedMedicines =
          med && stockDelta !== 0
            ? prev.medicines.map((m) =>
                m.id === med.id ? { ...m, stock: Math.max(0, Number(m.stock) + stockDelta) } : m
              )
            : prev.medicines;

        const updatedDoses = prev.doses.map((d) =>
          d.id === doseId
            ? {
                ...d,
                status: newStatus,
                by: newStatus === 'pending' ? '' : user?.name || 'Staff',
                at: newStatus === 'pending' ? '' : timeNow,
                reason: newStatus === 'skipped' || newStatus === 'missed' ? reason : '',
              }
            : d
        );

        if (newStatus === 'given') {
          toastMsg = `Marked Given: ${med?.name || 'Medicine'} for ${res?.name || 'resident'} (stock −1)`;
        } else if (newStatus === 'missed') {
          toastMsg = `Marked Missed: ${med?.name || 'Medicine'} for ${res?.name || 'resident'}`;
          toastType = 'warning';
        } else if (newStatus === 'skipped') {
          toastMsg = `Marked Skipped: ${med?.name || 'Medicine'} for ${res?.name || 'resident'}`;
          toastType = 'info';
        }

        return {
          ...prev,
          medicines: updatedMedicines,
          doses: updatedDoses,
        };
      });

      if (toastMsg) showToast(toastMsg, toastType);
      return true;
    },
    [permissions, showToast, user?.name]
  );

  const undoDose = useCallback(
    (doseId) => {
      if (!permissions.markDoses) {
        showToast(permissions.reasons.markDoses, 'error');
        return false;
      }
      let restoredStock = false;
      let medName = 'dose';

      setData((prev) => {
        const dose = prev.doses.find((d) => d.id === doseId);
        if (!dose || dose.status === 'pending') return prev;
        const rx = prev.prescriptions.find((p) => p.id === dose.rxId);
        const med = rx ? prev.medicines.find((m) => m.id === rx.medicineId) : null;
        medName = med?.name || 'dose';
        const shouldRestore = dose.status === 'given' && Boolean(med);
        restoredStock = shouldRestore;

        return {
          ...prev,
          medicines: shouldRestore
            ? prev.medicines.map((m) =>
                m.id === med.id ? { ...m, stock: Number(m.stock) + 1 } : m
              )
            : prev.medicines,
          doses: prev.doses.map((d) =>
            d.id === doseId ? { ...d, status: 'pending', by: '', at: '', reason: '' } : d
          ),
        };
      });

      showToast(
        restoredStock
          ? `Undone: ${medName} reverted to pending (stock +1 restored)`
          : `Undone: ${medName} reverted to pending`,
        'info'
      );
      return true;
    },
    [permissions, showToast]
  );

  // Alerts
  const dismissAlert = useCallback(
    (alertId) => {
      setData((prev) => ({
        ...prev,
        dismissedAlerts: [...new Set([...(prev.dismissedAlerts || []), alertId])],
      }));
      showToast('Alert dismissed', 'info');
    },
    [showToast]
  );

  const restoreAlerts = useCallback(() => {
    setData((prev) => ({ ...prev, dismissedAlerts: [] }));
    showToast('All dismissed alerts restored');
  }, [showToast]);

  // Behaviour Care
  const addParanoiaEpisode = useCallback(
    (payload) => {
      if (!permissions.addBehaviour) {
        showToast(permissions.reasons.addBehaviour, 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        paranoiaEpisodes: [
          {
            ...payload,
            id: nextId(prev.paranoiaEpisodes),
            reportedBy: user?.name || 'Staff',
            followDone: !payload.followUp?.trim(),
          },
          ...prev.paranoiaEpisodes,
        ],
      }));
      showToast('Paranoia episode logged (ABC chart)');
      return true;
    },
    [permissions, showToast, user?.name]
  );

  const toggleEpisodeFollowUp = useCallback(
    (id) => {
      if (!permissions.resolveBehaviour) {
        showToast(permissions.reasons.resolveBehaviour, 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        paranoiaEpisodes: prev.paranoiaEpisodes.map((ep) =>
          ep.id === id ? { ...ep, followDone: !ep.followDone } : ep
        ),
      }));
      showToast('Follow-up status updated');
      return true;
    },
    [permissions, showToast]
  );

  const addSundownObs = useCallback(
    (payload) => {
      if (!permissions.addBehaviour) {
        showToast(permissions.reasons.addBehaviour, 'error');
        return false;
      }
      const today = getRelativeDate(0);
      setData((prev) => {
        const dueExisting = prev.sundownObs.find(
          (o) => o.residentId === payload.residentId && o.date === today && o.status === 'Due'
        );
        if (dueExisting) {
          return {
            ...prev,
            sundownObs: prev.sundownObs.map((o) =>
              o.id === dueExisting.id
                ? {
                    ...o,
                    ...payload,
                    observer: user?.name || 'Staff',
                    status: 'Completed',
                  }
                : o
            ),
          };
        }
        return {
          ...prev,
          sundownObs: [
            ...prev.sundownObs,
            {
              ...payload,
              id: nextId(prev.sundownObs),
              date: payload.date || today,
              due: payload.time || '18:00',
              observer: user?.name || 'Staff',
              status: 'Completed',
            },
          ],
        };
      });
      showToast('Sundown observation recorded');
      return true;
    },
    [permissions, showToast, user?.name]
  );

  const toggleWatchList = useCallback(
    (residentId) => {
      if (!permissions.manageWatchList) {
        showToast(permissions.reasons.manageWatchList, 'error');
        return false;
      }
      let added = false;
      setData((prev) => {
        const exists = prev.sundownWatch.includes(residentId);
        added = !exists;
        return {
          ...prev,
          sundownWatch: exists
            ? prev.sundownWatch.filter((id) => id !== residentId)
            : [...prev.sundownWatch, residentId],
        };
      });
      showToast(added ? 'Resident added to sundown watch-list' : 'Resident removed from watch-list');
      return true;
    },
    [permissions, showToast]
  );

  // Staff CRUD (Admin only)
  const addStaff = useCallback(
    (payload) => {
      if (!permissions.manageStaff) {
        showToast(permissions.reasons.manageStaff, 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        staff: [...prev.staff, { ...payload, id: nextId(prev.staff), active: true }],
      }));
      showToast(`Added staff member: ${payload.name}`);
      return true;
    },
    [permissions, showToast]
  );

  const toggleStaffActive = useCallback(
    (id) => {
      if (!permissions.manageStaff) {
        showToast(permissions.reasons.manageStaff, 'error');
        return false;
      }
      const target = data.staff.find((s) => s.id === id);
      if (target && user && target.email.toLowerCase() === user.email.toLowerCase()) {
        showToast('You cannot deactivate your own active Admin account.', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        staff: prev.staff.map((s) => (s.id === id ? { ...s, active: !s.active } : s)),
      }));
      showToast(
        `${target?.name || 'Staff member'} ${target?.active ? 'deactivated' : 'activated'}`
      );
      return true;
    },
    [data.staff, permissions, showToast, user]
  );

  const deleteStaff = useCallback(
    (id) => {
      if (!permissions.manageStaff) {
        showToast(permissions.reasons.manageStaff, 'error');
        return false;
      }
      const target = data.staff.find((s) => s.id === id);
      if (target && user && target.email.toLowerCase() === user.email.toLowerCase()) {
        showToast('You cannot delete your own active Admin account.', 'error');
        return false;
      }
      setData((prev) => ({
        ...prev,
        staff: prev.staff.filter((s) => s.id !== id),
      }));
      showToast(`Removed staff member: ${target?.name || ''}`);
      return true;
    },
    [data.staff, permissions, showToast, user]
  );

  // Reset Demo Data
  const resetDemoData = useCallback(() => {
    const fresh = createInitialData();
    setData(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    showToast('Demo data restored to original seed');
  }, [showToast]);

  const value = {
    data,
    user,
    activeView,
    setActiveView,
    globalSearch,
    setGlobalSearch,
    toasts,
    showToast,
    dismissToast,
    chatOpen,
    setChatOpen,
    permissions,
    allAlerts,
    activeAlerts,
    login,
    logout,
    updateProfile,
    addResident,
    updateResident,
    deleteResident,
    addMedicine,
    updateMedicine,
    restockMedicine,
    deleteMedicine,
    addPrescription,
    updatePrescription,
    deletePrescription,
    recordDose,
    undoDose,
    dismissAlert,
    restoreAlerts,
    addParanoiaEpisode,
    toggleEpisodeFollowUp,
    addSundownObs,
    toggleWatchList,
    addStaff,
    toggleStaffActive,
    deleteStaff,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
