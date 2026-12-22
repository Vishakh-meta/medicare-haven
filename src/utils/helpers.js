import { AVATAR_COLORS, getRelativeDate } from '../data/seedData';

export const LOW_STOCK_THRESHOLD = 10;
export const NEAR_EXPIRY_DAYS = 60;

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0] || '')
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';
}

export function getAvatarColor(name = '') {
  if (!name) return AVATAR_COLORS[0];
  let sum = 0;
  for (let i = 0; i < name.length; i++) sum += name.charCodeAt(i);
  return AVATAR_COLORS[sum % AVATAR_COLORS.length];
}

export function formatTimeNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function daysUntil(dateStr) {
  if (!dateStr) return 9999;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateStr.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function isLowStock(medicine) {
  return Number(medicine?.stock ?? 0) < LOW_STOCK_THRESHOLD;
}

export function isNearExpiry(medicine) {
  const days = daysUntil(medicine?.expiry);
  return days >= 0 && days <= NEAR_EXPIRY_DAYS;
}

export function isExpired(medicine) {
  return daysUntil(medicine?.expiry) < 0;
}

export function getTimeGroup(time = '08:00') {
  const hour = parseInt(time.split(':')[0], 10);
  if (hour >= 5 && hour < 12) return 'Morning';
  if (hour >= 12 && hour < 17) return 'Afternoon';
  if (hour >= 17 && hour < 20) return 'Evening';
  return 'Night';
}

export const TIME_GROUPS = [
  { key: 'Morning', label: 'Morning', range: '05:00 – 11:59' },
  { key: 'Afternoon', label: 'Afternoon', range: '12:00 – 16:59' },
  { key: 'Evening', label: 'Evening', range: '17:00 – 19:59' },
  { key: 'Night', label: 'Night', range: '20:00 – 04:59' },
];

/**
 * Adherence formula specified by requirements:
 * adherence = given / (given + missed)
 * Pending and skipped doses do not count in the denominator.
 */
export function computeAdherence(doseList) {
  const given = doseList.filter((d) => d.status === 'given').length;
  const missed = doseList.filter((d) => d.status === 'missed').length;
  const pending = doseList.filter((d) => d.status === 'pending').length;
  const skipped = doseList.filter((d) => d.status === 'skipped').length;
  const counted = given + missed;
  const adherence = counted > 0 ? Math.round((given / counted) * 100) : 100;
  return {
    total: doseList.length,
    given,
    missed,
    pending,
    skipped,
    adherence,
  };
}

export function computeWeeklyAdherence(allDoses) {
  const days = [];
  for (let offset = -6; offset <= 0; offset++) {
    const dateStr = getRelativeDate(offset);
    const dayDoses = allDoses.filter((d) => d.date === dateStr);
    const s = computeAdherence(dayDoses);
    const dObj = new Date();
    dObj.setDate(dObj.getDate() + offset);
    const dayName = offset === 0 ? 'Today' : dObj.toLocaleDateString('en-IN', { weekday: 'short' });
    days.push({
      date: dateStr,
      day: dayName,
      adherence: s.adherence,
      given: s.given,
      missed: s.missed,
      pending: s.pending,
    });
  }
  return days;
}

export function buildAlerts(data) {
  const { residents, medicines, prescriptions, doses, paranoiaEpisodes, sundownObs } = data;
  const today = getRelativeDate(0);
  const resMap = Object.fromEntries(residents.map((r) => [r.id, r]));
  const medMap = Object.fromEntries(medicines.map((m) => [m.id, m]));
  const rxMap = Object.fromEntries(prescriptions.map((p) => [p.id, p]));
  const alerts = [];

  // Missed doses today
  doses
    .filter((d) => d.date === today && d.status === 'missed')
    .forEach((d) => {
      const rx = rxMap[d.rxId];
      if (!rx) return;
      const r = resMap[rx.residentId];
      const m = medMap[rx.medicineId];
      if (!r || !m) return;
      alerts.push({
        id: `missed-${d.id}`,
        severity: 'critical',
        category: 'Missed Dose',
        title: `${m.name} ${m.strength} missed — ${r.name}`,
        description: `Room ${r.room} · Scheduled ${d.time}${d.reason ? ` · ${d.reason}` : ''}`,
        targetView: 'tracking',
      });
    });

  // Low stock medicines (< 10)
  medicines
    .filter((m) => isLowStock(m))
    .forEach((m) => {
      alerts.push({
        id: `stock-${m.id}`,
        severity: m.stock <= 5 ? 'critical' : 'warning',
        category: 'Low Stock',
        title: `${m.name} ${m.strength} — ${m.stock} ${m.form.toLowerCase()}${m.stock === 1 ? '' : 's'} left`,
        description: `Stock is below minimum threshold (${LOW_STOCK_THRESHOLD}). Please reorder soon.`,
        targetView: 'medicines',
      });
    });

  // Expired or near-expiry medicines
  medicines.forEach((m) => {
    const days = daysUntil(m.expiry);
    if (days < 0) {
      alerts.push({
        id: `expired-${m.id}`,
        severity: 'critical',
        category: 'Expired',
        title: `${m.name} ${m.strength} has expired`,
        description: `Expired on ${formatDisplayDate(m.expiry)}. Quarantine and replace immediately.`,
        targetView: 'medicines',
      });
    } else if (days <= NEAR_EXPIRY_DAYS) {
      alerts.push({
        id: `expiry-${m.id}`,
        severity: 'warning',
        category: 'Expiring Soon',
        title: `${m.name} ${m.strength} expires in ${days} day${days === 1 ? '' : 's'}`,
        description: `Expiry date: ${formatDisplayDate(m.expiry)} · ${m.stock} units remaining.`,
        targetView: 'medicines',
      });
    }
  });

  // Behaviour care follow-ups
  paranoiaEpisodes
    .filter((ep) => !ep.followDone)
    .forEach((ep) => {
      const r = resMap[ep.residentId];
      if (!r) return;
      alerts.push({
        id: `paranoia-${ep.id}`,
        severity: ep.severity === 'High' ? 'critical' : 'warning',
        category: 'Behaviour Follow-up',
        title: `Paranoia review needed — ${r.name} (${r.room})`,
        description: `${formatDisplayDate(ep.date)} ${ep.time} · ${ep.followUp}`,
        targetView: 'behaviour',
      });
    });

  // Due sundown observations today
  sundownObs
    .filter((o) => o.date === today && o.status === 'Due')
    .forEach((o) => {
      const r = resMap[o.residentId];
      if (!r) return;
      alerts.push({
        id: `sundown-${o.id}`,
        severity: 'info',
        category: 'Sundown Reminder',
        title: `Sundown observation due ${o.due} — ${r.name}`,
        description: `Room ${r.room} · Evening watch window 16:00 – 20:00.`,
        targetView: 'behaviour',
      });
    });

  // Upcoming pending dose reminders (first 3)
  doses
    .filter((d) => d.date === today && d.status === 'pending')
    .sort((a, b) => a.time.localeCompare(b.time))
    .slice(0, 3)
    .forEach((d) => {
      const rx = rxMap[d.rxId];
      if (!rx) return;
      const r = resMap[rx.residentId];
      const m = medMap[rx.medicineId];
      if (!r || !m) return;
      alerts.push({
        id: `reminder-${d.id}`,
        severity: 'info',
        category: 'Upcoming Dose',
        title: `${d.time} — ${m.name} ${m.strength} for ${r.name}`,
        description: `Room ${r.room} · ${rx.dosage} · ${rx.note || 'Follow prescription instructions'}`,
        targetView: 'tracking',
      });
    });

  const severityOrder = { critical: 0, warning: 1, info: 2 };
  return alerts.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
}

/**
 * Role-based permissions matrix
 */
export function getPermissions(role) {
  const isAdmin = role === 'Admin';
  const isDoctor = role === 'Doctor';
  const isNurse = role === 'Nurse';
  const isCaregiver = role === 'Caregiver';

  return {
    manageStaff: isAdmin,
    manageResidents: isAdmin,
    deleteResidents: isAdmin,
    manageMedicines: isAdmin,
    deleteMedicines: isAdmin,
    managePrescriptions: isAdmin || isDoctor,
    markDoses: isAdmin || isNurse || isCaregiver,
    addBehaviour: isAdmin || isNurse || isCaregiver,
    resolveBehaviour: isAdmin || isDoctor || isNurse,
    manageWatchList: isAdmin || isDoctor || isNurse,
    resetDemoData: isAdmin,
    reasons: {
      manageStaff: 'Only Admin can manage staff accounts.',
      manageResidents: 'Only Admin can add or edit resident records.',
      deleteResidents: 'Only Admin can delete resident records.',
      manageMedicines: 'Only Admin can add, edit, restock or delete medicines.',
      managePrescriptions: 'Only a Doctor or Admin can add, edit or delete prescriptions.',
      markDoses: 'Only Caregivers, Nurses or Admin can record dose administration.',
      addBehaviour: 'Only Caregivers, Nurses or Admin can add behaviour observations.',
      resolveBehaviour: 'Only a Doctor, Nurse or Admin can close follow-up items.',
      manageWatchList: 'Only a Doctor, Nurse or Admin can update the watch-list.',
      resetDemoData: 'Only Admin can reset demo data.',
    },
  };
}

export function exportDosesCSV(doseList, data, filename = 'medicare-haven-dose-log.csv') {
  const resMap = Object.fromEntries(data.residents.map((r) => [r.id, r]));
  const medMap = Object.fromEntries(data.medicines.map((m) => [m.id, m]));
  const rxMap = Object.fromEntries(data.prescriptions.map((p) => [p.id, p]));

  const rows = [['Date', 'Time', 'Resident', 'Room', 'Medicine', 'Strength', 'Dosage', 'Status', 'Recorded By', 'Recorded At', 'Notes/Reason']];
  doseList
    .slice()
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
    .forEach((d) => {
      const rx = rxMap[d.rxId];
      if (!rx) return;
      const r = resMap[rx.residentId];
      const m = medMap[rx.medicineId];
      rows.push([
        d.date,
        d.time,
        r?.name || 'Unknown',
        r?.room || '—',
        m?.name || 'Unknown',
        m?.strength || '—',
        rx.dosage,
        d.status.toUpperCase(),
        d.by || '—',
        d.at || '—',
        d.reason || rx.note || '',
      ]);
    });

  const csv = rows
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
