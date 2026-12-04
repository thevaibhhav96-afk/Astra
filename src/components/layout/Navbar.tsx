import React, { useState } from 'react';
import { Menu, ArrowRight } from 'lucide-react';
import { MobileDrawer } from './MobileDrawer';

interface NavbarProps {
  activePage: string;
  onNavigate: (page: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'orbital-monitor', label: 'Orbit Tracker' },
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'sustainability', label: 'Sustainability' },
    { id: 'simulator', label: 'Simulator' },
    { id: 'environmental', label: 'Intelligence' },
    { id: 'about', label: 'About' },
    { id: 'data-sources', label: 'Data Sources' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-[#020710]/95 border-b border-border-subtle backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo & Wordmark matching Figma */}
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-3 text-left focus:outline-none group shrink-0"
          >
            <div className="relative w-8 h-8 flex items-center justify-center">
              <svg className="w-8 h-8 text-accent-cyan group-hover:scale-105 transition-transform" viewBox="0 0 100 100" fill="none">
                <circle cx="50" cy="50" r="42" fill="#071426" stroke="#00E5FF" strokeWidth="4"/>
                <ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#287BFF" strokeWidth="3" transform="rotate(-25 50 50)"/>
                <circle cx="50" cy="50" r="10" fill="#00E5FF"/>
                <circle cx="78" cy="38" r="4" fill="#14F195"/>
              </svg>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-heading font-bold text-lg sm:text-xl text-text-primary tracking-tight">
                COSMO VERSE
              </span>
            </div>
          </button>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2" aria-label="Main Navigation">
            {navLinks.map(link => {
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => onNavigate(link.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs xl:text-sm font-medium transition-all ${
                    isActive
                      ? 'text-accent-cyan bg-surface-elevated/90 border border-accent-cyan/30 shadow-sm'
                      : 'text-text-muted hover:text-text-primary hover:bg-surface-elevated/50'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action: Figma-styled Explore Dashboard CTA (NO Book a Demo) */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('dashboard')}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-accent-cyan hover:bg-accent-cyan/90 text-space-black font-bold text-xs sm:text-sm shadow-glow-cyan transition-all min-h-[40px]"
            >
              <span>Explore Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile / Tablet Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open mobile navigation"
              className="lg:hidden p-2 rounded-lg text-text-muted hover:text-accent-cyan hover:bg-surface-elevated transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <MobileDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        activePage={activePage}
        onNavigate={onNavigate}
      />
    </>
  );
};
