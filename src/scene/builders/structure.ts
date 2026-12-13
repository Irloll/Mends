import * as THREE from 'three';
import { MaterialLibrary } from '../materials';

export interface StructureBuildResult {
  group: THREE.Group;
  drywallRevealGroup: THREE.Group;
  setFramingReveal: (amount: number) => void;
}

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

function addPotLight(
  parent: THREE.Object3D,
  mats: MaterialLibrary,
  x: number,
  y: number,
  z: number,
  radius = 0.075,
) {
  const g = new THREE.Group();
  g.position.set(x, y, z);

  const trim = new THREE.Mesh(
    new THREE.RingGeometry(radius, radius + 0.025, 24),
    mats.drywallCeiling,
  );
  trim.rotation.x = Math.PI / 2;
  trim.position.y = -0.002;
  g.add(trim);

  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 24),
    mats.potLightEmissive,
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.y = -0.004;
  g.add(lens);

  parent.add(g);
}

function addCofferedTray(
  parent: THREE.Object3D,
  mats: MaterialLibrary,
  cx: number,
  cz: number,
  width: number,
  depth: number,
  ceilingY: number,
  recessDepth: number,
  potCoords: [number, number][],
) {
  const g = new THREE.Group();
  const topY = ceilingY + recessDepth;
  const lipH = 0.08;
  const lipW = 0.14;

  // Recessed top panel
  addBox(g, width + 0.12, 0.04, depth + 0.12, mats.drywallCeiling, cx, topY + 0.02, cz, false, true);

  // Vertical recess side walls (4 sides)
  addBox(g, width, recessDepth, 0.05, mats.drywallCeiling, cx, ceilingY + recessDepth / 2, cz - depth / 2, false, true);
  addBox(g, width, recessDepth, 0.05, mats.drywallCeiling, cx, ceilingY + recessDepth / 2, cz + depth / 2, false, true);
  addBox(g, 0.05, recessDepth, depth, mats.drywallCeiling, cx - width / 2, ceilingY + recessDepth / 2, cz, false, true);
  addBox(g, 0.05, recessDepth, depth, mats.drywallCeiling, cx + width / 2, ceilingY + recessDepth / 2, cz, false, true);

  // Lower cove shelf lip around perimeter (concealing LED strip)
  addBox(g, width - 0.04, lipH, lipW, mats.drywallCeiling, cx, ceilingY + lipH / 2, cz - depth / 2 + lipW / 2, false, false);
  addBox(g, width - 0.04, lipH, lipW, mats.drywallCeiling, cx, ceilingY + lipH / 2, cz + depth / 2 - lipW / 2, false, false);
  addBox(g, lipW, lipH, depth - lipW * 2, mats.drywallCeiling, cx - width / 2 + lipW / 2, ceilingY + lipH / 2, cz, false, false);
  addBox(g, lipW, lipH, depth - lipW * 2, mats.drywallCeiling, cx + width / 2 - lipW / 2, ceilingY + lipH / 2, cz, false, false);

  // Glowing LED cove light ribbons tucked right above the lip
  const ledY = ceilingY + lipH + 0.015;
  addBox(g, width - 0.14, 0.025, 0.035, mats.coveLedEmissive, cx, ledY, cz - depth / 2 + 0.07, false, false);
  addBox(g, width - 0.14, 0.025, 0.035, mats.coveLedEmissive, cx, ledY, cz + depth / 2 - 0.07, false, false);
  addBox(g, 0.035, 0.025, depth - 0.14, mats.coveLedEmissive, cx - width / 2 + 0.07, ledY, cz, false, false);
  addBox(g, 0.035, 0.025, depth - 0.14, mats.coveLedEmissive, cx + width / 2 - 0.07, ledY, cz, false, false);

  for (const [px, pz] of potCoords) {
    addPotLight(g, mats, px, topY, pz, 0.07);
  }

  parent.add(g);
}

