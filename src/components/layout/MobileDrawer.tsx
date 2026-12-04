import React, { useEffect } from 'react';
import { X, ChevronRight, Activity, Sliders, Globe, Award, Database, Home, ArrowRight, Flame } from 'lucide-react';

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activePage: string;
  onNavigate: (page: string) => void;
}

export const MobileDrawer: React.FC<MobileDrawerProps> = ({
  isOpen,
  onClose,
  activePage,
  onNavigate
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const navLinks = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'orbital-monitor', label: 'Orbit Tracker', icon: Globe },
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'sustainability', label: 'Sustainability', icon: Activity },
    { id: 'simulator', label: 'Simulator', icon: Sliders },
    { id: 'environmental', label: 'Intelligence', icon: Flame },
    { id: 'about', label: 'About', icon: Award },
    { id: 'data-sources', label: 'Data Sources', icon: Database },
  ];

  const handleLinkClick = (pageId: string) => {
    onNavigate(pageId);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Mobile Navigation"
      className="fixed inset-0 z-50 lg:hidden bg-space-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="fixed inset-y-0 right-0 w-full max-w-xs bg-deep-navy border-l border-border-active shadow-2xl p-5 flex flex-col justify-between overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div>
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-border-subtle">
            <div className="flex items-center gap-2">
              <svg className="w-7 h-7 text-accent-cyan shrink-0" viewBox="0 0 100 100" fill="none">
                <circle cx="50" cy="50" r="42" fill="#071426" stroke="#00E5FF" strokeWidth="4"/>
                <ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#287BFF" strokeWidth="3" transform="rotate(-25 50 50)"/>
                <circle cx="50" cy="50" r="10" fill="#00E5FF"/>
                <circle cx="78" cy="38" r="4" fill="#14F195"/>
              </svg>
              <div>
                <span className="font-heading font-bold text-lg text-text-primary tracking-tight">COSMO VERSE</span>
                <span className="block text-[10px] font-mono text-accent-cyan tracking-wider">TEAM ROCKET</span>
              </div>
            </div>
            <button
              onClick={onClose}
              aria-label="Close navigation drawer"
              className="p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-surface-elevated transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="mt-5 space-y-1.5" aria-label="Mobile Drawer Navigation">
            {navLinks.map(link => {
              const Icon = link.icon;
              const isActive = activePage === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleLinkClick(link.id)}
                  className={`w-full min-h-[48px] px-3.5 py-3 rounded-lg flex items-center justify-between text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/40 shadow-sm'
                      : 'text-text-muted hover:text-text-primary hover:bg-surface-elevated/80'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-accent-cyan' : 'text-text-muted'}`} />
                    <span>{link.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-4 h-4 text-accent-cyan" />}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer in Drawer */}
        <div className="pt-6 border-t border-border-subtle space-y-3">
          <button
            onClick={() => {
              onClose();
              onNavigate('dashboard');
            }}
            className="w-full min-h-[48px] py-3 px-4 rounded-xl bg-accent-cyan text-space-black font-bold text-sm flex items-center justify-center gap-2 shadow-glow-cyan hover:opacity-95 transition-all"
          >
            <span>Explore Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="p-3 rounded-lg bg-surface-elevated/40 border border-border-subtle text-[11px] font-mono text-text-muted space-y-1">
            <div className="text-text-primary font-semibold">TEAM ROCKET • ASTRA 2026</div>
            <div>Akanksha Verma • 26BCE10841</div>
            <div>Vaibhav Kumar • 26BAI10529</div>
          </div>
        </div>
      </div>
    </div>
  );
};
