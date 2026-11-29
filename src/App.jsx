import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AppShell } from './components/AppShell';
import { AuthPage } from './pages/AuthPage';
import { RestoranPages } from './pages/RestoranPages';
import { DriverPages } from './pages/DriverPages';
import { PetaniPages } from './pages/PetaniPages';
import { AdminPages } from './pages/AdminPages';
import { KeuntunganPages } from './pages/KeuntunganPages';
import { ProPages } from './pages/ProPages';

function MainRouter() {
  const { isAuthenticated, activeRole, activePage } = useApp();

  if (!isAuthenticated) {
    return <AuthPage />;
  }

  let content = null;
  if (activeRole === 'admin') {
    content = <AdminPages />;
  } else if (activePage === 'keuntungan') {
    content = <KeuntunganPages />;
  } else if (activePage === 'pro') {
    content = <ProPages />;
  } else if (activeRole === 'restoran') {
    content = <RestoranPages />;
  } else if (activeRole === 'driver') {
    content = <DriverPages />;
  } else if (activeRole === 'petani') {
    content = <PetaniPages />;
  }

  return <AppShell>{content}</AppShell>;
}

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