export function buildHouseStructure(mats: MaterialLibrary): StructureBuildResult {
  const group = new THREE.Group();
  group.name = 'HouseStructure';

  // =========================================================================
  // 1. FLOORS & FLOORING TRANSITION (x = +0.75 exact oak-to-porcelain seam)
  // =========================================================================
  // Oak hardwood zone: x from -5.1 to +0.75 (width 5.85), z from -4.2 to +8.2 (depth 12.4)
  addBox(group, 5.85, 0.12, 12.4, mats.oakFloor, -2.175, -0.06, 2.0, false, true);

  // Porcelain tile zone: x from +0.75 to +5.2 (width 4.45), z from -4.2 to +8.2 (depth 12.4)
  addBox(group, 4.45, 0.12, 12.4, mats.porcelainFloor, 2.975, -0.06, 2.0, false, true);

  // Brushed stainless T-molding floor transition strip along x = +0.75
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.008, 12.3),
    mats.transitionStrip,
  );
  strip.position.set(0.75, 0.004, 2.0);
  strip.receiveShadow = true;
  group.add(strip);

  // =========================================================================
  // 2. INTERIOR PERIMETER WALLS & BASEBOARDS
  // =========================================================================
  const ceilingY = 3.16;

  // Left Living Room outer wall (x = -5.0, z from -4.2 to +1.8)
  addBox(group, 0.24, ceilingY + 0.1, 6.2, mats.drywallInterior, -5.0, ceilingY / 2, -1.1, true, true);
  // Left living wall baseboard
  addBox(group, 0.03, 0.14, 6.0, mats.baseboard, -4.87, 0.07, -1.1, false, true);

  // Left hallway / stair back enclosure wall (x = -5.0, z from +1.8 to +8.2)
  addBox(group, 0.24, ceilingY + 0.1, 6.4, mats.drywallInterior, -5.0, ceilingY / 2, 5.0, true, true);

  // Right Kitchen & Dining outer wall (x = +5.15, z from -4.2 to +8.2)
  addBox(group, 0.24, ceilingY + 0.1, 12.5, mats.drywallInterior, 5.15, ceilingY / 2, 2.0, true, true);
  addBox(group, 0.03, 0.14, 12.3, mats.baseboard, 5.02, 0.07, 2.0, false, true);

  // Architectural floor-to-wall ambient occlusion grounding ribbons (AutoCAD/V-Ray contact realism)
  const addFloorAoStrip = (
    x: number,
    z: number,
    length: number,
    rotZ: number,
  ) => {
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(length, 0.34), mats.aoCorner);
    ao.rotation.x = -Math.PI / 2;
    ao.rotation.z = rotZ;
    ao.position.set(x, 0.005, z);
    group.add(ao);
  };
  addFloorAoStrip(-4.72, -1.1, 6.0, -Math.PI / 2);
  addFloorAoStrip(-1.88, 2.2, 2.4, -Math.PI / 2);
  addFloorAoStrip(4.85, 2.0, 12.2, Math.PI / 2);
  addFloorAoStrip(0.0, -4.02, 7.6, 0);

  // Entry rear wall behind camera (z = +8.2) with modern front entry door visible in 180-deg deck turnaround
  addBox(group, 4.4, ceilingY + 0.1, 0.24, mats.drywallInterior, -2.8, ceilingY / 2, 8.2, true, true);
  addBox(group, 4.2, ceilingY + 0.1, 0.24, mats.drywallInterior, 3.1, ceilingY / 2, 8.2, true, true);
  addBox(group, 1.6, 0.72, 0.24, mats.drywallInterior, 0.2, ceilingY - 0.32, 8.2, true, true);

  // Front entry modern dark glass-lite door at z = 8.2 (seen looking from deck through house in Img6!)
  const entryDoorGroup = new THREE.Group();
  entryDoorGroup.position.set(0.2, 0, 8.15);
  addBox(entryDoorGroup, 1.24, 2.48, 0.12, mats.matteBlackMetal, 0, 1.24, 0, false, false);
  addBox(entryDoorGroup, 1.04, 2.36, 0.08, mats.charcoalCabinet, 0, 1.2, 0.01, false, false);
  for (let i = 0; i < 4; i++) {
    addBox(entryDoorGroup, 0.78, 0.44, 0.09, mats.slidingGlass, 0, 0.42 + i * 0.54, 0.01, false, false);
  }
  group.add(entryDoorGroup);

  // =========================================================================
  // 3. GENERAL FRAMING CUTAWAY WALL & OAK STAIRCASE (Left side: x = -2.1, z = 1.6..6.5)
  // =========================================================================
  const framingGroup = new THREE.Group();
  framingGroup.name = 'GeneralFramingAndStairs';

  // The framing partition runs along x = -2.15 from z = 1.55 to z = 6.5
  // From z = 3.85 to z = 5.45 is the wide framed opening revealing the oak staircase!
  // From z = 1.55 to z = 3.85 is the iconic half-exposed cutaway wall (matching Img1 & Img3)
  const fwX = -2.15;

  // Finished drywall section at the inner corner (z = 1.15 to z = 2.55)
  addBox(framingGroup, 0.22, ceilingY, 1.35, mats.drywallInterior, fwX, ceilingY / 2, 1.82, true, true);
  // Wall return closing the stair alcove toward left outer wall
  addBox(framingGroup, 2.85, ceilingY, 0.22, mats.drywallInterior, -3.55, ceilingY / 2, 1.22, true, true);
  // Baseboards & light switch / outlet plates on the finished drywall segment
  addBox(framingGroup, 0.03, 0.14, 2.35, mats.baseboard, fwX + 0.12, 0.07, 2.32, false, true);
  addBox(framingGroup, 0.018, 0.12, 0.08, mats.baseboard, fwX + 0.12, 1.22, 1.48, false, false);
  addBox(framingGroup, 0.018, 0.11, 0.07, mats.baseboard, fwX + 0.12, 0.36, 2.02, false, false);

  // --- Exposed Douglas Fir Structural Framing (z = 2.48 to z = 6.5) ---
  // Backing OSB/sheathing panel inside the stud cavity (right side of cavity, visible through studs)
  addBox(framingGroup, 0.03, ceilingY - 0.12, 1.38, mats.framingSheathing, fwX - 0.075, ceilingY / 2, 3.16, false, true);
  addBox(framingGroup, 0.03, ceilingY - 0.12, 1.25, mats.framingSheathing, fwX - 0.075, ceilingY / 2, 5.95, false, true);

  // Bottom sole plates
  addBox(framingGroup, 0.15, 0.055, 1.42, mats.framingTimber, fwX, 0.028, 3.18, true, true);
  addBox(framingGroup, 0.15, 0.055, 1.25, mats.framingTimber, fwX, 0.028, 5.95, true, true);

  // Continuous double top plate across full framing wall
  addBox(framingGroup, 0.16, 0.095, 4.15, mats.framingTimber, fwX, ceilingY - 0.05, 4.5, true, true);

  // Heavy laminated timber header beam over the staircase opening (z = 3.72 to z = 5.42)
  addBox(framingGroup, 0.16, 0.32, 1.72, mats.framingTimber, fwX, 2.68, 4.56, true, true);
  // Cripple studs above header
  for (const cz of [4.1, 4.56, 5.02]) {
    addBox(framingGroup, 0.14, 0.28, 0.055, mats.framingTimber, fwX, 2.98, cz, true, true);
  }

  // Vertical 2x6 studs (king + jack studs flanking opening + 16" OC studs)
  const studZs = [2.52, 2.96, 3.38, 3.72, 3.82, 5.36, 5.46, 5.98, 6.45];
  for (const sz of studZs) {
    addBox(framingGroup, 0.15, ceilingY - 0.12, 0.062, mats.framingTimber, fwX, ceilingY / 2, sz, true, true);
  }

  // Horizontal fire-blocking / nogging between studs
  addBox(framingGroup, 0.14, 0.055, 0.42, mats.framingTimber, fwX, 1.48, 3.17, true, true);
  addBox(framingGroup, 0.14, 0.055, 0.34, mats.framingTimber, fwX, 1.48, 3.55, true, true);
  addBox(framingGroup, 0.14, 0.055, 0.48, mats.framingTimber, fwX, 1.42, 5.72, true, true);
  addBox(framingGroup, 0.14, 0.055, 0.46, mats.framingTimber, fwX, 1.75, 6.22, true, true);

  // Galvanized steel Simpson corner tie bracket at header-to-stud joint
  addBox(framingGroup, 0.165, 0.11, 0.09, mats.conduitSteel, fwX + 0.005, 2.48, 3.82, false, false);

  // EMT Galvanized Electrical Conduit Pipes routed through framing (TubeGeometry)
  const upperConduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(fwX + 0.02, 2.72, 2.6),
    new THREE.Vector3(fwX + 0.02, 2.52, 2.86),
    new THREE.Vector3(fwX + 0.02, 2.38, 3.15),
    new THREE.Vector3(fwX + 0.02, 2.32, 3.66),
  ]);
  const upperConduit = new THREE.Mesh(
    new THREE.TubeGeometry(upperConduitCurve, 20, 0.015, 8, false),
    mats.conduitSteel,
  );
  framingGroup.add(upperConduit);

  const vertConduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(fwX + 0.025, 2.65, 2.9),
    new THREE.Vector3(fwX + 0.025, 1.85, 2.88),
    new THREE.Vector3(fwX + 0.025, 1.25, 2.94),
  ]);
  const vertConduit = new THREE.Mesh(
    new THREE.TubeGeometry(vertConduitCurve, 16, 0.014, 8, false),
    mats.conduitSteel,
  );
  framingGroup.add(vertConduit);

  const lowConduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(fwX + 0.025, 0.34, 3.68),
    new THREE.Vector3(fwX + 0.025, 0.62, 3.66),
    new THREE.Vector3(fwX + 0.03, 0.72, 3.45),
    new THREE.Vector3(fwX + 0.03, 0.74, 3.16),
  ]);
  const lowConduit = new THREE.Mesh(
    new THREE.TubeGeometry(lowConduitCurve, 16, 0.014, 8, false),
    mats.conduitSteel,
  );
  framingGroup.add(lowConduit);

  // Horizontal conduit pipe passing through far-left studs (seen in Img3 bottom left)
  const farConduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(fwX + 0.02, 0.42, 5.42),
    new THREE.Vector3(fwX + 0.02, 0.45, 6.42),
  ]);
  framingGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(farConduitCurve, 8, 0.015, 8, false),
      mats.conduitSteel,
    ),
  );

  // Mineral wool / fiberglass insulation batts tucked in lower-mid framing cavities
  addBox(framingGroup, 0.11, 1.15, 0.39, mats.insulation, fwX - 0.01, 1.2, 2.74, false, true);
  addBox(framingGroup, 0.11, 0.92, 0.36, mats.insulation, fwX - 0.01, 0.85, 3.17, false, true);

  // Diagonal beveled drywall cutaway section (matches Img1 & Img3 exact diagonal slice!)
  const cutawayShape = new THREE.Shape();
  cutawayShape.moveTo(0, 0);
  cutawayShape.lineTo(1.18, 0);
  cutawayShape.lineTo(1.18, 1.68);
  cutawayShape.lineTo(0.74, 1.05);
  cutawayShape.lineTo(0, 0.92);
  cutawayShape.closePath();

  const cutawayGeo = new THREE.ExtrudeGeometry(cutawayShape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  const cutawayMesh = new THREE.Mesh(cutawayGeo, mats.drywallInterior);
  cutawayMesh.rotation.y = Math.PI / 2;
  cutawayMesh.position.set(fwX + 0.072, 0.0, 3.55);
  cutawayMesh.castShadow = true;
  cutawayMesh.receiveShadow = true;
  framingGroup.add(cutawayMesh);

  // Interactive Drywall Reveal Panel (controlled by the UI Framing Slider)
  const drywallRevealGroup = new THREE.Group();
  const revealMain = addBox(
    drywallRevealGroup,
    0.045,
    ceilingY - 0.02,
    1.36,
    mats.drywallInterior,
    fwX + 0.095,
    ceilingY / 2,
    3.18,
    true,
    true,
  );
  revealMain.name = 'DrywallRevealMain';
  const revealLeft = addBox(
    drywallRevealGroup,
    0.045,
    ceilingY - 0.02,
    1.22,
    mats.drywallInterior,
    fwX + 0.095,
    ceilingY / 2,
    5.96,
    true,
    true,
  );
  revealLeft.name = 'DrywallRevealLeft';
  const revealHeader = addBox(
    drywallRevealGroup,
    0.045,
    0.58,
    1.62,
    mats.drywallInterior,
    fwX + 0.095,
    2.87,
    4.57,
    false,
    true,
  );
  revealHeader.name = 'DrywallRevealHeader';
  drywallRevealGroup.visible = false;
  framingGroup.add(drywallRevealGroup);

  // --- Oak Staircase tucked behind framing opening (ascending from z = 4.9 toward z = 1.6) ---
  const stairGroup = new THREE.Group();
  stairGroup.name = 'OakStaircase';
  const stepCount = 13;
  const treadDepth = 0.27;
  const riserHeight = 0.205;
  const stairWidth = 1.24;
  const stairCenterX = -3.35;
  const startZ = 4.95;

  // Enclosed white drywall staircase cheek wall on far side
  addBox(stairGroup, 0.14, ceilingY, 4.2, mats.drywallInterior, -4.08, ceilingY / 2, 3.45, false, true);

  for (let i = 0; i < stepCount; i++) {
    const sy = i * riserHeight;
    const sz = startZ - i * treadDepth;
    // Solid riser
    addBox(stairGroup, stairWidth, riserHeight, 0.035, mats.stairOak, stairCenterX, sy + riserHeight / 2, sz + treadDepth / 2 - 0.015, true, true);
    // Solid tread with nosing overhang
    addBox(stairGroup, stairWidth + 0.02, 0.042, treadDepth + 0.035, mats.stairOak, stairCenterX, sy + riserHeight + 0.018, sz, true, true);
    // Under-step support block
    addBox(stairGroup, stairWidth - 0.04, sy + 0.04, treadDepth, mats.drywallInterior, stairCenterX, sy / 2, sz, false, true);
  }

  // Wall-mounted sloped oak handrail along far stair wall (x = -3.96)
  const railStart = new THREE.Vector3(-3.95, 1.05, startZ + 0.05);
  const railEnd = new THREE.Vector3(-3.95, 1.05 + (stepCount - 2) * riserHeight, startZ - (stepCount - 2) * treadDepth);
  const railCurve = new THREE.LineCurve3(railStart, railEnd);
  const handrail = new THREE.Mesh(
    new THREE.TubeGeometry(railCurve, 8, 0.026, 10, false),
    mats.stairOak,
  );
  handrail.castShadow = true;
  stairGroup.add(handrail);

  // Metal handrail mounting brackets
  for (const t of [0.15, 0.5, 0.85]) {
    const pt = railCurve.getPoint(t);
    addBox(stairGroup, 0.09, 0.025, 0.035, mats.matteBlackMetal, pt.x - 0.045, pt.y - 0.03, pt.z, false, false);
  }

  framingGroup.add(stairGroup);
  group.add(framingGroup);

  // =========================================================================
  // 4. MULTI-LEVEL DROP CEILING & INDIRECT LED COVES (Drop Ceiling stage)
  // =========================================================================
  const ceilingGroup = new THREE.Group();
  ceilingGroup.name = 'DropCeilingSystem';

  // Main perimeter ceiling slabs surrounding the 2 recessed coffered trays
  // Front-left slab & perimeter framing
  addBox(ceilingGroup, 10.6, 0.14, 2.7, mats.drywallCeiling, 0.1, ceilingY + 0.07, 6.85, false, true);
  // Left band beside front tray (x = -5.1 to -2.1)
  addBox(ceilingGroup, 3.0, 0.14, 4.1, mats.drywallCeiling, -3.6, ceilingY + 0.07, 3.5, false, true);
  // Right band above kitchen (x = +0.9 to +5.3)
  addBox(ceilingGroup, 4.4, 0.14, 9.7, mats.drywallCeiling, 3.1, ceilingY + 0.07, 0.65, false, true);
  // Middle bridge between front & rear trays (z = 0.65 to 1.55)
  addBox(ceilingGroup, 6.2, 0.14, 0.95, mats.drywallCeiling, -2.0, ceilingY + 0.07, 1.1, false, true);
  // Rear beam above glass doors (z = -4.2 to -3.35)
  addBox(ceilingGroup, 10.6, 0.14, 0.9, mats.drywallCeiling, 0.1, ceilingY + 0.07, -3.78, false, true);
  // Far-left strip beside rear tray (x = -5.1 to -4.15)
  addBox(ceilingGroup, 0.95, 0.14, 4.1, mats.drywallCeiling, -4.62, ceilingY + 0.07, -1.35, false, true);

  // Front Recessed Coffered Tray (above central entry hallway: x = -2.1..0.9, z = 1.55..5.5)
  addCofferedTray(
    ceilingGroup,
    mats,
    -0.6,
    3.52,
    3.0,
    3.95,
    ceilingY,
    0.26,
    [
      [-0.6, 4.35],
      [-0.6, 2.55],
    ],
  );

  // Rear Recessed Coffered Tray (above Living Room: x = -4.15..0.9, z = -3.35..0.65)
  addCofferedTray(
    ceilingGroup,
    mats,
    -1.62,
    -1.35,
    5.05,
    4.0,
    ceilingY,
    0.24,
    [
      [-3.05, -0.35],
      [-0.25, -0.35],
      [-3.05, -2.35],
      [-0.25, -2.35],
    ],
  );

  // Floating Suspended Soffit Cloud above Kitchen Island (x = 1.35..3.35, z = -0.35..4.55)
  const cloudY = ceilingY - 0.22;
  addBox(ceilingGroup, 2.0, 0.14, 4.9, mats.drywallCeiling, 2.35, cloudY, 2.1, true, true);
  // Upward neck connecting soffit cloud to main ceiling
  addBox(ceilingGroup, 1.72, 0.14, 4.62, mats.drywallCeiling, 2.35, cloudY + 0.14, 2.1, false, false);
  // Indirect warm perimeter LED cove light glowing around top of floating soffit
  addBox(ceilingGroup, 1.94, 0.03, 0.035, mats.coveLedEmissive, 2.35, cloudY + 0.085, 4.52, false, false);
  addBox(ceilingGroup, 1.94, 0.03, 0.035, mats.coveLedEmissive, 2.35, cloudY + 0.085, -0.32, false, false);
  addBox(ceilingGroup, 0.035, 0.03, 4.82, mats.coveLedEmissive, 1.38, cloudY + 0.085, 2.1, false, false);
  addBox(ceilingGroup, 0.035, 0.03, 4.82, mats.coveLedEmissive, 3.32, cloudY + 0.085, 2.1, false, false);

  // Additional perimeter recessed pot lights in main ceiling
  const perimeterPots: [number, number][] = [
    [-2.4, 4.8],
    [-2.4, 2.1],
    [4.1, 4.4],
    [4.1, 2.2],
    [4.1, 0.1],
    [2.35, 4.1],
    [2.35, 0.3],
    [2.35, -2.2],
  ];
  for (const [px, pz] of perimeterPots) {
    const py = px > 1.35 && px < 3.35 && pz > -0.35 && pz < 4.55 ? cloudY - 0.07 : ceilingY;
    addPotLight(ceilingGroup, mats, px, py, pz, 0.068);
  }

  group.add(ceilingGroup);

  // =========================================================================
  // 5. WIDE MULTI-SLIDE BLACK GLASS DOORS (z = -4.2, x = -4.1 to +3.7)
  // =========================================================================
  const doorsGroup = new THREE.Group();
  doorsGroup.name = 'MultiSlideGlassDoors';

  const doorZ = -4.2;
  const doorH = 2.74;

  // Wall piers flanking the panoramic glass opening + header beam above
  addBox(doorsGroup, 1.05, ceilingY + 0.15, 0.28, mats.drywallInterior, -4.55, ceilingY / 2, doorZ, true, true);
  addBox(doorsGroup, 1.65, ceilingY + 0.15, 0.28, mats.drywallInterior, 4.45, ceilingY / 2, doorZ, true, true);
  addBox(doorsGroup, 10.3, 0.52, 0.28, mats.drywallInterior, 0.1, doorH + 0.26, doorZ, true, true);

  // Matte-black outer perimeter anodized frame & flush floor track
  addBox(doorsGroup, 7.82, 0.09, 0.26, mats.matteBlackMetal, -0.2, doorH, doorZ, true, false);
  addBox(doorsGroup, 7.82, 0.025, 0.24, mats.matteBlackMetal, -0.2, 0.012, doorZ, false, true);
  addBox(doorsGroup, 0.09, doorH, 0.26, mats.matteBlackMetal, -4.06, doorH / 2, doorZ, true, false);
  addBox(doorsGroup, 0.09, doorH, 0.26, mats.matteBlackMetal, 3.66, doorH / 2, doorZ, true, false);

  // Helper for a glass sliding door panel (slid open to left & right sides, leaving wide central opening!)
  const addDoorPanel = (px: number, pz: number, width: number) => {
    const p = new THREE.Group();
    p.position.set(px, 0, pz);
    // 4 frame rails
    addBox(p, width, 0.08, 0.065, mats.matteBlackMetal, 0, doorH - 0.04, 0, true, false);
    addBox(p, width, 0.08, 0.065, mats.matteBlackMetal, 0, 0.05, 0, true, false);
    addBox(p, 0.075, doorH, 0.065, mats.matteBlackMetal, -width / 2 + 0.038, doorH / 2, 0, true, false);
    addBox(p, 0.075, doorH, 0.065, mats.matteBlackMetal, width / 2 - 0.038, doorH / 2, 0, true, false);
    // Glass pane
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(width - 0.15, doorH - 0.16),
      mats.slidingGlass,
    );
    glass.position.set(0, doorH / 2, 0);
    glass.renderOrder = 4;
    p.add(glass);
    // Slim matte-black pull handle
    addBox(p, 0.02, 0.32, 0.09, mats.matteBlackMetal, width * 0.42, 1.08, 0, false, false);
    doorsGroup.add(p);
  };

  // Left stacked open panels & right stacked open panels -> center x = -2.2 to +1.8 is completely open!
  addDoorPanel(-3.18, doorZ - 0.04, 1.72);
  addDoorPanel(-3.04, doorZ + 0.04, 1.72);
  addDoorPanel(2.78, doorZ - 0.04, 1.72);
  addDoorPanel(2.64, doorZ + 0.04, 1.72);

  // Corner return glass panel on the living-room corner (visible from deck in Img6!)
  const cornerFrame = new THREE.Group();
  cornerFrame.position.set(-4.06, 0, -4.16);
  addBox(cornerFrame, 0.16, doorH + 0.08, 0.16, mats.matteBlackMetal, 0, doorH / 2, 0, true, false);
  doorsGroup.add(cornerFrame);

  group.add(doorsGroup);

  // =========================================================================
  // 6. TWO-STORY MODERN REAR FACADE (Visible on Deck 180° Turnaround — Img6!)
  // =========================================================================
  const facadeGroup = new THREE.Group();
  facadeGroup.name = 'ModernRearFacade';

  // Exterior stucco cladding over rear wall piers & right/left house wings
  addBox(facadeGroup, 1.35, 3.35, 0.18, mats.exteriorStucco, -4.55, 1.68, -4.34, true, true);
  addBox(facadeGroup, 1.85, 3.35, 0.18, mats.exteriorStucco, 4.45, 1.68, -4.34, true, true);
  addBox(facadeGroup, 11.4, 0.56, 0.18, mats.exteriorStucco, 0.0, 3.02, -4.34, true, true);

  // Exterior side return walls (left & right exterior stucco shells)
  addBox(facadeGroup, 0.22, 6.8, 12.8, mats.exteriorStucco, -5.22, 3.4, 2.0, true, true);
  addBox(facadeGroup, 0.22, 6.8, 12.8, mats.exteriorStucco, 5.38, 3.4, 2.0, true, true);

  // Warm horizontal cedar wood cladding wing on kitchen side (+X, seen on LEFT in Img6!)
  addBox(facadeGroup, 2.1, 3.15, 0.35, mats.cedarExterior, 5.55, 1.58, -4.32, true, true);
  addBox(facadeGroup, 2.1, 3.0, 0.35, mats.cedarExterior, 5.55, 4.95, -4.32, true, true);
  // Dark architectural vertical framing trim around cedar bay
  addBox(facadeGroup, 0.18, 6.8, 0.44, mats.fasciaDarkMetal, 6.62, 3.4, -4.36, true, true);

  // Ground-floor dark-framed window inside cedar wing (above outdoor BBQ station)
  const addExteriorWindow = (wx: number, wy: number, wz: number, ww: number, wh: number) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    addBox(wg, ww, 0.08, 0.16, mats.matteBlackMetal, 0, wh / 2, 0, false, false);
    addBox(wg, ww, 0.08, 0.16, mats.matteBlackMetal, 0, -wh / 2, 0, false, false);
    addBox(wg, 0.08, wh, 0.16, mats.matteBlackMetal, -ww / 2, 0, 0, false, false);
    addBox(wg, 0.08, wh, 0.16, mats.matteBlackMetal, ww / 2, 0, 0, false, false);
    // Center mullion
    if (ww > 1.1) {
      addBox(wg, 0.06, wh, 0.12, mats.matteBlackMetal, 0, 0, 0, false, false);
    }
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(ww - 0.12, wh - 0.12),
      mats.slidingGlass,
    );
    pane.rotation.y = Math.PI;
    pane.position.z = -0.02;
    wg.add(pane);
    // Dark interior backing behind upper windows for realistic architectural depth
    const backing = new THREE.Mesh(
      new THREE.PlaneGeometry(ww - 0.12, wh - 0.12),
      mats.charcoalCabinet,
    );
    backing.rotation.y = Math.PI;
    backing.position.z = 0.06;
    wg.add(backing);
    facadeGroup.add(wg);
  };

  addExteriorWindow(5.55, 1.9, -4.5, 1.05, 1.35);
  addExteriorWindow(5.55, 5.1, -4.5, 1.05, 1.45);

  // Cantilevered Dark Charcoal Fascia Overhang & Warm Cedar Tongue-and-Groove Soffit!
  const soffitY = 3.28;
  const overhangDepth = 1.65;
  // Dark metal fascia wrap around rear overhang + wrapping right corner
  addBox(facadeGroup, 13.4, 0.34, 0.16, mats.fasciaDarkMetal, 0.35, soffitY + 0.16, -4.35 - overhangDepth, true, true);
  addBox(facadeGroup, 0.16, 0.34, 5.2, mats.fasciaDarkMetal, -6.28, soffitY + 0.16, -3.4, true, true);
  addBox(facadeGroup, 0.16, 0.34, 2.0, mats.fasciaDarkMetal, 6.98, soffitY + 0.16, -5.0, true, true);

  // Warm cedar wood soffit ceiling underside + exterior recessed pot lights
  addBox(facadeGroup, 13.2, 0.08, overhangDepth + 0.25, mats.cedarExterior, 0.35, soffitY, -4.35 - overhangDepth / 2, false, true);
  addBox(facadeGroup, 1.15, 0.08, 4.4, mats.cedarExterior, -5.72, soffitY, -2.9, false, true);
  // Roof deck top of cantilever
  addBox(facadeGroup, 13.3, 0.08, overhangDepth + 0.3, mats.fasciaDarkMetal, 0.35, soffitY + 0.34, -4.35 - overhangDepth / 2, true, true);

  for (const sx of [-4.8, -2.5, -0.2, 2.1, 4.4]) {
    addPotLight(facadeGroup, mats, sx, soffitY - 0.04, -5.15, 0.065);
  }
  for (const sz of [-3.6, -2.2, -0.8]) {
    addPotLight(facadeGroup, mats, -5.72, soffitY - 0.04, sz, 0.065);
  }

  // Second Story Stucco Volume (y = 3.55 to y = 6.95)
  addBox(facadeGroup, 9.6, 3.4, 11.4, mats.exteriorStucco, -0.35, 5.25, 1.35, true, true);
  // Upper dark metal roof parapet & fascia trim
  addBox(facadeGroup, 12.6, 0.28, 12.2, mats.fasciaDarkMetal, 0.45, 7.05, 1.35, true, true);

  // Second story modern rear windows (matching Img6)
  addExteriorWindow(3.35, 5.35, -4.38, 0.85, 1.55);
  addExteriorWindow(0.35, 5.45, -4.38, 2.85, 1.75);
  addExteriorWindow(-3.15, 5.35, -4.38, 1.45, 1.55);

  group.add(facadeGroup);

  const setFramingReveal = (amount: number) => {
    // amount = 0 -> fully open cutaway framing (matches Img1 & Img3)
    // amount = 1 -> fully closed finished drywall
    const clamped = THREE.MathUtils.clamp(amount, 0, 1);
    if (clamped <= 0.02) {
      drywallRevealGroup.visible = false;
    } else {
      drywallRevealGroup.visible = true;
      drywallRevealGroup.scale.set(1, clamped, 1);
      drywallRevealGroup.position.y = 0;
    }
  };

  return {
    group,
    drywallRevealGroup,
    setFramingReveal,
  };
}
