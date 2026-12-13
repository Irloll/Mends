import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { LightingMode, TOUR_STAGES, TourStage } from '../data/hotspots';
import { createArchitecturalTextures, TextureBundle } from './textures';
import { createMaterialLibrary, MaterialLibrary } from './materials';
import { buildHouseStructure, StructureBuildResult } from './builders/structure';
import { buildKitchen } from './builders/kitchen';
import { buildLivingAndDining } from './builders/livingDining';
import { buildExteriorAndDeck } from './builders/exteriorDeck';

export interface ProjectedHotspot {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface EngineCallbacks {
  onStageChange: (stageId: string) => void;
  onHotspotsProject: (projected: ProjectedHotspot[]) => void;
  onAutoTourChange: (active: boolean) => void;
  onContextLost: (lost: boolean) => void;
}

// Pre-allocated scratch math helpers (Zero GC inside render loop)
const _projVec = new THREE.Vector3();
const _camDir = new THREE.Vector3();
const _toPoint = new THREE.Vector3();
const _tempPos = new THREE.Vector3();
const _tempTarget = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  const probeCanvas = document.createElement('canvas');
  const gl = probeCanvas.getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
}

function createSkyTexture(mode: LightingMode): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);

  if (mode === 'daylight') {
    grad.addColorStop(0.0, '#5f96d0');
    grad.addColorStop(0.38, '#a6cae8');
    grad.addColorStop(0.54, '#e0eaee');
    grad.addColorStop(0.64, '#d2d8ce');
    grad.addColorStop(1.0, '#788e68');
  } else if (mode === 'sunset') {
    grad.addColorStop(0.0, '#222e4d');
    grad.addColorStop(0.32, '#646078');
    grad.addColorStop(0.5, '#d18d5c');
    grad.addColorStop(0.62, '#e2b282');
    grad.addColorStop(1.0, '#3f3933');
  } else {
    grad.addColorStop(0.0, '#080d1a');
    grad.addColorStop(0.38, '#121b30');
    grad.addColorStop(0.55, '#1b253a');
    grad.addColorStop(0.68, '#141922');
    grad.addColorStop(1.0, '#0c0f14');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Balanced procedural ArchViz environment map for clean specular highlights on
 * marble, porcelain, brushed stainless steel, and glazed tiles without overexposing drywall.
 */
function createArchVizEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new RoomEnvironment();

  const skyPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.35, 1.5) }),
  );
  skyPanel.position.set(0, 9.5, -4);
  skyPanel.rotation.x = Math.PI / 2;
  envScene.add(skyPanel);

  const warmBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 2.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.05, 0.72) }),
  );
  warmBounce.position.set(6, 3.8, 2);
  warmBounce.rotation.y = -Math.PI / 2;
  envScene.add(warmBounce);

  const portalBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 5.5),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(1.45, 1.45, 1.4) }),
  );
  portalBounce.position.set(0, 2.6, -9.5);
  envScene.add(portalBounce);

  const rt = pmrem.fromScene(envScene, 0.04);
  envScene.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      m.geometry.dispose();
      if (Array.isArray(m.material)) m.material.forEach((mat) => mat.dispose());
      else m.material.dispose();
    }
  });
  pmrem.dispose();
  return rt;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class HouseWalkthroughEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;

  private textures: TextureBundle;
  private materials: MaterialLibrary;
  private structure: StructureBuildResult;
  private envRT: THREE.WebGLRenderTarget;

  private skyMesh: THREE.Mesh;
  private daySkyTex: THREE.CanvasTexture;
  private sunsetSkyTex: THREE.CanvasTexture;
  private nightSkyTex: THREE.CanvasTexture;

  private sunLight: THREE.DirectionalLight;
  private skyFillLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private interiorLights: THREE.PointLight[] = [];
  private areaPortalLight: THREE.RectAreaLight | null = null;
  private areaCoveLights: THREE.RectAreaLight[] = [];

  // Optional AutoCAD technical edge-line overlay ("Realistic with Edges")
  private cadEdgesGroup: THREE.Group;
  private cadEdgesMaterial: THREE.LineBasicMaterial;

  // Camera transition state
  private activeStageId = TOUR_STAGES[0].id;
  private transitionActive = false;
  private transitionElapsed = 0;
  private transitionDuration = 2.0;
  private posCurve: THREE.CatmullRomCurve3 | null = null;
  private targetCurve: THREE.CatmullRomCurve3 | null = null;
  private startFov = 50;
  private endFov = 50;

  // Auto-tour ("Cenário em Movimento")
  private autoTourActive = false;
  private autoTourDwell = 0;
  private readonly autoTourDwellDuration = 3.8;
  private swayPhase = 0;

  // Framing drywall reveal (0 = open framing cutaway, 1 = closed drywall)
  private currentFramingReveal = 0;
  private targetFramingReveal = 0;

  // Lighting mode & user-adjustable brightness/exposure level (0.35 .. 1.65)
  private lightingMode: LightingMode = 'daylight';
  private baseExposure = 0.88;
  private brightnessLevel = 1.0;

  // Frame loop & software-WebGL pacing
  private frameId = 0;
  private renderBusy = false;
  private renderDirty = false;
  private disposed = false;
  private lastTime = 0;

  private hotspotPoints: { id: string; world: THREE.Vector3 }[];

  private boundResize: () => void;
  private boundContextLost: (e: Event) => void;
  private boundContextRestored: () => void;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    // 1. Direct crisp MSAA Renderer with ACES Filmic tone mapping (no milky bloom veil)
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = this.baseExposure * this.brightnessLevel;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // 2. Scene, Sky Dome & Far-Only Linear Fog (0% fog inside the house & deck!)
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xd5e2ea);
    // Linear fog starts at 30m (far past the backyard fence) so interior/deck stay 100% crystal clear
    this.scene.fog = new THREE.Fog(0xd5e2ea, 30, 82);

    this.daySkyTex = createSkyTexture('daylight');
    this.sunsetSkyTex = createSkyTexture('sunset');
    this.nightSkyTex = createSkyTexture('night');

    this.skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(72, 24, 16),
      new THREE.MeshBasicMaterial({
        map: this.daySkyTex,
        side: THREE.BackSide,
        fog: false,
      }),
    );
    this.scene.add(this.skyMesh);

    // 3. Balanced ArchViz Procedural Environment Map
    this.envRT = createArchVizEnvironment(this.renderer);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.38;

    // 4. Camera & OrbitControls
    const initialStage = TOUR_STAGES[0];
    this.camera = new THREE.PerspectiveCamera(initialStage.fov, width / height, 0.1, 150);
    this.camera.position.set(
      initialStage.cameraPosition[0],
      initialStage.cameraPosition[1],
      initialStage.cameraPosition[2] + 0.55,
    );

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(...initialStage.cameraTarget);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.065;
    this.controls.rotateSpeed = 0.65;
    this.controls.panSpeed = 0.65;
    this.controls.minDistance = 0.6;
    this.controls.maxDistance = 18;
    this.controls.maxPolarAngle = Math.PI * 0.86;
    this.controls.update();

    this.controls.addEventListener('start', () => {
      if (this.transitionActive) this.transitionActive = false;
      if (this.autoTourActive) {
        this.autoTourActive = false;
        this.callbacks.onAutoTourChange(false);
      }
    });
    this.controls.addEventListener('change', () => {
      this.requestRender();
    });

    // 5. Physically Calibrated ArchViz Lighting Rig (rich contrast, zero white washout)
    this.hemiLight = new THREE.HemisphereLight(0xd2e6ff, 0x8c7760, 0.48);
    this.hemiLight.position.set(0, 22, 0);
    this.scene.add(this.hemiLight);

    // Primary Sun Key Light angled cleanly through the open panoramic glass doors
    this.sunLight = new THREE.DirectionalLight(0xfff2dc, 1.75);
    this.sunLight.position.set(-10.5, 13.5, -16.5);
    this.sunLight.target.position.set(0.6, 0.0, -1.2);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 44;
    this.sunLight.shadow.camera.left = -14;
    this.sunLight.shadow.camera.right = 14;
    this.sunLight.shadow.camera.top = 14;
    this.sunLight.shadow.camera.bottom = -14;
    this.sunLight.shadow.bias = -0.00045;
    this.sunLight.shadow.normalBias = 0.022;
    this.sunLight.shadow.radius = 2.6;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Subtle cool fill light from opposite side
    this.skyFillLight = new THREE.DirectionalLight(0xc2dcff, 0.26);
    this.skyFillLight.position.set(11, 9, 10);
    this.scene.add(this.skyFillLight);

    // Physically accurate inverse-square (decay = 2.0) warm architectural point lights
    const interiorSpecs: [number, number, number, number, number][] = [
      [-0.55, 2.86, 3.55, 1.5, 9.0], // Front coffered tray & framing cutaway fill
      [-1.55, 2.86, -1.3, 1.25, 9.0], // Rear living coffered tray
      [2.65, 2.48, 2.25, 1.85, 8.5], // Kitchen island marble & subway tile glow
      [2.55, 2.38, -2.1, 1.15, 7.5], // Dining linear chandelier pool
      [0.2, 2.82, -5.2, 1.0, 8.0], // Exterior cedar soffit overhang downlights
    ];
    for (const [x, y, z, intensity, distance] of interiorSpecs) {
      const pt = new THREE.PointLight(0xffe2b5, intensity, distance, 2.0);
      pt.position.set(x, y, z);
      this.scene.add(pt);
      this.interiorLights.push(pt);
    }

    // Calibrated Architectural RectAreaLight Softboxes (GPU-only per threejs skill)
    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();

      // Subtle sliding glass door daylight portal (gives clean floor specular reflection without haze)
      this.areaPortalLight = new THREE.RectAreaLight(0xeaf4ff, 0.85, 7.2, 2.55);
      this.areaPortalLight.position.set(-0.2, 1.45, -4.05);
      this.areaPortalLight.lookAt(-0.2, 1.1, 4.0);
      this.scene.add(this.areaPortalLight);

      // Front drop ceiling cove area light
      const frontCove = new THREE.RectAreaLight(0xffdba8, 0.65, 2.6, 3.4);
      frontCove.position.set(-0.6, 3.36, 3.52);
      frontCove.lookAt(-0.6, 0.0, 3.52);
      this.scene.add(frontCove);

      // Rear living drop ceiling cove area light
      const rearCove = new THREE.RectAreaLight(0xffdba8, 0.55, 4.4, 3.4);
      rearCove.position.set(-1.62, 3.34, -1.35);
      rearCove.lookAt(-1.62, 0.0, -1.35);
      this.scene.add(rearCove);

      // Under-cabinet glossy subway tile backsplash task strip
      const backsplashStrip = new THREE.RectAreaLight(0xffe0ad, 1.25, 3.8, 0.16);
      backsplashStrip.position.set(4.74, 1.62, 2.25);
      backsplashStrip.lookAt(4.96, 1.05, 2.25);
      this.scene.add(backsplashStrip);

      this.areaCoveLights.push(frontCove, rearCove, backsplashStrip);
    }

    // 6. Procedural PBR Textures, Calibrated Physical Materials & House Assembly
    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 16);
    this.textures = createArchitecturalTextures(maxAniso);
    this.materials = createMaterialLibrary(this.textures, this.isSoftwareGl);

    this.structure = buildHouseStructure(this.materials);
    const kitchenGroup = buildKitchen(this.materials);
    const livingGroup = buildLivingAndDining(this.materials);
    const exteriorGroup = buildExteriorAndDeck(this.materials);

    this.scene.add(this.structure.group);
    this.scene.add(kitchenGroup);
    this.scene.add(livingGroup);
    this.scene.add(exteriorGroup);

    // 7. AutoCAD Technical Edge-Line Overlay (toggled via "Linhas CAD" in bottom dock)
    this.cadEdgesGroup = new THREE.Group();
    this.cadEdgesGroup.name = 'CadEdgeOverlay';
    this.cadEdgesMaterial = new THREE.LineBasicMaterial({
      color: 0x1a1d22,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    });
    this.buildCadEdges([this.structure.group, kitchenGroup, livingGroup]);
    this.cadEdgesGroup.visible = false;
    this.scene.add(this.cadEdgesGroup);

    this.hotspotPoints = TOUR_STAGES.map((s) => ({
      id: s.id,
      world: new THREE.Vector3(...s.hotspotPosition),
    }));

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // WebGL context safety & resize listener
    this.boundResize = this.handleResize.bind(this);
    this.boundContextLost = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost(true);
    };
    this.boundContextRestored = () => {
      this.callbacks.onContextLost(false);
      this.requestRender();
    };
    window.addEventListener('resize', this.boundResize);
    this.renderer.domElement.addEventListener('webglcontextlost', this.boundContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.boundContextRestored);

    this.lastTime = performance.now();
    this.goToStage(initialStage.id, 1.35);
  }

  private buildCadEdges(targets: THREE.Object3D[]) {
    this.scene.updateMatrixWorld(true);
    for (const root of targets) {
      root.traverse((obj) => {
        if (!(obj as THREE.Mesh).isMesh) return;
        const mesh = obj as THREE.Mesh;
        if (
          mesh.geometry instanceof THREE.PlaneGeometry ||
          mesh.geometry instanceof THREE.CircleGeometry ||
          mesh.geometry instanceof THREE.RingGeometry ||
          mesh.geometry instanceof THREE.SphereGeometry ||
          mesh.geometry instanceof THREE.IcosahedronGeometry
        ) {
          return;
        }
        const edgesGeo = new THREE.EdgesGeometry(mesh.geometry, 32);
        const line = new THREE.LineSegments(edgesGeo, this.cadEdgesMaterial);
        line.applyMatrix4(mesh.matrixWorld);
        this.cadEdgesGroup.add(line);
      });
    }
  }

  public setCadEdges(enabled: boolean) {
    this.cadEdgesGroup.visible = enabled;
    this.requestRender();
  }

  public setBrightnessLevel(level: number) {
    this.brightnessLevel = THREE.MathUtils.clamp(level, 0.35, 1.65);
    this.renderer.toneMappingExposure = this.baseExposure * this.brightnessLevel;
    this.requestRender();
  }

  public goToStage(stageId: string, customDuration?: number) {
    const stage = TOUR_STAGES.find((s) => s.id === stageId);
    if (!stage) return;

    this.activeStageId = stage.id;
    this.callbacks.onStageChange(stage.id);
    this.autoTourDwell = 0;

    const startPos = this.camera.position.clone();
    const endPos = new THREE.Vector3(...stage.cameraPosition);
    const startTarget = this.controls.target.clone();
    const endTarget = new THREE.Vector3(...stage.cameraTarget);

    const crossingDoorOut = startPos.z > -4.0 && endPos.z < -4.2;
    const crossingDoorIn = startPos.z < -4.2 && endPos.z > -4.0;

    const posPoints: THREE.Vector3[] = [startPos];
    const targetPoints: THREE.Vector3[] = [startTarget];

    if (crossingDoorOut && stage.approachWaypoints) {
      for (const wp of stage.approachWaypoints) {
        posPoints.push(new THREE.Vector3(...wp));
      }
      targetPoints.push(new THREE.Vector3(0.1, 1.4, -7.8));
      targetPoints.push(new THREE.Vector3(-1.4, 1.65, -6.5));
      targetPoints.push(new THREE.Vector3(0.4, 1.9, -3.5));
    } else if (crossingDoorIn) {
      posPoints.push(new THREE.Vector3(-1.2, 1.72, -8.2));
      posPoints.push(new THREE.Vector3(0.1, 1.56, -5.2));
      posPoints.push(new THREE.Vector3(0.15, 1.54, -2.4));
      targetPoints.push(new THREE.Vector3(0.15, 1.5, -2.0));
      targetPoints.push(new THREE.Vector3(0.15, 1.48, 1.2));
      targetPoints.push(endTarget.clone());
    } else if (startPos.distanceTo(endPos) > 1.8) {
      const midPos = startPos.clone().lerp(endPos, 0.5);
      midPos.x = THREE.MathUtils.clamp(midPos.x, -1.35, 1.65);
      midPos.y = Math.max(midPos.y, 1.25);
      posPoints.push(midPos);

      const midTarget = startTarget.clone().lerp(endTarget, 0.5);
      targetPoints.push(midTarget);
    }

    posPoints.push(endPos);
    targetPoints.push(endTarget);

    this.posCurve = new THREE.CatmullRomCurve3(posPoints, false, 'catmullrom', 0.45);
    this.targetCurve = new THREE.CatmullRomCurve3(targetPoints, false, 'catmullrom', 0.45);
    this.startFov = this.camera.fov;
    this.endFov = stage.fov;
    this.transitionElapsed = 0;

    if (customDuration !== undefined) {
      this.transitionDuration = customDuration;
    } else if (crossingDoorOut || crossingDoorIn) {
      this.transitionDuration = 3.4;
    } else {
      const dist = startPos.distanceTo(endPos);
      this.transitionDuration = THREE.MathUtils.clamp(1.35 + dist * 0.16, 1.45, 2.5);
    }

    this.transitionActive = true;
    this.lastTime = performance.now();
    this.requestRender();
  }

  public setAutoTour(active: boolean) {
    if (this.autoTourActive === active) return;
    this.autoTourActive = active;
    this.autoTourDwell = 0;
    this.callbacks.onAutoTourChange(active);
    if (active) {
      if (!this.transitionActive) {
        this.advanceAutoTourStage();
      }
      this.lastTime = performance.now();
      this.requestRender();
    }
  }

  public setLightingMode(mode: LightingMode) {
    if (this.lightingMode === mode) return;
    this.lightingMode = mode;

    const skyMat = this.skyMesh.material as THREE.MeshBasicMaterial;
    const fog = this.scene.fog as THREE.Fog;

    if (mode === 'daylight') {
      skyMat.map = this.daySkyTex;
      this.scene.background = new THREE.Color(0xd5e2ea);
      fog.color.setHex(0xd5e2ea);
      this.sunLight.color.setHex(0xfff2dc);
      this.sunLight.intensity = 1.75;
      this.sunLight.position.set(-10.5, 13.5, -16.5);
      this.skyFillLight.color.setHex(0xc2dcff);
      this.skyFillLight.intensity = 0.26;
      this.hemiLight.color.setHex(0xd2e6ff);
      this.hemiLight.groundColor.setHex(0x8c7760);
      this.hemiLight.intensity = 0.48;
      this.scene.environmentIntensity = 0.38;
      this.baseExposure = 0.88;
      this.materials.coveLedEmissive.emissiveIntensity = 1.25;
      this.materials.potLightEmissive.emissiveIntensity = 1.65;
      this.interiorLights.forEach((l, i) => {
        l.intensity = [1.5, 1.25, 1.85, 1.15, 1.0][i] ?? 1.2;
      });
      if (this.areaPortalLight) {
        this.areaPortalLight.color.setHex(0xeaf4ff);
        this.areaPortalLight.intensity = 0.85;
      }
      this.areaCoveLights.forEach((l, i) => {
        l.intensity = [0.65, 0.55, 1.25][i] ?? 0.6;
      });
      this.cadEdgesMaterial.color.setHex(0x1a1d22);
    } else if (mode === 'sunset') {
      skyMat.map = this.sunsetSkyTex;
      this.scene.background = new THREE.Color(0x524c58);
      fog.color.setHex(0x6d5a56);
      this.sunLight.color.setHex(0xff9f59);
      this.sunLight.intensity = 1.35;
      this.sunLight.position.set(-18, 4.8, -16);
      this.skyFillLight.color.setHex(0x8fa6d4);
      this.skyFillLight.intensity = 0.18;
      this.hemiLight.color.setHex(0x7384b0);
      this.hemiLight.groundColor.setHex(0x4a392d);
      this.hemiLight.intensity = 0.34;
      this.scene.environmentIntensity = 0.26;
      this.baseExposure = 0.86;
      this.materials.coveLedEmissive.emissiveIntensity = 1.6;
      this.materials.potLightEmissive.emissiveIntensity = 2.0;
      this.interiorLights.forEach((l, i) => {
        l.intensity = [2.2, 2.0, 2.6, 1.8, 1.8][i] ?? 2.0;
      });
      if (this.areaPortalLight) {
        this.areaPortalLight.color.setHex(0xffc799);
        this.areaPortalLight.intensity = 0.55;
      }
      this.areaCoveLights.forEach((l, i) => {
        l.intensity = [1.05, 0.95, 1.65][i] ?? 1.0;
      });
      this.cadEdgesMaterial.color.setHex(0x16181c);
    } else {
      // Night Architectural Showcase — warm cozy interior light pools, deep twilight outside
      skyMat.map = this.nightSkyTex;
      this.scene.background = new THREE.Color(0x0d1320);
      fog.color.setHex(0x111827);
      this.sunLight.color.setHex(0x7495cc);
      this.sunLight.intensity = 0.24;
      this.sunLight.position.set(-12, 16, -15);
      this.skyFillLight.color.setHex(0x445e90);
      this.skyFillLight.intensity = 0.12;
      this.hemiLight.color.setHex(0x263554);
      this.hemiLight.groundColor.setHex(0x2b221a);
      this.hemiLight.intensity = 0.2;
      this.scene.environmentIntensity = 0.14;
      this.baseExposure = 0.85;
      this.materials.coveLedEmissive.emissiveIntensity = 1.95;
      this.materials.potLightEmissive.emissiveIntensity = 2.35;
      this.interiorLights.forEach((l, i) => {
        l.intensity = [2.8, 2.5, 3.2, 2.2, 2.4][i] ?? 2.4;
      });
      if (this.areaPortalLight) {
        this.areaPortalLight.color.setHex(0x4a6696);
        this.areaPortalLight.intensity = 0.2;
      }
      this.areaCoveLights.forEach((l, i) => {
        l.intensity = [1.35, 1.15, 2.05][i] ?? 1.2;
      });
      this.cadEdgesMaterial.color.setHex(0xe6c99b);
    }

    this.renderer.toneMappingExposure = this.baseExposure * this.brightnessLevel;
    skyMat.needsUpdate = true;
    this.requestRender();
  }

  public setFramingReveal(amount: number) {
    this.targetFramingReveal = THREE.MathUtils.clamp(amount, 0, 1);
    this.lastTime = performance.now();
    this.requestRender();
  }

  public resetCurrentView() {
    this.goToStage(this.activeStageId, 1.2);
  }

  private advanceAutoTourStage() {
    const idx = TOUR_STAGES.findIndex((s) => s.id === this.activeStageId);
    const next = TOUR_STAGES[(idx + 1) % TOUR_STAGES.length];
    this.goToStage(next.id);
  }

  private projectHotspots() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (w <= 0 || h <= 0) return;

    this.camera.getWorldDirection(_camDir);
    const results: ProjectedHotspot[] = [];

    for (const hp of this.hotspotPoints) {
      _toPoint.copy(hp.world).sub(this.camera.position);
      const inFront = _toPoint.dot(_camDir) > 0.35;
      _projVec.copy(hp.world).project(this.camera);

      const x = (_projVec.x * 0.5 + 0.5) * w;
      const y = (-_projVec.y * 0.5 + 0.5) * h;
      const inBounds =
        inFront &&
        _projVec.z < 1 &&
        x > 28 &&
        x < w - 28 &&
        y > 68 &&
        y < h - 108;

      results.push({ id: hp.id, x, y, visible: inBounds });
    }

    this.callbacks.onHotspotsProject(results);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private requestRender() {
    if (this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;

    const executeFrame = () => {
      if (this.disposed) return;
      this.renderDirty = false;

      const now = performance.now();
      const dt = Math.min((now - this.lastTime) / 1000, 0.08);
      this.lastTime = now;

      let needsNextFrame = false;

      // 1. Smoothly damp drywall framing reveal slider
      if (Math.abs(this.currentFramingReveal - this.targetFramingReveal) > 0.002) {
        this.currentFramingReveal = THREE.MathUtils.damp(
          this.currentFramingReveal,
          this.targetFramingReveal,
          7,
          dt,
        );
        this.structure.setFramingReveal(this.currentFramingReveal);
        needsNextFrame = true;
      } else if (this.currentFramingReveal !== this.targetFramingReveal) {
        this.currentFramingReveal = this.targetFramingReveal;
        this.structure.setFramingReveal(this.currentFramingReveal);
      }

      // 2. Smooth CatmullRom spline camera transition
      if (this.transitionActive && this.posCurve && this.targetCurve) {
        this.transitionElapsed += dt;
        const rawT = THREE.MathUtils.clamp(
          this.transitionElapsed / this.transitionDuration,
          0,
          1,
        );
        const eased = easeInOutCubic(rawT);

        this.posCurve.getPoint(eased, _tempPos);
        this.targetCurve.getPoint(eased, _tempTarget);

        this.camera.position.copy(_tempPos);
        this.controls.target.copy(_tempTarget);

        const nextFov = THREE.MathUtils.lerp(this.startFov, this.endFov, eased);
        if (Math.abs(this.camera.fov - nextFov) > 0.02) {
          this.camera.fov = nextFov;
          this.camera.updateProjectionMatrix();
        }

        if (rawT >= 1) {
          this.transitionActive = false;
        } else {
          needsNextFrame = true;
        }
      } else if (this.autoTourActive) {
        this.autoTourDwell += dt;
        this.swayPhase += dt * 0.9;
        const stage: TourStage | undefined = TOUR_STAGES.find(
          (s) => s.id === this.activeStageId,
        );
        if (stage) {
          this.camera.position.x =
            stage.cameraPosition[0] + Math.sin(this.swayPhase) * 0.09;
          this.camera.position.y =
            stage.cameraPosition[1] + Math.cos(this.swayPhase * 0.7) * 0.025;
        }
        if (this.autoTourDwell >= this.autoTourDwellDuration) {
          this.advanceAutoTourStage();
        }
        needsNextFrame = true;
      }

      // 3. OrbitControls update
      const controlsMoved = this.controls.update();
      if (controlsMoved) {
        needsNextFrame = true;
      }

      this.renderer.render(this.scene, this.camera);
      this.projectHotspots();

      const done = () => {
        this.renderBusy = false;
        if (this.disposed) return;
        if (this.renderDirty || needsNextFrame) {
          this.requestRender();
        }
      };

      if (this.isSoftwareGl) {
        this.afterDraw(done);
      } else {
        done();
      }
    };

    this.frameId = requestAnimationFrame(executeFrame);
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.requestRender();
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.boundResize);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.boundContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.boundContextRestored);

    this.controls.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry?.dispose();
      } else if ((obj as THREE.LineSegments).isLineSegments) {
        (obj as THREE.LineSegments).geometry?.dispose();
      }
    });

    this.cadEdgesMaterial.dispose();
    this.daySkyTex.dispose();
    this.sunsetSkyTex.dispose();
    this.nightSkyTex.dispose();
    (this.skyMesh.material as THREE.Material).dispose();
    this.envRT.dispose();
    this.materials.dispose();
    this.textures.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
