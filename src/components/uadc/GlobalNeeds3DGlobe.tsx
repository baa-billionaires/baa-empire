import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  RotateCcw,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import {
  GlobalNeedDiscovery,
  GlobalRegionName,
  SolutionFactoryProject
} from '../../types/solutionFactory';

interface RegionGeoAnchor {
  region: GlobalRegionName;
  lat: number;
  lon: number;
  accentHex: number;
  cssColor: string;
}

const REGION_GEO_ANCHORS: RegionGeoAnchor[] = [
  { region: 'Africa', lat: 9.0, lon: 18.0, accentHex: 0x00ff88, cssColor: '#00FF88' },
  { region: 'North America', lat: 39.5, lon: -98.3, accentHex: 0x00d4ff, cssColor: '#00D4FF' },
  { region: 'South America', lat: -14.2, lon: -55.9, accentHex: 0x38bdf8, cssColor: '#38BDF8' },
  { region: 'Europe', lat: 50.1, lon: 12.4, accentHex: 0x60a5fa, cssColor: '#60A5FA' },
  { region: 'Middle East', lat: 24.5, lon: 46.7, accentHex: 0xffd700, cssColor: '#FFD700' },
  { region: 'Asia', lat: 28.6, lon: 92.2, accentHex: 0xa78bfa, cssColor: '#A78BFA' },
  { region: 'Oceania', lat: -25.2, lon: 134.7, accentHex: 0x2dd4bf, cssColor: '#2DD4BF' },
  { region: 'Other International', lat: 12.0, lon: 168.0, accentHex: 0xf472b6, cssColor: '#F472B6' }
];

const GLOBE_RADIUS = 2.15;

// Pre-allocated math helpers (zero per-frame GC allocations)
const _upVec = new THREE.Vector3(0, 1, 0);
const _targetCamPos = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();

function latLonToVector3(latDeg: number, lonDeg: number, radius: number, out?: THREE.Vector3): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - latDeg);
  const theta = THREE.MathUtils.degToRad(lonDeg + 180);
  const target = out || new THREE.Vector3();
  target.set(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
  return target;
}

function createProceduralEarthTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  // Deep oceanic gradient
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#040914');
  oceanGrad.addColorStop(0.5, '#071324');
  oceanGrad.addColorStop(1, '#030812');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle lat/lon grid lines
  ctx.strokeStyle = 'rgba(0, 212, 255, 0.10)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Helper to convert lat/lon polygons onto equirectangular canvas
  const drawContinent = (
    coords: Array<[number, number]>,
    fill: string,
    stroke: string,
    lineW = 2.5
  ) => {
    if (coords.length < 3) return;
    ctx.beginPath();
    coords.forEach(([lat, lon], idx) => {
      const x = ((lon + 180) / 360) * width;
      const y = ((90 - lat) / 180) * height;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineW;
    ctx.stroke();
  };

  // Stylized landmass silhouettes with crisp sovereign coastlines
  // North America
  drawContinent(
    [
      [70, -162], [71, -125], [64, -95], [58, -76], [48, -54], [38, -75],
      [25, -80], [28, -96], [16, -92], [10, -83], [22, -106], [32, -117],
      [48, -125], [60, -142]
    ],
    '#0f2438',
    '#00D4FF'
  );
  // Greenland
  drawContinent(
    [[82, -52], [80, -20], [67, -34], [60, -45], [70, -54]],
    '#102436',
    '#38BDF8',
    1.8
  );
  // South America
  drawContinent(
    [
      [11, -74], [9, -61], [-5, -35], [-23, -42], [-38, -57], [-54, -68],
      [-45, -75], [-18, -71], [-4, -81]
    ],
    '#0f273c',
    '#38BDF8'
  );
  // Europe
  drawContinent(
    [
      [70, 28], [66, 56], [52, 48], [44, 38], [38, 22], [43, 12], [36, -8],
      [44, -9], [50, 2], [58, 6], [64, 12]
    ],
    '#112842',
    '#60A5FA'
  );
  // Africa (Highlighted Sovereign Hub)
  drawContinent(
    [
      [35, -6], [37, 10], [31, 32], [12, 44], [11, 51], [-4, 40],
      [-26, 33], [-35, 20], [-24, 14], [-6, 12], [4, 8], [5, -8], [15, -17], [28, -13]
    ],
    '#0b3324',
    '#00FF88',
    3.5
  );
  // Middle East
  drawContinent(
    [[37, 36], [38, 48], [27, 56], [22, 59], [13, 45], [28, 34]],
    '#292412',
    '#FFD700'
  );
  // Asia
  drawContinent(
    [
      [72, 60], [74, 118], [67, 170], [54, 142], [41, 130], [31, 122],
      [21, 108], [10, 105], [1, 103], [16, 97], [22, 89], [8, 77],
      [24, 67], [38, 55], [52, 52]
    ],
    '#171c36',
    '#A78BFA'
  );
  // Australia / Oceania
  drawContinent(
    [[-12, 131], [-14, 145], [-27, 153], [-38, 146], [-34, 115], [-21, 114]],
    '#0d2b2e',
    '#2DD4BF'
  );

  // Subtle continental scatter dots for telemetry texture
  ctx.fillStyle = 'rgba(255, 215, 0, 0.25)';
  for (let i = 0; i < 240; i++) {
    const rx = ((Math.sin(i * 91.7) + 1) * 0.5) * width;
    const ry = ((Math.cos(i * 47.3) + 1) * 0.5) * height;
    ctx.fillRect(rx, ry, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface GlobalNeeds3DGlobeProps {
  discoveries: GlobalNeedDiscovery[];
  projects: SolutionFactoryProject[];
  selectedRegion: 'ALL' | GlobalRegionName;
  onSelectRegion: (region: 'ALL' | GlobalRegionName) => void;
  onDrillDownRegion?: (region: GlobalRegionName) => void;
}

export const GlobalNeeds3DGlobe: React.FC<GlobalNeeds3DGlobeProps> = ({
  discoveries,
  projects,
  selectedRegion,
  onSelectRegion,
  onDrillDownRegion
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const presetTargetRef = useRef<THREE.Vector3 | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const markerMeshesRef = useRef<Map<GlobalRegionName, THREE.Group>>(new Map());
  const selectedRegionRef = useRef(selectedRegion);
  const onSelectRegionRef = useRef(onSelectRegion);
  const onDrillDownRef = useRef(onDrillDownRegion);

  const [hoveredRegion, setHoveredRegion] = useState<GlobalRegionName | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(autoSpin);

  useEffect(() => {
    selectedRegionRef.current = selectedRegion;
  }, [selectedRegion]);

  useEffect(() => {
    onSelectRegionRef.current = onSelectRegion;
  }, [onSelectRegion]);

  useEffect(() => {
    onDrillDownRef.current = onDrillDownRegion;
  }, [onDrillDownRegion]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
    requestRenderRef.current?.();
  }, [autoSpin]);

  // Smoothly move camera when region changes (tight continent zoom-in)
  const focusRegion = (region: 'ALL' | GlobalRegionName) => {
    onSelectRegion(region);
    if (region !== 'ALL') {
      onDrillDownRef.current?.(region);
    }
    if (!cameraRef.current || !controlsRef.current) return;
    if (region === 'ALL') {
      presetTargetRef.current = new THREE.Vector3(0.4, 1.4, 6.2);
    } else {
      const anchor = REGION_GEO_ANCHORS.find((a) => a.region === region);
      if (anchor) {
        const dir = latLonToVector3(anchor.lat, anchor.lon, 1).normalize();
        presetTargetRef.current = dir.multiplyScalar(3.85);
      }
    }
    requestRenderRef.current?.();
  };

  const adjustZoom = (factor: number) => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    presetTargetRef.current = null;
    const dist = cam.position.length();
    const nextDist = THREE.MathUtils.clamp(dist * factor, 2.65, 9.5);
    cam.position.normalize().multiplyScalar(nextDist);
    ctrl.update();
    requestRenderRef.current?.();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 460;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04070d);
    scene.fog = new THREE.FogExp2(0x04070d, 0.045);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(1.2, 1.3, 6.0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Mandatory studio environment map for metallic accents
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // 3-point warm/cool studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0x60d8ff, 0x090d16, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.1);
    keyLight.position.set(6, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00ff88, 1.1);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    // OrbitControls with close continent zoom & drag
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 2.65;
    controls.maxDistance = 9.5;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 0.9;
    controlsRef.current = controls;

    // Root Globe Assembly
    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    // 1. Primary Earth Sphere with Procedural Texture
    const earthTexture = createProceduralEarthTexture();
    earthTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 64, 48);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTexture,
      roughness: 0.62,
      metalness: 0.18
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // 2. Subtle Outer Atmospheric Rim Sphere (transparent, depthWrite false)
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.03, 48, 32);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
      side: THREE.BackSide
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    globeGroup.add(atmoMesh);

    // 3. Brushed Metallic Equatorial Orbital Rings (Composite silhouette detail)
    const ringGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.16, 0.014, 12, 96);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.9,
      roughness: 0.22
    });
    const eqRing = new THREE.Mesh(ringGeo, ringMat);
    eqRing.rotation.x = Math.PI / 2.2;
    globeGroup.add(eqRing);

    const outerRingGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.24, 0.008, 10, 96);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x00ff88,
      metalness: 0.85,
      roughness: 0.28,
      transparent: true,
      opacity: 0.55
    });
    const polarRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    polarRing.rotation.y = Math.PI / 3;
    polarRing.rotation.x = Math.PI / 5;
    globeGroup.add(polarRing);

    // 4. Instanced Starfield Background (far ambient depth)
    const starCount = 260;
    const starGeo = new THREE.OctahedronGeometry(0.025, 0);
    const starMat = new THREE.MeshBasicMaterial({ color: 0x89cff0 });
    const starsMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const r = 14 + (i % 7) * 2.1;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / starCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      dummy.position.set(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
      );
      const s = 0.6 + (i % 4) * 0.25;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      starsMesh.setMatrixAt(i, dummy.matrix);
    }
    starsMesh.computeBoundingSphere();
    scene.add(starsMesh);

    // 5. Composite Multi-Part Regional Beacon Assemblies & Orbital Data Arcs
    const clickableProxies: THREE.Mesh[] = [];
    const markerMap = new Map<GlobalRegionName, THREE.Group>();
    const africaAnchor = REGION_GEO_ANCHORS[0];
    const africaSurface = latLonToVector3(africaAnchor.lat, africaAnchor.lon, GLOBE_RADIUS);

    const disposableGeos: THREE.BufferGeometry[] = [earthGeo, atmoGeo, ringGeo, outerRingGeo, starGeo];
    const disposableMats: THREE.Material[] = [earthMat, atmoMat, ringMat, outerRingMat, starMat];

    REGION_GEO_ANCHORS.forEach((anchor) => {
      const regionDiscCount = discoveries.filter((d) => d.region === anchor.region).length;
      const regionProjCount = projects.filter((p) => p.region === anchor.region).length;
      const pillarHeight = 0.18 + Math.min(0.42, (regionDiscCount + regionProjCount) * 0.08);

      const beaconGroup = new THREE.Group();
      const surfacePos = latLonToVector3(anchor.lat, anchor.lon, GLOBE_RADIUS);
      beaconGroup.position.copy(surfacePos);
      const normal = surfacePos.clone().normalize();
      beaconGroup.quaternion.setFromUnitVectors(_upVec, normal);

      // Part 1: Metallic Base Plinth
      const plinthGeo = new THREE.CylinderGeometry(0.08, 0.11, 0.035, 16);
      const plinthMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        metalness: 0.85,
        roughness: 0.25
      });
      const plinth = new THREE.Mesh(plinthGeo, plinthMat);
      plinth.position.y = 0.015;
      beaconGroup.add(plinth);

      // Part 2: Glowing Telemetry Data Pillar
      const pillarGeo = new THREE.CylinderGeometry(0.032, 0.045, pillarHeight, 12);
      const pillarMat = new THREE.MeshStandardMaterial({
        color: anchor.accentHex,
        emissive: anchor.accentHex,
        emissiveIntensity: 0.6,
        roughness: 0.3,
        metalness: 0.4
      });
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.y = 0.03 + pillarHeight / 2;
      beaconGroup.add(pillar);

      // Part 3: Orbiting/Top Diamond Beacon Cap
      const capGeo = new THREE.OctahedronGeometry(0.075, 0);
      const capMat = new THREE.MeshStandardMaterial({
        color: anchor.accentHex,
        emissive: anchor.accentHex,
        emissiveIntensity: 0.85,
        metalness: 0.7,
        roughness: 0.15
      });
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.y = 0.08 + pillarHeight;
      beaconGroup.add(cap);

      // Part 1b: Surface Regional Halo Ring (highlights continent zone)
      const haloGeo = new THREE.RingGeometry(0.115, 0.165, 24);
      const haloMat = new THREE.MeshBasicMaterial({
        color: anchor.accentHex,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.rotation.x = -Math.PI / 2;
      haloMesh.position.y = 0.008;
      beaconGroup.add(haloMesh);

      // Part 4: Invisible Generous Click Proxy Sphere on Layer 1
      const proxyGeo = new THREE.SphereGeometry(0.26, 12, 12);
      const proxyMat = new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false
      });
      const proxy = new THREE.Mesh(proxyGeo, proxyMat);
      proxy.position.y = 0.05 + pillarHeight * 0.6;
      proxy.userData = { region: anchor.region };
      proxy.layers.set(1);
      beaconGroup.add(proxy);
      clickableProxies.push(proxy);

      disposableGeos.push(plinthGeo, pillarGeo, capGeo, haloGeo, proxyGeo);
      disposableMats.push(plinthMat, pillarMat, capMat, haloMat, proxyMat);

      globeGroup.add(beaconGroup);
      markerMap.set(anchor.region, beaconGroup);

      // Orbital Connection Arc from Sovereign African Hub to Regional Beacon
      if (anchor.region !== 'Africa') {
        const midPoint = africaSurface
          .clone()
          .add(surfacePos)
          .multiplyScalar(0.5)
          .normalize()
          .multiplyScalar(GLOBE_RADIUS * 1.28);
        const curve = new THREE.QuadraticBezierCurve3(
          africaSurface.clone().normalize().multiplyScalar(GLOBE_RADIUS * 1.01),
          midPoint,
          surfacePos.clone().normalize().multiplyScalar(GLOBE_RADIUS * 1.01)
        );
        const arcGeo = new THREE.TubeGeometry(curve, 28, 0.009, 6, false);
        const arcMat = new THREE.MeshBasicMaterial({
          color: anchor.accentHex,
          transparent: true,
          opacity: 0.45
        });
        const arcMesh = new THREE.Mesh(arcGeo, arcMat);
        globeGroup.add(arcMesh);
        disposableGeos.push(arcGeo);
        disposableMats.push(arcMat);
      }
    });

    markerMeshesRef.current = markerMap;
    _raycaster.layers.set(1);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Frame pacing & on-demand rendering loop
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        if (!sync) {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const poll = () => {
          if (disposed) return;
          const st = gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (st === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } catch {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (disposed || renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame((now) => {
        if (disposed) return;
        const delta = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        renderDirty = false;

        // Smooth exponential damping towards preset focus camera
        if (presetTargetRef.current) {
          const t = presetTargetRef.current;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, t.x, 5.5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, t.y, 5.5, delta);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, t.z, 5.5, delta);
          if (camera.position.distanceTo(t) < 0.04) {
            presetTargetRef.current = null;
          } else {
            renderDirty = true;
          }
        }

        if (autoSpinRef.current && !isSoftwareGl) {
          globeGroup.rotation.y += delta * 0.18;
          renderDirty = true;
        }

        // Highlight selected beacon scale smoothly
        markerMap.forEach((group, reg) => {
          const isActive = selectedRegionRef.current === reg;
          const targetScale = isActive ? 1.38 : 1.0;
          const s = THREE.MathUtils.damp(group.scale.x, targetScale, 8, delta);
          group.scale.set(s, s, s);
          if (Math.abs(s - targetScale) > 0.01) renderDirty = true;
        });

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    // Cancel scripted preset transition if user starts dragging/zooming
    const onControlStart = () => {
      presetTargetRef.current = null;
      setAutoSpin(false);
    };
    const onControlChange = () => requestRender();
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    // Raycast click & hover (distinguishing drag vs click)
    let downX = 0;
    let downY = 0;
    let lastHoverTs = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = Date.now();
      if (now - lastHoverTs < 60) return;
      lastHoverTs = now;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(clickableProxies, false);
      const hitReg = hits[0]?.object?.userData?.region as GlobalRegionName | undefined;
      renderer.domElement.style.cursor = hitReg ? 'pointer' : 'grab';
      setHoveredRegion(hitReg || null);
    };

    const onPointerUp = (e: PointerEvent) => {
      const distMoved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (distMoved > 6) return; // Ignore orbit drag
      const rect = renderer.domElement.getBoundingClientRect();
      _pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(clickableProxies, false);
      const hitReg = hits[0]?.object?.userData?.region as GlobalRegionName | undefined;
      if (hitReg) {
        onSelectRegionRef.current(hitReg);
        onDrillDownRef.current?.(hitReg);
        const anchor = REGION_GEO_ANCHORS.find((a) => a.region === hitReg);
        if (anchor) {
          latLonToVector3(anchor.lat, anchor.lon, 1, _targetCamPos)
            .normalize()
            .multiplyScalar(3.85);
          presetTargetRef.current = _targetCamPos.clone();
          requestRender();
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 460;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', onResize);

    // Trigger initial frame
    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      earthTexture.dispose();
      envTex.dispose();
      disposableGeos.forEach((g) => g.dispose());
      disposableMats.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [discoveries.length, projects.length]);

  useEffect(() => {
    requestRenderRef.current?.();
  }, [selectedRegion]);

  return (
    <div className="relative w-full h-[460px] sm:h-[520px] rounded-2xl overflow-hidden border border-zinc-800 bg-[#04070d]">
      {/* Dedicated WebGL Mount Ref (Isolated from React HUD overlays) */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top-Left Spec Badge (Unobstructed Center) */}
      <div className="absolute top-3 left-3 pointer-events-none px-3 py-1.5 rounded-xl bg-zinc-950/90 border border-zinc-800 text-[11px] font-mono text-zinc-200 flex items-center gap-2">
        <Compass className="w-3.5 h-3.5 text-[#00FF88]" />
        <span>
          3D WebGL Intelligence Globe &bull;{' '}
          <strong className="text-[#FFD700]">
            {hoveredRegion ? `Inspect: ${hoveredRegion}` : selectedRegion === 'ALL' ? 'All 8 Global Regions' : selectedRegion}
          </strong>
        </span>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[94%] max-w-[880px] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed(!dockCollapsed)}
          className="px-3 py-1 rounded-t-xl bg-zinc-950/95 border border-b-0 border-zinc-800 text-[10px] font-mono text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="w-3 h-3" />
              <span>Show Globe Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3 h-3" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full p-2.5 rounded-2xl bg-zinc-950/95 border border-zinc-800 flex flex-wrap items-center justify-between gap-2 shadow-2xl">
            {/* Continent / Region Pills */}
            <div className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => focusRegion('ALL')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer ${
                  selectedRegion === 'ALL'
                    ? 'bg-[#FFD700] text-black'
                    : 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800'
                }`}
              >
                All Regions
              </button>
              {REGION_GEO_ANCHORS.map((anchor) => (
                <button
                  key={anchor.region}
                  type="button"
                  onClick={() => focusRegion(anchor.region)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition cursor-pointer ${
                    selectedRegion === anchor.region
                      ? 'bg-[#00FF88] text-black'
                      : 'bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800'
                  }`}
                >
                  {anchor.region === 'Other International' ? 'Other Intl' : anchor.region}
                </button>
              ))}
            </div>

            {/* Camera Zoom & Orbit Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => adjustZoom(0.82)}
                title="Zoom In"
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 hover:border-[#00D4FF] cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => adjustZoom(1.22)}
                title="Zoom Out"
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 hover:border-[#00D4FF] cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setAutoSpin((s) => !s)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold border cursor-pointer ${
                  autoSpin
                    ? 'bg-[#00D4FF] text-black border-[#00D4FF]'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:text-white'
                }`}
              >
                {autoSpin ? 'Orbiting' : 'Auto-Orbit'}
              </button>
              <button
                type="button"
                onClick={() => focusRegion('ALL')}
                title="Reset Camera"
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-200 hover:border-[#FFD700] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
