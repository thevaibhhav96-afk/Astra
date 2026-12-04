import React, { useState, useMemo } from 'react';
import { 
  Activity, ShieldAlert, Globe, AlertTriangle, Search, Filter, 
  Layers, ExternalLink, RefreshCw, Sparkles, TrendingUp, ChevronRight,
  Database, Eye, CheckCircle2, Shield
} from 'lucide-react';
import { 
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  Radar, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { SAMPLE_ORBITAL_DATA, ORBITAL_METRICS_SUMMARY, OrbitalObject } from '../data/sampleOrbitalData';
import { SUSTAINABILITY_DIMENSIONS, calculateSustainabilityScore } from '../data/sustainabilityWeights';
import { DataTransparencyBanner } from '../components/layout/DataTransparencyBanner';

interface DashboardProps {
  onNavigate: (page: string, targetObjectId?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [simulateMissing, setSimulateMissing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegime, setSelectedRegime] = useState<string>('All');
  const [selectedRisk, setSelectedRisk] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');

  // Compute live sustainability results with the missing telemetry toggle
  const sustainabilityResult = useMemo(() => {
    return calculateSustainabilityScore(
      {
        orbitalDebrisRisk: 78,
        collisionRisk: 72,
        satelliteLifetimeDisposal: 65,
        reusabilityRepairability: 58,
        fuelEfficiency: 70,
        launchEnvironmentalImpact: 62,
        atmosphericReentryImpact: 66
      },
      simulateMissing
    );
  }, [simulateMissing]);

  // Radar chart data comparing target benchmark (100) vs current score
  const radarData = useMemo(() => {
    return SUSTAINABILITY_DIMENSIONS.map(dim => {
      const score = sustainabilityResult.dimensionScores[dim.id];
      return {
        dimension: dim.shortName,
        Score: score !== null ? score : 0,
        Baseline: 80,
        Weight: sustainabilityResult.adjustedWeights[dim.id] || 0
      };
    });
  }, [sustainabilityResult]);

  // Historical orbital object growth trend (LEO, MEO, GEO)
  const historicalGrowthData = [
    { year: '1970', LEO: 1800, MEO: 40, GEO: 120, Debris: 1200 },
    { year: '1980', LEO: 3900, MEO: 120, GEO: 380, Debris: 2900 },
    { year: '1990', LEO: 6200, MEO: 240, GEO: 750, Debris: 4800 },
    { year: '2000', LEO: 8900, MEO: 420, GEO: 1100, Debris: 7100 },
    { year: '2010', LEO: 12500, MEO: 680, GEO: 1450, Debris: 11200 },
    { year: '2020', LEO: 21000, MEO: 920, GEO: 1850, Debris: 13900 },
    { year: '2024', LEO: 31200, MEO: 1150, GEO: 2200, Debris: 14851 },
  ];

  // Disposal compliance distribution
  const disposalPieData = [
    { name: 'Compliant (<5y Rule)', value: 12450, color: '#22C55E' },
    { name: 'Legacy 25y Plan', value: 9800, color: '#38BDF8' },
    { name: 'Graveyard Orbit (GEO)', value: 4100, color: '#287BFF' },
    { name: 'Uncontrolled Decay / Defunct', value: 8936, color: '#EF4444' },
  ];

  // Filter watchlist table
  const filteredObjects = useMemo(() => {
    return SAMPLE_ORBITAL_DATA.filter(obj => {
      const matchesSearch =
        obj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obj.noradId.toString().includes(searchQuery) ||
        obj.operator.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesRegime = selectedRegime === 'All' || obj.regime === selectedRegime;
      const matchesRisk = selectedRisk === 'All' || obj.sustainabilityRating === selectedRisk;
      const matchesType = selectedType === 'All' || obj.type === selectedType;

      return matchesSearch && matchesRegime && matchesRisk && matchesType;
    });
  }, [searchQuery, selectedRegime, selectedRisk, selectedType]);

  return (
    <div className="w-full pb-16">
      {/* Top Transparency Banner */}
      <DataTransparencyBanner onLearnMore={() => onNavigate('data-sources')} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Page Title & Status */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
                <Activity className="w-3.5 h-3.5" />
                MISSION CONTROL SSA
              </span>
              <span className="text-xs font-mono text-text-muted">GLOBAL TELEMETRY CONSOLE</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text-primary">
              Space Sustainability Intelligence Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1">
              Integrated real-time orbital metrics, 7-vector scoring, and conjunction alert catalog.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('orbital-monitor')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border-active text-accent-cyan text-xs sm:text-sm font-medium transition-colors"
            >
              <Globe className="w-4 h-4" />
              <span>Launch 3D Earth Globe</span>
            </button>
            <button
              onClick={() => onNavigate('simulator')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-accent-cyan to-satellite-blue text-space-black text-xs sm:text-sm font-semibold hover:opacity-95 transition-all shadow-glow-cyan"
            >
              <Sparkles className="w-4 h-4" />
              <span>What-If Sandbox</span>
            </button>
          </div>
        </div>

        {/* 1. TOP KPI ROW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Overall Sustainability Score */}
          <div className="aerospace-card p-5 bg-gradient-to-br from-surface-elevated via-deep-navy to-space-black border-accent-cyan/40 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between text-xs font-mono text-text-muted mb-2">
              <span>Overall Score</span>
              <span
                className="telemetry-badge"
                style={{
                  backgroundColor: `${sustainabilityResult.statusColor}20`,
                  color: sustainabilityResult.statusColor,
                  borderColor: `${sustainabilityResult.statusColor}50`
                }}
              >
                {sustainabilityResult.status} Risk
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl sm:text-4xl font-bold font-heading text-text-primary">
                {sustainabilityResult.overallScore}
              </span>
              <span className="text-xs text-text-muted font-mono">/ 100</span>
            </div>
            <div className="mt-3 pt-3 border-t border-border-subtle flex items-center justify-between text-[11px] font-mono">
              <span className="text-text-muted">Data Completeness:</span>
              <span className={`font-semibold ${sustainabilityResult.dataConfidencePercent < 80 ? 'text-status-warning' : 'text-accent-cyan'}`}>
                {sustainabilityResult.dataConfidencePercent}%
              </span>
            </div>
          </div>

          {/* Tracked Catalog Reference */}
          <div className="aerospace-card p-5">
            <div className="flex items-center justify-between text-xs font-mono text-text-muted mb-2">
              <span>Tracked Catalog Ref</span>
              <Database className="w-4 h-4 text-accent-info-blue" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-text-primary">
              {ORBITAL_METRICS_SUMMARY.totalCatalogObjects.toLocaleString()}
            </div>
            <div className="mt-3 pt-3 border-t border-border-subtle text-[11px] font-mono text-text-muted">
              CelesTrak / Space-Track baseline
            </div>
          </div>

          {/* Active Satellites */}
          <div className="aerospace-card p-5">
            <div className="flex items-center justify-between text-xs font-mono text-text-muted mb-2">
              <span>Active Satellites</span>
              <Activity className="w-4 h-4 text-accent-cyan" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-accent-cyan">
              {ORBITAL_METRICS_SUMMARY.activeSatellites.toLocaleString()}
            </div>
            <div className="mt-3 pt-3 border-t border-border-subtle text-[11px] font-mono text-text-muted">
              49.5% of total catalog
            </div>
          </div>

          {/* Tracked Debris & R/B */}
          <div className="aerospace-card p-5">
            <div className="flex items-center justify-between text-xs font-mono text-text-muted mb-2">
              <span>Debris & Rocket Bodies</span>
              <AlertTriangle className="w-4 h-4 text-status-warning" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-status-warning">
              {ORBITAL_METRICS_SUMMARY.trackedDebrisRocketBodies.toLocaleString()}
            </div>
            <div className="mt-3 pt-3 border-t border-border-subtle text-[11px] font-mono text-text-muted">
              Defunct mass in orbit
            </div>
          </div>

          {/* High-Risk Conjunction Watchlist */}
          <div className="aerospace-card p-5">
            <div className="flex items-center justify-between text-xs font-mono text-text-muted mb-2">
              <span>Conjunction Watch</span>
              <ShieldAlert className="w-4 h-4 text-status-danger" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono text-status-danger">
              {ORBITAL_METRICS_SUMMARY.highRiskConjunctionWatchlist}
            </div>
            <div className="mt-3 pt-3 border-t border-border-subtle text-[11px] font-mono text-text-muted">
              Pc &gt; 1e-4 within 72 hrs
            </div>
          </div>
        </div>

        {/* 2. PROTOTYPE WEIGHTING BREAKDOWN & MISSING TELEMETRY SIMULATOR */}
        <div className="aerospace-card p-6 bg-surface-elevated/40 border border-border-active/60 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border-subtle">
            <div>
              <div className="flex items-center gap-2">
                <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 text-xs">
                  MATHEMATICAL TRANSPARENCY
                </span>
                <span className="font-heading font-semibold text-lg text-text-primary">
                  Adaptive Weight Distribution & Telemetry Integrity
                </span>
              </div>
              <p className="text-xs text-text-muted mt-1 max-w-3xl">
                COSMO VERSE avoids black-box indexing. If mission telemetry is partially missing, weights are re-normalized across observed dimensions and an explicit confidence penalty is applied.
              </p>
            </div>

            {/* Toggle Button */}
            <div className="flex items-center gap-3 shrink-0">
              <label htmlFor="missing-toggle" className="text-xs font-mono text-text-primary cursor-pointer select-none">
                Simulate Missing Telemetry
              </label>
              <button
                id="missing-toggle"
                role="switch"
                aria-checked={simulateMissing}
                onClick={() => setSimulateMissing(!simulateMissing)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                  simulateMissing ? 'bg-accent-cyan' : 'bg-surface-elevated border border-border-subtle'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-space-black transition-transform ${
                    simulateMissing ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Interactive Weight Bars */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-2">
            {SUSTAINABILITY_DIMENSIONS.map(dim => {
              const currentScore = sustainabilityResult.dimensionScores[dim.id];
              const isMissing = currentScore === null;
              const weight = sustainabilityResult.adjustedWeights[dim.id];

              return (
                <div
                  key={dim.id}
                  className={`p-3 rounded-lg border text-xs font-mono space-y-1.5 transition-all ${
                    isMissing
                      ? 'bg-status-danger/10 border-status-danger/30 opacity-70'
                      : 'bg-deep-navy/80 border-border-subtle'
                  }`}
                >
                  <div className="flex justify-between items-center text-[11px]">
                    <span className="text-text-muted truncate" title={dim.name}>
                      {dim.shortName}
                    </span>
                    <span className={`font-semibold ${isMissing ? 'text-status-danger' : 'text-accent-cyan'}`}>
                      {isMissing ? 'N/A' : `${weight}%`}
                    </span>
                  </div>

                  <div className="h-1.5 w-full bg-space-black rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isMissing ? 'w-0' : 'bg-accent-cyan'
                      }`}
                      style={{ width: `${isMissing ? 0 : (currentScore || 0)}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-text-muted pt-1">
                    <span>Base: {dim.weight}%</span>
                    <span>Score: {isMissing ? 'Missing' : `${currentScore}/100`}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Dynamic Notes from the calculation */}
          <div className="p-3 rounded-lg bg-deep-navy/90 border border-border-subtle font-mono text-[11px] space-y-1 text-text-muted">
            {sustainabilityResult.notes.map((note, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <span className="text-accent-info-blue">›</span>
                <span className={idx === 2 ? 'text-status-warning font-semibold' : ''}>{note}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. INTERACTIVE CHARTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Radar Chart: 7 Dimensions */}
          <div className="aerospace-card p-5 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-heading font-semibold text-text-primary text-base">
                  7-Dimension Sustainability Radar
                </span>
                <span className="telemetry-badge bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30 text-[10px]">
                  Relative Vector
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Observed mission performance plotted against target safety baselines.
              </p>
            </div>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData} outerRadius="75%">
                  <PolarGrid stroke="rgba(137, 151, 170, 0.2)" />
                  <PolarAngleAxis dataKey="dimension" stroke="#8997AA" tick={{ fill: '#8997AA', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(137, 151, 170, 0.3)" />
                  <Radar name="Observed Score" dataKey="Score" stroke="#00D9FF" fill="#00D9FF" fillOpacity={0.4} />
                  <Radar name="Target Baseline" dataKey="Baseline" stroke="#287BFF" fill="#287BFF" fillOpacity={0.15} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-6 text-xs font-mono text-text-muted pt-2 border-t border-border-subtle">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-accent-cyan/60" />
                <span>Observed Score</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-satellite-blue/40" />
                <span>Target Baseline (80+)</span>
              </div>
            </div>
          </div>

          {/* Historical Growth Trend Area Chart */}
          <div className="aerospace-card p-5 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-heading font-semibold text-text-primary text-base">
                  Orbital Growth & Debris Trend
                </span>
                <span className="telemetry-badge bg-status-warning/15 text-status-warning border-status-warning/30 text-[10px]">
                  1970–2024
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Historical accumulation across Low Earth Orbit and fragmentation events.
              </p>
            </div>

            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historicalGrowthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="year" stroke="#8997AA" tick={{ fill: '#8997AA', fontSize: 11 }} />
                  <YAxis stroke="#8997AA" tick={{ fill: '#8997AA', fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="LEO" stackId="1" stroke="#00D9FF" fill="#00D9FF" fillOpacity={0.3} />
                  <Area type="monotone" dataKey="Debris" stackId="1" stroke="#EF4444" fill="#EF4444" fillOpacity={0.4} />
                  <Area type="monotone" dataKey="GEO" stackId="1" stroke="#287BFF" fill="#287BFF" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-center gap-4 text-[11px] font-mono text-text-muted pt-2 border-t border-border-subtle">
              <span className="flex items-center gap-1 text-accent-cyan">■ LEO Satellites</span>
              <span className="flex items-center gap-1 text-status-danger">■ Debris / Derelict</span>
              <span className="flex items-center gap-1 text-satellite-blue">■ GEO Objects</span>
            </div>
          </div>

          {/* Disposal Compliance Pie Distribution */}
          <div className="aerospace-card p-5 space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="font-heading font-semibold text-text-primary text-base">
                  Disposal Compliance Status
                </span>
                <span className="telemetry-badge bg-status-success/15 text-status-success border-status-success/30 text-[10px]">
                  Global Fleet
                </span>
              </div>
              <p className="text-xs text-text-muted">
                Post-mission de-orbit compliance across active and retired spacecraft.
              </p>
            </div>

            <div className="h-64 sm:h-72 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={disposalPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {disposalPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-text-muted pt-2 border-t border-border-subtle">
              {disposalPieData.map(item => (
                <div key={item.name} className="flex items-center gap-1.5 truncate">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                  <span className="truncate">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4. FILTERABLE MISSION & OBJECT WATCHLIST TABLE */}
        <div className="aerospace-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-semibold text-xl text-text-primary">
                  Orbital Telemetry & Risk Watchlist
                </span>
                <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle">
                  {filteredObjects.length} Objects Matching
                </span>
              </div>
              <p className="text-xs text-text-muted mt-1">
                Synchronized catalog showing operational satellites, high-risk debris, and conjunction candidates.
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-text-muted absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search object, NORAD, operator..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-surface-elevated/70 border border-border-subtle text-xs text-text-primary placeholder:text-text-muted/60 focus:border-accent-cyan transition-colors"
              />
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-border-subtle/60 text-xs">
            <span className="text-text-muted font-mono text-[11px] flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Filters:
            </span>

            {/* Regime Filter */}
            <div className="flex items-center gap-1 bg-surface-elevated/60 p-1 rounded-lg border border-border-subtle">
              {['All', 'LEO', 'SSO', 'GEO'].map(reg => (
                <button
                  key={reg}
                  onClick={() => setSelectedRegime(reg)}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                    selectedRegime === reg
                      ? 'bg-accent-cyan text-space-black font-semibold'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {reg}
                </button>
              ))}
            </div>

            {/* Risk Filter */}
            <div className="flex items-center gap-1 bg-surface-elevated/60 p-1 rounded-lg border border-border-subtle">
              {['All', 'High', 'Moderate', 'Critical'].map(risk => (
                <button
                  key={risk}
                  onClick={() => setSelectedRisk(risk)}
                  className={`px-2.5 py-1 rounded text-xs font-mono transition-colors ${
                    selectedRisk === risk
                      ? 'bg-accent-cyan text-space-black font-semibold'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                >
                  {risk}
                </button>
              ))}
            </div>

            {/* Type Filter */}
            <select
              value={selectedType}
              onChange={e => setSelectedType(e.target.value)}
              className="bg-surface-elevated border border-border-subtle text-text-primary text-xs rounded-lg px-2.5 py-1.5 focus:border-accent-cyan font-mono"
            >
              <option value="All">All Object Types</option>
              <option value="Active Satellite">Active Satellite</option>
              <option value="Debris Fragment">Debris Fragment</option>
              <option value="Rocket Body">Rocket Body</option>
              <option value="High-Risk Watch">High-Risk Watch</option>
            </select>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left font-mono text-xs border-collapse">
              <thead>
                <tr className="border-b border-border-subtle bg-surface-elevated/30 text-text-muted uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-3">Object Name / NORAD</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Regime</th>
                  <th className="py-3 px-3">Altitude</th>
                  <th className="py-3 px-3">Collision Pc</th>
                  <th className="py-3 px-3">Disposal Status</th>
                  <th className="py-3 px-3">Rating</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/40">
                {filteredObjects.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-text-muted font-sans">
                      No orbital objects matched your filter query.
                    </td>
                  </tr>
                ) : (
                  filteredObjects.map(obj => {
                    const isCritical = obj.sustainabilityRating === 'Critical';
                    const isHigh = obj.sustainabilityRating === 'High';
                    return (
                      <tr key={obj.id} className="hover:bg-surface-elevated/40 transition-colors group">
                        <td className="py-3 px-3">
                          <div className="font-semibold text-text-primary">{obj.name}</div>
                          <div className="text-[10px] text-text-muted">NORAD #{obj.noradId} • {obj.operator}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`telemetry-badge ${
                            obj.type === 'Active Satellite' ? 'bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30' :
                            obj.type === 'Rocket Body' ? 'bg-status-warning/10 text-status-warning border-status-warning/30' :
                            'bg-status-danger/10 text-status-danger border-status-danger/30'
                          }`}>
                            {obj.type}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-accent-info-blue font-bold">{obj.regime}</td>
                        <td className="py-3 px-3">{obj.altitude} km</td>
                        <td className="py-3 px-3">
                          <span className={obj.collisionProbability > 1e-4 ? 'text-status-danger font-bold' : 'text-text-muted'}>
                            {obj.collisionProbabilityStr}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-[11px] text-text-muted">{obj.disposalStatus}</td>
                        <td className="py-3 px-3">
                          <span className={`telemetry-badge ${
                            isHigh ? 'bg-status-success/15 text-status-success border-status-success/40' :
                            isCritical ? 'bg-status-danger/15 text-status-danger border-status-danger/40' :
                            'bg-status-warning/15 text-status-warning border-status-warning/40'
                          }`}>
                            {obj.sustainabilityRating}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            onClick={() => onNavigate('orbital-monitor', obj.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-surface-elevated hover:bg-border-active/40 text-accent-cyan text-[11px] border border-border-subtle transition-colors"
                          >
                            <Eye className="w-3 h-3" />
                            <span>Track 3D</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Fallback (Below 768px) */}
          <div className="md:hidden space-y-3">
            {filteredObjects.length === 0 ? (
              <div className="p-6 text-center text-text-muted text-xs">
                No orbital objects matched your filter query.
              </div>
            ) : (
              filteredObjects.map(obj => (
                <div key={obj.id} className="p-4 rounded-lg bg-surface-elevated/50 border border-border-subtle space-y-2 font-mono text-xs">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-semibold text-text-primary text-sm font-heading">{obj.name}</div>
                      <div className="text-[10px] text-text-muted">NORAD #{obj.noradId} • {obj.operator}</div>
                    </div>
                    <span className={`telemetry-badge text-[10px] ${
                      obj.sustainabilityRating === 'High' ? 'bg-status-success/15 text-status-success border-status-success/30' :
                      obj.sustainabilityRating === 'Critical' ? 'bg-status-danger/15 text-status-danger border-status-danger/30' :
                      'bg-status-warning/15 text-status-warning border-status-warning/30'
                    }`}>
                      {obj.sustainabilityRating}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-border-subtle">
                    <div><span className="text-text-muted">Regime:</span> {obj.regime} ({obj.altitude} km)</div>
                    <div><span className="text-text-muted">Type:</span> {obj.type}</div>
                    <div><span className="text-text-muted">Collision Pc:</span> {obj.collisionProbabilityStr}</div>
                    <div><span className="text-text-muted">Disposal:</span> {obj.disposalStatus}</div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => onNavigate('orbital-monitor', obj.id)}
                      className="w-full py-2 rounded bg-surface-elevated hover:bg-border-active/40 text-accent-cyan text-xs border border-border-subtle flex items-center justify-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect On 3D Globe</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
