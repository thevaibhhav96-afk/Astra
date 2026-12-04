import * as THREE from 'three';

export interface EarthRig {
  earthMesh: THREE.Mesh;
  cloudsMesh: THREE.Mesh;
  atmosphereMesh: THREE.Mesh;
  particlesMesh: THREE.Points;
  earthGroup: THREE.Group;
  update: (delta?: number) => void;
}

/**
 * Creates a soft glowing circular particle texture on canvas
 * to render crisp, glowing star/debris points like Digantara and Orbitsmith
 */
function createGlowPointTexture(): THREE.Texture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.25, 'rgba(0, 229, 255, 0.9)');
    gradient.addColorStop(0.55, 'rgba(56, 189, 248, 0.4)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

/**
 * Creates a photorealistic 3D Earth inspired by Digantara & Orbitsmith:
 * - NASA Blue Marble day texture
 * - Ocean specular reflectivity
 * - Realistic rotating cloud layer
 * - Delicate atmospheric limb Fresnel glow
 * - Dense, glowing orbital debris & satellite point cloud (LEO, MEO, GEO belts)
 */
export function createRealisticEarth(
  radius: number = 1.6,
  includeParticleHalo: boolean = true,
  particleCount: number = 4200
): EarthRig {
  const earthGroup = new THREE.Group();
  const textureLoader = new THREE.TextureLoader();

  // Load NASA Blue Marble textures from public folder
  const dayMap = textureLoader.load('/assets/earth/earth_day.jpg');
  dayMap.colorSpace = THREE.SRGBColorSpace;

  const cloudsMap = textureLoader.load('/assets/earth/earth_clouds.jpg');
  const specularMap = textureLoader.load('/assets/earth/earth_specular.jpg');

  // 1. Earth Sphere (64x64 segments for smooth sphere)
  const earthGeometry = new THREE.SphereGeometry(radius, 64, 64);
  const earthMaterial = new THREE.MeshPhongMaterial({
    map: dayMap,
    specularMap: specularMap,
    specular: new THREE.Color(0x287bff),
    shininess: 32,
    bumpScale: 0.04
  });
  const earthMesh = new THREE.Mesh(earthGeometry, earthMaterial);
  earthGroup.add(earthMesh);

  // 2. Realistic Cloud Layer (delicate, slightly above surface)
  const cloudsGeometry = new THREE.SphereGeometry(radius * 1.014, 48, 48);
  const cloudsMaterial = new THREE.MeshPhongMaterial({
    map: cloudsMap,
    transparent: true,
    opacity: 0.38,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const cloudsMesh = new THREE.Mesh(cloudsGeometry, cloudsMaterial);
  earthGroup.add(cloudsMesh);

  // 3. Ethereal Atmospheric Limb Glow (Soft Cyan/Blue Fresnel)
  const atmosphereGeometry = new THREE.SphereGeometry(radius * 1.038, 48, 48);
  const atmosphereMaterial = new THREE.ShaderMaterial({
    uniforms: {
      color: { value: new THREE.Color(0x00e5ff) }
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 color;
      varying vec3 vNormal;
      void main() {
        float intensity = pow(0.70 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.6);
        intensity = clamp(intensity, 0.0, 1.0);
        gl_FragColor = vec4(color, intensity * 0.65);
      }
    `,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false
  });
  const atmosphereMesh = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
  earthGroup.add(atmosphereMesh);

  // 4. Digantara / Orbitsmith Style Orbital Particles Cloud (LEO, MEO, GEO)
  const count = includeParticleHalo ? particleCount : 10;
  const particlesGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const cCyan = new THREE.Color(0x00e5ff);
  const cSky = new THREE.Color(0x38bdf8);
  const cAmber = new THREE.Color(0xf59e0b);
  const cRed = new THREE.Color(0xef4444);
  const cWhite = new THREE.Color(0xffffff);

  for (let i = 0; i < count; i++) {
    const idx = i * 3;
    const rType = Math.random();

    let r: number;
    let theta = Math.random() * Math.PI * 2;
    let phi: number;
    let pColor: THREE.Color;

    if (rType < 0.70) {
      // LEO Shell (dense belt encircling Earth from 300 to 1200 km equivalent)
      r = radius * (1.06 + Math.random() * 0.28);
      // Realistic high-inclination constellation distribution (53 deg, polar, ISS)
      const inc = (Math.random() - 0.5) * Math.PI * 0.88;
      phi = Math.PI / 2 + inc;
      const colRand = Math.random();
      if (colRand > 0.4) {
        pColor = cCyan;
      } else if (colRand > 0.15) {
        pColor = cSky;
      } else {
        pColor = cWhite;
      }
    } else if (rType < 0.88) {
      // MEO Shell & Debris Cloud (amber and red warning points)
      r = radius * (1.35 + Math.random() * 0.65);
      phi = Math.acos(2 * Math.random() - 1);
      pColor = Math.random() > 0.4 ? cAmber : cRed;
    } else {
      // GEO Ring (Geostationary equatorial belt)
      r = radius * (2.15 + Math.random() * 0.18);
      phi = Math.PI / 2 + (Math.random() - 0.5) * 0.08; // tightly pinned to equator
      pColor = Math.random() > 0.3 ? cCyan : cSky;
    }

    positions[idx] = r * Math.sin(phi) * Math.cos(theta);
    positions[idx + 1] = r * Math.cos(phi);
    positions[idx + 2] = r * Math.sin(phi) * Math.sin(theta);

    colors[idx] = pColor.r;
    colors[idx + 1] = pColor.g;
    colors[idx + 2] = pColor.b;
  }

  particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particlesGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pointTexture = createGlowPointTexture();
  const particlesMat = new THREE.PointsMaterial({
    size: 0.048,
    map: pointTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
  earthGroup.add(particlesMesh);

  // Animation update loop
  const update = () => {
    earthMesh.rotation.y += 0.0009;
    cloudsMesh.rotation.y += 0.0013;
    if (particlesMesh) {
      particlesMesh.rotation.y += 0.0005;
    }
  };

  return {
    earthMesh,
    cloudsMesh,
    atmosphereMesh,
    particlesMesh,
    earthGroup,
    update
  };
}
