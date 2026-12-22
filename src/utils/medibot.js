import { getRelativeDate } from '../data/seedData';
import {
  computeAdherence,
  isLowStock,
  isNearExpiry,
  isExpired,
  formatDisplayDate,
  LOW_STOCK_THRESHOLD,
} from './helpers';

export const BOT_QUICK_PROMPTS = [
  'Who has pending doses?',
  'Which medicines are low in stock?',
  "Show today's missed doses",
  'How is Lakshmamma Rao doing?',
  'Show expiring medicines',
  'Can you increase Metformin dose?',
];

export function getMediBotReply(query, data) {
  const q = query.trim().toLowerCase();
  const today = getRelativeDate(0);
  const { residents, medicines, prescriptions, doses, paranoiaEpisodes, sundownObs, sundownWatch } = data;

  const resMap = Object.fromEntries(residents.map((r) => [r.id, r]));
  const medMap = Object.fromEntries(medicines.map((m) => [m.id, m]));
  const rxMap = Object.fromEntries(prescriptions.map((p) => [p.id, p]));
  const todayDoses = doses.filter((d) => d.date === today);

  // 1. Strict refusal for prescribing or changing medication
  if (
    /(prescri|change.*dose|increase.*dose|decrease.*dose|double.*dose|stop.*med|start.*med|replace.*med|substitute|recommend.*med|suggest.*tablet|give.*extra|what medicine should|can i give)/.test(
      q
    )
  ) {
    return (
      "I'm sorry — I cannot prescribe medicines, recommend treatments, or change any dosage. " +
      'Only a qualified doctor (such as Dr. Meera Kulkarni or Dr. Arvind Shetty) can prescribe or modify a resident’s medication plan. ' +
      'Please contact the on-duty nurse or visiting doctor for any medical decision.'
    );
  }

  // 2. Emergency guidance
  if (/(emergency|chest pain|unconscious|stroke|bleeding|severe fall|collapsed|108)/.test(q)) {
    return (
      'This sounds like an urgent medical situation. Please alert the on-duty nurse and visiting doctor immediately, and call emergency services (108 in India). ' +
      'I only summarise care-home records and cannot handle emergencies or give medical advice.'
    );
  }

  // 3. Resident lookup ("How is [resident name] doing?")
  const matchedResident = residents.find((r) => {
    const full = r.name.toLowerCase();
    if (q.includes(full)) return true;
    const parts = full.split(/\s+/).filter((p) => p.length > 3);
    return parts.some((p) => q.includes(p));
  });

  if (matchedResident) {
    const r = matchedResident;
    const rRx = prescriptions.filter((p) => p.residentId === r.id);
    const rxIds = new Set(rRx.map((p) => p.id));
    const rTodayDoses = todayDoses.filter((d) => rxIds.has(d.rxId));
    const s = computeAdherence(rTodayDoses);
    const rEpisodes = paranoiaEpisodes.filter((e) => e.residentId === r.id);
    const openFollowUps = rEpisodes.filter((e) => !e.followDone).length;
    const onWatch = sundownWatch.includes(r.id);
    const rObs = sundownObs.filter((o) => o.residentId === r.id && o.date === today);

    const medLines = rRx.length
      ? rRx
          .map((p) => {
            const m = medMap[p.medicineId];
            return `• ${m ? `${m.name} ${m.strength}` : 'Medicine'} — ${p.dosage} at ${p.times.join(', ')} (${p.note || p.frequency})`;
          })
          .join('\n')
      : '• No active prescriptions recorded.';

    const pendingTimes = rTodayDoses
      .filter((d) => d.status === 'pending')
      .map((d) => `${medMap[rxMap[d.rxId]?.medicineId]?.name || 'Dose'} (${d.time})`)
      .join(', ');

    return [
      `${r.name} (${r.gender}, Age ${r.age}, Room ${r.room}, Blood ${r.blood})`,
      `Conditions: ${r.conditions}`,
      `Allergies: ${r.allergies} · Doctor: ${r.doctor}`,
      '',
      `Today's doses: ${s.given}/${s.total} given, ${s.pending} pending, ${s.missed} missed (${s.adherence}% adherence).`,
      pendingTimes ? `Upcoming today: ${pendingTimes}` : 'All scheduled doses for today are completed.',
      '',
      'Active Prescriptions:',
      medLines,
      '',
      `Behaviour Care: ${onWatch ? 'On the sundown watch-list.' : 'Not on sundown watch-list.'} ${
        rEpisodes.length
          ? `${rEpisodes.length} paranoia episode(s) logged (${openFollowUps} needing follow-up).`
          : 'No paranoia episodes logged.'
      }${
        rObs.length
          ? ` Sundown observation status: ${rObs[rObs.length - 1].status}.`
          : ''
      }`,
      `Emergency contact: ${r.emergency}`,
      '',
      'Note: I only summarise live demo records and never prescribe or alter medication.',
    ].join('\n');
  }

  // 4. Missed doses today
  if (/miss/.test(q)) {
    const missed = todayDoses.filter((d) => d.status === 'missed');
    if (!missed.length) {
      return "Great news — there are no missed doses recorded for today!";
    }
    const lines = missed
      .map((d) => {
        const rx = rxMap[d.rxId];
        const r = rx ? resMap[rx.residentId] : null;
        const m = rx ? medMap[rx.medicineId] : null;
        return `• ${d.time} — ${r?.name || 'Resident'} (Room ${r?.room || '—'}): ${m?.name || 'Medicine'} ${m?.strength || ''}${d.reason ? ` — Reason: ${d.reason}` : ''}`;
      })
      .join('\n');
    return `Today's missed doses (${missed.length}):\n${lines}\n\nPlease inform the nurse or doctor if follow-up is required.`;
  }

  // 5. Pending doses
  if (/(pending|upcoming|due|left|who has)/.test(q)) {
    const pending = todayDoses
      .filter((d) => d.status === 'pending')
      .sort((a, b) => a.time.localeCompare(b.time));
    if (!pending.length) {
      return 'All scheduled doses for today have been addressed — no pending doses right now!';
    }
    const lines = pending
      .map((d) => {
        const rx = rxMap[d.rxId];
        const r = rx ? resMap[rx.residentId] : null;
        const m = rx ? medMap[rx.medicineId] : null;
        return `• ${d.time} — ${r?.name || 'Resident'} (Room ${r?.room || '—'}): ${m?.name || 'Medicine'} ${m?.strength || ''} (${rx?.dosage || ''})`;
      })
      .join('\n');
    return `Pending doses today (${pending.length}):\n${lines}`;
  }

  // 6. Low stock medicines
  if (/(low|stock|restock|reorder|running out)/.test(q)) {
    const low = medicines.filter((m) => isLowStock(m));
    if (!low.length) {
      return `All ${medicines.length} medicines are well-stocked (${LOW_STOCK_THRESHOLD} or more units).`;
    }
    const lines = low
      .sort((a, b) => a.stock - b.stock)
      .map((m) => `• ${m.name} ${m.strength} (${m.form}) — ${m.stock} left`)
      .join('\n');
    return `Medicines low in stock (below ${LOW_STOCK_THRESHOLD} units):\n${lines}\n\nAdmin can restock these from the Medicines module.`;
  }

  // 7. Expiring / expired medicines
  if (/(expir|shelf life|old med)/.test(q)) {
    const exp = medicines.filter((m) => isExpired(m) || isNearExpiry(m));
    if (!exp.length) {
      return 'No medicines are expired or expiring within the next 60 days.';
    }
    const lines = exp
      .map((m) => `• ${m.name} ${m.strength} — ${isExpired(m) ? 'EXPIRED' : 'Expires'} ${formatDisplayDate(m.expiry)} (${m.stock} units)`)
      .join('\n');
    return `Medicines requiring expiry attention:\n${lines}`;
  }

  // 8. Behaviour care / paranoia / sundowning
  if (/(paranoi|sundown|agitat|behaviour|behavior|watch|confused)/.test(q)) {
    const open = paranoiaEpisodes.filter((e) => !e.followDone).length;
    const obsDone = sundownObs.filter((o) => o.date === today && o.status === 'Completed').length;
    const obsTotal = sundownObs.filter((o) => o.date === today).length;
    const names = sundownWatch.map((id) => resMap[id]?.name).filter(Boolean).join(', ');
    return [
      `Behaviour Care summary:`,
      `• Paranoia episodes logged: ${paranoiaEpisodes.length} (${open} awaiting follow-up).`,
      `• Sundown observations today: ${obsDone} of ${obsTotal} completed.`,
      `• Watch-list residents: ${names || 'None'}.`,
      '',
      'Care reminder: Do not argue during a paranoia episode. Acknowledge feelings, check pain/hydration/toilet needs, keep lighting calm before dusk, and notify the doctor for any sudden change.',
    ].join('\n');
  }

  // 9. Adherence / summary / stats
  if (/(adherence|report|summary|today|status|overview|given)/.test(q)) {
    const s = computeAdherence(todayDoses);
    return (
      `Today's medication summary:\n` +
      `• Total residents: ${residents.length}\n` +
      `• Scheduled doses today: ${s.total}\n` +
      `• Given: ${s.given} · Pending: ${s.pending} · Missed: ${s.missed} · Skipped: ${s.skipped}\n` +
      `• Adherence rate: ${s.adherence}% (Given ÷ [Given + Missed])`
    );
  }

  // 10. Help / greetings
  if (/(hi|hello|hey|namaste|help|what can you do)/.test(q)) {
    return (
      "Hello! I'm MediBot, your read-only Care Home Assistant. Try asking:\n" +
      '• "Who has pending doses?"\n' +
      '• "Which medicines are low in stock?"\n' +
      '• "Show today\'s missed doses"\n' +
      '• "How is Lakshmamma Rao doing?"\n' +
      '• "Show expiring medicines"\n' +
      '• "Behaviour care summary"\n\n' +
      'Note: I never prescribe or change medication.'
    );
  }

  return (
    "I can answer questions from live MediCare Haven data such as pending doses, missed doses, low-stock or expiring medicines, behaviour care summaries, or a specific resident's status (e.g., \"How is Krishna Murthy doing?\"). " +
    'I never prescribe medicines or change dosages — only a doctor can do that.'
  );
}
