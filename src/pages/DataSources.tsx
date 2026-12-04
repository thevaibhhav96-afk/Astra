import React from 'react';
import { 
  Database, ExternalLink, ShieldCheck, CheckCircle2, 
  Info, Sparkles, Globe2, Activity 
} from 'lucide-react';
import { DATA_SOURCES_CATALOG } from '../data/dataSourcesCatalog';

interface DataSourcesProps {
  onNavigate: (page: string) => void;
}

export const DataSources: React.FC<DataSourcesProps> = ({ onNavigate }) => {

  return (
    <div className="w-full pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border-subtle pb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
                <Database className="w-3.5 h-3.5" />
                DATA TRANSPARENCY & LINEAGE
              </span>
              <span className="text-xs font-mono text-text-muted">AUTHORITATIVE SPACE AGENCIES</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold font-heading text-text-primary">
              Data Lineage & Integration Registry
            </h1>
            <p className="text-xs sm:text-sm text-text-muted mt-1 max-w-3xl">
              Transparent catalog of international space agencies, orbital ephemeris sources, atmospheric models, and API interfaces utilized across COSMO VERSE.
            </p>
          </div>

          <button
            onClick={() => onNavigate('dashboard')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border-active text-accent-cyan text-xs sm:text-sm font-medium transition-colors self-start md:self-center"
          >
            <span>Telemetry Dashboard →</span>
          </button>
        </div>

        {/* Integration Status Legend Card */}
        <div className="p-4 rounded-xl bg-surface-elevated/40 border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-status-success animate-pulse" />
            <span className="text-text-primary font-semibold">
              Integration Architecture Status:
            </span>
            <span className="telemetry-badge bg-status-success/15 text-status-success border-status-success/30 text-[11px]">
              Reference Schema / Demo Sample Loaded — Live API Ready
            </span>
          </div>
          <div className="text-text-muted text-[11px]">
            Strict separation maintained between verified demo samples and live production network hooks.
          </div>
        </div>

        {/* Data Source Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DATA_SOURCES_CATALOG.map(source => (
            <div
              key={source.id}
              className="aerospace-card p-6 flex flex-col justify-between space-y-5 border-t-2 border-t-accent-cyan"
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-heading font-bold text-lg text-text-primary">
                      {source.name}
                    </h3>
                    <div className="text-xs font-mono text-accent-info-blue mt-0.5">
                      {source.organization}
                    </div>
                  </div>
                  <a
                    href={source.docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded-lg bg-surface-elevated hover:bg-border-active/40 text-text-muted hover:text-accent-cyan transition-colors"
                    title="Open Official Documentation"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                {/* Domain & Badge */}
                <div className="space-y-2">
                  <div className="text-xs text-text-muted font-mono">
                    <span className="text-text-primary font-semibold">Data Domain:</span> {source.domain}
                  </div>
                  <span className="telemetry-badge bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30 text-[10px]">
                    {source.statusBadge}
                  </span>
                </div>

                {/* Description */}
                <p className="text-xs text-text-muted leading-relaxed">
                  {source.description}
                </p>

                {/* Parameters Provided */}
                <div className="pt-2">
                  <span className="text-[11px] font-mono text-text-muted uppercase tracking-wider block mb-1.5">
                    Parameters Ingested & Mapped:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {source.parametersProvided.map(param => (
                      <span
                        key={param}
                        className="px-2 py-0.5 rounded bg-deep-navy border border-border-subtle text-[11px] font-mono text-text-primary"
                      >
                        {param}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scientific Honesty Box */}
              <div className="pt-4 border-t border-border-subtle space-y-2 font-mono text-[11px]">
                <div className="flex items-center justify-between text-text-muted">
                  <span>Update Cadence:</span>
                  <span className="text-text-primary">{source.updateCadence}</span>
                </div>
                <div className="p-3 rounded-lg bg-deep-navy/90 border border-border-subtle text-text-muted">
                  <strong className="text-accent-cyan block mb-0.5">COSMO VERSE Implementation Note:</strong>
                  {source.scientificHonestyNotes}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* API Architecture Hook Ready Card */}
        <div className="aerospace-card p-6 sm:p-8 bg-gradient-to-br from-surface-elevated via-deep-navy to-space-black border border-border-active space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent-cyan" />
            <h3 className="font-heading font-semibold text-xl text-text-primary">
              Live API Gateway Integration Schema
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed max-w-3xl">
            In production environments, COSMO VERSE can connect directly to CelesTrak GP/OMM streaming endpoints, Space-Track REST APIs with authenticated credentials, and proprietary commercial sensor networks (radar & optical SSA).
          </p>

          <pre className="p-4 rounded-lg bg-space-black border border-border-subtle text-xs font-mono text-accent-cyan overflow-x-auto leading-relaxed">
{`// COSMO VERSE Enterprise Telemetry Ingestion Hook Example
import { PropagateSGP4, EvaluateConjunctionWatchlist } from '@cosmo-verse/ssa-core';

export async function syncLiveOrbitalFeed(catalogId: number) {
  const omm = await fetch(\`https://celestrak.org/NORAD/elements/gp.php?CATNR=\${catalogId}&FORMAT=JSON\`);
  const ephemeris = await omm.json();
  const kinematics = PropagateSGP4(ephemeris);
  return EvaluateConjunctionWatchlist(kinematics);
}`}
          </pre>
        </div>
      </div>
    </div>
  );
};
