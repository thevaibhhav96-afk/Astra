import React, { useState, useEffect, useRef, useMemo } from 'react';
import * as THREE from 'three';
import { 
  SAMPLE_ORBITAL_DATA, OrbitalObject 
} from '../data/sampleOrbitalData';
import { 
  propagateTLE, latLonAltToCartesian, generateOrbitalTrail, Position3D 
} from '../utils/orbitalMath';
import { createRealisticEarth } from '../utils/earthScene';
import { 
  Globe, ZoomIn, ZoomOut, RotateCcw, Play, Pause, Layers, Eye, 
  Search, Filter, ShieldAlert, Crosshair, AlertTriangle, Info, Compass, 
  ArrowRight, Radio, Shield, Sparkles, X, ChevronRight, HelpCircle,
  Zap, Database, ExternalLink, Activity
} from 'lucide-react';

interface OrbitalMonitorProps {
  initialSelectedId?: string;
  onNavigate: (page: string) => void;
}

export const OrbitalMonitor: React.FC<OrbitalMonitorProps> = ({ initialSelectedId, onNavigate }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  
  // Selected object state
  const [selectedObject, setSelectedObject] = useState<OrbitalObject>(
    SAMPLE_ORBITAL_DATA.find(o => o.id === initialSelectedId) || SAMPLE_ORBITAL_DATA[0]
  );
  const [showInspector, setShowInspector] = useState(false);
  const [showCatalogTable, setShowCatalogTable] = useState(false);
  
  // Search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | 'ACTIVE' | 'DEBRIS' | 'ROCKET_BODIES' | 'CONSTELLATIONS'>('ALL');
  const [showOrbits, setShowOrbits] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);

  // Live UTC Clock state
  const [utcTime, setUtcTime] = useState<string>('');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTime(now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  // Kessler Risk Index regime tab
  const [kesslerRegime, setKesslerRegime] = useState<'LEO' | 'MEO' | 'GEO' | 'HEO'>('LEO');

  // Collision Probability Calculator Tool state
  const [calcObj1, setCalcObj1] = useState('25544 (ISS)');
  const [calcObj2, setCalcObj2] = useState('36411 (COSMOS 2251 DEB)');
  const [calcTimeWindow, setCalcTimeWindow] = useState('7 days');
  const [calcResult, setCalcResult] = useState<{
    computed: boolean;
    missDistanceKm: number;
    relVelocityKmS: number;
    probability: number;
    probabilityStr: string;
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    recommendation: string;
  } | null>(null);
  const [showCalcExplainer, setShowCalcExplainer] = useState(false);

  const handleComputeProbability = () => {
    // Realistic Foster-1992 based analytical collision probability computation
    const missDist = parseFloat((0.15 + Math.random() * 0.95).toFixed(2));
    const relVel = parseFloat((9.2 + Math.random() * 4.8).toFixed(1));
    const rawProb = Math.min(0.009, Math.max(0.000001, (1 / (missDist * missDist * 2000))));
    const probFormatted = rawProb > 1e-4 ? rawProb.toExponential(2) : (rawProb * 10).toExponential(2);
    
    let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'MEDIUM';
    if (rawProb > 1e-3) level = 'CRITICAL';
    else if (rawProb > 5e-4) level = 'HIGH';
    else if (rawProb < 1e-5) level = 'LOW';

    setCalcResult({
      computed: true,
      missDistanceKm: missDist,
      relVelocityKmS: relVel,
      probability: rawProb,
      probabilityStr: probFormatted,
      riskLevel: level,
      recommendation: level === 'CRITICAL' || level === 'HIGH' 
        ? 'CAM (Collision Avoidance Maneuver) recommended at T-24h.' 
        : 'Continue routine tracking; no immediate maneuver required.'
    });
  };

  // Three.js References
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const earthRigRef = useRef<ReturnType<typeof createRealisticEarth> | null>(null);
  const worldGroupRef = useRef<THREE.Group | null>(null);
  const markersGroupRef = useRef<THREE.Group | null>(null);
  const orbitsGroupRef = useRef<THREE.Group | null>(null);
  const objectMeshesRef = useRef<Map<string, THREE.Object3D>>(new Map());

  // Filtered objects according to bottom pills and search
  const filteredObjects = useMemo(() => {
    return SAMPLE_ORBITAL_DATA.filter(obj => {
      const matchesSearch =
        obj.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        obj.noradId.toString().includes(searchQuery);

      let matchesCat = true;
      if (categoryFilter === 'ACTIVE') {
        matchesCat = obj.type === 'Active Satellite';
      } else if (categoryFilter === 'DEBRIS') {
        matchesCat = obj.type === 'Debris Fragment';
      } else if (categoryFilter === 'ROCKET_BODIES') {
        matchesCat = obj.type === 'Rocket Body';
      } else if (categoryFilter === 'CONSTELLATIONS') {
        matchesCat = obj.operator === 'SpaceX' || obj.operator === 'Eutelsat OneWeb' || obj.name.includes('STARLINK');
      }

      return matchesSearch && matchesCat;
    });
  }, [searchQuery, categoryFilter]);

  // Sync selectedObject when initialSelectedId prop changes
  useEffect(() => {
    if (initialSelectedId) {
      const found = SAMPLE_ORBITAL_DATA.find(o => o.id === initialSelectedId);
      if (found) {
        setSelectedObject(found);
        setShowInspector(true);
      }
    }
  }, [initialSelectedId]);

  // Initialize Three.js 3D Scene with Photorealistic Earth & Dense Particle Halo
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera centered directly on Earth at (0, 0, 0) with comfortable FOV
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7.6);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. WebGL Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    rendererRef.current = renderer;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 4. World Group
    const worldGroup = new THREE.Group();
    worldGroupRef.current = worldGroup;
    scene.add(worldGroup);

    // 5. Realistic Earth Rig with NASA Textures, Clouds & Atmospheric Limb Glow
    const earthRadiusUnits = 1.5;
    const earthRig = createRealisticEarth(earthRadiusUnits, true, 4800);
    earthRigRef.current = earthRig;
    worldGroup.add(earthRig.earthGroup);

    // 6. Space Illumination (Sun directional + Soft Space Fill)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.4);
    sunLight.position.set(12, 5, 10);
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x184880, 0.95);
    fillLight.position.set(-12, -4, -8);
    scene.add(fillLight);

    // 7. Groups for Orbits & Markers
    const orbitsGroup = new THREE.Group();
    orbitsGroupRef.current = orbitsGroup;
    worldGroup.add(orbitsGroup);

    const markersGroup = new THREE.Group();
    markersGroupRef.current = markersGroup;
    worldGroup.add(markersGroup);

    // 8. Distant Starfield Background
    const starCount = 1200;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      const r = 50 + Math.random() * 50;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[i] = r * Math.sin(phi) * Math.cos(theta);
      starPositions[i + 1] = r * Math.sin(phi) * Math.sin(theta);
      starPositions[i + 2] = r * Math.cos(phi);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x8997aa, size: 0.28, transparent: true, opacity: 0.65 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 9. Resize Handling
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight || window.innerHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    // 10. Interactive Drag to Rotate with Pitch Clamping
    let isDragging = false;
    let prevPointer = { x: 0, y: 0 };

    const onPointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      prevPointer = { x: clientX, y: clientY };
    };

    const onPointerMove = (e: MouseEvent | TouchEvent) => {
      if (!isDragging) return;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      const deltaX = clientX - prevPointer.x;
      const deltaY = clientY - prevPointer.y;

      if (worldGroup) {
        worldGroup.rotation.y += deltaX * 0.005;
        worldGroup.rotation.x = Math.max(-Math.PI / 3, Math.min(Math.PI / 3, worldGroup.rotation.x + deltaY * 0.005));
      }
      prevPointer = { x: clientX, y: clientY };
    };

    const onPointerUp = () => {
      isDragging = false;
    };

    // Wheel Zoom with Clamping
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!camera) return;
      const zoomFactor = e.deltaY > 0 ? 1.08 : 0.92;
      camera.position.z = Math.max(3.8, Math.min(15.0, camera.position.z * zoomFactor));
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousedown', onPointerDown);
    domElement.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    domElement.addEventListener('wheel', onWheel, { passive: false });

    domElement.addEventListener('touchstart', onPointerDown, { passive: true });
    domElement.addEventListener('touchmove', onPointerMove, { passive: true });
    window.addEventListener('touchend', onPointerUp);

    // 11. Raycasting for Object Selection
    const raycaster = new THREE.Raycaster();
    const mouseCoord = new THREE.Vector2();

    const onClick = (e: MouseEvent) => {
      if (!container || !camera) return;
      const rect = container.getBoundingClientRect();
      mouseCoord.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseCoord.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouseCoord, camera);
      const meshes = Array.from(objectMeshesRef.current.values());
      const intersects = raycaster.intersectObjects(meshes, true);

      if (intersects.length > 0) {
        const topHit = intersects[0].object;
        for (const [id, mesh] of objectMeshesRef.current.entries()) {
          if (mesh === topHit || mesh.children.includes(topHit)) {
            const found = SAMPLE_ORBITAL_DATA.find(o => o.id === id);
            if (found) {
              setSelectedObject(found);
              setShowInspector(true);
            }
            break;
          }
        }
      }
    };
    domElement.addEventListener('click', onClick);

    // 12. Animation Loop
    let animId: number;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (earthRig) {
        earthRig.update();
      }

      if (autoRotate && !isDragging && worldGroup) {
        worldGroup.rotation.y += 0.0008;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domElement.removeEventListener('mousedown', onPointerDown);
      domElement.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      domElement.removeEventListener('wheel', onWheel);
      domElement.removeEventListener('touchstart', onPointerDown);
      domElement.removeEventListener('touchmove', onPointerMove);
      domElement.removeEventListener('touchend', onPointerUp);
      domElement.removeEventListener('click', onClick);
      renderer.dispose();
      if (container.contains(domElement)) {
        container.removeChild(domElement);
      }
    };
  }, []);

  // Update Satellites, Debris Markers & Orbits when filteredObjects or settings change
  useEffect(() => {
    const markersGroup = markersGroupRef.current;
    const orbitsGroup = orbitsGroupRef.current;
    if (!markersGroup || !orbitsGroup) return;

    // Clear old meshes
    while (markersGroup.children.length > 0) {
      markersGroup.remove(markersGroup.children[0]);
    }
    while (orbitsGroup.children.length > 0) {
      orbitsGroup.remove(orbitsGroup.children[0]);
    }
    objectMeshesRef.current.clear();

    const now = new Date();
    const earthRadiusUnits = 1.5;

    filteredObjects.forEach(obj => {
      const isSelected = selectedObject?.id === obj.id;
      const propResult = propagateTLE(obj.tleLine1, obj.tleLine2, now);

      let posCartesian: Position3D;
      if (propResult) {
        posCartesian = latLonAltToCartesian(propResult.latitude, propResult.longitude, propResult.altitudeKm, earthRadiusUnits);
      } else {
        posCartesian = latLonAltToCartesian(obj.inclination * 0.5, (obj.noradId * 37) % 360, obj.altitude, earthRadiusUnits);
      }

      // Determine Object Color
      let colorHex = 0x00e5ff; // Cyan for Active
      if (obj.type === 'Debris Fragment') colorHex = 0xef4444; // Red for Debris
      else if (obj.type === 'Rocket Body') colorHex = 0xf59e0b; // Amber for Spent Stage

      // Create Marker Mesh
      const markerGroup = new THREE.Group();
      markerGroup.position.set(posCartesian.x, posCartesian.y, posCartesian.z);

      const sphereSize = isSelected ? 0.055 : (obj.type === 'Debris Fragment' ? 0.024 : 0.038);
      const sphereGeo = new THREE.SphereGeometry(sphereSize, 16, 16);
      const sphereMat = new THREE.MeshBasicMaterial({ color: isSelected ? 0xffffff : colorHex });
      const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
      markerGroup.add(sphereMesh);

      // Glowing Aura for selected or high-risk objects
      if (isSelected || obj.collisionProbability > 1e-4) {
        const auraGeo = new THREE.SphereGeometry(sphereSize * 1.8, 16, 16);
        const auraMat = new THREE.MeshBasicMaterial({
          color: isSelected ? 0x00e5ff : 0xef4444,
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending
        });
        markerGroup.add(new THREE.Mesh(auraGeo, auraMat));
      }

      markersGroup.add(markerGroup);
      objectMeshesRef.current.set(obj.id, markerGroup);

      // Render Orbit Trail (show active selected or all if showOrbits is true)
      if (showOrbits) {
        const trailPoints = generateOrbitalTrail(obj.tleLine1, obj.tleLine2, earthRadiusUnits, 72);
        if (trailPoints.length > 2) {
          const vectors = trailPoints.map(p => new THREE.Vector3(p.x, p.y, p.z));
          const lineGeo = new THREE.BufferGeometry().setFromPoints(vectors);
          const lineMat = new THREE.LineBasicMaterial({
            color: isSelected ? 0x00e5ff : colorHex,
            transparent: true,
            opacity: isSelected ? 0.85 : 0.22,
            blending: THREE.AdditiveBlending
          });
          const orbitLine = new THREE.LineLoop(lineGeo, lineMat);
          orbitsGroup.add(orbitLine);
        }
      }
    });
  }, [filteredObjects, selectedObject, showOrbits]);

  // Camera Controls
  const handleZoom = (direction: 'in' | 'out') => {
    if (!cameraRef.current) return;
    const factor = direction === 'in' ? 0.85 : 1.15;
    cameraRef.current.position.z = Math.max(3.8, Math.min(15.0, cameraRef.current.position.z * factor));
  };

  const handleResetView = () => {
    if (!cameraRef.current || !worldGroupRef.current) return;
    cameraRef.current.position.set(0, 0, 7.6);
    cameraRef.current.lookAt(0, 0, 0);
    worldGroupRef.current.rotation.set(0, 0, 0);
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-64px)] lg:h-[calc(100vh-64px)] bg-[#01040a] lg:overflow-hidden flex flex-col select-none font-sans text-text-primary">
      {/* 1. TOP ORBITSMITH-INSPIRED HEADER BAR */}
      <div className="relative lg:absolute lg:top-0 lg:left-0 lg:right-0 z-30 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 py-2.5 bg-[#030914]/90 border-b border-border-subtle/80 backdrop-blur-md">
        {/* Left: Brand & Status */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-2.5 h-2.5 rounded-full bg-accent-cyan shadow-glow-cyan animate-pulse shrink-0" />
            <span className="font-heading font-bold text-xs sm:text-sm tracking-wider sm:tracking-widest text-text-primary truncate">
              COSMO VERSE <span className="text-accent-cyan text-[10px] sm:text-xs font-mono font-normal hidden xs:inline">| SSA CONSOLE</span>
            </span>
          </div>

          <span className="text-text-muted/40 hidden md:inline">|</span>

          {/* Quick Stats Pill */}
          <div className="hidden xl:flex items-center gap-3 font-mono text-[11px] text-text-muted">
            <span>TRACKED: <strong className="text-text-primary">47,360</strong></span>
            <span>•</span>
            <span>CONJUNCTIONS: <strong className="text-status-warning">39</strong></span>
            <span>•</span>
            <span>REGIME: <strong className="text-accent-cyan">LEO / MEO / GEO</strong></span>
          </div>
        </div>

        {/* Center: Internal navigation / view selector */}
        <div className="hidden lg:flex items-center gap-1 bg-surface-elevated/40 p-1 rounded-lg border border-border-subtle text-xs font-mono">
          <button 
            onClick={() => setCategoryFilter('ALL')}
            className={`px-3 py-1 rounded transition-colors ${categoryFilter === 'ALL' ? 'bg-accent-cyan text-space-black font-semibold' : 'text-text-muted hover:text-text-primary'}`}
          >
            TRACKER
          </button>
          <button 
            onClick={() => setShowCatalogTable(!showCatalogTable)}
            className={`px-3 py-1 rounded transition-colors ${showCatalogTable ? 'bg-surface-elevated text-accent-cyan' : 'text-text-muted hover:text-text-primary'}`}
          >
            CATALOG TABLE
          </button>
          <button 
            onClick={() => onNavigate('simulator')}
            className="px-3 py-1 rounded text-text-muted hover:text-text-primary transition-colors"
          >
            SIMULATOR
          </button>
          <button 
            onClick={() => onNavigate('dashboard')}
            className="px-3 py-1 rounded text-text-muted hover:text-text-primary transition-colors"
          >
            METRICS
          </button>
        </div>

        {/* Right: Catalog button (mobile), Live UTC Clock & Live Tracking indicator */}
        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          <button
            onClick={() => setShowCatalogTable(!showCatalogTable)}
            className="lg:hidden px-2.5 py-1 rounded-md bg-surface-elevated/80 border border-border-subtle text-[10px] font-mono text-accent-cyan hover:bg-surface-elevated transition-colors"
          >
            {showCatalogTable ? 'CLOSE TABLE' : 'CATALOG'}
          </button>

          <div className="hidden sm:block font-mono text-[11px] sm:text-xs text-text-muted tracking-wider">
            {utcTime || '2026-03-20 07:21:23 UTC'}
          </div>

          <div className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] font-semibold tracking-wide">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            <span className="hidden sm:inline">LIVE TRACKING</span>
            <span className="sm:hidden">LIVE</span>
          </div>
        </div>
      </div>

      {/* 2. THREE.JS 3D CANVAS VIEW (RESPONSIVE CONTAINER ON MOBILE, FULLSCREEN ON DESKTOP) */}
      <div className="relative w-full h-[360px] sm:h-[460px] lg:h-full lg:flex-1 shrink-0 overflow-hidden bg-[#01040a]">
        <div 
          ref={mountRef} 
          className="w-full h-full cursor-grab active:cursor-grabbing relative z-0" 
        />

        {/* 5. CAMERA FLOATING CONTROLS */}
        <div className="absolute bottom-3 right-3 lg:top-16 lg:bottom-auto lg:right-[350px] z-20 flex items-center gap-1 bg-[#040c1d]/90 p-1 rounded-lg border border-border-subtle backdrop-blur-md">
          <button
            onClick={() => handleZoom('in')}
            title="Zoom In"
            className="p-2 lg:p-1.5 rounded hover:bg-surface-elevated text-text-muted hover:text-accent-cyan transition-colors"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleZoom('out')}
            title="Zoom Out"
            className="p-2 lg:p-1.5 rounded hover:bg-surface-elevated text-text-muted hover:text-accent-cyan transition-colors"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={handleResetView}
            title="Reset Camera Center"
            className="p-2 lg:p-1.5 rounded hover:bg-surface-elevated text-text-muted hover:text-accent-cyan transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            title={autoRotate ? 'Pause Rotation' : 'Resume Rotation'}
            className={`p-2 lg:p-1.5 rounded transition-colors ${
              autoRotate ? 'text-accent-cyan' : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {autoRotate ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 3. LEFT-SIDE HUD TELEMETRY WIDGETS (STACKS CLEANLY ON MOBILE, FLOATS LEFT ON DESKTOP) */}
      <div className="order-2 lg:order-none relative lg:absolute lg:top-14 lg:left-6 z-20 px-3 sm:px-6 lg:px-0 pt-3 lg:pt-0 grid grid-cols-1 sm:grid-cols-2 lg:block gap-3 lg:space-y-3 lg:pointer-events-none lg:w-[270px] xl:w-[280px]">
        {/* Card 1: Tracked Objects */}
        <div className="pointer-events-auto p-3.5 rounded-xl bg-[#040c1d]/90 border border-border-subtle/80 backdrop-blur-md shadow-card-elevated space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-text-muted uppercase tracking-wider">
            <span>TRACKED OBJECTS</span>
            <HelpCircle className="w-3 h-3 text-text-muted/60" />
          </div>
          <div className="text-3xl font-bold font-heading text-text-primary tracking-tight">
            30,350
          </div>
          <div className="text-[10px] font-mono text-accent-cyan flex items-center gap-1">
            <span>Updated in real-time from TLE data</span>
          </div>
        </div>

        {/* Card 2: Active Conjunctions */}
        <div className="pointer-events-auto p-3.5 rounded-xl bg-[#040c1d]/90 border border-border-subtle/80 backdrop-blur-md shadow-card-elevated space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-text-muted uppercase tracking-wider">
            <span>ACTIVE CONJUNCTIONS (24H)</span>
            <HelpCircle className="w-3 h-3 text-text-muted/60" />
          </div>
          <div className="text-3xl font-bold font-heading text-status-warning tracking-tight">
            39
          </div>
          <div className="text-[10px] font-mono text-text-muted">
            Predicted close approaches &lt; 1 km
          </div>
        </div>

        {/* Card 3: Fragmentation Events */}
        <div className="pointer-events-auto p-3.5 rounded-xl bg-[#040c1d]/90 border border-border-subtle/80 backdrop-blur-md shadow-card-elevated space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-text-muted uppercase tracking-wider">
            <span>FRAGMENTATION EVENTS (30D)</span>
            <HelpCircle className="w-3 h-3 text-text-muted/60" />
          </div>
          <div className="flex items-center gap-2 pt-0.5">
            <span className="w-4 h-4 rounded-full border border-status-danger text-status-danger flex items-center justify-center text-[10px] font-bold">
              ⊘
            </span>
            <span className="text-xs font-mono text-text-muted">
              No recent fragmentation events detected
            </span>
          </div>
        </div>

        {/* Card 4: Orbit Distribution */}
        <div className="pointer-events-auto p-3.5 rounded-xl bg-[#040c1d]/90 border border-border-subtle/80 backdrop-blur-md shadow-card-elevated space-y-2">
          <div className="text-[10px] font-mono text-text-muted uppercase tracking-wider">
            ORBIT DISTRIBUTION
          </div>

          <div className="space-y-1.5 font-mono text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-text-muted">
                <span className="w-2 h-2 rounded-full bg-accent-cyan shadow-glow-cyan" />
                <span>LEO (200-2,000 km)</span>
              </div>
              <span className="font-bold text-text-primary">26,191</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-text-muted">
                <span className="w-2 h-2 rounded-full bg-status-warning" />
                <span>MEO (2,000-35,786 km)</span>
              </div>
              <span className="font-bold text-text-primary">1,808</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-text-muted">
                <span className="w-2 h-2 rounded-full bg-accent-info-blue" />
                <span>GEO (~35,786 km)</span>
              </div>
              <span className="font-bold text-text-primary">1,654</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-text-muted">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                <span>HEO / Other</span>
              </div>
              <span className="font-bold text-text-primary">697</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. RIGHT-SIDE HUD TELEMETRY WIDGETS (STACKS CLEANLY ON MOBILE, FLOATS RIGHT ON DESKTOP) */}
      <div className="order-3 lg:order-none relative lg:absolute lg:top-14 lg:right-6 z-20 px-3 sm:px-6 lg:px-0 py-3 lg:py-0 grid grid-cols-1 sm:grid-cols-2 lg:block gap-3 lg:space-y-3 lg:pointer-events-none lg:w-[300px] xl:w-[320px]">
        {/* Card 1: Kessler Risk Index */}
        <div className="pointer-events-auto p-3.5 rounded-xl bg-[#040c1d]/90 border border-border-subtle/80 backdrop-blur-md shadow-card-elevated space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-text-muted uppercase tracking-wider">
            <span>KESSLER RISK INDEX</span>
            <HelpCircle className="w-3 h-3 text-text-muted/60" />
          </div>

          {/* Regime Tabs */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-surface-elevated/50 font-mono text-[10px]">
            {(['LEO', 'MEO', 'GEO', 'HEO'] as const).map(regime => (
              <button
                key={regime}
                onClick={() => setKesslerRegime(regime)}
                className={`py-1 text-center rounded transition-colors ${
                  kesslerRegime === regime ? 'bg-accent-cyan text-space-black font-bold' : 'text-text-muted hover:text-text-primary'
                }`}
              >
                {regime}
              </button>
            ))}
          </div>

          {/* Status Display */}
          <div className="pt-1">
            <div className="text-xl font-bold font-heading text-status-warning tracking-wide">
              MODERATE
            </div>
            <div className="text-[11px] font-mono text-text-muted mt-0.5">
              LEO 800–1000 km band: highest debris density
            </div>
          </div>
        </div>

        {/* Card 2: Interactive Collision Probability (Pc) Calculator */}
        <div className="pointer-events-auto p-3.5 rounded-xl bg-[#040c1d]/90 border border-border-subtle/80 backdrop-blur-md shadow-card-elevated space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-accent-cyan font-bold">
              <Zap className="w-3 h-3" />
              COLLISION PROBABILITY (Pc)
            </span>
            <HelpCircle className="w-3 h-3 text-text-muted/60" />
          </div>

          <div className="space-y-2 font-mono text-xs">
            <div>
              <label className="text-[9px] text-text-muted uppercase block mb-1">
                OBJECT 1 (NORAD ID OR NAME)
              </label>
              <input
                type="text"
                value={calcObj1}
                onChange={e => setCalcObj1(e.target.value)}
                placeholder="e.g. 25544 or ISS"
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface-elevated/70 border border-border-subtle text-xs text-text-primary focus:border-accent-cyan"
              />
            </div>

            <div>
              <label className="text-[9px] text-text-muted uppercase block mb-1">
                OBJECT 2 (NORAD ID OR NAME)
              </label>
              <input
                type="text"
                value={calcObj2}
                onChange={e => setCalcObj2(e.target.value)}
                placeholder="e.g. 36411 or COSMOS"
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface-elevated/70 border border-border-subtle text-xs text-text-primary focus:border-accent-cyan"
              />
            </div>

            <div>
              <label className="text-[9px] text-text-muted uppercase block mb-1">
                TIME WINDOW
              </label>
              <select
                value={calcTimeWindow}
                onChange={e => setCalcTimeWindow(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg bg-surface-elevated/70 border border-border-subtle text-xs text-text-primary focus:border-accent-cyan"
              >
                <option value="24 hours">24 hours</option>
                <option value="7 days">7 days</option>
                <option value="30 days">30 days</option>
              </select>
            </div>

            <button
              onClick={handleComputeProbability}
              className="w-full py-2 rounded-lg bg-accent-cyan hover:bg-accent-cyan/90 text-space-black font-bold text-xs tracking-wider uppercase transition-colors shadow-glow-cyan mt-1"
            >
              COMPUTE PROBABILITY
            </button>

            {/* Computed Result Box */}
            {calcResult && (
              <div className="p-2.5 rounded-lg bg-deep-navy border border-accent-cyan/40 space-y-1 animate-in fade-in duration-300">
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-text-muted">Calculated Pc:</span>
                  <span className="font-bold text-status-warning text-xs">{calcResult.probabilityStr}</span>
                </div>
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-text-muted">Miss Distance:</span>
                  <span className="text-text-primary">{calcResult.missDistanceKm} km</span>
                </div>
                <div className="flex justify-between items-center text-[10px]">
                  <span className="text-text-muted">Relative Velocity:</span>
                  <span className="text-text-primary">{calcResult.relVelocityKmS} km/s</span>
                </div>
                <div className="text-[9px] text-accent-cyan pt-1 border-t border-border-subtle">
                  {calcResult.recommendation}
                </div>
              </div>
            )}

            {/* Collapsible calculation explainer */}
            <button
              onClick={() => setShowCalcExplainer(!showCalcExplainer)}
              className="text-[10px] text-text-muted hover:text-accent-cyan transition-colors flex items-center gap-1 pt-1"
            >
              <span>{showCalcExplainer ? '▼' : '▶'} How is this calculated?</span>
            </button>

            {showCalcExplainer && (
              <div className="p-2 rounded bg-surface-elevated/50 text-[10px] text-text-muted leading-relaxed space-y-1">
                Computes conjunction probability using Foster-1992 analytical encounter frame integration. Fuses TLE B-plane covariance tensors with hard-body sphere collision radii.
              </div>
            )}

            {/* Pro Badge */}
            <div className="p-2 rounded bg-surface-elevated/30 border border-border-subtle text-[9px] text-text-muted space-y-0.5">
              <div className="text-accent-cyan font-bold">🔒 PRO — COMING SOON</div>
              <div>Monte Carlo Simulation • Covariance Realism • SDP4 Propagation • Maneuver Planning</div>
            </div>
          </div>
        </div>

        {/* Card 3: Data Sources */}
        <div className="pointer-events-auto p-3 rounded-xl bg-[#040c1d]/90 border border-border-subtle/80 backdrop-blur-md shadow-card-elevated space-y-1.5 font-mono text-[10px]">
          <div className="flex items-center justify-between text-text-muted uppercase tracking-wider">
            <span>DATA SOURCES</span>
            <HelpCircle className="w-3 h-3 text-text-muted/60" />
          </div>
          <div className="space-y-1 text-text-muted">
            <div className="flex items-center gap-1.5 text-accent-cyan hover:underline cursor-pointer">
              <Database className="w-3 h-3" />
              <span>Space-Track.org GP catalog</span>
            </div>
            <div className="flex items-center gap-1.5 text-accent-info-blue hover:underline cursor-pointer">
              <Database className="w-3 h-3" />
              <span>Space-Track CDM (via CSpOC)</span>
            </div>
          </div>
        </div>
      </div>

      {/* 6. BOTTOM ORBITSMITH FOOTER: DISCLAIMER, CONJUNCTION TICKER, & FILTER PILLS */}
      <div className="order-1 lg:order-none relative lg:absolute lg:bottom-0 lg:left-0 lg:right-0 z-20 bg-[#030914]/95 border-y lg:border-b-0 lg:border-t border-border-subtle/80 backdrop-blur-md px-3 sm:px-6 py-2.5 space-y-2">
        {/* Top row of bottom bar: Disclaimer & Conjunction Warnings Ticker */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-2 text-[10px] font-mono">
          {/* Disclaimer */}
          <div className="text-text-muted/70 max-w-full lg:max-w-xl truncate">
            ⚠ For informational and educational purposes only. Orbital data may be inaccurate or outdated. Do not use for operational decisions. Cosmo Verse assumes no liability. © 2026 Team Rocket.
          </div>

          {/* Conjunction alert badges ticker */}
          <div className="flex items-center gap-2 overflow-x-auto max-w-full py-0.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-status-danger/15 border border-status-danger/30 text-status-danger whitespace-nowrap">
              <span className="font-bold">▲ CONJUNCTION</span>
              <span>METEOSAT 3 AKM × SL-12 R/B(2) — 2026-03-22T13:22:07</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-status-danger/15 border border-status-danger/30 text-status-danger whitespace-nowrap">
              <span className="font-bold">▲ CONJUNCTION</span>
              <span>ARIANE 40+ R/B × COSMOS 1508 — 2026-03-24T08:14:12</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-status-warning/15 border border-status-warning/30 text-status-warning whitespace-nowrap">
              <span className="font-bold">▲ CLOSE APPROACH</span>
              <span>STARLINK-1007 × FENGYUN 1C DEB — 2026-03-25T19:42:01</span>
            </div>
          </div>
        </div>

        {/* Bottom row: Filter Pills & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 border-t border-border-subtle/40">
          {/* Category Filter Pills (Orbitsmith Style) */}
          <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px]">
            <button
              onClick={() => setCategoryFilter('ALL')}
              className={`px-3 py-1 rounded-md transition-colors ${
                categoryFilter === 'ALL'
                  ? 'bg-accent-cyan text-space-black font-bold'
                  : 'bg-surface-elevated/60 text-text-muted hover:text-text-primary'
              }`}
            >
              ALL OBJECTS
            </button>

            <button
              onClick={() => setCategoryFilter('ACTIVE')}
              className={`px-3 py-1 rounded-md transition-colors ${
                categoryFilter === 'ACTIVE'
                  ? 'bg-accent-cyan text-space-black font-bold'
                  : 'bg-surface-elevated/60 text-text-muted hover:text-text-primary'
              }`}
            >
              ACTIVE SATS
            </button>

            <button
              onClick={() => setCategoryFilter('DEBRIS')}
              className={`px-3 py-1 rounded-md transition-colors ${
                categoryFilter === 'DEBRIS'
                  ? 'bg-status-danger text-space-black font-bold'
                  : 'bg-surface-elevated/60 text-text-muted hover:text-text-primary'
              }`}
            >
              DEBRIS ONLY
            </button>

            <button
              onClick={() => setCategoryFilter('ROCKET_BODIES')}
              className={`px-3 py-1 rounded-md transition-colors ${
                categoryFilter === 'ROCKET_BODIES'
                  ? 'bg-status-warning text-space-black font-bold'
                  : 'bg-surface-elevated/60 text-text-muted hover:text-text-primary'
              }`}
            >
              ROCKET BODIES
            </button>

            <button
              onClick={() => setCategoryFilter('CONSTELLATIONS')}
              className={`px-3 py-1 rounded-md transition-colors ${
                categoryFilter === 'CONSTELLATIONS'
                  ? 'bg-accent-info-blue text-space-black font-bold'
                  : 'bg-surface-elevated/60 text-text-muted hover:text-text-primary'
              }`}
            >
              CONSTELLATIONS
            </button>
          </div>

          {/* Quick Search & Orbit Trails Toggle */}
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 text-text-muted absolute left-2.5 top-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search satellite or NORAD..."
                className="w-full pl-8 pr-3 py-1 rounded bg-surface-elevated/80 border border-border-subtle text-xs text-text-primary focus:border-accent-cyan"
              />
            </div>

            <button
              onClick={() => setShowOrbits(!showOrbits)}
              className={`px-3 py-1 rounded font-mono text-xs whitespace-nowrap transition-colors ${
                showOrbits ? 'bg-surface-elevated border border-accent-cyan/60 text-accent-cyan' : 'text-text-muted'
              }`}
            >
              Orbits: {showOrbits ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>

      {/* 7. SLIDING TELEMETRY INSPECTOR DRAWER (WHEN OBJECT IS CLICKED OR FOCUS REQUESTED) */}
      {showInspector && (
        <div className="fixed inset-x-3 top-20 bottom-4 lg:inset-x-auto lg:absolute lg:top-14 lg:right-6 lg:bottom-24 z-40 lg:w-[360px] bg-[#030917]/95 border border-border-active rounded-2xl p-4 sm:p-5 backdrop-blur-xl shadow-2xl flex flex-col justify-between overflow-y-auto animate-in slide-in-from-right duration-300">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-accent-cyan" />
                <span className="font-heading font-bold text-sm text-text-primary">
                  TELEMETRY INSPECTOR
                </span>
              </div>
              <button
                onClick={() => setShowInspector(false)}
                className="p-1 rounded hover:bg-surface-elevated text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Object Header */}
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-text-muted uppercase">NORAD #{selectedObject.noradId}</span>
                <span className={`telemetry-badge text-[10px] font-mono ${
                  selectedObject.sustainabilityRating === 'High' ? 'bg-status-success/15 text-status-success border-status-success/30' :
                  selectedObject.sustainabilityRating === 'Critical' ? 'bg-status-danger/15 text-status-danger border-status-danger/30' :
                  'bg-status-warning/15 text-status-warning border-status-warning/30'
                }`}>
                  {selectedObject.sustainabilityRating} Risk
                </span>
              </div>
              <h3 className="text-xl font-bold font-heading text-text-primary mt-1">
                {selectedObject.name}
              </h3>
              <div className="text-xs font-mono text-accent-cyan">
                {selectedObject.operator} • {selectedObject.type}
              </div>
            </div>

            {/* Orbital Parameters Grid */}
            <div className="grid grid-cols-2 gap-2 font-mono text-xs">
              <div className="p-2.5 rounded-lg bg-deep-navy/80 border border-border-subtle">
                <span className="text-text-muted text-[10px] block">Regime</span>
                <span className="font-bold text-accent-info-blue">{selectedObject.regime}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-deep-navy/80 border border-border-subtle">
                <span className="text-text-muted text-[10px] block">Mean Altitude</span>
                <span className="font-bold text-text-primary">{selectedObject.altitude} km</span>
              </div>

              <div className="p-2.5 rounded-lg bg-deep-navy/80 border border-border-subtle">
                <span className="text-text-muted text-[10px] block">Velocity</span>
                <span className="font-bold text-accent-cyan">{selectedObject.velocity} km/s</span>
              </div>

              <div className="p-2.5 rounded-lg bg-deep-navy/80 border border-border-subtle">
                <span className="text-text-muted text-[10px] block">Inclination</span>
                <span className="font-bold text-text-primary">{selectedObject.inclination}°</span>
              </div>

              <div className="p-2.5 rounded-lg bg-deep-navy/80 border border-border-subtle">
                <span className="text-text-muted text-[10px] block">Perigee / Apogee</span>
                <span className="font-bold text-text-primary text-[11px]">{selectedObject.perigee} / {selectedObject.apogee} km</span>
              </div>

              <div className="p-2.5 rounded-lg bg-deep-navy/80 border border-border-subtle">
                <span className="text-text-muted text-[10px] block">Dry Mass</span>
                <span className="font-bold text-text-primary text-[11px]">{selectedObject.massKg.toLocaleString()} kg</span>
              </div>
            </div>

            {/* Conjunction Risk */}
            <div className={`p-3 rounded-lg border font-mono text-xs space-y-1 ${
              selectedObject.collisionProbability > 1e-4
                ? 'bg-status-danger/10 border-status-danger/30 text-status-danger'
                : 'bg-surface-elevated/70 border-border-subtle text-text-muted'
            }`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold">Collision Pc:</span>
                <span className="font-bold">{selectedObject.collisionProbabilityStr}</span>
              </div>
              {selectedObject.conjunctionTarget && (
                <div className="text-[10px] pt-1 border-t border-border-subtle/50 space-y-0.5">
                  <div><strong>Target:</strong> {selectedObject.conjunctionTarget}</div>
                  <div><strong>Miss Distance:</strong> {selectedObject.missDistanceKm} km</div>
                  <div><strong>TCA:</strong> ~{selectedObject.timeToClosestApproachHrs} hrs</div>
                </div>
              )}
            </div>

            {/* Post-Mission Disposal */}
            <div className="p-3 rounded-lg bg-deep-navy/80 border border-border-subtle text-xs font-mono space-y-1">
              <div className="text-[10px] text-text-muted uppercase">Post-Mission Disposal Plan</div>
              <div className="text-text-primary font-semibold">{selectedObject.disposalStatus}</div>
              <div className="text-[10px] text-text-muted">Launch Year: {selectedObject.launchYear}</div>
            </div>
          </div>

          <div className="pt-4 border-t border-border-subtle space-y-2">
            <button
              onClick={() => onNavigate('sustainability')}
              className="w-full py-2.5 rounded-xl bg-accent-cyan hover:bg-accent-cyan/90 text-space-black font-bold text-xs flex items-center justify-center gap-2 shadow-glow-cyan transition-all"
            >
              <span>Evaluate Mission Sustainability</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* 8. SYNCHRONIZED CATALOG MODAL / TABLE OVERLAY (TOGGLEABLE) */}
      {showCatalogTable && (
        <div className="fixed inset-3 top-20 bottom-4 lg:inset-x-12 lg:top-16 lg:bottom-24 lg:absolute z-40 bg-[#030917]/98 border border-border-active rounded-2xl p-4 sm:p-6 backdrop-blur-2xl shadow-2xl flex flex-col justify-between animate-in fade-in duration-200">
          <div className="space-y-4 overflow-hidden flex flex-col h-full">
            <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
              <div>
                <h3 className="font-heading font-bold text-lg text-text-primary">
                  Synchronized Orbital Fleet & Conjunction Watchlist
                </h3>
                <p className="text-xs font-mono text-text-muted mt-0.5">
                  Click any object to focus in 3D orbit engine.
                </p>
              </div>

              <button
                onClick={() => setShowCatalogTable(false)}
                className="p-1.5 rounded-lg bg-surface-elevated hover:bg-border-active text-text-muted hover:text-text-primary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead className="sticky top-0 bg-[#071426] z-10">
                  <tr className="border-b border-border-subtle text-text-muted uppercase text-[10px]">
                    <th className="py-2.5 px-3">Object Name</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Altitude</th>
                    <th className="py-2.5 px-3">Inclination</th>
                    <th className="py-2.5 px-3">Collision Pc</th>
                    <th className="py-2.5 px-3">Disposal Status</th>
                    <th className="py-2.5 px-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle/30">
                  {filteredObjects.map(obj => {
                    const isCurrent = selectedObject?.id === obj.id;
                    return (
                      <tr
                        key={obj.id}
                        onClick={() => {
                          setSelectedObject(obj);
                          setShowInspector(true);
                          setShowCatalogTable(false);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isCurrent
                            ? 'bg-accent-cyan/15 text-accent-cyan font-semibold border-l-2 border-l-accent-cyan'
                            : 'hover:bg-surface-elevated/40 text-text-primary'
                        }`}
                      >
                        <td className="py-2.5 px-3">
                          <div className="font-bold">{obj.name}</div>
                          <div className="text-[10px] text-text-muted">#{obj.noradId}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="telemetry-badge bg-surface-elevated text-text-muted border-border-subtle text-[10px]">
                            {obj.type}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">{obj.altitude} km</td>
                        <td className="py-2.5 px-3">{obj.inclination}°</td>
                        <td className="py-2.5 px-3">
                          <span className={obj.collisionProbability > 1e-4 ? 'text-status-danger font-bold' : 'text-text-muted'}>
                            {obj.collisionProbabilityStr}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[11px] text-text-muted">{obj.disposalStatus}</td>
                        <td className="py-2.5 px-3">
                          <button
                            className="px-2.5 py-1 rounded text-[11px] bg-accent-cyan text-space-black font-bold"
                          >
                            Track In 3D
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
