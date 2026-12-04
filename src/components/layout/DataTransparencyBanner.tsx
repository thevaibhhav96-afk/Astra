import React, { useState } from 'react';
import { Info, ExternalLink, X, ShieldAlert } from 'lucide-react';

interface DataTransparencyBannerProps {
  onLearnMore?: () => void;
}

export const DataTransparencyBanner: React.FC<DataTransparencyBannerProps> = ({ onLearnMore }) => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <aside aria-label="Data Transparency and Prototype Notice" className="w-full bg-deep-navy/95 border-b border-accent-cyan/25 px-4 py-2 text-xs font-mono text-text-muted flex items-center justify-between gap-3 backdrop-blur-md relative z-30">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/40 shrink-0 font-semibold">
            <Info className="w-3 h-3 shrink-0" />
            TRANSPARENCY NOTICE
          </span>
          <p className="truncate text-text-primary text-[11px] sm:text-xs">
            <span className="font-semibold text-accent-info-blue">Prototype Scoring Framework v1.0</span>
            <span className="hidden sm:inline"> — Uses curated reference telemetry modeled on public CelesTrak, ESA, and NASA distributions. Not an official regulatory standard.</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#data-sources"
            onClick={onLearnMore}
            className="text-[11px] text-accent-cyan hover:underline flex items-center gap-1 font-sans font-medium"
          >
            <span>Data Lineage</span>
            <ExternalLink className="w-3 h-3" />
          </a>
          <button
            onClick={() => setIsVisible(false)}
            aria-label="Dismiss banner"
            className="p-1 text-text-muted hover:text-text-primary rounded transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
