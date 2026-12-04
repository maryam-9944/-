/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { DirectoryView } from './components/DirectoryView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FavoritesView } from './components/FavoritesView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { ToastContainer } from './components/ToastContainer';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { PortalProvider } from './context/PortalContext';
import { ActiveView } from './types/portal';

function HubShell() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [directoryInit, setDirectoryInit] = useState<{
    search: string;
    sectionId: string;
    nonce: number;
  }>({ search: '', sectionId: 'all', nonce: 0 });

  const handleNavigate = (view: ActiveView) => {
    if (view === 'directory') {
      setDirectoryInit((prev) => ({ search: '', sectionId: 'all', nonce: prev.nonce + 1 }));
    }
    setActiveView(view);
  };

  const handleHeroSearchSubmit = (query: string, sectionId = 'all') => {
    setDirectoryInit((prev) => ({
      search: query,
      sectionId,
      nonce: prev.nonce + 1,
    }));
    setActiveView('directory');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header activeView={activeView} onNavigate={handleNavigate} />

      <div className="flex-1">
        {activeView === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onSearchSubmit={handleHeroSearchSubmit}
          />
        )}
        {activeView === 'directory' && (
          <DirectoryView
            key={directoryInit.nonce}
            initialSearch={directoryInit.search}
            initialSectionId={directoryInit.sectionId}
          />
        )}
        {activeView === 'favorites' && <FavoritesView onNavigate={handleNavigate} />}
        {activeView === 'admin' && <AdminDashboard />}
      </div>

      <Footer onNavigate={handleNavigate} />
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalProvider>
        <HubShell />
      </PortalProvider>
    </ErrorBoundary>
  );
}
