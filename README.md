# MediCare Haven – Smart Medication Management System for Old-Age Homes

A complete, modern healthcare SaaS demonstration web application designed for old-age homes and assisted living facilities. Built as a college engineering project demo, every workflow, form, chart, alert, and role permission works live with data persisted in `localStorage`.

> **Note:** All resident names, staff accounts, prescriptions, and clinical logs in this application are fictional demo data.

---

## Tech Stack

- **Frontend:** React 19 + Vite 8
- **Styling:** Tailwind CSS v4 (clean light healthcare theme — Teal `#0E9594`, Blue `#1D6FB8`, Soft Green accents)
- **Charts:** Recharts (live data-driven weekly adherence, status pie chart, and per-resident bar chart)
- **Icons:** Lucide React
- **Typography:** Inter & Poppins (Google Fonts)
- **Persistence:** Browser `localStorage` with one-click **Reset Demo Data** in Settings

---

## How to Run Locally

1. Open a terminal and navigate to the project folder:
   ```bash
   cd medicare-haven
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
   *(If Windows PowerShell blocks `npm.ps1`, run `npm.cmd install` instead or use Command Prompt.)*
3. Start the development server:
   ```bash
   npm run dev
   ```
   *(Or `npm.cmd run dev` on restricted PowerShell.)*
4. Open the local URL shown in your terminal (usually `http://localhost:5173`).

To create a production build:
```bash
npm run build
npm run preview
```

---

## Demo Login Credentials

The login page includes click-to-autofill demo accounts and simulated biometric buttons (Face Recognition & Fingerprint — demo only, signs in as Caregiver).

| Role | Name | Email | Password |
|------|------|-------|----------|
| **Admin** | Vishakh Mesta | `admin@medicarehaven.in` | `haven123` |
| **Caregiver** | Ananya Desai | `ananya@medicarehaven.in` | `care123` |
| **Doctor** | Dr. Meera Kulkarni | `meera@medicarehaven.in` | `doc123` |
| **Nurse** | Kavita Joshi | `kavita@medicarehaven.in` | `nurse123` |

---

## Feature List (11 Working Modules)

1. **Onboarding & Role-Based Login** — Click-to-dismiss logo splash screen (no auto timer), 4-slide manual intro tour, role selector, demo autofill credentials, and simulated Face/Fingerprint login.
2. **Dashboard** — Live stat cards (Total Residents, Doses Today, Adherence %, Pending Doses), behaviour care snapshot, Recharts weekly adherence trend, doses-by-status donut chart, upcoming schedule, and alerts panel.
3. **Residents** — Searchable card/table views, full profile modal (prescriptions, today's doses, behaviour notes, 7-day adherence), add/edit residents, and safe cascading delete confirmation.
4. **Medicines** — Catalogue table with stock quantity, expiry date, low-stock (`< 10`) and near-expiry (`≤ 60 days`) highlighting, filter chips, quick restock (`+20`), and CRUD modals.
5. **Prescriptions** — Grouped by resident with multiple scheduled times per day; editing a prescription automatically regenerates today's pending doses while keeping already recorded doses intact.
6. **Dose Tracking** — Grouped by **Morning / Afternoon / Evening / Night**; mark **Given** (records user + timestamp, decrements medicine stock by 1), **Missed**, or **Skipped** (requires reason modal); **Undo** reverts to pending and restores stock.
7. **Reminders & Alerts** — Live upcoming dose reminders, missed doses, low-stock, expiry, and behaviour follow-ups; dismissible with restore option and zero repeating toast spam.
8. **Behaviour Care** — Paranoia episode log in **ABC format** (Antecedent, Behaviour, Consequence, intervention, outcome, follow-up), sundown-behaviour observations (16:00–20:00 window), interactive watch-list, and calm response protocol.
9. **MediBot** — Floating widget and full-page assistant answering from live state (*"Who has pending doses?"*, *"Which medicines are low in stock?"*, *"Show today's missed doses"*, *"How is Lakshmamma Rao doing?"*). Strictly refuses to prescribe or change dosages.
10. **Reports** — Date-range picker, per-resident adherence table, Recharts bar chart, **CSV export**, and **printable PDF report** view (`window.print()`).
11. **Staff (Admin only)** — Staff directory, add staff member, activate/deactivate accounts, and remove staff.
12. **Settings** — Edit display profile, role permissions matrix, **Reset Demo Data**, and project overview.

---

## Pre-Seeded Demo Data Summary

- **7 Residents:** Lakshmamma Rao, Krishna Murthy, Raghavendra Bhat, Saraswati Devi, Joseph D'Souza, Kamala Bai, Ananda Shetty (with generated initials avatars)
- **15 Medicines:** Including low-stock (`< 10`) items (Calcirol, Feroglobin, Salbutamol Inhaler) and near-expiry highlights
- **16 Prescriptions:** Linked across all 7 residents
- **18 Doses Today:** **9 Given, 1 Missed, 8 Pending** → `9 ÷ (9 + 1) = 90%` Adherence
- **8 Staff Members:** Admin, Doctors, Nurse, and Caregivers
- **Behaviour Care:** 3 ABC paranoia episodes & 4 sundown-behaviour observations
- **Historical Data:** 6 previous days of dose logs for live charts & date-range reporting

---

## Screenshots

> *Add demonstration screenshots here before final submission.*

- `docs/screenshot-splash.png` — Logo Splash & 4-Slide Intro
- `docs/screenshot-login.png` — Role-Based Login Page
- `docs/screenshot-dashboard.png` — Main Dashboard with Live Charts
- `docs/screenshot-tracking.png` — Dose Tracking & Stock Sync
- `docs/screenshot-behaviour.png` — Behaviour Care (ABC Log & Sundown Watch)
- `docs/screenshot-medibot.png` — MediBot Live Assistant
- `docs/screenshot-reports.png` — Reports & Printable PDF View
