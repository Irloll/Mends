import * as THREE from 'three';
import { MaterialLibrary } from '../materials';

function addBox(
  parent: THREE.Object3D,
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  cast = true,
  receive = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  parent.add(mesh);
  return mesh;
}

function createBarStool(mats: MaterialLibrary): THREE.Group {
  const stool = new THREE.Group();

  // 4 tapered walnut legs (angled slightly outward)
  const legGeo = new THREE.CylinderGeometry(0.014, 0.011, 0.68, 10);
  const legOffsets: [number, number, number, number][] = [
    [-0.16, -0.15, 0.06, -0.05],
    [0.16, -0.15, -0.06, -0.05],
    [-0.16, 0.15, 0.06, 0.05],
    [0.16, 0.15, -0.06, 0.05],
  ];
  for (const [lx, lz, rz, rx] of legOffsets) {
    const leg = new THREE.Mesh(legGeo, mats.walnutWood);
    leg.position.set(lx, 0.34, lz);
    leg.rotation.set(rx, 0, rz);
    leg.castShadow = true;
    stool.add(leg);
  }

  // Horizontal footrest bars
  addBox(stool, 0.33, 0.018, 0.018, mats.matteBlackMetal, 0, 0.22, 0.16, false, false);
  addBox(stool, 0.33, 0.018, 0.018, mats.walnutWood, 0, 0.22, -0.16, false, false);
  addBox(stool, 0.018, 0.018, 0.31, mats.walnutWood, -0.16, 0.22, 0, false, false);
  addBox(stool, 0.018, 0.018, 0.31, mats.walnutWood, 0.16, 0.22, 0, false, false);

  // Upholstered seat cushion
  addBox(stool, 0.4, 0.065, 0.38, mats.sofaLinen, 0, 0.69, 0, true, true);

  // Slightly curved upholstered backrest
  const back = addBox(stool, 0.39, 0.29, 0.055, mats.sofaLinen, -0.175, 0.85, 0, true, true);
  back.rotation.z = 0.12;

  // Grounding contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.008;
  stool.add(shadow);

  return stool;
}

function createPendantLight(mats: MaterialLibrary, dropHeight: number): THREE.Group {
  const g = new THREE.Group();

  // Ceiling canopy disc
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.055, 0.025, 16),
    mats.matteBlackMetal,
  );
  canopy.position.y = -0.012;
  g.add(canopy);

  // Slim matte-black suspension rod
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.006, 0.006, dropHeight, 8),
    mats.matteBlackMetal,
  );
  rod.position.y = -dropHeight / 2;
  g.add(rod);

  // Cylindrical matte-black pendant housing
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.042, 0.19, 18),
    mats.matteBlackMetal,
  );
  body.position.y = -dropHeight - 0.095;
  body.castShadow = true;
  g.add(body);

  // Warm glowing diffuser lens underneath
  const bulb = new THREE.Mesh(
    new THREE.CircleGeometry(0.036, 16),
    mats.potLightEmissive,
  );
  bulb.rotation.x = Math.PI / 2;
  bulb.position.y = -dropHeight - 0.191;
  g.add(bulb);

  return g;
}

