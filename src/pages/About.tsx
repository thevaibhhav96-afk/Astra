import React from 'react';
import { 
  Rocket, ShieldCheck, Award, Heart, Code2, Cpu, Globe2, 
  ExternalLink, ArrowRight, Sparkles, CheckCircle2, UserCheck 
} from 'lucide-react';

interface AboutProps {
  onNavigate: (page: string) => void;
}

export const About: React.FC<AboutProps> = ({ onNavigate }) => {

  const teamMembers = [
    {
      name: 'Akanksha Verma',
      rollNo: '26BCE10841',
      role: 'Lead Systems Architect & Aerospace UX Specialist',
      focus: 'Architected the 7-dimensional scoring methodology, orbital lifecycle heuristics, and telemetry visualization console.',
      bio: 'Specializing in computer science engineering and user experience design for complex mission-critical systems.'
    },
    {
      name: 'Vaibhav Kumar',
      rollNo: '26BAI10529',
      role: 'Full-Stack Engineer & SGP4 Orbital Algorithms Lead',
      focus: 'Implemented satellite.js SGP4 propagation pipeline, 3D WebGL Earth kinematics, and what-if congestion models.',
      bio: 'Focused on artificial intelligence, algorithmic modeling, and high-performance interactive aerospace applications.'
    }
  ];

  return (
    <div className="w-full pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-12">
        {/* Header */}
        <div className="border-b border-border-subtle pb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
              <Award className="w-3.5 h-3.5" />
              ABOUT COSMO VERSE
            </span>
            <span className="text-xs font-mono text-text-muted">TEAM ROCKET • MISSION IDENTITY</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold font-heading text-text-primary">
            Pioneering Space Sustainability Intelligence
          </h1>
          <p className="text-sm text-text-muted mt-2 max-w-3xl leading-relaxed">
            COSMO VERSE was engineered to establish a transparent, mathematically rigorous framework for orbital safety, satellite end-of-life accountability, and upper-atmosphere ecological protection.
          </p>
        </div>

        {/* Narrative Section: Problem to Solution */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="space-y-4 text-xs sm:text-sm text-text-muted leading-relaxed">
            <h2 className="text-2xl font-bold font-heading text-text-primary">
              The Genesis of COSMO VERSE
            </h2>
            <p>
              Humanity stands on the precipice of a new space age. With tens of thousands of active commercial constellation nodes, mega-rocket stages, and millions of non-trackable debris fragments, low Earth orbit is increasingly precarious.
            </p>
            <p>
              Historically, space situational awareness (SSA) platforms have functioned strictly as tactical collision avoidance systems. They alert operators hours before conjunctions, but fail to incentivize sustainable mission architectures before launch.
            </p>
            <p className="text-text-primary font-medium">
              COSMO VERSE changes the paradigm. By unifying orbital debris metrics with propellant soot emissions, re-entry casualty probabilities, and robotic servicing compatibility, we empower mission planners, insurers, and regulators with actionable sustainability intelligence.
            </p>
          </div>

          <div className="aerospace-card p-6 sm:p-8 bg-gradient-to-br from-surface-elevated via-deep-navy to-space-black border border-border-active space-y-4">
            <h3 className="font-heading font-semibold text-lg text-text-primary flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-accent-cyan" />
              <span>Core Architectural Tenets</span>
            </h3>
            <ul className="space-y-3 text-xs text-text-muted font-mono">
              <li className="flex items-start gap-2">
                <span className="text-accent-cyan">01.</span>
                <span><strong>Zero-Placeholder Reliability:</strong> Every interactive lever, filter, and modal is 100% operational with state validation.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-cyan">02.</span>
                <span><strong>Data Transparency:</strong> Clear demarcation between curated reference telemetry and live API hooks.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-cyan">03.</span>
                <span><strong>Multi-Vector Completeness:</strong> Integrating launch pad to re-entry demise instead of stopping at orbit insertion.</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Prototype Methodology & Scientific Honesty Commitment */}
        <div className="aerospace-card p-6 sm:p-8 space-y-4 border-l-4 border-l-accent-cyan bg-deep-navy/40">
          <div className="flex items-center gap-2">
            <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 text-xs">
              SCIENTIFIC HONESTY
            </span>
            <h3 className="font-heading font-semibold text-xl text-text-primary">
              Our Methodology & Transparency Commitment
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-text-muted leading-relaxed max-w-4xl">
            In aerospace modeling, opacity is dangerous. COSMO VERSE explicitly avoids uncalibrated "black box" scores. Our 7-dimension weights reflect empirical guidance from the <strong>Inter-Agency Space Debris Coordination Committee (IADC)</strong>, the <strong>FCC 5-Year De-orbit Directive</strong>, and published atmospheric chemistry literature.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 font-mono text-xs">
            <div className="p-3 rounded-lg bg-surface-elevated/70 border border-border-subtle">
              <span className="text-text-muted block text-[10px]">Missing Data Handling:</span>
              <span className="text-accent-cyan font-bold">Dynamic Weight Redistribution with Confidence Penalties</span>
            </div>
            <div className="p-3 rounded-lg bg-surface-elevated/70 border border-border-subtle">
              <span className="text-text-muted block text-[10px]">Propagation Basis:</span>
              <span className="text-accent-info-blue font-bold">SGP4 / SDP4 General Perturbations (satellite.js)</span>
            </div>
            <div className="p-3 rounded-lg bg-surface-elevated/70 border border-border-subtle">
              <span className="text-text-muted block text-[10px]">Data Lineage:</span>
              <span className="text-status-success font-bold">CelesTrak, NASA ODPO, ESA DISCOS, ISRO IS4OM</span>
            </div>
          </div>
        </div>

        {/* TEAM SECTION — TEAM ROCKET */}
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
              <Rocket className="w-3.5 h-3.5" />
              THE BUILDERS
            </span>
            <h2 className="text-3xl font-bold font-heading text-text-primary">
              Developed by TEAM ROCKET
            </h2>
            <p className="text-xs sm:text-sm text-text-muted">
              Engineered with passion for sustainable aerospace exploration and environmental integrity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {teamMembers.map(member => (
              <div
                key={member.rollNo}
                className="aerospace-card p-6 sm:p-7 space-y-4 border-t-2 border-t-accent-cyan flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-heading font-bold text-xl text-text-primary">
                        {member.name}
                      </h3>
                      <div className="text-xs font-mono text-accent-cyan mt-0.5">
                        Registration ID: <span className="font-bold">{member.rollNo}</span>
                      </div>
                    </div>
                    <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                      TEAM ROCKET
                    </span>
                  </div>

                  <div className="text-xs font-medium text-text-primary font-mono">
                    {member.role}
                  </div>

                  <p className="text-xs text-text-muted leading-relaxed">
                    {member.focus}
                  </p>
                </div>

                <div className="pt-3 border-t border-border-subtle text-[11px] text-text-muted italic">
                  {member.bio}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Direct CTA */}
        <div className="p-8 rounded-xl bg-gradient-to-r from-deep-navy via-surface-elevated to-deep-navy border border-border-active/60 text-center space-y-4">
          <h3 className="text-2xl font-bold font-heading text-text-primary">
            Explore the Platform or Discuss Sustainable SSA
          </h3>
          <p className="text-xs sm:text-sm text-text-muted max-w-xl mx-auto">
            Launch the live mission dashboard, inspect orbital debris candidates, or book an interactive demo session with Team Rocket.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-gradient-to-r from-accent-cyan to-satellite-blue text-space-black font-semibold text-sm hover:opacity-95 shadow-glow-cyan transition-all"
            >
              Launch Dashboard
            </button>
            <button
              onClick={() => onNavigate('orbital-monitor')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-lg bg-surface-elevated hover:bg-surface-elevated/80 border border-border-subtle text-text-primary text-sm font-medium transition-colors"
            >
              Launch 3D Orbit Tracker
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
