import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';

// Pages
import { Home } from './pages/Home';
import { Dashboard } from './pages/Dashboard';
import { OrbitalMonitor } from './pages/OrbitalMonitor';
import { SustainabilityAssessment } from './pages/SustainabilityAssessment';
import { Simulator } from './pages/Simulator';
import { EnvironmentalIntel } from './pages/EnvironmentalIntel';
import { About } from './pages/About';
import { DataSources } from './pages/DataSources';

export default function App() {
  // Sync state with URL hash
  const getInitialPage = () => {
    const hash = window.location.hash.replace('#', '').trim();
    const validPages = [
      'home', 'dashboard', 'orbital-monitor', 'sustainability', 
      'simulator', 'environmental', 'about', 'data-sources'
    ];
    return validPages.includes(hash) ? hash : 'home';
  };

  const [activePage, setActivePage] = useState<string>(getInitialPage);
  const [selectedObjectId, setSelectedObjectId] = useState<string | undefined>(undefined);

  // Update hash when page changes
  const handleNavigate = (page: string, targetObjectId?: string) => {
    setActivePage(page);
    if (targetObjectId) {
      setSelectedObjectId(targetObjectId);
    }
    window.location.hash = page === 'home' ? '' : page;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Listen to browser forward/backward hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const page = getInitialPage();
      setActivePage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update dynamic page title
  useEffect(() => {
    const pageTitles: Record<string, string> = {
      home: 'COSMO VERSE — Unified Space Sustainability Intelligence',
      dashboard: 'Dashboard | COSMO VERSE Telemetry Console',
      'orbital-monitor': '3D Orbit Tracker | COSMO VERSE',
      sustainability: 'Sustainability Assessment | COSMO VERSE',
      simulator: 'What-If Congestion Simulator | COSMO VERSE',
      environmental: 'Environmental Intelligence | COSMO VERSE',
      about: 'About COSMO VERSE — Team Rocket',
      'data-sources': 'Data Sources & Lineage | COSMO VERSE'
    };
    document.title = pageTitles[activePage] || 'COSMO VERSE — Space Sustainability';
  }, [activePage]);

  return (
    <div className="flex flex-col min-h-screen bg-[#020710] text-text-primary selection:bg-accent-cyan selection:text-space-black">
      {/* Persistent Navigation Bar */}
      <Navbar activePage={activePage} onNavigate={handleNavigate} />

      {/* Main Page Content */}
      <main className="flex-1 w-full">
        {activePage === 'home' && <Home onNavigate={handleNavigate} />}
        {activePage === 'dashboard' && <Dashboard onNavigate={handleNavigate} />}
        {activePage === 'orbital-monitor' && (
          <OrbitalMonitor initialSelectedId={selectedObjectId} onNavigate={handleNavigate} />
        )}
        {activePage === 'sustainability' && <SustainabilityAssessment onNavigate={handleNavigate} />}
        {activePage === 'simulator' && <Simulator onNavigate={handleNavigate} />}
        {activePage === 'environmental' && <EnvironmentalIntel onNavigate={handleNavigate} />}
        {activePage === 'about' && <About onNavigate={handleNavigate} />}
        {activePage === 'data-sources' && <DataSources onNavigate={handleNavigate} />}
      </main>

      {/* Persistent Footer */}
      <Footer onNavigate={handleNavigate} />
    </div>
  );
}
