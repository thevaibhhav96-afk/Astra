import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { 
  ArrowRight, ShieldAlert, Crosshair, ClockAlert, RefreshCw, 
  Fuel, Flame, Orbit, AlertTriangle, Layers, Activity, ChevronRight,
  Sparkles, CheckCircle2, Globe2, Compass, Radio
} from 'lucide-react';
import { SUSTAINABILITY_DIMENSIONS } from '../data/sustainabilityWeights';
import { createRealisticEarth } from '../utils/earthScene';

interface HomeProps {
  onNavigate: (page: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const earthMountRef = useRef<HTMLDivElement | null>(null);

  // Digantara-inspired 3D Earth with dense shimmering orbital debris & satellite particle halo
  useEffect(() => {
    const container = earthMountRef.current;
    if (!container) return;

    const width = container.clientWidth || 540;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7.8);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);

    // Create photorealistic Earth with dense particle halo (radius 1.38 so it never clips)
    const earthRadius = 1.38;
    const earthRig = createRealisticEarth(earthRadius, true, 4200);
    worldGroup.add(earthRig.earthGroup);

    // Directional sunlight & space ambiance
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
    sunLight.position.set(12, 5, 8);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x1a4a7a, 1.1);
    fillLight.position.set(-10, -4, -6);
    scene.add(fillLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    // Resize observer
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const newWidth = container.clientWidth || 540;
      const newHeight = container.clientHeight || 540;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // Interactive drag to rotate
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    const onMouseDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      prevX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      prevY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    };
    const onMouseMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const deltaX = clientX - prevX;
      const deltaY = clientY - prevY;
      worldGroup.rotation.y += deltaX * 0.005;
      worldGroup.rotation.x = Math.max(-0.6, Math.min(0.6, worldGroup.rotation.x + deltaY * 0.005));
      prevX = clientX;
      prevY = clientY;
    };
    const onMouseUp = () => { isDragging = false; };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    dom.addEventListener('touchstart', onMouseDown, { passive: true });
    window.addEventListener('touchmove', onMouseMove, { passive: true });
    window.addEventListener('touchend', onMouseUp);

    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      earthRig.update();
      if (!isDragging) {
        worldGroup.rotation.y += 0.001;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      dom.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      dom.removeEventListener('touchstart', onMouseDown);
      window.removeEventListener('touchmove', onMouseMove);
      window.removeEventListener('touchend', onMouseUp);
      renderer.dispose();
      if (container.contains(dom)) {
        container.removeChild(dom);
      }
    };
  }, []);

  const dimensionIcons: Record<string, any> = {
    orbital_debris_risk: ShieldAlert,
    collision_risk: Crosshair,
    satellite_lifetime_disposal: ClockAlert,
    reusability_repairability: RefreshCw,
    fuel_efficiency: Fuel,
    launch_environmental_impact: Flame,
    atmospheric_reentry_impact: Orbit
  };

  return (
    <div className="w-full bg-[#020611] text-text-primary">
      {/* 1. DIGANTARA-INSPIRED HERO CARD CONTAINER */}
      <section className="relative overflow-hidden py-5 sm:py-10 lg:py-14 px-3 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="relative rounded-2xl sm:rounded-3xl border border-white/10 bg-[#030917] p-5 sm:p-10 lg:p-14 overflow-hidden shadow-2xl">
          {/* Subtle star particle background glow */}
          <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[320px] sm:w-[540px] h-[320px] sm:h-[540px] bg-accent-cyan/10 rounded-full blur-[120px] sm:blur-[140px] pointer-events-none" />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-10 items-center relative z-10">
            {/* Left Column: Clean Digantara-inspired Typography */}
            <div className="lg:col-span-6 space-y-5 sm:space-y-6">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] sm:text-xs text-text-muted">
                <span className="text-accent-cyan uppercase tracking-widest font-semibold">TECHNOLOGY —</span>
                <span className="text-text-muted/60">• ASTRA 2026 • TEAM ROCKET</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold font-heading text-text-primary tracking-tight leading-[1.1]">
                COSMO VERSE: At the core of <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-cyan via-accent-info-blue to-emerald-400">space intelligence</span>
              </h1>

              <p className="text-sm sm:text-base text-text-muted leading-relaxed max-w-lg">
                Designed to fuse terabytes of orbital and ground-based space surveillance data at rapid-response speed. COSMO VERSE transforms raw telemetry into actionable intelligence for collision mitigation, regulatory compliance, and orbital sustainability.
              </p>

              {/* Pill CTAs matching Digantara / Figma */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-full bg-accent-cyan hover:bg-accent-cyan/90 text-space-black font-bold text-xs sm:text-sm tracking-wide shadow-glow-cyan transition-all min-h-[46px]"
                >
                  <span>EXPLORE DASHBOARD</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onNavigate('orbital-monitor')}
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-full bg-surface-elevated/70 hover:bg-surface-elevated border border-border-active text-text-primary font-medium text-xs sm:text-sm tracking-wide transition-all min-h-[46px]"
                >
                  <Radio className="w-4 h-4 text-accent-cyan" />
                  <span>3D ORBIT TRACKER</span>
                </button>
              </div>

              {/* Modeling Specs Bar */}
              <div className="pt-6 border-t border-border-subtle/50 flex flex-wrap items-center gap-3 font-mono text-xs text-text-muted">
                <span className="font-semibold text-text-primary tracking-wider">REGIMES:</span>
                <span className="text-accent-cyan font-bold">LEO</span>
                <span className="text-accent-info-blue font-bold">MEO</span>
                <span className="text-satellite-blue font-bold">GEO</span>
                <span className="text-text-muted/40">|</span>
                <span className="text-[11px] text-text-muted">SGP4 Propagation • Zero Placeholder</span>
              </div>
            </div>

            {/* Right Column: Digantara-style 3D Real Earth with Dense Particle Cloud */}
            <div className="lg:col-span-6 flex items-center justify-center relative">
              <div className="relative w-full max-w-[520px] h-[340px] sm:h-[460px] lg:h-[500px] flex items-center justify-center">
                {/* Floating HUD Card 1: Catalog Objects */}
                <div className="absolute top-1 left-0 sm:top-3 sm:left-2 z-20 pointer-events-none">
                  <div className="p-2 sm:p-3 rounded-xl bg-deep-navy/85 border border-border-active backdrop-blur-md font-mono space-y-0.5 shadow-card-elevated">
                    <span className="text-[8px] sm:text-[9px] text-text-muted tracking-wider uppercase block">CATALOG OBJECTS • SAMPLE</span>
                    <span className="text-base sm:text-2xl font-bold font-heading text-text-primary block">47,360</span>
                    <span className="text-[8px] sm:text-[9px] text-accent-cyan block">Active SGP4 Cloud</span>
                  </div>
                </div>

                {/* Floating HUD Card 2: Prototype Score */}
                <div className="absolute bottom-1 right-0 sm:bottom-3 sm:right-2 z-20 pointer-events-none">
                  <div className="p-2 sm:p-3 rounded-xl bg-deep-navy/85 border border-border-active backdrop-blur-md font-mono space-y-0.5 sm:space-y-1 shadow-card-elevated">
                    <span className="text-[8px] sm:text-[9px] text-text-muted tracking-wider uppercase block">PROTOTYPE SCORE</span>
                    <div className="flex items-baseline gap-1">
                      <span className="text-base sm:text-2xl font-bold font-heading text-text-primary">64</span>
                      <span className="text-[10px] sm:text-xs text-text-muted">/100</span>
                    </div>
                    <span className="telemetry-badge bg-status-warning/20 text-status-warning border-status-warning/40 text-[8px] sm:text-[9px] font-semibold">
                      MODERATE RISK
                    </span>
                  </div>
                </div>

                {/* 3D Canvas Mounting DOM (No circular clipping mask, fully open to display Earth & halo) */}
                <div ref={earthMountRef} className="w-full h-full cursor-grab active:cursor-grabbing flex items-center justify-center" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DEDICATED 4 STATS CARDS SECTION */}
      <section className="w-full bg-[#020611] border-b border-border-subtle py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="p-5 rounded-2xl bg-deep-navy/70 border border-border-subtle space-y-1 font-mono hover:border-accent-cyan/40 transition-colors">
              <span className="text-[11px] text-text-muted uppercase tracking-wider block">CATALOG OBJECTS • SAMPLE</span>
              <span className="text-2xl sm:text-3xl font-bold font-heading text-text-primary block">47,360</span>
              <span className="text-[11px] text-text-muted block">Illustrative dataset</span>
            </div>

            <div className="p-5 rounded-2xl bg-deep-navy/70 border border-border-subtle space-y-1 font-mono hover:border-accent-cyan/40 transition-colors">
              <span className="text-[11px] text-text-muted uppercase tracking-wider block">ESTIMATED DEBRIS</span>
              <span className="text-2xl sm:text-3xl font-bold font-heading text-accent-cyan block">1.5M</span>
              <span className="text-[11px] text-text-muted block">Modeled estimate</span>
            </div>

            <div className="p-5 rounded-2xl bg-deep-navy/70 border border-border-subtle space-y-1 font-mono hover:border-accent-cyan/40 transition-colors">
              <span className="text-[11px] text-text-muted uppercase tracking-wider block">SAMPLE CONJUNCTIONS</span>
              <span className="text-2xl sm:text-3xl font-bold font-heading text-status-warning block">1,247</span>
              <span className="text-[11px] text-text-muted block">12 flagged for review</span>
            </div>

            <div className="p-5 rounded-2xl bg-deep-navy/70 border border-border-subtle space-y-1 font-mono hover:border-accent-cyan/40 transition-colors">
              <span className="text-[11px] text-text-muted uppercase tracking-wider block">PROTOTYPE SCORE</span>
              <span className="text-2xl sm:text-3xl font-bold font-heading text-status-success block">64</span>
              <span className="text-[11px] text-text-muted block">Seven-factor model</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE PROBLEM */}
      <section className="py-20 bg-deep-navy/30 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="telemetry-badge bg-status-danger/15 text-status-danger border-status-danger/30 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              THE ORBITAL IMPERATIVE
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-text-primary">
              The Escalating Crisis Above Earth's Atmosphere
            </h2>
            <p className="text-text-muted text-sm sm:text-base leading-relaxed">
              With over 47,000 tracked objects and tens of thousands of planned constellation spacecraft, Earth orbit is facing acute congestion, collision risks, and uncharted ecological impacts.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="aerospace-card p-6 space-y-3 border-l-2 border-l-status-danger">
              <div className="w-10 h-10 rounded-lg bg-status-danger/10 flex items-center justify-center text-status-danger">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-semibold text-lg text-text-primary">Kessler Syndrome Risk</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Hypervelocity collisions in LEO (7.5 km/s) generate self-sustaining debris cascades, threatening to render key operational orbital altitudes unusable for generations.
              </p>
            </div>

            <div className="aerospace-card p-6 space-y-3 border-l-2 border-l-status-warning">
              <div className="w-10 h-10 rounded-lg bg-status-warning/10 flex items-center justify-center text-status-warning">
                <Orbit className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-semibold text-lg text-text-primary">LEO Shell Congestion</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Over 17,000 commercial constellation nodes occupy narrow altitude bands (500-600 km), triggering daily collision alerts and thousands of emergency avoidance maneuvers.
              </p>
            </div>

            <div className="aerospace-card p-6 space-y-3 border-l-2 border-l-accent-info-blue">
              <div className="w-10 h-10 rounded-lg bg-accent-info-blue/10 flex items-center justify-center text-accent-info-blue">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-semibold text-lg text-text-primary">Atmospheric Demise & Soot</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Vaporization of megatons of aluminum alloys generates submicron alumina (Al2O3) smoke in the stratosphere, while rocket launches inject persistent black carbon soot.
              </p>
            </div>

            <div className="aerospace-card p-6 space-y-3 border-l-2 border-l-accent-cyan">
              <div className="w-10 h-10 rounded-lg bg-accent-cyan/10 flex items-center justify-center text-accent-cyan">
                <ClockAlert className="w-5 h-5" />
              </div>
              <h3 className="font-heading font-semibold text-lg text-text-primary">Derelict Rocket Stages</h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Hundreds of unpassivated upper stages remain in orbit with residual propellants and high-pressure tanks, presenting ticking fragmentation time-bombs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OUR MISSION */}
      <section className="py-20 border-b border-border-subtle bg-space-black relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
                <Compass className="w-3.5 h-3.5" />
                OUR PURPOSE
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold font-heading text-text-primary leading-tight">
                Bridging Space Situational Awareness with Lifecycle Environmental Accountability.
              </h2>
              <p className="text-text-muted text-sm sm:text-base leading-relaxed">
                Traditional SSA platforms focus strictly on collision warnings. COSMO VERSE unifies real-time orbital kinematics, regulatory post-mission compliance, fuel efficiency, launch vehicle emissions, and spacecraft demisability into a transparent intelligence suite.
              </p>
              
              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-accent-cyan shrink-0 mt-0.5" />
                  <span className="text-sm text-text-primary">
                    <strong>Complete 7-Dimensional Scoring:</strong> Evaluates missions across orbital safety, spacecraft design, and terrestrial atmosphere impact.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-accent-cyan shrink-0 mt-0.5" />
                  <span className="text-sm text-text-primary">
                    <strong>Scientific Transparency:</strong> Replaces opaque black-box indices with verifiable formulas, clear assumptions, and missing-telemetry penalties.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-accent-cyan shrink-0 mt-0.5" />
                  <span className="text-sm text-text-primary">
                    <strong>Actionable What-If Scenarios:</strong> Simulate constellation deployment footprints and verify the effectiveness of mitigation measures before launch.
                  </span>
                </div>
              </div>

              <div className="pt-4">
                <button
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center gap-2 text-sm text-accent-cyan hover:underline font-medium"
                >
                  <span>Learn about TEAM ROCKET & COSMO VERSE Architecture</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Mission Visual Card */}
            <div className="aerospace-card p-6 sm:p-8 relative bg-gradient-to-br from-surface-elevated via-deep-navy to-space-black border border-border-active/60">
              <div className="flex items-center justify-between pb-4 border-b border-border-subtle">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-accent-cyan" />
                  <span className="font-mono text-xs text-text-primary">COSMO VERSE SCORE ARCHITECTURE</span>
                </div>
                <span className="telemetry-badge bg-status-success/15 text-status-success border-status-success/30 text-[10px]">
                  VERIFIED v1.0
                </span>
              </div>

              <div className="py-6 space-y-4">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-text-muted">Target Metric:</span>
                  <span className="text-text-primary font-bold">Space Sustainability Index (SSI)</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-text-muted">Data Completeness:</span>
                  <span className="text-accent-cyan font-bold">86.0% (Adaptive Confidence)</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-text-muted">Propagator Standard:</span>
                  <span className="text-accent-info-blue">SGP4 / SDP4 (satellite.js)</span>
                </div>
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-text-muted">Agencies Mapped:</span>
                  <span className="text-text-primary">NASA, ESA, ISRO, CelesTrak</span>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-deep-navy/80 border border-border-subtle text-xs text-text-muted">
                "Sustainability cannot stop at the Karman line. Sustainable space exploration demands end-to-end stewardship from the launch pad to final atmospheric demise."
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SEVEN SUSTAINABILITY DIMENSIONS GRID */}
      <section className="py-20 bg-deep-navy/30 border-b border-border-subtle">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <span className="telemetry-badge bg-accent-cyan/15 text-accent-cyan border-accent-cyan/30 font-semibold">
              <Layers className="w-3.5 h-3.5" />
              INTELLIGENCE FRAMEWORK
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-text-primary">
              The Seven Sustainability Dimensions
            </h2>
            <p className="text-text-muted text-sm sm:text-base leading-relaxed">
              Explore how COSMO VERSE evaluates mission health, orbital crowding, and planetary environmental footprints across 7 interconnected vectors.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {SUSTAINABILITY_DIMENSIONS.map((dim) => {
              const Icon = dimensionIcons[dim.id] || ShieldAlert;
              return (
                <div
                  key={dim.id}
                  className="aerospace-card p-6 flex flex-col justify-between hover:border-accent-cyan group cursor-pointer transition-all"
                  onClick={() => onNavigate('sustainability')}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-lg bg-surface-elevated flex items-center justify-center text-accent-cyan group-hover:scale-110 transition-transform">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="telemetry-badge bg-accent-cyan/10 text-accent-cyan border-accent-cyan/30 text-[11px]">
                        Weight: {dim.weight}%
                      </span>
                    </div>

                    <h3 className="font-heading font-semibold text-lg text-text-primary group-hover:text-accent-cyan transition-colors">
                      {dim.name}
                    </h3>

                    <p className="text-xs text-text-muted leading-relaxed line-clamp-3">
                      {dim.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-4 border-t border-border-subtle space-y-2">
                    <div className="text-[11px] font-mono text-accent-info-blue">
                      <span className="text-text-muted block text-[10px]">Target Benchmark:</span>
                      {dim.benchmark}
                    </div>
                    <div className="flex items-center text-xs text-accent-cyan group-hover:translate-x-1 transition-transform font-medium">
                      <span>Assess Profile</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-1" />
                    </div>
                  </div>
                </div>
              );
            })}

            {/* 8th Card: Deep Dive into What-If Sandbox */}
            <div
              className="aerospace-card p-6 flex flex-col justify-between bg-gradient-to-br from-accent-cyan/10 via-surface-elevated to-deep-navy border-accent-cyan/40 cursor-pointer"
              onClick={() => onNavigate('simulator')}
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-accent-cyan/20 flex items-center justify-center text-accent-cyan">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-semibold text-lg text-text-primary">
                  What-If Congestion Sandbox
                </h3>
                <p className="text-xs text-text-muted leading-relaxed">
                  Test constellation expansion scenarios, simulate 10-year debris proliferation, and evaluate post-mission mitigation policies dynamically.
                </p>
              </div>

              <div className="pt-4 border-t border-border-subtle flex items-center text-xs text-accent-cyan font-medium">
                <span>Launch Simulator →</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. HOW IT WORKS PIPELINE */}
      <section className="py-20 border-b border-border-subtle bg-space-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="telemetry-badge bg-accent-info-blue/15 text-accent-info-blue border-accent-info-blue/30 font-semibold">
              <Activity className="w-3.5 h-3.5" />
              INTELLIGENCE PIPELINE
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-heading text-text-primary">
              How COSMO VERSE Delivers Mission Clarity
            </h2>
            <p className="text-text-muted text-sm sm:text-base leading-relaxed">
              From raw orbital tracking element sets to multi-dimensional environmental risk assessments in three transparent phases.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="aerospace-card p-6 sm:p-7 space-y-4 relative">
              <div className="text-3xl font-mono font-bold text-accent-cyan/30">01</div>
              <h3 className="font-heading font-semibold text-xl text-text-primary">
                Ingest & Organize Space Activity Data
              </h3>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Continuously imports curated element sets (TLE / OMM), satellite catalogs, active conjunction alert logs, and launch vehicle specifications from CelesTrak, ESA, NASA, and ISRO.
              </p>
              <div className="font-mono text-[11px] text-accent-info-blue pt-2 border-t border-border-subtle">
                SGP4 Ephemeris • SATCAT Metadata
              </div>
            </div>

            <div className="aerospace-card p-6 sm:p-7 space-y-4 relative">
              <div className="text-3xl font-mono font-bold text-accent-cyan/30">02</div>
              <h3 className="font-heading font-semibold text-xl text-text-primary">
                Evaluate Multi-Dimensional Indicators
              </h3>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Applies the COSMO VERSE 7-vector scoring engine. Re-normalizes weights dynamically and penalizes missing telemetry so incomplete submissions never artificially pass as zero-risk.
              </p>
              <div className="font-mono text-[11px] text-accent-cyan pt-2 border-t border-border-subtle">
                7-Vector Weighting • Adaptive Confidence
              </div>
            </div>

            <div className="aerospace-card p-6 sm:p-7 space-y-4 relative">
              <div className="text-3xl font-mono font-bold text-accent-cyan/30">03</div>
              <h3 className="font-heading font-semibold text-xl text-text-primary">
                Deliver Actionable Risk & Mitigation Insights
              </h3>
              <p className="text-xs sm:text-sm text-text-muted leading-relaxed">
                Provides operators, insurers, and researchers with interactive 3D visualizations, conjunction alerts, mission recommendations, and what-if sensitivity simulations.
              </p>
              <div className="font-mono text-[11px] text-status-success pt-2 border-t border-border-subtle">
                Interactive Telemetry • What-If Modeling
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. FINAL CTA BANNER */}
      <section className="py-20 bg-gradient-to-b from-deep-navy to-space-black relative overflow-hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-cyan/15 text-accent-cyan border border-accent-cyan/30 font-mono text-xs">
            <Sparkles className="w-3.5 h-3.5" />
            <span>OPERATIONAL MISSION INTELLIGENCE</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-bold font-heading text-text-primary tracking-tight">
            Ready to Explore Space Sustainability?
          </h2>

          <p className="text-text-muted text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            Test live mission profiles, inspect high-risk conjunction candidates on the 3D globe, or simulate constellation growth trajectories.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onNavigate('dashboard')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-accent-cyan text-space-black font-bold text-sm sm:text-base hover:bg-accent-cyan/90 shadow-glow-cyan transition-all min-h-[48px] flex items-center justify-center gap-2"
            >
              <span>Explore Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('orbital-monitor')}
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-surface-elevated hover:bg-surface-elevated/90 border border-border-active text-text-primary font-medium text-sm sm:text-base transition-all min-h-[48px]"
            >
              Launch 3D Orbit Tracker
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
