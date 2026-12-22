import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import SplashAndIntro from './components/onboarding/SplashAndIntro';
import LoginPage from './components/onboarding/LoginPage';
import AppShell from './components/layout/AppShell';
import MediBotWidget from './components/layout/MediBotWidget';
import ToastContainer from './components/ui/ToastContainer';

import DashboardPage from './pages/DashboardPage';
import ResidentsPage from './pages/ResidentsPage';
import MedicinesPage from './pages/MedicinesPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import DoseTrackingPage from './pages/DoseTrackingPage';
import AlertsPage from './pages/AlertsPage';
import BehaviourCarePage from './pages/BehaviourCarePage';
import MediBotPage from './pages/MediBotPage';
import ReportsPage from './pages/ReportsPage';
import StaffPage from './pages/StaffPage';
import SettingsPage from './pages/SettingsPage';

function AppContent() {
  const { user, activeView } = useApp();
  const [introDone, setIntroDone] = useState(false);

  // If not logged in, show Splash -> 4-slide Intro -> Login Page
  if (!user) {
    return (
      <>
        {!introDone ? (
          <SplashAndIntro onComplete={() => setIntroDone(true)} />
        ) : (
          <LoginPage onReplayIntro={() => setIntroDone(false)} />
        )}
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardPage />;
      case 'residents':
        return <ResidentsPage />;
      case 'medicines':
        return <MedicinesPage />;
      case 'prescriptions':
        return <PrescriptionsPage />;
      case 'tracking':
        return <DoseTrackingPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'behaviour':
        return <BehaviourCarePage />;
      case 'medibot':
        return <MediBotPage />;
      case 'reports':
        return <ReportsPage />;
      case 'staff':
        return <StaffPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <>
      <AppShell>{renderPage()}</AppShell>
      <MediBotWidget />
      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
