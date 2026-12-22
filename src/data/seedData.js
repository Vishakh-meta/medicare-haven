// Helper to format dates relative to today (YYYY-MM-DD) so demo data stays fresh
export function getRelativeDate(offsetDays = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getShortDayLabel(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString('en-IN', { weekday: 'short' });
}

export const TODAY = getRelativeDate(0);

export const AVATAR_COLORS = [
  '#1D6FB8',
  '#0E9594',
  '#2E9E62',
  '#6E56A6',
  '#C26A1B',
  '#B03A5B',
  '#2B7A9B',
  '#4F832B',
];

export const ACCOUNTS = {
  'admin@medicarehaven.in': {
    pass: 'haven123',
    name: 'Vishakh Mesta',
    role: 'Admin',
    title: 'Home Administrator',
    phone: '+91 98450 80808',
  },
  'ananya@medicarehaven.in': {
    pass: 'care123',
    name: 'Ananya Desai',
    role: 'Caregiver',
    title: 'Senior Caregiver',
    phone: '+91 98860 10101',
  },
  'meera@medicarehaven.in': {
    pass: 'doc123',
    name: 'Dr. Meera Kulkarni',
    role: 'Doctor',
    title: 'Visiting Physician',
    phone: '+91 98455 60606',
  },
  'kavita@medicarehaven.in': {
    pass: 'nurse123',
    name: 'Kavita Joshi',
    role: 'Nurse',
    title: 'Head Nurse',
    phone: '+91 98450 50505',
  },
};

export function createInitialData() {
  const today = getRelativeDate(0);

  const residents = [
    {
      id: 1,
      name: 'Lakshmamma Rao',
      age: 82,
      gender: 'Female',
      room: 'A-101',
      blood: 'B+',
      phone: '+91 98450 11223',
      emergency: 'Suresh Rao (Son) · +91 98450 11223',
      conditions: 'Type 2 Diabetes, Hypertension',
      allergies: 'Penicillin',
      doctor: 'Dr. Meera Kulkarni',
      admitted: '2023-04-12',
    },
    {
      id: 2,
      name: 'Krishna Murthy',
      age: 78,
      gender: 'Male',
      room: 'A-102',
      blood: 'O+',
      phone: '+91 98861 20445',
      emergency: 'Divya Murthy (Daughter) · +91 98861 20445',
      conditions: 'Hypothyroidism, Arthritis',
      allergies: 'None known',
      doctor: 'Dr. Meera Kulkarni',
      admitted: '2022-11-03',
    },
    {
      id: 3,
      name: 'Raghavendra Bhat',
      age: 80,
      gender: 'Male',
      room: 'B-201',
      blood: 'AB+',
      phone: '+91 96201 77890',
      emergency: 'Kavya Bhat (Daughter) · +91 96201 77890',
      conditions: "Parkinson's (early), Vitamin D deficiency",
      allergies: 'None known',
      doctor: 'Dr. Arvind Shetty',
      admitted: '2023-08-27',
    },
    {
      id: 4,
      name: 'Saraswati Devi',
      age: 76,
      gender: 'Female',
      room: 'B-202',
      blood: 'O-',
      phone: '+91 98453 90214',
      emergency: 'Manoj Kumar (Son) · +91 98453 90214',
      conditions: 'Osteoporosis, Anaemia',
      allergies: 'Aspirin',
      doctor: 'Dr. Meera Kulkarni',
      admitted: '2024-06-08',
    },
    {
      id: 5,
      name: "Joseph D'Souza",
      age: 88,
      gender: 'Male',
      room: 'B-203',
      blood: 'A-',
      phone: '+91 98860 44571',
      emergency: "Maria D'Souza (Daughter) · +91 98860 44571",
      conditions: 'Post-stroke care, Hypertension',
      allergies: 'None known',
      doctor: 'Dr. Arvind Shetty',
      admitted: '2022-05-30',
    },
    {
      id: 6,
      name: 'Kamala Bai',
      age: 79,
      gender: 'Female',
      room: 'C-301',
      blood: 'B-',
      phone: '+91 97318 66209',
      emergency: 'Ramesh Patil (Son) · +91 97318 66209',
      conditions: 'Type 2 Diabetes, Cholesterol',
      allergies: 'Peanuts',
      doctor: 'Dr. Meera Kulkarni',
      admitted: '2023-12-14',
    },
    {
      id: 7,
      name: 'Ananda Shetty',
      age: 84,
      gender: 'Male',
      room: 'C-302',
      blood: 'O+',
      phone: '+91 98457 28136',
      emergency: 'Priya Shetty (Daughter) · +91 98457 28136',
      conditions: 'COPD (mild), Insomnia',
      allergies: 'Dust, Pollen',
      doctor: 'Dr. Arvind Shetty',
      admitted: '2024-03-22',
    },
  ];

  // Low stock warning triggers when stock < 10
  const medicines = [
    { id: 1, name: 'Metformin', strength: '500 mg', form: 'Tablet', purpose: 'Blood sugar control', stock: 42, expiry: getRelativeDate(210) },
    { id: 2, name: 'Amlodipine', strength: '5 mg', form: 'Tablet', purpose: 'Blood pressure', stock: 68, expiry: getRelativeDate(300) },
    { id: 3, name: 'Thyronorm', strength: '50 mcg', form: 'Tablet', purpose: 'Thyroid hormone', stock: 55, expiry: getRelativeDate(245) },
    { id: 4, name: 'Atorvastatin', strength: '10 mg', form: 'Tablet', purpose: 'Cholesterol management', stock: 80, expiry: getRelativeDate(320) },
    { id: 5, name: 'Syndopa Plus', strength: '125 mg', form: 'Tablet', purpose: "Parkinson's symptom relief", stock: 24, expiry: getRelativeDate(180) },
    { id: 6, name: 'Calcirol', strength: '60,000 IU', form: 'Sachet', purpose: 'Vitamin D supplement', stock: 8, expiry: getRelativeDate(140) },
    { id: 7, name: 'Feroglobin', strength: '10 ml', form: 'Syrup', purpose: 'Iron / anaemia support', stock: 9, expiry: getRelativeDate(24) },
    { id: 8, name: 'Losartan', strength: '50 mg', form: 'Tablet', purpose: 'Blood pressure control', stock: 47, expiry: getRelativeDate(270) },
    { id: 9, name: 'Salbutamol', strength: '100 mcg', form: 'Inhaler', purpose: 'Asthma / airway relief', stock: 6, expiry: getRelativeDate(42) },
    { id: 10, name: 'Shelcal', strength: '500 mg', form: 'Tablet', purpose: 'Calcium & bone health', stock: 73, expiry: getRelativeDate(365) },
    { id: 11, name: 'Telmisartan', strength: '40 mg', form: 'Tablet', purpose: 'Blood pressure control', stock: 38, expiry: getRelativeDate(195) },
    { id: 12, name: 'Glimepiride', strength: '1 mg', form: 'Tablet', purpose: 'Blood sugar control', stock: 51, expiry: getRelativeDate(260) },
    { id: 13, name: 'Montelukast', strength: '10 mg', form: 'Tablet', purpose: 'COPD / allergy relief', stock: 29, expiry: getRelativeDate(230) },
    { id: 14, name: 'Melatonin', strength: '3 mg', form: 'Tablet', purpose: 'Sleep cycle support', stock: 33, expiry: getRelativeDate(150) },
    { id: 15, name: 'Omeprazole', strength: '20 mg', form: 'Capsule', purpose: 'Acidity / gastric protection', stock: 64, expiry: getRelativeDate(290) },
  ];

  // Exactly 16 prescriptions whose scheduled times match today's 18 doses
  const prescriptions = [
    { id: 1, residentId: 1, medicineId: 1, dosage: '1 tablet', frequency: 'Twice daily', times: ['08:00', '20:00'], start: getRelativeDate(-45), end: getRelativeDate(90), by: 'Dr. Meera Kulkarni', note: 'Give after food' },
    { id: 2, residentId: 1, medicineId: 2, dosage: '1 tablet', frequency: 'Once daily', times: ['08:00'], start: getRelativeDate(-60), end: getRelativeDate(120), by: 'Dr. Meera Kulkarni', note: 'Morning, with water' },
    { id: 3, residentId: 1, medicineId: 15, dosage: '1 capsule', frequency: 'Once daily', times: ['07:30'], start: getRelativeDate(-20), end: getRelativeDate(40), by: 'Dr. Meera Kulkarni', note: 'Empty stomach before breakfast' },
    { id: 4, residentId: 2, medicineId: 3, dosage: '1 tablet', frequency: 'Once daily', times: ['06:30'], start: getRelativeDate(-90), end: getRelativeDate(180), by: 'Dr. Meera Kulkarni', note: '30 min before breakfast' },
    { id: 5, residentId: 2, medicineId: 10, dosage: '1 tablet', frequency: 'Once daily', times: ['13:00'], start: getRelativeDate(-30), end: getRelativeDate(90), by: 'Dr. Meera Kulkarni', note: 'After lunch' },
    { id: 6, residentId: 2, medicineId: 15, dosage: '1 capsule', frequency: 'Once daily', times: ['07:30'], start: getRelativeDate(-15), end: getRelativeDate(45), by: 'Dr. Meera Kulkarni', note: 'Empty stomach' },
    { id: 7, residentId: 3, medicineId: 5, dosage: '1 tablet', frequency: 'Twice daily', times: ['07:00', '14:00'], start: getRelativeDate(-120), end: getRelativeDate(200), by: 'Dr. Arvind Shetty', note: '30 min before meals' },
    { id: 8, residentId: 3, medicineId: 6, dosage: '1 sachet', frequency: 'Once daily', times: ['10:00'], start: getRelativeDate(-10), end: getRelativeDate(60), by: 'Dr. Arvind Shetty', note: 'Mix with warm milk' },
    { id: 9, residentId: 4, medicineId: 10, dosage: '1 tablet', frequency: 'Once daily', times: ['09:00'], start: getRelativeDate(-40), end: getRelativeDate(120), by: 'Dr. Meera Kulkarni', note: 'After morning breakfast' },
    { id: 10, residentId: 4, medicineId: 7, dosage: '10 ml', frequency: 'Once daily', times: ['20:00'], start: getRelativeDate(-25), end: getRelativeDate(50), by: 'Dr. Meera Kulkarni', note: 'After dinner' },
    { id: 11, residentId: 5, medicineId: 11, dosage: '1 tablet', frequency: 'Once daily', times: ['08:00'], start: getRelativeDate(-100), end: getRelativeDate(150), by: 'Dr. Arvind Shetty', note: 'Crush softly if swallowing is slow' },
    { id: 12, residentId: 5, medicineId: 15, dosage: '1 capsule', frequency: 'Once daily', times: ['07:30'], start: getRelativeDate(-30), end: getRelativeDate(30), by: 'Dr. Arvind Shetty', note: 'Before breakfast' },
    { id: 13, residentId: 6, medicineId: 12, dosage: '1 tablet', frequency: 'Once daily', times: ['07:45'], start: getRelativeDate(-50), end: getRelativeDate(90), by: 'Dr. Meera Kulkarni', note: 'Just before breakfast' },
    { id: 14, residentId: 6, medicineId: 4, dosage: '1 tablet', frequency: 'Once daily', times: ['21:00'], start: getRelativeDate(-50), end: getRelativeDate(180), by: 'Dr. Meera Kulkarni', note: 'At bedtime' },
    { id: 15, residentId: 7, medicineId: 13, dosage: '1 tablet', frequency: 'Once daily', times: ['18:30'], start: getRelativeDate(-75), end: getRelativeDate(120), by: 'Dr. Arvind Shetty', note: 'After evening tea' },
    { id: 16, residentId: 7, medicineId: 14, dosage: '1 tablet', frequency: 'Once daily', times: ['21:30'], start: getRelativeDate(-15), end: getRelativeDate(30), by: 'Dr. Arvind Shetty', note: '30 min before sleep' },
  ];

  // Today's 18 doses: 9 given, 1 missed, 8 pending -> 9 / (9 + 1) = 90% adherence
  const todayDoses = [
    { id: 1, date: today, rxId: 4, time: '06:30', status: 'given', by: 'Ananya Desai', at: '06:34', reason: '' },
    { id: 2, date: today, rxId: 7, time: '07:00', status: 'given', by: 'Ravi Kumar', at: '07:05', reason: '' },
    { id: 3, date: today, rxId: 3, time: '07:30', status: 'given', by: 'Kavita Joshi', at: '07:31', reason: '' },
    { id: 4, date: today, rxId: 12, time: '07:30', status: 'given', by: 'Ravi Kumar', at: '07:38', reason: '' },
    { id: 5, date: today, rxId: 6, time: '07:30', status: 'missed', by: 'Kavita Joshi', at: '08:15', reason: 'Resident refused empty-stomach capsule; nurse monitoring' },
    { id: 6, date: today, rxId: 13, time: '07:45', status: 'given', by: 'Ananya Desai', at: '07:47', reason: '' },
    { id: 7, date: today, rxId: 1, time: '08:00', status: 'given', by: 'Ananya Desai', at: '08:03', reason: '' },
    { id: 8, date: today, rxId: 2, time: '08:00', status: 'given', by: 'Ananya Desai', at: '08:04', reason: '' },
    { id: 9, date: today, rxId: 11, time: '08:00', status: 'given', by: 'Sneha Patil', at: '08:06', reason: '' },
    { id: 10, date: today, rxId: 9, time: '09:00', status: 'given', by: 'Sneha Patil', at: '09:02', reason: '' },
    { id: 11, date: today, rxId: 8, time: '10:00', status: 'pending', by: '', at: '', reason: '' },
    { id: 12, date: today, rxId: 5, time: '13:00', status: 'pending', by: '', at: '', reason: '' },
    { id: 13, date: today, rxId: 7, time: '14:00', status: 'pending', by: '', at: '', reason: '' },
    { id: 14, date: today, rxId: 15, time: '18:30', status: 'pending', by: '', at: '', reason: '' },
    { id: 15, date: today, rxId: 1, time: '20:00', status: 'pending', by: '', at: '', reason: '' },
    { id: 16, date: today, rxId: 10, time: '20:00', status: 'pending', by: '', at: '', reason: '' },
    { id: 17, date: today, rxId: 14, time: '21:00', status: 'pending', by: '', at: '', reason: '' },
    { id: 18, date: today, rxId: 16, time: '21:30', status: 'pending', by: '', at: '', reason: '' },
  ];

  // Historical doses for the past 6 days so weekly charts & date-range reports are 100% live from state
  const missedSpecs = [
    { dayOffset: -6, rxId: 14, time: '21:00', reason: 'Resident asleep early' },
    { dayOffset: -5, rxId: 5, time: '13:00', reason: 'At family lunch visit' },
    { dayOffset: -5, rxId: 10, time: '20:00', reason: 'Mild nausea reported' },
    { dayOffset: -4, rxId: 16, time: '21:30', reason: 'Fell asleep before round' },
    { dayOffset: -3, rxId: 6, time: '07:30', reason: 'Out for morning blood test' },
    { dayOffset: -3, rxId: 8, time: '10:00', reason: 'Mild stomach upset' },
    { dayOffset: -2, rxId: 1, time: '20:00', reason: 'Resident refused dinner dose' },
    { dayOffset: -2, rxId: 15, time: '18:30', reason: 'Away with family' },
    { dayOffset: -2, rxId: 14, time: '21:00', reason: 'Sleepy after physiotherapy' },
    { dayOffset: -1, rxId: 12, time: '07:30', reason: 'Doctor held before scan' },
  ];

  const caregivers = ['Ananya Desai', 'Ravi Kumar', 'Sneha Patil', 'Kavita Joshi', 'Arun Nair'];
  let nextDoseId = 19;
  const historicalDoses = [];

  for (let offset = -6; offset <= -1; offset++) {
    const dateStr = getRelativeDate(offset);
    prescriptions.forEach((rx) => {
      rx.times.forEach((time) => {
        const miss = missedSpecs.find(
          (m) => m.dayOffset === offset && m.rxId === rx.id && m.time === time
        );
        const by = caregivers[(nextDoseId + Math.abs(offset)) % caregivers.length];
        historicalDoses.push({
          id: nextDoseId++,
          date: dateStr,
          rxId: rx.id,
          time,
          status: miss ? 'missed' : 'given',
          by,
          at: time,
          reason: miss ? miss.reason : '',
        });
      });
    });
  }

  const doses = [...historicalDoses, ...todayDoses];

  const staff = [
    { id: 1, name: 'Ananya Desai', role: 'Caregiver', shift: 'Morning · 6 AM – 2 PM', phone: '+91 98860 10101', email: 'ananya@medicarehaven.in', active: true },
    { id: 2, name: 'Ravi Kumar', role: 'Caregiver', shift: 'Morning · 6 AM – 2 PM', phone: '+91 97420 20202', email: 'ravi@medicarehaven.in', active: true },
    { id: 3, name: 'Sneha Patil', role: 'Caregiver', shift: 'Evening · 2 PM – 10 PM', phone: '+91 96201 30303', email: 'sneha@medicarehaven.in', active: true },
    { id: 4, name: 'Arun Nair', role: 'Caregiver', shift: 'Night · 10 PM – 6 AM', phone: '+91 98861 40404', email: 'arun@medicarehaven.in', active: true },
    { id: 5, name: 'Kavita Joshi', role: 'Nurse', shift: 'Morning · 6 AM – 2 PM', phone: '+91 98450 50505', email: 'kavita@medicarehaven.in', active: true },
    { id: 6, name: 'Dr. Meera Kulkarni', role: 'Doctor', shift: 'Visiting · 9 AM – 1 PM', phone: '+91 98455 60606', email: 'meera@medicarehaven.in', active: true },
    { id: 7, name: 'Dr. Arvind Shetty', role: 'Doctor', shift: 'Visiting · 4 PM – 7 PM', phone: '+91 98862 70707', email: 'arvind@medicarehaven.in', active: false },
    { id: 8, name: 'Vishakh Mesta', role: 'Admin', shift: 'Full day · 8 AM – 6 PM', phone: '+91 98450 80808', email: 'admin@medicarehaven.in', active: true },
  ];

  // Behaviour Care: 3 paranoia episodes (ABC format)
  const paranoiaEpisodes = [
    {
      id: 1,
      residentId: 3,
      date: getRelativeDate(0),
      time: '07:40',
      duration: '25 min',
      severity: 'Moderate',
      followDone: true,
      doctorNotified: 'Yes — Dr. Arvind Shetty',
      reportedBy: 'Ravi Kumar',
      antecedent: 'Spectacles had been left in the bathroom instead of the usual bedside pouch, and the morning bathing routine had changed because of a staff swap.',
      behaviour: 'Insisted his spectacles had been taken by a staff member and refused to join breakfast until they were “returned”. Voice raised, repeatedly checked other residents’ tables.',
      consequence: 'Ravi Kumar did not argue or try to prove him wrong. He acknowledged the worry and searched the room calmly together with him.',
      intervention: 'Found the spectacles in the bathroom cabinet and reassured him warmly.',
      outcome: 'Settled within 25 minutes and ate breakfast happily. Nobody was harmed and no medicine was missed.',
      followUp: 'Spectacles pouch now labelled and kept in one fixed place. Care team briefed not to move his belongings.',
    },
    {
      id: 2,
      residentId: 5,
      date: getRelativeDate(-1),
      time: '19:05',
      duration: '40 min',
      severity: 'High',
      followDone: false,
      doctorNotified: 'Yes — Dr. Arvind Shetty',
      reportedBy: 'Sneha Patil',
      antecedent: 'A relief staff member served his drink in a glass instead of his usual steel tumbler, and he was tired and sore after physiotherapy.',
      behaviour: 'Became convinced his evening drink had been tampered with and staff were trying to harm him. Pushed the glass away and tried to stand unaided.',
      consequence: 'Sneha Patil stayed calm, seated him safely, poured fresh water into his own steel tumbler in front of him, and called Nurse Kavita Joshi.',
      intervention: 'Temperature, pain and hydration checked; daughter Maria spoke with him on the phone.',
      outcome: 'Drank comfortably after about 40 minutes and slept soundly. No fall occurred.',
      followUp: 'Doctor to review at next visit to rule out delirium (infection, dehydration or medicine side effect). Familiar staff to serve drinks meanwhile.',
    },
    {
      id: 3,
      residentId: 1,
      date: getRelativeDate(-2),
      time: '17:50',
      duration: '30 min',
      severity: 'Moderate',
      followDone: true,
      doctorNotified: 'Nurse informed',
      reportedBy: 'Ananya Desai',
      antecedent: 'Her son’s usual Sunday visit was postponed, and another resident’s family discussion in the lounge was overheard out of context.',
      behaviour: 'Believed her son had signed papers to leave her permanently and that staff were hiding her letters. Tearful, packed a small bag near the entrance.',
      consequence: 'Ananya Desai sat beside her, validated her feelings without dismissing them, and showed her the visitor register entry.',
      intervention: 'Arranged a quick video call with her son Suresh.',
      outcome: 'Reassured by the call, unpacked her bag and joined the evening bhajan group.',
      followUp: 'Family asked to phone ahead if a visit changes. A written visit-day card is now placed beside her bed.',
    },
  ];

  // Behaviour Care: 4 sundown-behaviour observations (3 Completed, 1 Due)
  const sundownWatch = [5, 7, 3, 1];
  const sundownObs = [
    {
      id: 1,
      residentId: 3,
      date: today,
      due: '16:30',
      time: '16:50',
      status: 'Completed',
      confusion: 'Slightly increased',
      agitation: 1,
      pacing: 'No',
      verbal: 'Asked twice what day it was',
      activity: 'Evening tea and familiar radio songs',
      response: 'Settled',
      appetite: 'Ate dinner normally',
      observer: 'Ravi Kumar',
      notes: 'Room lights switched on before dusk and curtains closed early per care plan.',
    },
    {
      id: 2,
      residentId: 5,
      date: today,
      due: '17:00',
      time: '17:30',
      status: 'Completed',
      confusion: 'Increased',
      agitation: 2,
      pacing: 'Yes — walked the corridor with support',
      verbal: 'Repeatedly asked to “go home” and called out for his daughter',
      activity: 'Short supported corridor walk, then devotional music',
      response: 'Settled in about 20 minutes',
      appetite: 'Ate dinner normally',
      observer: 'Sneha Patil',
      notes: 'Checked pain, toilet need and thirst first. Did not restrain or argue.',
    },
    {
      id: 3,
      residentId: 7,
      date: today,
      due: '18:00',
      time: '18:15',
      status: 'Completed',
      confusion: 'Increased',
      agitation: 3,
      pacing: 'Yes — restless, tried main door once',
      verbal: 'Anxious, said strangers were waiting outside',
      activity: 'Family photo album and a warm drink in lounge',
      response: 'Partly settled — still restless',
      appetite: 'Ate less than usual',
      observer: 'Sneha Patil',
      notes: 'Close watch until 20:00. Night caregiver Arun Nair briefed at handover.',
    },
    {
      id: 4,
      residentId: 1,
      date: today,
      due: '19:30',
      time: '',
      status: 'Due',
      confusion: '',
      agitation: 0,
      pacing: '',
      verbal: '',
      activity: '',
      response: '',
      appetite: '',
      observer: '',
      notes: 'Scheduled observation inside the 16:00–20:00 sundown window.',
    },
  ];

  return {
    residents,
    medicines,
    prescriptions,
    doses,
    staff,
    paranoiaEpisodes,
    sundownWatch,
    sundownObs,
    dismissedAlerts: [],
    version: 1,
    seededDate: today,
  };
}
