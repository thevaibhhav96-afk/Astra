import React, { useState } from 'react';
import { 
  Flame, Orbit, Sparkles, ShieldAlert, Layers, RefreshCw, 
  ExternalLink, Info, CheckCircle2, AlertTriangle, ArrowRight 
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend 
} from 'recharts';
import { 
  PROPELLANT_COMPARISON_DATA, REENTRY_MATERIALS_DATA, 
  SERVICING_AND_REUSABILITY_MILESTONES 
} from '../data/environmentalReferenceData';

interface EnvironmentalIntelProps {
  onNavigate: (page: string) => void;
}

export const EnvironmentalIntel: React.FC<EnvironmentalIntelProps> = ({ onNavigate }) => {
  const [activeTab, setActiveTab] = useState<'propellants' | 'ozone' | 'reentry' | 'servicing'>('propellants');

  // Chart data for propellants comparison
  const propellantChartData = PROPELLANT_COMPARISON_DATA.map(p => ({
    name: p.name.split(' (')[0],
    'Stratospheric Soot Index': p.sootIndex,
    'Ozone Depletion Index': p.stratosphericOzoneDepletionIndex,
    'CO2e / Ton Payload': p.co2EquivalentPerTonPayload
  }));

  return (
    <div className="w-full pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
                <Flame className="w-3.5 h-3.5" />
                ENVIRONMENTAL INTELLIGENCE
              </span>
              <span className="text-xs font-mono text-text-muted">ATMOSPHERIC & ECOLOGICAL IMPACT</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text-primary">
              Ecological Footprint of Spaceflight & Re-entry
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Analyzing stratospheric black carbon soot, ozone layer chemistry, alumina particulate demise, and green propellants.
            </p>
          </div>

          <button
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-accent-cyan to-satellite-blue text-space-black text-xs sm:text-sm font-semibold hover:opacity-95 shadow-glow-cyan transition-all self-start md:self-center"
          >
            <span>Telemetry Dashboard →</span>
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 border-b border-border-subtle pb-2">
          {[
            { id: 'propellants', label: '1. Launch Vehicle Propellants', icon: Flame },
            { id: 'ozone', label: '2. Stratospheric & Ozone Chemistry', icon: Layers },
            { id: 'reentry', label: '3. Re-entry Demise & Ground Risk', icon: Orbit },
            { id: 'servicing', label: '4. Reusability & In-Orbit Servicing', icon: RefreshCw },
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-2 transition-all min-h-[44px] ${
                  isActive
                    ? 'bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/40 shadow-sm'
                    : 'text-text-muted hover:text-text-primary hover:bg-surface-elevated/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* 1. TAB: PROPELLANTS */}
        {activeTab === 'propellants' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Chart Banner */}
            <div className="aerospace-card p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading font-semibold text-lg text-text-primary">
                    Launch Vehicle Propellant Environmental Indices
                  </h3>
                  <p className="text-xs text-text-muted">
                    Comparative soot formation, catalytic ozone depletion, and carbon equivalent footprint.
                  </p>
                </div>
                <div className="telemetry-badge bg-deep-navy text-[11px] text-text-muted border-border-subtle">
                  Illustrative comparative indices for educational planning
                </div>
              </div>

              <div className="h-72 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={propellantChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis dataKey="name" stroke="#8997AA" tick={{ fill: '#8997AA', fontSize: 11 }} />
                    <YAxis stroke="#8997AA" domain={[0, 100]} tick={{ fill: '#8997AA', fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Stratospheric Soot Index" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Ozone Depletion Index" fill="#EF4444" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="CO2e / Ton Payload" fill="#00D9FF" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Detailed Cards for each propellant */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {PROPELLANT_COMPARISON_DATA.map(prop => (
                <div key={prop.name} className="aerospace-card p-5 space-y-3 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="telemetry-badge bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30 text-[10px]">
                        {prop.propellantClass}
                      </span>
                      <span className="text-[10px] font-mono text-text-muted">
                        Residence: ~{prop.atmosphericResidenceYears}y
                      </span>
                    </div>

                    <h4 className="font-heading font-semibold text-base text-text-primary">
                      {prop.name}
                    </h4>

                    <p className="text-xs text-text-muted leading-relaxed">
                      {prop.environmentalNotes}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border-subtle space-y-1.5 font-mono text-[11px]">
                    <div className="text-text-muted">
                      Active Vehicles: <span className="text-text-primary font-sans">{prop.activeExamples.join(', ')}</span>
                    </div>
                    <div className="flex justify-between text-text-muted pt-1">
                      <span>Soot Severity: <strong className="text-status-warning">{prop.sootIndex}/100</strong></span>
                      <span>Ozone Risk: <strong className="text-status-danger">{prop.stratosphericOzoneDepletionIndex}/100</strong></span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. TAB: OZONE & UPPER ATMOSPHERE */}
        {activeTab === 'ozone' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="aerospace-card p-6 space-y-4">
                <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 text-xs">
                  STRATOSPHERIC CHEMISTRY
                </span>
                <h3 className="font-heading font-bold text-xl text-text-primary">
                  The Middle-Atmosphere Radiative Forcing Problem
                </h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  Unlike terrestrial ground transport where black carbon and aerosols wash out via rain in days, particles injected above 15–20 km altitude persist for <strong>3 to 6 years</strong>.
                </p>
                <div className="space-y-3 font-mono text-xs text-text-muted pt-2 border-t border-border-subtle">
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle">
                    <strong className="text-text-primary block mb-1">Black Carbon Radiative Heating:</strong>
                    Soot from kerosene (RP-1) rockets absorbs incident solar radiation, warming the lower stratosphere and altering global circumpolar circulation patterns.
                  </div>
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle">
                    <strong className="text-text-primary block mb-1">Chlorine Catalytic Cycles:</strong>
                    Solid rocket boosters release tons of gaseous HCl. Reactive chlorine atoms catalytically destroy stratospheric ozone ($O_3$) via heterogeneous surface reactions.
                  </div>
                </div>
              </div>

              <div className="aerospace-card p-6 space-y-4">
                <span className="telemetry-badge bg-status-warning/15 text-status-warning border-status-warning/30 text-xs">
                  TRANSITION SOLUTIONS
                </span>
                <h3 className="font-heading font-bold text-xl text-text-primary">
                  Pathway to Clean Orbital Access
                </h3>
                <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                  The aerospace sector is actively shifting towards cryogenic Methalox and Hydrolox propulsion architectures to eliminate stratospheric black carbon soot:
                </p>
                <div className="space-y-2 pt-2">
                  <div className="flex items-start gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                    <span><strong>Methane Transition:</strong> Methalox produces minimal soot, zero sulfur, and avoids coking, enabling multi-launch engine reusability.</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                    <span><strong>Hydrolox Core Stages:</strong> Emits pure steam ($H_2O$), eliminating carbon particulate release altogether.</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs">
                    <CheckCircle2 className="w-4 h-4 text-status-success shrink-0 mt-0.5" />
                    <span><strong>Solid Booster Phasing:</strong> Liquid booster alternatives prevent chlorine and alumina aerosol loading.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. TAB: RE-ENTRY DEMISE & CASUALTY */}
        {activeTab === 'reentry' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="aerospace-card p-6 space-y-4">
              <div>
                <h3 className="font-heading font-semibold text-lg text-text-primary">
                  Atmospheric Demise Material Analysis & Ground Casualty Risk
                </h3>
                <p className="text-xs text-text-muted">
                  How spacecraft materials ablate during hypervelocity atmospheric entry (~7.8 km/s at 80–120 km).
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-mono text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-border-subtle bg-surface-elevated/40 text-text-muted uppercase text-[10px]">
                      <th className="py-3 px-3">Material Class</th>
                      <th className="py-3 px-3">Demise Altitude</th>
                      <th className="py-3 px-3">Ground Survivability</th>
                      <th className="py-3 px-3">Atmospheric Byproduct</th>
                      <th className="py-3 px-3">Engineering Recommendation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-subtle/30">
                    {REENTRY_MATERIALS_DATA.map(mat => (
                      <tr key={mat.material} className="hover:bg-surface-elevated/40">
                        <td className="py-3 px-3 font-semibold text-text-primary">{mat.material}</td>
                        <td className="py-3 px-3 text-accent-cyan">{mat.demiseAltitudeKm} km</td>
                        <td className="py-3 px-3">
                          <span className={mat.groundSurvivabilityPercent > 50 ? 'text-status-danger font-bold' : 'text-status-success'}>
                            {mat.groundSurvivabilityPercent}%
                          </span>
                        </td>
                        <td className="py-3 px-3 text-text-muted">{mat.atmosphericEndProduct}</td>
                        <td className="py-3 px-3 text-[11px] font-sans text-text-muted">{mat.recommendation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 4. TAB: SERVICING & REUSABILITY */}
        {activeTab === 'servicing' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SERVICING_AND_REUSABILITY_MILESTONES.map(item => (
                <div key={item.program} className="aerospace-card p-6 space-y-3 border-l-2 border-l-accent-cyan">
                  <div className="flex items-center justify-between">
                    <span className="telemetry-badge bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30 text-[10px]">
                      {item.category}
                    </span>
                    <span className="text-xs font-mono text-text-muted">{item.year}</span>
                  </div>

                  <h3 className="font-heading font-semibold text-lg text-text-primary">
                    {item.program}
                  </h3>

                  <p className="text-xs text-text-muted leading-relaxed">
                    {item.significance}
                  </p>

                  <div className="pt-3 border-t border-border-subtle text-xs font-mono text-status-success">
                    <span className="text-text-muted block text-[10px]">Sustainability Impact:</span>
                    {item.sustainabilityImpact}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
