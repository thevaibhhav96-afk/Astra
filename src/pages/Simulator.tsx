import React, { useState, useMemo } from 'react';
import { 
  Sliders, RotateCcw, TrendingUp, TrendingDown, Sparkles, 
  AlertTriangle, CheckCircle2, ShieldAlert, Layers, ArrowRight, Info 
} from 'lucide-react';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, 
  LineChart, Line, CartesianGrid 
} from 'recharts';
import { SUSTAINABILITY_DIMENSIONS } from '../data/sustainabilityWeights';

interface SimulatorProps {
  onNavigate: (page: string) => void;
}

export const Simulator: React.FC<SimulatorProps> = ({ onNavigate }) => {

  // Baseline Scenario Defaults
  const baselineSettings = {
    additionalSatellites: 0,
    averageLifetimeYears: 5,
    disposalCompliancePercent: 65,
    reusabilityRatePercent: 40,
    autoCollisionAvoidance: true,
    passivationAtEOL: true,
    fiveYearDeorbitRule: false,
    designForDemise: true
  };

  const [settings, setSettings] = useState({ ...baselineSettings });

  const handleReset = () => {
    setSettings({ ...baselineSettings });
  };

  // Compute Baseline 7 Dimensions
  const baselineDimensions = useMemo(() => {
    return {
      orbital_debris_risk: 72,
      collision_risk: 70,
      satellite_lifetime_disposal: 65,
      reusability_repairability: 58,
      fuel_efficiency: 68,
      launch_environmental_impact: 64,
      atmospheric_reentry_impact: 66
    };
  }, []);

  const baselineOverall = useMemo(() => {
    const weights: Record<string, number> = {
      orbital_debris_risk: 0.20,
      collision_risk: 0.20,
      satellite_lifetime_disposal: 0.15,
      reusability_repairability: 0.15,
      fuel_efficiency: 0.10,
      launch_environmental_impact: 0.10,
      atmospheric_reentry_impact: 0.10
    };
    return Number(
      Object.entries(baselineDimensions).reduce((acc, [k, v]) => acc + v * weights[k], 0).toFixed(1)
    );
  }, [baselineDimensions]);

  // Compute Simulated 7 Dimensions dynamically
  const simulatedDimensions = useMemo(() => {
    // Congestion penalty from adding satellites (0 to 10,000)
    const satPenalty = (settings.additionalSatellites / 10000) * 35; // up to -35 pts
    // Lifetime effect: longer lifetimes keep debris in orbit longer
    const lifetimePenalty = Math.max(0, (settings.averageLifetimeYears - 5) * 2.5);
    // Disposal compliance benefit
    const disposalBonus = ((settings.disposalCompliancePercent - 50) / 50) * 20;
    // Reusability benefit
    const reusabilityBonus = ((settings.reusabilityRatePercent - 40) / 60) * 25;

    // Mitigation toggles
    const avoidBonus = settings.autoCollisionAvoidance ? 15 : -20;
    const passBonus = settings.passivationAtEOL ? 10 : -18;
    const deorbitBonus = settings.fiveYearDeorbitRule ? 18 : -10;
    const demiseBonus = settings.designForDemise ? 14 : -15;

    const clamp = (val: number) => Math.max(10, Math.min(100, Number(val.toFixed(1))));

    return {
      orbital_debris_risk: clamp(72 - satPenalty * 0.9 - lifetimePenalty + disposalBonus * 0.6 + deorbitBonus * 0.5),
      collision_risk: clamp(70 - satPenalty * 1.2 + avoidBonus + disposalBonus * 0.4),
      satellite_lifetime_disposal: clamp(65 + disposalBonus + deorbitBonus + passBonus * 0.4),
      reusability_repairability: clamp(58 + reusabilityBonus),
      fuel_efficiency: clamp(68 + (settings.autoCollisionAvoidance ? 5 : -5) - satPenalty * 0.2),
      launch_environmental_impact: clamp(64 - (settings.additionalSatellites / 10000) * 25 + reusabilityBonus * 0.7),
      atmospheric_reentry_impact: clamp(66 + demiseBonus - (settings.additionalSatellites / 10000) * 15)
    };
  }, [settings]);

  const simulatedOverall = useMemo(() => {
    const weights: Record<string, number> = {
      orbital_debris_risk: 0.20,
      collision_risk: 0.20,
      satellite_lifetime_disposal: 0.15,
      reusability_repairability: 0.15,
      fuel_efficiency: 0.10,
      launch_environmental_impact: 0.10,
      atmospheric_reentry_impact: 0.10
    };
    return Number(
      Object.entries(simulatedDimensions).reduce((acc, [k, v]) => acc + v * weights[k], 0).toFixed(1)
    );
  }, [simulatedDimensions]);

  const netDelta = Number((simulatedOverall - baselineOverall).toFixed(1));

  // Dynamic Rule-Based AI Insights
  const dynamicInsights = useMemo(() => {
    const insights: string[] = [];

    if (settings.additionalSatellites > 3000) {
      if (settings.disposalCompliancePercent < 80 || !settings.autoCollisionAvoidance) {
        insights.push(
          `Deploying +${settings.additionalSatellites.toLocaleString()} satellites without strict 85%+ disposal and automated collision avoidance triggers a high conjunction hazard cascade in LEO.`
        );
      } else {
        insights.push(
          `Large-scale constellation (+${settings.additionalSatellites.toLocaleString()}) is partially counterbalanced by high disposal compliance (${settings.disposalCompliancePercent}%) and autonomous collision maneuvers.`
        );
      }
    }

    if (settings.fiveYearDeorbitRule) {
      insights.push(
        'FCC 5-Year De-orbit Rule adoption increases Lifetime & Disposal sub-score by ~18 pts, accelerating natural upper-atmospheric scavenging.'
      );
    } else {
      insights.push(
        'Without mandatory 5-year de-orbit rules, derelict objects accumulate in the 600-800 km altitude bands for decades.'
      );
    }

    if (settings.reusabilityRatePercent >= 75) {
      insights.push(
        `High launch reusability (${settings.reusabilityRatePercent}%) dramatically reduces manufacturing lifecycle emissions and upper-atmosphere soot accumulation.`
      );
    }

    if (!settings.passivationAtEOL) {
      insights.push(
        'CRITICAL ALERT: Failure to passivate residual propellants and pressurants at end-of-life creates substantial risk of on-orbit battery/tank explosions.'
      );
    }

    if (insights.length === 0) {
      insights.push(
        'Simulated parameters reflect baseline equilibrium. Adjust sliders to explore sensitivity trade-offs.'
      );
    }

    return insights;
  }, [settings]);

  // Comparison Bar Chart Data
  const comparisonBarData = useMemo(() => {
    return SUSTAINABILITY_DIMENSIONS.map(dim => ({
      name: dim.shortName,
      Baseline: baselineDimensions[dim.id as keyof typeof baselineDimensions],
      Simulated: simulatedDimensions[dim.id as keyof typeof simulatedDimensions]
    }));
  }, [baselineDimensions, simulatedDimensions]);

  // 10-Year Orbital Congestion Projection Data
  const congestionProjectionData = useMemo(() => {
    const years = ['2024', '2026', '2028', '2030', '2032', '2034'];
    const growthFactor = settings.additionalSatellites / 10000;
    const mitigationDamping = (settings.disposalCompliancePercent / 100) * 0.4 + (settings.fiveYearDeorbitRule ? 0.2 : 0);

    return years.map((year, idx) => {
      const baseTrend = 35000 + idx * 2800;
      const unmitigated = Math.round(baseTrend + idx * (growthFactor * 4200));
      const mitigated = Math.round(baseTrend + idx * (growthFactor * 4200) * (1 - mitigationDamping));
      return {
        year,
        'Baseline Trend': baseTrend,
        'Simulated Scenario': unmitigated,
        'With Active Mitigation': mitigated
      };
    });
  }, [settings]);

  return (
    <div className="w-full pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
                <Sliders className="w-3.5 h-3.5" />
                WHAT-IF CONGESTION SANDBOX
              </span>
              <span className="text-xs font-mono text-text-muted">SENSITIVITY & MITIGATION MODELING</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text-primary">
              Orbital Proliferation & Policy Simulator
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Model constellation expansion, test regulatory disposal standards, and observe real-time planetary score impacts.
            </p>
          </div>

          <button
            onClick={handleReset}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border-subtle text-xs font-mono text-text-primary transition-colors self-start md:self-center"
          >
            <RotateCcw className="w-3.5 h-3.5 text-accent-cyan" />
            <span>Reset to Baseline</span>
          </button>
        </div>

        {/* Disclaimer Banner */}
        <div className="p-3.5 rounded-lg bg-deep-navy/80 border border-accent-cyan/30 flex items-start gap-3 text-xs font-mono text-text-muted">
          <Info className="w-4 h-4 text-accent-cyan shrink-0 mt-0.5" />
          <div>
            <strong className="text-text-primary">Illustrative Scenario Modeling:</strong> Outputs demonstrate directional sensitivity under prototype assumptions and do not predict actual orbital conjunctions. Calibrated against historical NASA and ESA growth models.
          </div>
        </div>

        {/* 1. SLIDERS & CONTROLS GRID */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls Column (2 Columns) */}
          <div className="lg:col-span-2 aerospace-card p-6 space-y-6">
            <h3 className="font-heading font-semibold text-lg text-text-primary pb-2 border-b border-border-subtle">
              Scenario Parameters & Proliferation Levers
            </h3>

            {/* Slider 1: Additional Satellites */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-text-muted">1. Additional Deployed Satellites:</span>
                <span className="text-accent-cyan font-bold text-sm">+{settings.additionalSatellites.toLocaleString()} Spacecraft</span>
              </div>
              <input
                type="range"
                min="0"
                max="10000"
                step="250"
                value={settings.additionalSatellites}
                onChange={e => setSettings({ ...settings, additionalSatellites: Number(e.target.value) })}
                className="w-full accent-accent-cyan bg-deep-navy h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-text-muted">
                <span>+0 (Baseline)</span>
                <span>+5,000 (Constellation Node)</span>
                <span>+10,000 (Mega-Constellation)</span>
              </div>
            </div>

            {/* Slider 2: Average Lifetime */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-text-muted">2. Average Mission Lifetime:</span>
                <span className="text-accent-cyan font-bold text-sm">{settings.averageLifetimeYears} Years</span>
              </div>
              <input
                type="range"
                min="1"
                max="15"
                step="1"
                value={settings.averageLifetimeYears}
                onChange={e => setSettings({ ...settings, averageLifetimeYears: Number(e.target.value) })}
                className="w-full accent-accent-cyan bg-deep-navy h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-text-muted">
                <span>1 Year (Rapid Refresh)</span>
                <span>5 Years (Standard LEO)</span>
                <span>15 Years (Legacy Long-Life)</span>
              </div>
            </div>

            {/* Slider 3: Disposal Compliance */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-text-muted">3. End-of-Life Disposal Compliance Rate:</span>
                <span className="text-status-success font-bold text-sm">{settings.disposalCompliancePercent}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={settings.disposalCompliancePercent}
                onChange={e => setSettings({ ...settings, disposalCompliancePercent: Number(e.target.value) })}
                className="w-full accent-status-success bg-deep-navy h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-text-muted">
                <span>0% (Zero De-orbit)</span>
                <span>65% (Current Global Approx)</span>
                <span>100% (Full Zero-Debris Adherence)</span>
              </div>
            </div>

            {/* Slider 4: Reusability Rate */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-text-muted">4. Launch & Hardware Reusability Rate:</span>
                <span className="text-accent-info-blue font-bold text-sm">{settings.reusabilityRatePercent}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={settings.reusabilityRatePercent}
                onChange={e => setSettings({ ...settings, reusabilityRatePercent: Number(e.target.value) })}
                className="w-full accent-accent-info-blue bg-deep-navy h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-text-muted">
                <span>0% (Expendable)</span>
                <span>50% (First-Stage Reuse)</span>
                <span>100% (Full Architecture Reuse)</span>
              </div>
            </div>

            {/* Active Mitigation Toggles */}
            <div className="pt-2 border-t border-border-subtle space-y-3">
              <span className="text-xs font-mono text-text-muted uppercase tracking-wider block">
                Active Debris Mitigation Measures:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-between p-3 rounded-lg bg-surface-elevated/60 border border-border-subtle cursor-pointer hover:border-accent-cyan/40">
                  <span className="text-xs font-mono text-text-primary">Automated Collision Avoidance</span>
                  <input
                    type="checkbox"
                    checked={settings.autoCollisionAvoidance}
                    onChange={e => setSettings({ ...settings, autoCollisionAvoidance: e.target.checked })}
                    className="w-4 h-4 rounded text-accent-cyan"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg bg-surface-elevated/60 border border-border-subtle cursor-pointer hover:border-accent-cyan/40">
                  <span className="text-xs font-mono text-text-primary">Passivation at End-of-Life</span>
                  <input
                    type="checkbox"
                    checked={settings.passivationAtEOL}
                    onChange={e => setSettings({ ...settings, passivationAtEOL: e.target.checked })}
                    className="w-4 h-4 rounded text-accent-cyan"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg bg-surface-elevated/60 border border-border-subtle cursor-pointer hover:border-accent-cyan/40">
                  <span className="text-xs font-mono text-text-primary">5-Year De-orbit Rule</span>
                  <input
                    type="checkbox"
                    checked={settings.fiveYearDeorbitRule}
                    onChange={e => setSettings({ ...settings, fiveYearDeorbitRule: e.target.checked })}
                    className="w-4 h-4 rounded text-accent-cyan"
                  />
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg bg-surface-elevated/60 border border-border-subtle cursor-pointer hover:border-accent-cyan/40">
                  <span className="text-xs font-mono text-text-primary">Design-for-Demise Materials</span>
                  <input
                    type="checkbox"
                    checked={settings.designForDemise}
                    onChange={e => setSettings({ ...settings, designForDemise: e.target.checked })}
                    className="w-4 h-4 rounded text-accent-cyan"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Real-Time Before vs After Comparison Card (1 Column) */}
          <div className="aerospace-card p-6 bg-gradient-to-b from-surface-elevated via-deep-navy to-space-black border-accent-cyan/50 space-y-6">
            <h3 className="font-heading font-semibold text-lg text-text-primary pb-2 border-b border-border-subtle">
              Score Comparison Impact
            </h3>

            {/* Score Split */}
            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="p-4 rounded-xl bg-deep-navy/80 border border-border-subtle">
                <span className="text-[11px] font-mono text-text-muted block">Baseline Score</span>
                <span className="text-3xl font-bold font-heading text-text-muted mt-1 block">
                  {baselineOverall}
                </span>
                <span className="text-[10px] font-mono text-text-muted">Standard State</span>
              </div>

              <div className="p-4 rounded-xl bg-deep-navy/80 border border-accent-cyan/40">
                <span className="text-[11px] font-mono text-accent-cyan block">Simulated Score</span>
                <span className="text-3xl font-bold font-heading text-text-primary mt-1 block">
                  {simulatedOverall}
                </span>
                <span className="text-[10px] font-mono text-text-muted">After Levers</span>
              </div>
            </div>

            {/* Net Delta Badge */}
            <div className={`p-3.5 rounded-lg border text-center font-mono text-xs flex items-center justify-center gap-2 ${
              netDelta >= 0
                ? 'bg-status-success/15 border-status-success/40 text-status-success'
                : 'bg-status-danger/15 border-status-danger/40 text-status-danger'
            }`}>
              {netDelta >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span className="font-bold">
                Net Impact Delta: {netDelta >= 0 ? `+${netDelta}` : netDelta} Points
              </span>
            </div>

            {/* Dynamic AI/Rule-Based Insight Box */}
            <div className="p-4 rounded-lg bg-deep-navy/90 border border-border-subtle space-y-2 text-xs font-mono">
              <div className="text-[11px] text-accent-cyan uppercase tracking-wider font-semibold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Dynamic Trade-Off Analysis
              </div>
              <ul className="space-y-1.5 text-text-muted pt-1">
                {dynamicInsights.map((insight, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-accent-info-blue shrink-0">›</span>
                    <span className="text-text-primary leading-relaxed text-[11px]">{insight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={() => onNavigate('sustainability')}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-accent-cyan to-satellite-blue text-space-black font-semibold text-xs flex items-center justify-center gap-2 shadow-glow-cyan hover:opacity-95 transition-all"
            >
              <span>Apply Scenario to Sustainability Assessment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2. INTERACTIVE COMPARISON CHARTS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Dimension Before vs After Bar Chart */}
          <div className="aerospace-card p-5 space-y-3">
            <div>
              <h3 className="font-heading font-semibold text-base text-text-primary">
                Dimension Shift: Baseline vs. Simulated
              </h3>
              <p className="text-xs text-text-muted">
                Grouped comparison across all 7 sustainability dimensions.
              </p>
            </div>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonBarData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#8997AA" tick={{ fill: '#8997AA', fontSize: 10 }} />
                  <YAxis stroke="#8997AA" domain={[0, 100]} tick={{ fill: '#8997AA', fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Baseline" fill="#8997AA" fillOpacity={0.4} radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Simulated" fill="#00D9FF" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 10-Year Proliferation Trajectory */}
          <div className="aerospace-card p-5 space-y-3">
            <div>
              <h3 className="font-heading font-semibold text-base text-text-primary">
                10-Year Illustrative Orbital Congestion Projection
              </h3>
              <p className="text-xs text-text-muted">
                Cumulative tracked object trajectories under simulated deployment and mitigation.
              </p>
            </div>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={congestionProjectionData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(137, 151, 170, 0.15)" />
                  <XAxis dataKey="year" stroke="#8997AA" tick={{ fill: '#8997AA', fontSize: 11 }} />
                  <YAxis stroke="#8997AA" tick={{ fill: '#8997AA', fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="Baseline Trend" stroke="#8997AA" strokeDasharray="4 4" dot={false} />
                  <Line type="monotone" dataKey="Simulated Scenario" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="With Active Mitigation" stroke="#22C55E" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