export function buildKitchen(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'KitchenAssembly';

  // =========================================================================
  // 1. WATERFALL CALACATTA MARBLE ISLAND (x = 1.65..2.85, z = 0.25..4.15)
  // =========================================================================
  const island = new THREE.Group();
  island.name = 'WaterfallMarbleIsland';

  const islandX = 2.28;
  const islandZ = 2.2;
  const islandW = 1.12;
  const islandL = 3.85;
  const islandH = 0.92;

  // Marble countertop slab
  addBox(island, islandW, 0.055, islandL, mats.marbleWaterfall, islandX, islandH - 0.0275, islandZ, true, true);
  // Front & back mitered waterfall marble legs (visible hero face at z = 4.12!)
  addBox(island, islandW, islandH - 0.055, 0.055, mats.marbleWaterfall, islandX, (islandH - 0.055) / 2, islandZ + islandL / 2 - 0.0275, true, true);
  addBox(island, islandW, islandH - 0.055, 0.055, mats.marbleWaterfall, islandX, (islandH - 0.055) / 2, islandZ - islandL / 2 + 0.0275, true, true);

  // Warm oak cabinet core recessed on the left (bar stool knee overhang)
  addBox(island, 0.72, islandH - 0.13, islandL - 0.12, mats.oakCabinet, islandX + 0.16, (islandH - 0.06) / 2 + 0.04, islandZ, true, true);
  // Recessed dark toe-kick plinth
  addBox(island, 0.64, 0.09, islandL - 0.14, mats.matteBlackMetal, islandX + 0.18, 0.045, islandZ, false, false);

  // Subtle vertical fluting / drawer reveals on island oak front
  for (let i = 0; i < 4; i++) {
    const dz = islandZ - 1.3 + i * 0.88;
    addBox(island, 0.02, islandH - 0.18, 0.012, mats.matteBlackMetal, islandX - 0.2, 0.48, dz, false, false);
  }

  // Undermount matte-black sink basin & curved gooseneck faucet (TubeGeometry)
  addBox(island, 0.46, 0.02, 0.72, mats.matteBlackMetal, islandX + 0.12, islandH + 0.002, islandZ + 0.55, false, true);

  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(islandX - 0.12, islandH, islandZ + 0.55),
    new THREE.Vector3(islandX - 0.12, islandH + 0.34, islandZ + 0.55),
    new THREE.Vector3(islandX - 0.02, islandH + 0.44, islandZ + 0.55),
    new THREE.Vector3(islandX + 0.1, islandH + 0.36, islandZ + 0.55),
    new THREE.Vector3(islandX + 0.12, islandH + 0.24, islandZ + 0.55),
  ]);
  const faucet = new THREE.Mesh(
    new THREE.TubeGeometry(faucetCurve, 22, 0.013, 10, false),
    mats.matteBlackMetal,
  );
  faucet.castShadow = true;
  island.add(faucet);

  // Faucet base flange & lever handle
  const flange = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.032, 0.025, 14),
    mats.matteBlackMetal,
  );
  flange.position.set(islandX - 0.12, islandH + 0.012, islandZ + 0.55);
  island.add(flange);

  // Decorative clear glass vase with botanical olive stems on island
  const vase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.078, 0.24, 16),
    mats.slidingGlass,
  );
  vase.position.set(islandX - 0.04, islandH + 0.12, islandZ - 0.45);
  island.add(vase);

  for (let s = 0; s < 5; s++) {
    const ang = (s / 5) * Math.PI * 2;
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(islandX - 0.04, islandH + 0.05, islandZ - 0.45),
      new THREE.Vector3(islandX - 0.04 + Math.cos(ang) * 0.08, islandH + 0.36, islandZ - 0.45 + Math.sin(ang) * 0.08),
      new THREE.Vector3(islandX - 0.04 + Math.cos(ang) * 0.22, islandH + 0.56, islandZ - 0.45 + Math.sin(ang) * 0.22),
    ]);
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(stemCurve, 10, 0.005, 6, false),
      mats.barkWood,
    );
    island.add(stem);

    for (const t of [0.6, 0.8, 0.96]) {
      const lp = stemCurve.getPoint(t);
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 6),
        mats.foliageLeaf,
      );
      leaf.scale.set(1.4, 0.45, 0.8);
      leaf.position.copy(lp);
      leaf.material = mats.foliageLeaf.clone();
      (leaf.material as THREE.MeshStandardMaterial).color.setHex(0x6e8455);
      island.add(leaf);
    }
  }

  // Wooden fruit bowl near far end of island
  const bowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.09, 0.0),
    new THREE.Vector2(0.16, 0.045),
    new THREE.Vector2(0.18, 0.09),
    new THREE.Vector2(0.165, 0.09),
    new THREE.Vector2(0.13, 0.03),
    new THREE.Vector2(0.0, 0.02),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 20), mats.walnutWood);
  bowl.position.set(islandX + 0.05, islandH, islandZ - 1.12);
  bowl.castShadow = true;
  island.add(bowl);

  // Island contact shadow
  const islandShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(islandW + 0.35, islandL + 0.35),
    mats.contactShadow,
  );
  islandShadow.rotation.x = -Math.PI / 2;
  islandShadow.position.set(islandX, 0.008, islandZ);
  island.add(islandShadow);

  group.add(island);

  // 3 Bar Stools aligned along the island overhang (x = 1.48)
  for (const sz of [3.25, 2.35, 1.45]) {
    const stool = createBarStool(mats);
    stool.position.set(1.48, 0, sz);
    group.add(stool);
  }

  // 3 Hanging Matte-Black Cylinder Pendants over the island (dropping from floating soffit y = 2.87)
  for (const pz of [3.4, 2.25, 1.1]) {
    const pendant = createPendantLight(mats, 0.92);
    pendant.position.set(islandX - 0.05, 2.88, pz);
    group.add(pendant);
  }

  // =========================================================================
  // 2. REAR KITCHEN CABINETRY WALL (x = 4.38..5.05, z = -0.6..5.35)
  // =========================================================================
  const wallCab = new THREE.Group();
  wallCab.name = 'RearKitchenWall';

  const wallBackX = 5.02;

  // Integrated Oak Refrigerator / Pantry Tower (z = 4.25..5.35)
  addBox(wallCab, 0.72, 2.86, 1.08, mats.oakCabinet, wallBackX - 0.36, 1.48, 4.8, true, true);
  // Fridge lower louvered vent grille
  addBox(wallCab, 0.04, 0.14, 1.02, mats.matteBlackMetal, wallBackX - 0.72, 0.07, 4.8, false, false);
  // Fridge horizontal freezer reveal & long matte-black bar handles
  addBox(wallCab, 0.02, 0.02, 1.06, mats.matteBlackMetal, wallBackX - 0.725, 0.92, 4.8, false, false);
  addBox(wallCab, 0.045, 0.56, 0.028, mats.matteBlackMetal, wallBackX - 0.75, 1.45, 4.38, true, false);
  addBox(wallCab, 0.045, 0.028, 0.62, mats.matteBlackMetal, wallBackX - 0.75, 0.82, 4.78, true, false);

  // Lower Oak Base Cabinets & Drawers (z = 0.25..4.25)
  addBox(wallCab, 0.66, 0.84, 3.98, mats.oakCabinet, wallBackX - 0.33, 0.45, 2.25, true, true);
  // Recessed matte-black toe-kick
  addBox(wallCab, 0.58, 0.09, 3.96, mats.matteBlackMetal, wallBackX - 0.29, 0.045, 2.25, false, false);
  // Continuous recessed matte-black finger-pull channels
  addBox(wallCab, 0.025, 0.032, 3.96, mats.matteBlackMetal, wallBackX - 0.665, 0.82, 2.25, false, false);
  addBox(wallCab, 0.025, 0.028, 3.96, mats.matteBlackMetal, wallBackX - 0.665, 0.56, 2.25, false, false);
  for (const dz of [1.25, 2.25, 3.25]) {
    addBox(wallCab, 0.022, 0.78, 0.012, mats.matteBlackMetal, wallBackX - 0.665, 0.48, dz, false, false);
  }

  // White Quartz Rear Countertop
  addBox(wallCab, 0.7, 0.048, 4.02, mats.quartzCounter, wallBackX - 0.35, 0.895, 2.25, true, true);

  // Sleek Black Glass Induction Cooktop flush on countertop
  addBox(wallCab, 0.52, 0.012, 0.88, mats.matteBlackMetal, wallBackX - 0.36, 0.922, 2.25, false, true);

  // GLOSSY WHITE HANDCRAFTED SUBWAY TILE BACKSPLASH (Hero detail for Stage 3!)
  addBox(wallCab, 0.035, 0.76, 4.0, mats.subwayBacksplash, wallBackX - 0.025, 1.3, 2.25, false, true);

  // Warm Under-Cabinet LED Task Light Strip illuminating the subway tile backsplash!
  addBox(wallCab, 0.04, 0.018, 3.88, mats.coveLedEmissive, wallBackX - 0.28, 1.66, 2.25, false, false);

  // Matte Charcoal Upper Cabinets flanking Boxed Charcoal Range Hood
  // Left (rear) upper cabinet
  addBox(wallCab, 0.38, 1.24, 1.35, mats.charcoalCabinet, wallBackX - 0.19, 2.29, 0.94, true, true);
  // Right (near fridge) upper cabinet
  addBox(wallCab, 0.38, 1.24, 1.35, mats.charcoalCabinet, wallBackX - 0.19, 2.29, 3.56, true, true);
  // Sculpted protruding matte-charcoal Range Hood centered over cooktop (z = 2.25)
  addBox(wallCab, 0.56, 1.12, 1.24, mats.charcoalCabinet, wallBackX - 0.28, 2.38, 2.25, true, true);
  // Brushed stainless baffle filter plate underside of range hood
  addBox(wallCab, 0.44, 0.03, 1.14, mats.brushedStainless, wallBackX - 0.27, 1.81, 2.25, false, false);

  // Tall Oak Double-Oven Tower at far kitchen end (z = -0.58..0.24)
  addBox(wallCab, 0.72, 2.86, 0.84, mats.oakCabinet, wallBackX - 0.36, 1.48, -0.17, true, true);
  // Two built-in stainless steel wall ovens
  for (const oy of [1.06, 1.64]) {
    addBox(wallCab, 0.05, 0.48, 0.72, mats.brushedStainless, wallBackX - 0.73, oy, -0.17, true, true);
    addBox(wallCab, 0.02, 0.28, 0.58, mats.matteBlackMetal, wallBackX - 0.755, oy - 0.03, -0.17, false, false);
    // Stainless tubular oven handle
    addBox(wallCab, 0.035, 0.022, 0.62, mats.brushedStainless, wallBackX - 0.775, oy + 0.14, -0.17, false, false);
  }

  // Countertop vignette props: wooden cutting board, ceramic utensil crock, stainless toaster
  const board = addBox(wallCab, 0.024, 0.34, 0.24, mats.walnutWood, wallBackX - 0.12, 1.09, 0.92, true, true);
  board.rotation.z = -0.15;
  addBox(wallCab, 0.18, 0.19, 0.28, mats.brushedStainless, wallBackX - 0.28, 1.01, 0.55, true, true);

  const crock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.072, 0.17, 16),
    mats.ceramicLight,
  );
  crock.position.set(wallBackX - 0.26, 1.0, 3.62);
  crock.castShadow = true;
  wallCab.add(crock);

  for (let u = 0; u < 3; u++) {
    const spoon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.24, 8),
      mats.oakCabinet,
    );
    spoon.position.set(wallBackX - 0.26 + (u - 1) * 0.025, 1.12, 3.62 + (u - 1) * 0.02);
    spoon.rotation.z = (u - 1) * 0.18;
    wallCab.add(spoon);
  }

  group.add(wallCab);

  return group;
}
