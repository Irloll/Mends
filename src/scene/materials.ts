import * as THREE from 'three';
import { TextureBundle } from './textures';

export interface MaterialLibrary {
  oakFloor: THREE.MeshPhysicalMaterial;
  porcelainFloor: THREE.MeshPhysicalMaterial;
  transitionStrip: THREE.MeshPhysicalMaterial;
  drywallInterior: THREE.MeshStandardMaterial;
  drywallCeiling: THREE.MeshStandardMaterial;
  exteriorStucco: THREE.MeshStandardMaterial;
  baseboard: THREE.MeshStandardMaterial;
  framingTimber: THREE.MeshStandardMaterial;
  framingSheathing: THREE.MeshStandardMaterial;
  conduitSteel: THREE.MeshPhysicalMaterial;
  insulation: THREE.MeshStandardMaterial;
  stairOak: THREE.MeshPhysicalMaterial;
  marbleWaterfall: THREE.MeshPhysicalMaterial;
  quartzCounter: THREE.MeshPhysicalMaterial;
  subwayBacksplash: THREE.MeshPhysicalMaterial;
  oakCabinet: THREE.MeshPhysicalMaterial;
  charcoalCabinet: THREE.MeshPhysicalMaterial;
  matteBlackMetal: THREE.MeshPhysicalMaterial;
  brushedStainless: THREE.MeshPhysicalMaterial;
  fasciaDarkMetal: THREE.MeshStandardMaterial;
  cedarExterior: THREE.MeshStandardMaterial;
  deckWood: THREE.MeshStandardMaterial;
  slidingGlass: THREE.MeshPhysicalMaterial;
  sofaLinen: THREE.MeshPhysicalMaterial;
  pillowAccent: THREE.MeshPhysicalMaterial;
  walnutWood: THREE.MeshPhysicalMaterial;
  wovenRug: THREE.MeshStandardMaterial;
  ceramicLight: THREE.MeshPhysicalMaterial;
  artworkCanvas: THREE.MeshStandardMaterial;
  coveLedEmissive: THREE.MeshStandardMaterial;
  potLightEmissive: THREE.MeshStandardMaterial;
  grassGround: THREE.MeshStandardMaterial;
  concreteWalkway: THREE.MeshStandardMaterial;
  barkWood: THREE.MeshStandardMaterial;
  foliageLeaf: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  aoCorner: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(
  textures: TextureBundle,
  isSoftwareGl: boolean,
): MaterialLibrary {
  const oakFloor = new THREE.MeshPhysicalMaterial({
    map: textures.oak.albedo,
    normalMap: textures.oak.normal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.oak.roughness,
    roughness: 0.92,
    metalness: 0.02,
    clearcoat: 0.24,
    clearcoatRoughness: 0.36,
    envMapIntensity: 0.95,
  });

  const porcelainFloor = new THREE.MeshPhysicalMaterial({
    map: textures.porcelain.albedo,
    normalMap: textures.porcelain.normal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: textures.porcelain.roughness,
    roughness: 0.85,
    metalness: 0.03,
    clearcoat: 0.32,
    clearcoatRoughness: 0.28,
    envMapIntensity: 1.05,
  });

  const transitionStrip = new THREE.MeshPhysicalMaterial({
    color: 0xc9c7c0,
    roughness: 0.2,
    metalness: 0.94,
    anisotropy: 0.75,
    envMapIntensity: 1.25,
  });

  const drywallInterior = new THREE.MeshStandardMaterial({
    color: 0xf1eee7,
    normalMap: textures.stucco.normal,
    normalScale: new THREE.Vector2(0.14, 0.14),
    roughnessMap: textures.stucco.roughness,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.55,
  });

  const drywallCeiling = new THREE.MeshStandardMaterial({
    color: 0xf5f2ec,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.5,
  });

  const exteriorStucco = new THREE.MeshStandardMaterial({
    map: textures.stucco.albedo,
    normalMap: textures.stucco.normal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.stucco.roughness,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.6,
  });

  const baseboard = new THREE.MeshStandardMaterial({
    color: 0xf7f5f0,
    roughness: 0.42,
    metalness: 0.0,
    envMapIntensity: 0.75,
  });

  const framingTimber = new THREE.MeshStandardMaterial({
    map: textures.framingWood.albedo,
    normalMap: textures.framingWood.normal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.framingWood.roughness,
    roughness: 0.96,
    metalness: 0.0,
    envMapIntensity: 0.65,
  });

  const framingSheathing = new THREE.MeshStandardMaterial({
    map: textures.osbSheathing.albedo,
    normalMap: textures.osbSheathing.normal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: textures.osbSheathing.roughness,
    roughness: 0.98,
    metalness: 0.0,
  });

  const conduitSteel = new THREE.MeshPhysicalMaterial({
    color: 0xc2c7cb,
    roughness: 0.24,
    metalness: 0.92,
    anisotropy: 0.7,
    envMapIntensity: 1.3,
  });

  const insulation = new THREE.MeshStandardMaterial({
    map: textures.insulationAlbedo,
    roughness: 0.98,
    metalness: 0.0,
  });

  const stairOak = new THREE.MeshPhysicalMaterial({
    map: textures.oak.albedo,
    normalMap: textures.oak.normal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: textures.oak.roughness,
    color: 0xe8d6bf,
    roughness: 0.88,
    metalness: 0.02,
    clearcoat: 0.28,
    clearcoatRoughness: 0.34,
    envMapIntensity: 0.9,
  });

  const marbleWaterfall = new THREE.MeshPhysicalMaterial({
    map: textures.marble.albedo,
    normalMap: textures.marble.normal,
    normalScale: new THREE.Vector2(0.2, 0.2),
    roughnessMap: textures.marble.roughness,
    roughness: 0.75,
    metalness: 0.02,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    reflectivity: 0.92,
    envMapIntensity: 1.35,
  });

  const quartzCounter = new THREE.MeshPhysicalMaterial({
    color: 0xf2efe9,
    normalMap: textures.stucco.normal,
    normalScale: new THREE.Vector2(0.08, 0.08),
    roughness: 0.16,
    metalness: 0.02,
    clearcoat: 0.82,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.2,
  });

  const subwayBacksplash = new THREE.MeshPhysicalMaterial({
    map: textures.subway.albedo,
    normalMap: textures.subway.normal,
    normalScale: new THREE.Vector2(1.05, 1.05),
    roughnessMap: textures.subway.roughness,
    roughness: 0.82,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.45,
  });

  const oakCabinet = new THREE.MeshPhysicalMaterial({
    map: textures.oak.albedo,
    normalMap: textures.oak.normal,
    normalScale: new THREE.Vector2(0.38, 0.38),
    roughnessMap: textures.oak.roughness,
    color: 0xdbb994,
    roughness: 0.92,
    metalness: 0.02,
    clearcoat: 0.16,
    clearcoatRoughness: 0.44,
    envMapIntensity: 0.85,
  });

  const charcoalCabinet = new THREE.MeshPhysicalMaterial({
    color: 0x2f3134,
    roughness: 0.44,
    metalness: 0.12,
    clearcoat: 0.18,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.95,
  });

  const matteBlackMetal = new THREE.MeshPhysicalMaterial({
    color: 0x1b1d20,
    roughness: 0.3,
    metalness: 0.84,
    anisotropy: 0.4,
    envMapIntensity: 1.15,
  });

  const brushedStainless = new THREE.MeshPhysicalMaterial({
    color: 0xd8dbde,
    roughness: 0.19,
    metalness: 0.96,
    anisotropy: 0.85,
    clearcoat: 0.2,
    clearcoatRoughness: 0.25,
    envMapIntensity: 1.4,
  });

  const fasciaDarkMetal = new THREE.MeshStandardMaterial({
    color: 0x35383c,
    roughness: 0.38,
    metalness: 0.64,
    envMapIntensity: 1.1,
  });

  const cedarExterior = new THREE.MeshStandardMaterial({
    map: textures.cedar.albedo,
    normalMap: textures.cedar.normal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.cedar.roughness,
    roughness: 0.96,
    metalness: 0.02,
    envMapIntensity: 0.78,
  });

  const deckWood = new THREE.MeshStandardMaterial({
    map: textures.deck.albedo,
    normalMap: textures.deck.normal,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughnessMap: textures.deck.roughness,
    roughness: 0.95,
    metalness: 0.02,
    envMapIntensity: 0.82,
  });

  const slidingGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdbe9ef,
    metalness: 0.04,
    roughness: 0.04,
    transmission: isSoftwareGl ? 0 : 0.9,
    transparent: true,
    opacity: isSoftwareGl ? 0.22 : 0.96,
    ior: 1.52,
    thickness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.45,
    depthWrite: false,
  });

  const sofaLinen = new THREE.MeshPhysicalMaterial({
    map: textures.linen.albedo,
    normalMap: textures.linen.normal,
    normalScale: new THREE.Vector2(0.42, 0.42),
    roughnessMap: textures.linen.roughness,
    roughness: 0.96,
    metalness: 0.0,
    sheen: 0.55,
    sheenRoughness: 0.74,
    sheenColor: new THREE.Color(0xf4efe6),
  });

  const pillowAccent = new THREE.MeshPhysicalMaterial({
    color: 0x998772,
    normalMap: textures.linen.normal,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.5,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color(0xcabaa5),
  });

  const walnutWood = new THREE.MeshPhysicalMaterial({
    map: textures.framingWood.albedo,
    normalMap: textures.framingWood.normal,
    normalScale: new THREE.Vector2(0.35, 0.35),
    color: 0x876040,
    roughness: 0.42,
    metalness: 0.03,
    clearcoat: 0.32,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.95,
  });

  const wovenRug = new THREE.MeshStandardMaterial({
    map: textures.rug.albedo,
    normalMap: textures.rug.normal,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: textures.rug.roughness,
    roughness: 0.98,
    metalness: 0.0,
  });

  const ceramicLight = new THREE.MeshPhysicalMaterial({
    color: 0xe8e1d6,
    roughness: 0.32,
    metalness: 0.02,
    clearcoat: 0.45,
    clearcoatRoughness: 0.24,
  });

  const artworkCanvas = new THREE.MeshStandardMaterial({
    map: textures.artworkAlbedo,
    normalMap: textures.linen.normal,
    normalScale: new THREE.Vector2(0.2, 0.2),
    roughness: 0.88,
    metalness: 0.0,
  });

  const coveLedEmissive = new THREE.MeshStandardMaterial({
    color: 0xfff2d6,
    emissive: new THREE.Color(0xffcf82),
    emissiveIntensity: 1.25,
    roughness: 0.3,
    metalness: 0.0,
    toneMapped: true,
  });

  const potLightEmissive = new THREE.MeshStandardMaterial({
    color: 0xfffaf0,
    emissive: new THREE.Color(0xffe7b8),
    emissiveIntensity: 1.65,
    roughness: 0.25,
    metalness: 0.0,
    toneMapped: true,
  });

  const grassGround = new THREE.MeshStandardMaterial({
    map: textures.grassAlbedo,
    normalMap: textures.grassNormal,
    normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: 0.95,
    metalness: 0.0,
  });

  const concreteWalkway = new THREE.MeshStandardMaterial({
    color: 0xc8c5be,
    normalMap: textures.stucco.normal,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: textures.stucco.roughness,
    roughness: 0.92,
    metalness: 0.0,
  });

  const barkWood = new THREE.MeshStandardMaterial({
    color: 0x5c4a3a,
    normalMap: textures.framingWood.normal,
    normalScale: new THREE.Vector2(0.9, 0.9),
    roughness: 0.94,
    metalness: 0.0,
  });

  const foliageLeaf = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.82,
    metalness: 0.0,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: textures.contactShadow,
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const aoCorner = new THREE.MeshBasicMaterial({
    map: textures.aoCornerGradient,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const all: THREE.Material[] = [
    oakFloor,
    porcelainFloor,
    transitionStrip,
    drywallInterior,
    drywallCeiling,
    exteriorStucco,
    baseboard,
    framingTimber,
    framingSheathing,
    conduitSteel,
    insulation,
    stairOak,
    marbleWaterfall,
    quartzCounter,
    subwayBacksplash,
    oakCabinet,
    charcoalCabinet,
    matteBlackMetal,
    brushedStainless,
    fasciaDarkMetal,
    cedarExterior,
    deckWood,
    slidingGlass,
    sofaLinen,
    pillowAccent,
    walnutWood,
    wovenRug,
    ceramicLight,
    artworkCanvas,
    coveLedEmissive,
    potLightEmissive,
    grassGround,
    concreteWalkway,
    barkWood,
    foliageLeaf,
    contactShadow,
    aoCorner,
  ];

  return {
    oakFloor,
    porcelainFloor,
    transitionStrip,
    drywallInterior,
    drywallCeiling,
    exteriorStucco,
    baseboard,
    framingTimber,
    framingSheathing,
    conduitSteel,
    insulation,
    stairOak,
    marbleWaterfall,
    quartzCounter,
    subwayBacksplash,
    oakCabinet,
    charcoalCabinet,
    matteBlackMetal,
    brushedStainless,
    fasciaDarkMetal,
    cedarExterior,
    deckWood,
    slidingGlass,
    sofaLinen,
    pillowAccent,
    walnutWood,
    wovenRug,
    ceramicLight,
    artworkCanvas,
    coveLedEmissive,
    potLightEmissive,
    grassGround,
    concreteWalkway,
    barkWood,
    foliageLeaf,
    contactShadow,
    aoCorner,
    dispose: () => {
      for (const m of all) m.dispose();
    },
  };
}
