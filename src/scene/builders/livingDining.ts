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

function createSectionalSofa(mats: MaterialLibrary): THREE.Group {
  const sofa = new THREE.Group();
  sofa.name = 'SectionalSofa';

  // Grounding contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 2.2), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(-0.35, 0.028, 0.0);
  sofa.add(shadow);

  // Dark walnut low plinth legs
  for (const [lx, lz] of [
    [-0.1, -1.2],
    [0.65, -1.2],
    [-0.1, 1.15],
    [0.65, 1.15],
    [-1.5, -1.2],
    [-1.5, -0.35],
  ]) {
    addBox(sofa, 0.08, 0.08, 0.08, mats.walnutWood, lx, 0.04, lz, false, false);
  }

  // Main sofa base frame running along Z (facing -X toward left TV wall)
  addBox(sofa, 0.92, 0.24, 2.58, mats.sofaLinen, 0.26, 0.2, 0.0, true, true);
  // Chaise extension toward left side at rear (-Z end)
  addBox(sofa, 1.65, 0.24, 0.95, mats.sofaLinen, -0.92, 0.2, -0.82, true, true);

  // Backrest shell (on +X side, facing living room & TV)
  addBox(sofa, 0.24, 0.68, 2.58, mats.sofaLinen, 0.62, 0.42, 0.0, true, true);
  // Near armrest (at +Z end)
  addBox(sofa, 0.92, 0.56, 0.22, mats.sofaLinen, 0.26, 0.36, 1.18, true, true);

  // 3 plush seat cushions + chaise cushion
  addBox(sofa, 0.72, 0.16, 0.78, mats.sofaLinen, 0.16, 0.39, 0.7, true, true);
  addBox(sofa, 0.72, 0.16, 0.78, mats.sofaLinen, 0.16, 0.39, -0.09, true, true);
  addBox(sofa, 1.56, 0.16, 0.88, mats.sofaLinen, -0.78, 0.39, -0.82, true, true);

  // Slightly tilted back pillows
  for (const bz of [0.68, -0.08, -0.82]) {
    const bp = addBox(sofa, 0.22, 0.44, 0.74, mats.sofaLinen, 0.43, 0.64, bz, true, true);
    bp.rotation.z = -0.14;
  }

  // Accent throw pillows in warm taupe
  const p1 = addBox(sofa, 0.12, 0.34, 0.34, mats.pillowAccent, 0.32, 0.6, 0.88, true, false);
  p1.rotation.set(0.12, 0.35, -0.2);
  const p2 = addBox(sofa, 0.12, 0.34, 0.34, mats.pillowAccent, 0.3, 0.6, -0.58, true, false);
  p2.rotation.set(-0.1, -0.28, -0.22);

  // Draped knit throw blanket over chaise edge
  addBox(sofa, 0.52, 0.04, 0.92, mats.pillowAccent, -1.25, 0.48, -0.82, true, true);
  addBox(sofa, 0.05, 0.34, 0.92, mats.pillowAccent, -1.52, 0.33, -0.82, true, true);

  return sofa;
}

function createAccentChair(mats: MaterialLibrary): THREE.Group {
  const chair = new THREE.Group();

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.028;
  chair.add(shadow);

  // Walnut frame legs & armrests
  for (const [lx, lz] of [
    [-0.32, -0.32],
    [0.32, -0.32],
    [-0.32, 0.32],
    [0.32, 0.32],
  ]) {
    addBox(chair, 0.045, 0.56, 0.045, mats.walnutWood, lx, 0.28, lz, true, false);
  }
  addBox(chair, 0.055, 0.04, 0.7, mats.walnutWood, -0.32, 0.56, 0, true, false);
  addBox(chair, 0.055, 0.04, 0.7, mats.walnutWood, 0.32, 0.56, 0, true, false);
  addBox(chair, 0.64, 0.05, 0.64, mats.walnutWood, 0, 0.28, 0, true, true);

  // Cream seat & angled backrest cushions
  addBox(chair, 0.58, 0.14, 0.6, mats.sofaLinen, 0, 0.38, 0.02, true, true);
  const back = addBox(chair, 0.58, 0.42, 0.14, mats.sofaLinen, 0, 0.62, -0.24, true, true);
  back.rotation.x = -0.18;

  return chair;
}

