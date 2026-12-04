import React from 'react';
import { Rocket, ShieldCheck, ExternalLink, Globe2, Activity, ArrowRight } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="w-full bg-[#020710] border-t border-border-subtle pt-12 pb-8 text-text-muted text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-border-subtle">
          {/* Column 1: Brand & Credits */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <svg className="w-7 h-7 text-accent-cyan" viewBox="0 0 100 100" fill="none">
                <circle cx="50" cy="50" r="42" fill="#071426" stroke="#00E5FF" strokeWidth="4"/>
                <ellipse cx="50" cy="50" rx="46" ry="18" fill="none" stroke="#287BFF" strokeWidth="3" transform="rotate(-25 50 50)"/>
                <circle cx="50" cy="50" r="10" fill="#00E5FF"/>
                <circle cx="78" cy="38" r="4" fill="#14F195"/>
              </svg>
              <span className="font-heading font-bold text-lg text-text-primary tracking-tight">
                COSMO VERSE
              </span>
            </div>
            <p className="text-sm text-text-muted leading-relaxed">
              "Making Space Exploration Sustainable." An intelligence platform bridging Space Situational Awareness (SSA) telemetry with lifecycle environmental accountability.
            </p>
            
            <div className="p-3 rounded-lg bg-surface-elevated/40 border border-border-subtle font-mono text-[11px] space-y-1">
              <div className="text-accent-cyan font-semibold flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5" />
                ASTRA 2026 • TEAM ROCKET
              </div>
              <div className="text-text-primary">Akanksha Verma — <span className="text-text-muted">26BCE10841</span></div>
              <div className="text-text-primary">Vaibhav Kumar — <span className="text-text-muted">26BAI10529</span></div>
            </div>
          </div>

          {/* Column 2: Platform Architecture & Modules */}
          <div>
            <h4 className="font-heading font-semibold text-text-primary text-sm uppercase tracking-wider mb-3">
              Platform Modules
            </h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('dashboard')} className="hover:text-accent-cyan transition-colors">
                  Telemetry Mission Dashboard
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('orbital-monitor')} className="hover:text-accent-cyan transition-colors">
                  3D Orbital Debris Monitor
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('sustainability')} className="hover:text-accent-cyan transition-colors">
                  7-Dimension Sustainability Calculator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('simulator')} className="hover:text-accent-cyan transition-colors">
                  What-If Congestion Simulator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('environmental')} className="hover:text-accent-cyan transition-colors">
                  Atmospheric & Ecological Intel
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Space Agencies & Open Frameworks */}
          <div>
            <h4 className="font-heading font-semibold text-text-primary text-sm uppercase tracking-wider mb-3">
              Authoritative Baselines
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="https://celestrak.org" target="_blank" rel="noopener noreferrer" className="hover:text-accent-cyan transition-colors flex items-center gap-1">
                  <span>CelesTrak GP/TLE Catalog</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://orbitaldebris.jsc.nasa.gov" target="_blank" rel="noopener noreferrer" className="hover:text-accent-cyan transition-colors flex items-center gap-1">
                  <span>NASA Orbital Debris Program Office</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://www.esa.int/Space_Safety/Space_Debris" target="_blank" rel="noopener noreferrer" className="hover:text-accent-cyan transition-colors flex items-center gap-1">
                  <span>ESA Space Debris Office (DISCOS)</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://www.isro.gov.in" target="_blank" rel="noopener noreferrer" className="hover:text-accent-cyan transition-colors flex items-center gap-1">
                  <span>ISRO IS4OM / Project NETRA</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <button onClick={() => onNavigate('data-sources')} className="text-accent-info-blue hover:underline">
                  View Full Data Lineage Catalog →
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Telemetry Status & Quick Action */}
          <div className="space-y-3">
            <h4 className="font-heading font-semibold text-text-primary text-sm uppercase tracking-wider mb-2">
              System Telemetry Status
            </h4>
            <div className="p-3 rounded-lg bg-surface-elevated/40 border border-border-subtle space-y-2 font-mono text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-text-muted">SGP4 Propagator:</span>
                <span className="text-status-success flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-status-success animate-pulse" />
                  Active (satellite.js)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Reference Catalog:</span>
                <span className="text-accent-cyan">47,360 Baselines</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-text-muted">Framework Integrity:</span>
                <span className="text-accent-info-blue">v1.0 Validated</span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full py-2.5 px-3 rounded-xl bg-accent-cyan hover:bg-accent-cyan/90 text-space-black font-bold text-xs flex items-center justify-center gap-2 shadow-glow-cyan transition-all"
            >
              <span>Explore Telemetry Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-text-muted">
          <div>
            © {new Date().getFullYear()} COSMO VERSE. Developed by <strong className="text-text-primary">TEAM ROCKET</strong> (Akanksha Verma & Vaibhav Kumar).
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-status-success">
              <ShieldCheck className="w-3.5 h-3.5" />
              ASTRA 2026 Production Platform
            </span>
            <span>•</span>
            <button onClick={() => onNavigate('about')} className="hover:text-text-primary">
              Scientific Methodology
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
