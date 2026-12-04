import React, { useState, useMemo } from 'react';
import { 
  PRESET_MISSION_PROFILES, MissionProfile, evaluateMissionSustainability, 
  FullAssessmentResult, DimensionAssessment 
} from '../utils/scoreCalculator';
import { 
  ShieldAlert, Crosshair, ClockAlert, RefreshCw, Fuel, Flame, Orbit, 
  Download, Printer, CheckCircle2, AlertTriangle, ArrowRight, Sparkles,
  Sliders, Info, HelpCircle
} from 'lucide-react';

interface SustainabilityAssessmentProps {
  onNavigate: (page: string) => void;
}

export const SustainabilityAssessment: React.FC<SustainabilityAssessmentProps> = ({ onNavigate }) => {
  const [activeProfile, setActiveProfile] = useState<MissionProfile>(PRESET_MISSION_PROFILES[0]);
  const [activePresetId, setActivePresetId] = useState<string>('leo-cubesat');
  const [showExportModal, setShowExportModal] = useState(false);

  // Evaluate sustainability scores dynamically whenever profile inputs change
  const assessmentResult: FullAssessmentResult = useMemo(() => {
    return evaluateMissionSustainability(activeProfile);
  }, [activeProfile]);

  const handlePresetSelect = (presetId: string) => {
    const preset = PRESET_MISSION_PROFILES.find(p => p.id === presetId);
    if (preset) {
      setActiveProfile({ ...preset });
      setActivePresetId(presetId);
    }
  };

  const handleInputChange = (field: keyof MissionProfile, value: any) => {
    setActiveProfile(prev => ({ ...prev, [field]: value }));
    setActivePresetId('custom');
  };

  const handleExportJSON = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(assessmentResult, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `COSMO-ECO-Assessment-${activeProfile.name.replace(/[^a-zA-Z0-9]/g, '_')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
                <ShieldAlert className="w-3.5 h-3.5" />
                MISSION SELF-ASSESSMENT
              </span>
              <span className="text-xs font-mono text-text-muted">7-DIMENSIONAL CALCULATOR</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text-primary">
              Mission Sustainability Assessment & Calculator
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Model mission parameters, benchmark regulatory compliance, and receive tailored engineering recommendations.
            </p>
          </div>

          {/* Export Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleExportJSON}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border-subtle text-xs font-mono text-text-primary transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-accent-cyan" />
              <span>Export JSON</span>
            </button>
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-gradient-to-r from-accent-cyan to-satellite-blue text-space-black text-xs font-semibold hover:opacity-95 shadow-glow-cyan transition-all"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Printable Report</span>
            </button>
          </div>
        </div>

        {/* 1. PRESET MISSION PROFILES SELECTOR */}
        <div className="aerospace-card p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-border-subtle">
            <span className="font-heading font-semibold text-text-primary text-sm uppercase tracking-wider">
              1. Select Preset Baseline or Build Custom Mission
            </span>
            <span className="text-xs font-mono text-accent-info-blue">
              Current Mode: {activePresetId === 'custom' ? 'Custom Architecture' : 'Preset Loaded'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {PRESET_MISSION_PROFILES.map(preset => {
              const isSelected = activePresetId === preset.id;
              return (
                <div
                  key={preset.id}
                  onClick={() => handlePresetSelect(preset.id)}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-accent-cyan/15 border-accent-cyan shadow-glow-cyan/20'
                      : 'bg-surface-elevated/40 border-border-subtle hover:border-accent-cyan/40 hover:bg-surface-elevated'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-xs font-mono text-accent-cyan font-semibold">PRESET #{preset.id.toUpperCase()}</span>
                    {isSelected && <span className="telemetry-badge bg-accent-cyan text-space-black text-[9px] font-bold">ACTIVE</span>}
                  </div>
                  <h3 className="font-heading font-semibold text-sm text-text-primary mt-1">
                    {preset.name}
                  </h3>
                  <p className="text-[11px] text-text-muted mt-1 leading-snug">
                    {preset.tagline}
                  </p>
                  <div className="mt-3 pt-2 border-t border-border-subtle/60 flex items-center justify-between text-[10px] font-mono text-text-muted">
                    <span>Alt: {preset.altitudeKm} km</span>
                    <span>Life: {preset.missionLifetimeYears} yrs</span>
                    <span>Disposal: {preset.disposalStrategy}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. MAIN ASSESSMENT GRID: INPUTS & LIVE RESULTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Dimension Cards (2 Columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dimension 1: Orbital Debris Risk */}
            <div className="aerospace-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-accent-cyan">
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base text-text-primary">
                      1. Orbital Debris Risk (20% Weight)
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      Evaluates orbital shell crowding, fragmentation potential, and atmospheric drag cleansing.
                    </p>
                  </div>
                </div>
                <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                  User Input
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="altitudeKm" className="block text-xs font-mono text-text-muted mb-1">
                    Target Orbit Altitude (km)
                  </label>
                  <input
                    id="altitudeKm"
                    type="number"
                    min="200"
                    max="40000"
                    step="25"
                    value={activeProfile.altitudeKm}
                    onChange={e => handleInputChange('altitudeKm', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs font-mono text-text-primary focus:border-accent-cyan"
                  />
                  <span className="text-[10px] text-text-muted block mt-1">
                    Note: Shells between 750–900 km suffer peak spatial debris density.
                  </span>
                </div>

                <div>
                  <label htmlFor="missionLifetimeYears" className="block text-xs font-mono text-text-muted mb-1">
                    Planned Mission Lifetime (Years)
                  </label>
                  <input
                    id="missionLifetimeYears"
                    type="number"
                    min="0.5"
                    max="25"
                    step="0.5"
                    value={activeProfile.missionLifetimeYears}
                    onChange={e => handleInputChange('missionLifetimeYears', Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs font-mono text-text-primary focus:border-accent-cyan"
                  />
                  <span className="text-[10px] text-text-muted block mt-1">
                    Shorter missions lower cumulative probability of hypervelocity impact.
                  </span>
                </div>
              </div>

              {/* Dimension Sub-Score Feedback */}
              {(() => {
                const dim = assessmentResult.dimensions.find(d => d.dimensionId === 'orbital_debris_risk');
                if (!dim) return null;
                return (
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-text-muted">Calculated Sub-Score: </span>
                      <span className="font-bold text-accent-cyan">{dim.subScore}/100</span>
                      <p className="text-[11px] font-sans text-text-muted mt-0.5">{dim.recommendation}</p>
                    </div>
                    <span className={`telemetry-badge self-start sm:self-center ${
                      dim.status === 'High' ? 'bg-status-success/15 text-status-success border-status-success/30' :
                      dim.status === 'Moderate' ? 'bg-status-warning/15 text-status-warning border-status-warning/30' :
                      'bg-status-danger/15 text-status-danger border-status-danger/30'
                    }`}>
                      {dim.status} Compliance
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Dimension 2: Collision Risk */}
            <div className="aerospace-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-accent-cyan">
                    <Crosshair className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base text-text-primary">
                      2. Collision Risk & Avoidance (20% Weight)
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      Active conjunction alert handling and autonomous avoidance maneuvers.
                    </p>
                  </div>
                </div>
                <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                  User Input
                </span>
              </div>

              <div>
                <label className="flex items-center justify-between p-3 rounded-lg bg-surface-elevated/70 border border-border-subtle cursor-pointer hover:border-accent-cyan/40">
                  <div>
                    <div className="text-xs font-semibold text-text-primary">
                      Onboard Autonomous Collision Avoidance Maneuver (CAM) Capability
                    </div>
                    <div className="text-[11px] text-text-muted mt-0.5">
                      Spacecraft can execute automated delta-V burns when conjunction Pc exceeds 1e-4.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={activeProfile.conjunctionAvoidance}
                    onChange={e => handleInputChange('conjunctionAvoidance', e.target.checked)}
                    className="w-5 h-5 rounded border-border-subtle bg-deep-navy text-accent-cyan focus:ring-accent-cyan"
                  />
                </label>
              </div>

              {(() => {
                const dim = assessmentResult.dimensions.find(d => d.dimensionId === 'collision_risk');
                if (!dim) return null;
                return (
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-text-muted">Calculated Sub-Score: </span>
                      <span className="font-bold text-accent-cyan">{dim.subScore}/100</span>
                      <p className="text-[11px] font-sans text-text-muted mt-0.5">{dim.recommendation}</p>
                    </div>
                    <span className={`telemetry-badge self-start sm:self-center ${
                      dim.status === 'High' ? 'bg-status-success/15 text-status-success border-status-success/30' :
                      'bg-status-danger/15 text-status-danger border-status-danger/30'
                    }`}>
                      {dim.status} Risk
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Dimension 3: Satellite Lifetime & Disposal Plan */}
            <div className="aerospace-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-accent-cyan">
                    <ClockAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base text-text-primary">
                      3. Satellite Lifetime & Disposal Plan (15% Weight)
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      Post-mission de-orbit timeline adhering to international FCC/IADC standards.
                    </p>
                  </div>
                </div>
                <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                  User Input
                </span>
              </div>

              <div>
                <label htmlFor="disposalStrategy" className="block text-xs font-mono text-text-muted mb-1">
                  Post-Mission Disposal Strategy
                </label>
                <select
                  id="disposalStrategy"
                  value={activeProfile.disposalStrategy}
                  onChange={e => handleInputChange('disposalStrategy', e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs font-mono text-text-primary focus:border-accent-cyan"
                >
                  <option value="De-orbit <5 yrs">Controlled / Rapid Atmospheric De-orbit (&lt; 5 Years Rule)</option>
                  <option value="Graveyard Orbit">Graveyard Orbit (+300 km above GEO protected zone)</option>
                  <option value="Uncontrolled Decay">Uncontrolled Natural Drag Decay (Legacy 25y or undefended)</option>
                </select>
              </div>

              {(() => {
                const dim = assessmentResult.dimensions.find(d => d.dimensionId === 'satellite_lifetime_disposal');
                if (!dim) return null;
                return (
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-text-muted">Calculated Sub-Score: </span>
                      <span className="font-bold text-accent-cyan">{dim.subScore}/100</span>
                      <p className="text-[11px] font-sans text-text-muted mt-0.5">{dim.recommendation}</p>
                    </div>
                    <span className={`telemetry-badge self-start sm:self-center ${
                      dim.status === 'High' ? 'bg-status-success/15 text-status-success border-status-success/30' :
                      dim.status === 'Moderate' ? 'bg-status-warning/15 text-status-warning border-status-warning/30' :
                      'bg-status-danger/15 text-status-danger border-status-danger/30'
                    }`}>
                      {dim.status} Compliance
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Dimension 4: Reusability & Repairability */}
            <div className="aerospace-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-accent-cyan">
                    <RefreshCw className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base text-text-primary">
                      4. Reusability & Repairability (15% Weight)
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      Mechanical grapple readiness, modular payload bays, and on-orbit servicing compatibility.
                    </p>
                  </div>
                </div>
                <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                  User Input
                </span>
              </div>

              <div>
                <label htmlFor="onOrbitServicingReady" className="block text-xs font-mono text-text-muted mb-1">
                  On-Orbit Servicing & Grapple Readiness
                </label>
                <select
                  id="onOrbitServicingReady"
                  value={activeProfile.onOrbitServicingReady}
                  onChange={e => handleInputChange('onOrbitServicingReady', e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs font-mono text-text-primary focus:border-accent-cyan"
                >
                  <option value="High (Grapple & Docking Port)">High — Standard Grapple Fixture, Refueling Port & Docking Ring (e.g. MEV / SpaDeX)</option>
                  <option value="Moderate (Modular Subsystems)">Moderate — Modular Subsystems & Optical Retroreflectors</option>
                  <option value="Low (Monolithic/Non-servicing)">Low — Monolithic Architecture (Cannot be serviced or refueled)</option>
                </select>
              </div>

              {(() => {
                const dim = assessmentResult.dimensions.find(d => d.dimensionId === 'reusability_repairability');
                if (!dim) return null;
                return (
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-text-muted">Calculated Sub-Score: </span>
                      <span className="font-bold text-accent-cyan">{dim.subScore}/100</span>
                      <p className="text-[11px] font-sans text-text-muted mt-0.5">{dim.recommendation}</p>
                    </div>
                    <span className="telemetry-badge self-start sm:self-center bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30">
                      {dim.status}
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Dimension 5: Fuel Efficiency & Margins */}
            <div className="aerospace-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-accent-cyan">
                    <Fuel className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base text-text-primary">
                      5. Fuel Efficiency & Reserves (10% Weight)
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      Specific impulse and remaining propellant margin reserved for end-of-life disposal.
                    </p>
                  </div>
                </div>
                <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                  User Input
                </span>
              </div>

              <div>
                <div className="flex justify-between text-xs font-mono mb-1">
                  <label htmlFor="fuelMarginPercent" className="text-text-muted">Remaining Propellant Margin Reserved (%):</label>
                  <span className="text-accent-cyan font-bold">{activeProfile.fuelMarginPercent}%</span>
                </div>
                <input
                  id="fuelMarginPercent"
                  type="range"
                  min="0"
                  max="40"
                  step="1"
                  value={activeProfile.fuelMarginPercent}
                  onChange={e => handleInputChange('fuelMarginPercent', Number(e.target.value))}
                  className="w-full accent-accent-cyan bg-deep-navy h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-text-muted mt-1">
                  <span>0% (Empty Tank Risk)</span>
                  <span>15% (Recommended Minimum)</span>
                  <span>40% (Robust Extended)</span>
                </div>
              </div>

              {(() => {
                const dim = assessmentResult.dimensions.find(d => d.dimensionId === 'fuel_efficiency');
                if (!dim) return null;
                return (
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-text-muted">Calculated Sub-Score: </span>
                      <span className="font-bold text-accent-cyan">{dim.subScore}/100</span>
                      <p className="text-[11px] font-sans text-text-muted mt-0.5">{dim.recommendation}</p>
                    </div>
                    <span className="telemetry-badge self-start sm:self-center bg-accent-info-blue/15 text-accent-info-blue border-accent-info-blue/30">
                      {dim.status}
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Dimension 6: Launch Vehicle Propellant Environmental Impact */}
            <div className="aerospace-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-accent-cyan">
                    <Flame className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base text-text-primary">
                      6. Launch Environmental Impact (10% Weight)
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      Propellant class emissions, black carbon soot in the stratosphere, and launch footprint.
                    </p>
                  </div>
                </div>
                <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                  User Input
                </span>
              </div>

              <div>
                <label htmlFor="propellantType" className="block text-xs font-mono text-text-muted mb-1">
                  Launch Vehicle Propellant Family
                </label>
                <select
                  id="propellantType"
                  value={activeProfile.propellantType}
                  onChange={e => handleInputChange('propellantType', e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs font-mono text-text-primary focus:border-accent-cyan"
                >
                  <option value="Hydrolox">Hydrolox (Liquid Hydrogen / LOX) — Zero Soot, Water Vapor Exhaust</option>
                  <option value="Methalox">Methalox (Liquid Methane / LOX) — Low Soot, Clean Reusability</option>
                  <option value="RP-1/LOX">RP-1 Kerosene / LOX — Moderate/High Stratospheric Black Carbon Soot</option>
                  <option value="Solid">Solid Rocket Boosters (HTPB / AP) — High HCl, Alumina, Severe Ozone Depletion</option>
                </select>
              </div>

              {(() => {
                const dim = assessmentResult.dimensions.find(d => d.dimensionId === 'launch_environmental_impact');
                if (!dim) return null;
                return (
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-text-muted">Calculated Sub-Score: </span>
                      <span className="font-bold text-accent-cyan">{dim.subScore}/100</span>
                      <p className="text-[11px] font-sans text-text-muted mt-0.5">{dim.recommendation}</p>
                    </div>
                    <span className="telemetry-badge self-start sm:self-center bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30">
                      {dim.status}
                    </span>
                  </div>
                );
              })()}
            </div>

            {/* Dimension 7: Atmospheric Re-entry Demisability */}
            <div className="aerospace-card p-5 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-surface-elevated flex items-center justify-center text-accent-cyan">
                    <Orbit className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-base text-text-primary">
                      7. Atmospheric Re-entry Impact (10% Weight)
                    </h3>
                    <p className="text-[11px] text-text-muted">
                      Ground casualty risks and middle-atmosphere particulate formation during demise.
                    </p>
                  </div>
                </div>
                <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                  User Input
                </span>
              </div>

              <div>
                <label htmlFor="spacecraftDemisability" className="block text-xs font-mono text-text-muted mb-1">
                  Design-for-Demise (D4D) & Structural Materials
                </label>
                <select
                  id="spacecraftDemisability"
                  value={activeProfile.spacecraftDemisability}
                  onChange={e => handleInputChange('spacecraftDemisability', e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-surface-elevated border border-border-subtle text-xs font-mono text-text-primary focus:border-accent-cyan"
                >
                  <option value="High (Al-Li, D4D >90%)">High Demisability — Aluminum-Lithium, D4D &gt; 95% complete vaporization above 70 km</option>
                  <option value="Moderate (Standard Al + Ti)">Moderate — Standard Al alloys with isolated Titanium / Stainless pressure vessels</option>
                  <option value="Low (Stainless/Refractory)">Low Demisability — Heavy Stainless Steel tanks or Tungsten / Silicon-Carbide payloads</option>
                </select>
              </div>

              {(() => {
                const dim = assessmentResult.dimensions.find(d => d.dimensionId === 'atmospheric_reentry_impact');
                if (!dim) return null;
                return (
                  <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <span className="text-text-muted">Calculated Sub-Score: </span>
                      <span className="font-bold text-accent-cyan">{dim.subScore}/100</span>
                      <p className="text-[11px] font-sans text-text-muted mt-0.5">{dim.recommendation}</p>
                    </div>
                    <span className="telemetry-badge self-start sm:self-center bg-accent-info-blue/15 text-accent-info-blue border-accent-info-blue/30">
                      {dim.status}
                    </span>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Sticky Summary Score Card (1 Column) */}
          <div className="sticky top-20 aerospace-card p-6 bg-gradient-to-b from-surface-elevated via-deep-navy to-space-black border-accent-cyan/50 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <span className="font-heading font-bold text-base text-text-primary">
                Assessment Summary
              </span>
              <span
                className="telemetry-badge"
                style={{
                  backgroundColor: `${assessmentResult.statusColor}20`,
                  color: assessmentResult.statusColor,
                  borderColor: `${assessmentResult.statusColor}50`
                }}
              >
                {assessmentResult.status} Rating
              </span>
            </div>

            {/* Big Score Display */}
            <div className="text-center py-2 space-y-2">
              <div className="text-xs font-mono text-text-muted uppercase tracking-wider">
                Space Sustainability Score
              </div>
              <div className="flex items-baseline justify-center gap-2">
                <span className="text-5xl font-bold font-heading text-text-primary">
                  {assessmentResult.overallScore}
                </span>
                <span className="text-sm font-mono text-text-muted">/ 100</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-xs font-mono text-accent-cyan">
                <span>Data Confidence: {assessmentResult.dataConfidencePercent}%</span>
              </div>
            </div>

            {/* Dimension Breakdown Bar List */}
            <div className="space-y-2.5 pt-2 border-t border-border-subtle text-xs font-mono">
              <span className="text-[11px] text-text-muted uppercase tracking-wider block mb-1">
                Dimension Performance:
              </span>
              {assessmentResult.dimensions.map(dim => (
                <div key={dim.dimensionId} className="space-y-1">
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-text-muted truncate max-w-[160px]">{dim.name}</span>
                    <span className="font-semibold text-text-primary">{dim.subScore}/100</span>
                  </div>
                  <div className="h-1.5 w-full bg-space-black rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-accent-cyan to-satellite-blue rounded-full transition-all duration-300"
                      style={{ width: `${dim.subScore}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="space-y-2.5 pt-4 border-t border-border-subtle">
              <button
                onClick={handleExportJSON}
                className="w-full py-2.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border-subtle text-xs font-mono text-text-primary flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-accent-cyan" />
                <span>Export Assessment (JSON)</span>
              </button>

              <button
                onClick={handlePrint}
                className="w-full py-2.5 rounded-lg bg-gradient-to-r from-accent-cyan to-satellite-blue text-space-black font-semibold text-xs flex items-center justify-center gap-2 shadow-glow-cyan hover:opacity-95 transition-all"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Official Evaluation Report</span>
              </button>

              <button
                onClick={() => onNavigate('simulator')}
                className="w-full py-2 text-[11px] font-mono text-accent-cyan hover:underline text-center block"
              >
                Test fleet expansion & disposal scenarios in Simulator →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