function createDiningChair(mats: MaterialLibrary): THREE.Group {
  const chair = new THREE.Group();

  // 4 oak legs
  for (const [lx, lz] of [
    [-0.2, -0.2],
    [0.2, -0.2],
    [-0.2, 0.2],
    [0.2, 0.2],
  ]) {
    addBox(chair, 0.032, 0.45, 0.032, mats.walnutWood, lx, 0.225, lz, true, false);
  }
  // Back vertical stiles
  addBox(chair, 0.032, 0.42, 0.032, mats.walnutWood, -0.2, 0.64, -0.2, true, false);
  addBox(chair, 0.032, 0.42, 0.032, mats.walnutWood, 0.2, 0.64, -0.2, true, false);

  // Upholstered seat & curved backrest
  addBox(chair, 0.45, 0.06, 0.44, mats.sofaLinen, 0, 0.47, 0.01, true, true);
  addBox(chair, 0.44, 0.26, 0.055, mats.sofaLinen, 0, 0.72, -0.19, true, true);

  return chair;
}

export function buildLivingAndDining(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'LivingAndDining';

  // =========================================================================
  // 1. LIVING ROOM ZONE (x = -4.6..-0.6, z = -3.4..+0.6)
  // =========================================================================
  // Woven neutral area rug (offset Y = 0.014 above oak floor so zero Z-fighting)
  addBox(group, 3.35, 0.018, 3.85, mats.wovenRug, -2.65, 0.012, -1.45, false, true);

  // Beige Linen L-Shaped Sectional Sofa
  const sofa = createSectionalSofa(mats);
  sofa.position.set(-1.72, 0, -1.55);
  group.add(sofa);

  // Walnut & Cream Accent Armchair angled near living entry
  const armchair = createAccentChair(mats);
  armchair.position.set(-3.1, 0, 0.05);
  armchair.rotation.y = 0.55;
  group.add(armchair);

  // Low Solid Walnut Slab Coffee Table (centered in front of sofa)
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-3.08, 0, -1.55);
  addBox(coffeeTable, 0.84, 0.065, 1.38, mats.walnutWood, 0, 0.34, 0, true, true);
  // Recessed thick slab pedestal base
  addBox(coffeeTable, 0.44, 0.31, 0.74, mats.walnutWood, 0, 0.155, 0, true, true);

  // Ceramic vase + botanical branch, wooden tray bowl, and stacked art books on coffee table
  const cVase = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.065, 0),
        new THREE.Vector2(0.095, 0.09),
        new THREE.Vector2(0.042, 0.19),
        new THREE.Vector2(0.048, 0.21),
      ],
      18,
    ),
    mats.ceramicLight,
  );
  cVase.position.set(0.02, 0.37, -0.32);
  cVase.castShadow = true;
  coffeeTable.add(cVase);

  addBox(coffeeTable, 0.26, 0.026, 0.34, mats.ceramicLight, 0.04, 0.385, 0.12, true, true);
  addBox(coffeeTable, 0.22, 0.024, 0.28, mats.walnutWood, 0.05, 0.41, 0.1, true, true);
  group.add(coffeeTable);

  // Floating Fluted Oak Media Console + Wall-Mounted Flat TV on left wall (x = -4.62)
  const mediaGroup = new THREE.Group();
  mediaGroup.position.set(-4.62, 0, -1.65);
  addBox(mediaGroup, 0.46, 0.48, 2.85, mats.oakCabinet, 0, 0.32, 0, true, true);
  // Subtle vertical wood door dividers
  for (let i = -2; i <= 2; i++) {
    addBox(mediaGroup, 0.02, 0.44, 0.012, mats.walnutWood, 0.23, 0.32, i * 0.52, false, false);
  }
  // Ceramic vessels on console
  const tallVessel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.068, 0.28, 16),
    mats.ceramicLight,
  );
  tallVessel.position.set(0.02, 0.7, -0.95);
  mediaGroup.add(tallVessel);

  // Sleek wall-mounted 75" flat TV on left wall
  addBox(mediaGroup, 0.045, 0.96, 1.68, mats.matteBlackMetal, -0.22, 1.46, 0.0, true, false);
  group.add(mediaGroup);

  // =========================================================================
  // 2. DINING AREA (x = 1.6..3.6, z = -3.0..-1.2)
  // =========================================================================
  const dining = new THREE.Group();
  dining.name = 'DiningSet';
  dining.position.set(2.58, 0, -2.18);

  // Solid oak rectangular dining table
  addBox(dining, 1.65, 0.055, 1.02, mats.walnutWood, 0, 0.75, 0, true, true);
  for (const [tx, tz] of [
    [-0.68, -0.38],
    [0.68, -0.38],
    [-0.68, 0.38],
    [0.68, 0.38],
  ]) {
    addBox(dining, 0.075, 0.73, 0.075, mats.walnutWood, tx, 0.365, tz, true, true);
  }

  // Centerpiece dark ceramic bowl on dining table
  const dBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.1, 0.09, 20),
    mats.walnutWood,
  );
  dBowl.position.set(0, 0.82, 0);
  dBowl.castShadow = true;
  dining.add(dBowl);

  // 6 Dining Chairs around the table (2 near, 2 far, 2 ends)
  const chairSpecs: [number, number, number][] = [
    [-0.42, 0.62, Math.PI],
    [0.42, 0.62, Math.PI],
    [-0.42, -0.62, 0],
    [0.42, -0.62, 0],
    [-0.98, 0, Math.PI / 2],
    [0.98, 0, -Math.PI / 2],
  ];
  for (const [cx, cz, ry] of chairSpecs) {
    const ch = createDiningChair(mats);
    ch.position.set(cx, 0, cz);
    ch.rotation.y = ry;
    dining.add(ch);
  }

  // Modern Linear Matte-Black Sculptural LED Chandelier over dining table
  const chand = new THREE.Group();
  chand.position.set(0, 3.16, 0);
  const canopy = new THREE.Mesh(
    new THREE.CylinderGeometry(0.08, 0.08, 0.03, 16),
    mats.matteBlackMetal,
  );
  canopy.position.y = -0.015;
  chand.add(canopy);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 1.05, 8),
    mats.matteBlackMetal,
  );
  stem.position.y = -0.53;
  chand.add(stem);

  // Two intersecting sleek linear LED bars (matching Img2 & Img6)
  addBox(chand, 1.18, 0.024, 0.028, mats.matteBlackMetal, 0, -1.06, 0, true, false);
  addBox(chand, 1.14, 0.01, 0.018, mats.coveLedEmissive, 0, -1.076, 0, false, false);
  const bar2 = addBox(chand, 0.86, 0.024, 0.028, mats.matteBlackMetal, 0, -1.11, 0, true, false);
  bar2.rotation.y = 0.58;
  const bar2Led = addBox(chand, 0.82, 0.01, 0.018, mats.coveLedEmissive, 0, -1.126, 0, false, false);
  bar2Led.rotation.y = 0.58;
  dining.add(chand);

  group.add(dining);

  // Framed Abstract Neutral Artwork on right dining wall (x = 5.01, z = -2.0)
  const art = new THREE.Group();
  art.position.set(5.0, 1.62, -2.02);
  addBox(art, 0.04, 1.18, 0.92, mats.walnutWood, 0, 0, 0, true, false);
  addBox(art, 0.045, 1.1, 0.84, mats.drywallCeiling, -0.005, 0, 0, false, false);
  const canvasMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 1.02),
    mats.artworkCanvas,
  );
  canvasMesh.rotation.y = -Math.PI / 2;
  canvasMesh.position.x = -0.03;
  art.add(canvasMesh);
  group.add(art);

  return group;
}
