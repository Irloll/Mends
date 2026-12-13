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

function createOutdoorChair(mats: MaterialLibrary): THREE.Group {
  const ch = new THREE.Group();
  for (const [lx, lz] of [
    [-0.22, -0.22],
    [0.22, -0.22],
    [-0.22, 0.22],
    [0.22, 0.22],
  ]) {
    addBox(ch, 0.036, 0.45, 0.036, mats.deckWood, lx, 0.225, lz, true, false);
  }
  addBox(ch, 0.48, 0.07, 0.46, mats.sofaLinen, 0, 0.46, 0, true, true);
  // Slatted outdoor backrest & side arms
  addBox(ch, 0.48, 0.34, 0.05, mats.deckWood, 0, 0.66, -0.22, true, true);
  addBox(ch, 0.04, 0.04, 0.46, mats.deckWood, -0.24, 0.62, 0, true, false);
  addBox(ch, 0.04, 0.04, 0.46, mats.deckWood, 0.24, 0.62, 0, true, false);
  return ch;
}

function createOutdoorLoungeSeat(mats: MaterialLibrary, width: number): THREE.Group {
  const seat = new THREE.Group();
  addBox(seat, width, 0.14, 0.8, mats.deckWood, 0, 0.22, 0, true, true);
  for (const lx of [-width / 2 + 0.06, width / 2 - 0.06]) {
    for (const lz of [-0.34, 0.34]) {
      addBox(seat, 0.055, 0.56, 0.055, mats.deckWood, lx, 0.28, lz, true, false);
    }
    addBox(seat, 0.06, 0.045, 0.78, mats.deckWood, lx, 0.56, 0, true, false);
  }
  addBox(seat, width - 0.12, 0.16, 0.72, mats.sofaLinen, 0, 0.37, 0.02, true, true);
  const back = addBox(seat, width - 0.12, 0.38, 0.16, mats.sofaLinen, 0, 0.6, -0.28, true, true);
  back.rotation.x = -0.14;
  return seat;
}

function createGourmetGrillStation(mats: MaterialLibrary): THREE.Group {
  const station = new THREE.Group();
  station.name = 'OutdoorGourmetBBQ';

  // Weatherproof dark base island body (length 3.0m along X, depth 0.86m)
  addBox(station, 3.05, 0.88, 0.84, mats.fasciaDarkMetal, 0, 0.44, 0, true, true);
  // Polished charcoal stone countertop
  addBox(station, 3.12, 0.06, 0.9, mats.charcoalCabinet, 0, 0.91, 0, true, true);
  // Backsplash riser behind grill
  addBox(station, 3.12, 0.14, 0.06, mats.charcoalCabinet, 0, 0.99, 0.42, true, true);

  // Brushed stainless steel access cabinet doors & drawers on front (-Z face)
  for (const dx of [-0.95, -0.15, 0.65]) {
    addBox(station, 0.66, 0.62, 0.035, mats.brushedStainless, dx, 0.44, -0.425, false, true);
    addBox(station, 0.024, 0.22, 0.03, mats.matteBlackMetal, dx + 0.24, 0.52, -0.45, false, false);
  }
  // Built-in glass-door outdoor beverage cooler on right end
  addBox(station, 0.54, 0.68, 0.04, mats.matteBlackMetal, 1.24, 0.42, -0.425, false, false);
  addBox(station, 0.44, 0.56, 0.045, mats.slidingGlass, 1.24, 0.42, -0.435, false, false);

  // Built-in Brushed Stainless Gas Grill (curved hood, handle, control panel, 5 knobs!)
  const grillX = -0.65;
  addBox(station, 1.02, 0.22, 0.68, mats.brushedStainless, grillX, 0.86, -0.02, true, true);
  // Curved stainless hood (half cylinder)
  const hood = new THREE.Mesh(
    new THREE.CylinderGeometry(0.3, 0.3, 1.0, 20, 1, false, 0, Math.PI),
    mats.brushedStainless,
  );
  hood.rotation.z = Math.PI / 2;
  hood.rotation.y = Math.PI;
  hood.position.set(grillX, 0.96, 0.02);
  hood.castShadow = true;
  station.add(hood);
  // Grill hood end caps
  addBox(station, 0.04, 0.3, 0.58, mats.brushedStainless, grillX - 0.49, 1.11, 0.02, false, false);
  addBox(station, 0.04, 0.3, 0.58, mats.brushedStainless, grillX + 0.49, 1.11, 0.02, false, false);
  // Stainless tubular hood handle
  const handle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.015, 0.88, 12),
    mats.brushedStainless,
  );
  handle.rotation.z = Math.PI / 2;
  handle.position.set(grillX, 1.05, -0.34);
  station.add(handle);
  // 5 Stainless control knobs
  const knobGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.03, 12);
  for (let k = 0; k < 5; k++) {
    const knob = new THREE.Mesh(knobGeo, mats.matteBlackMetal);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(grillX - 0.34 + k * 0.17, 0.82, -0.44);
    station.add(knob);
  }

  // Outdoor Bar Sink & Goose-neck Stainless Faucet
  addBox(station, 0.42, 0.02, 0.44, mats.brushedStainless, 0.55, 0.942, 0.02, false, true);
  const fCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.55, 0.94, 0.28),
    new THREE.Vector3(0.55, 1.24, 0.28),
    new THREE.Vector3(0.55, 1.28, 0.16),
    new THREE.Vector3(0.55, 1.16, 0.08),
  ]);
  station.add(new THREE.Mesh(new THREE.TubeGeometry(fCurve, 14, 0.011, 8, false), mats.brushedStainless));

  return station;
}

function createPlanterPot(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24 * scale, 0.18 * scale, 0.42 * scale, 18),
    mats.concreteWalkway,
  );
  pot.position.y = 0.21 * scale;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  // Layered ornamental foliage clusters
  const bushMat = mats.foliageLeaf.clone();
  bushMat.color.setHex(0x55743c);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(0.14 * scale, 1), bushMat);
    tuft.position.set(
      Math.cos(ang) * 0.11 * scale,
      (0.46 + (i % 2) * 0.11) * scale,
      Math.sin(ang) * 0.11 * scale,
    );
    tuft.scale.set(0.9, 1.35, 0.9);
    tuft.castShadow = true;
    g.add(tuft);
  }
  return g;
}

export function buildExteriorAndDeck(mats: MaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'ExteriorDeckAndBackyard';

  // =========================================================================
  // 1. MULTI-LEVEL WOOD DECK & STEPS (z = -4.2 to -10.2, x = -6.2 to +6.4)
  // =========================================================================
  // Main deck platform flush just below sliding door track (y = -0.03)
  addBox(group, 12.6, 0.24, 5.4, mats.deckWood, 0.1, -0.15, -6.9, false, true);

  // Two wide architectural wrap-around wood deck steps down to backyard concrete patio
  addBox(group, 13.0, 0.16, 0.55, mats.deckWood, 0.1, -0.22, -9.85, true, true);
  addBox(group, 13.4, 0.16, 0.55, mats.deckWood, 0.1, -0.36, -10.35, true, true);

  // Concrete garden patio & perimeter ground plane (extends far to horizon fog)
  addBox(group, 15.0, 0.08, 3.0, mats.concreteWalkway, 0.1, -0.45, -11.4, false, true);

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(110, 110), mats.grassGround);
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, -0.47, -14);
  lawn.receiveShadow = true;
  group.add(lawn);

  // =========================================================================
  // 2. INSTANCED MATTE-BLACK STEEL DECK RAILINGS (>20 repeated balusters!)
  // =========================================================================
  const railTopY = 0.94;
  const railBotY = 0.08;

  // Railing segments:
  // A) Far-right (kitchen/BBQ edge, x = +6.35, z = -4.4 to -9.55)
  // B) Far-left (living lounge edge, x = -6.15, z = -4.4 to -9.55)
  // C) Partial rear rail behind lounge (z = -9.55, x = -6.15 to -3.6)
  // D) Partial rear rail behind BBQ side (z = -9.55, x = 4.2 to 6.35)
  const railRuns: [number, number, number, number][] = [
    [6.35, -4.45, 6.35, -9.52],
    [-6.15, -4.45, -6.15, -9.52],
    [-6.15, -9.52, -3.45, -9.52],
    [4.1, -9.52, 6.35, -9.52],
  ];

  const balusterPositions: THREE.Vector3[] = [];
  for (const [x1, z1, x2, z2] of railRuns) {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const mx = (x1 + x2) / 2;
    const mz = (z1 + z2) / 2;
    const isZRun = Math.abs(x2 - x1) < 0.01;

    // Top & bottom rail bars
    addBox(
      group,
      isZRun ? 0.055 : len,
      0.045,
      isZRun ? len : 0.055,
      mats.matteBlackMetal,
      mx,
      railTopY,
      mz,
      true,
      false,
    );
    addBox(
      group,
      isZRun ? 0.04 : len,
      0.032,
      isZRun ? len : 0.04,
      mats.matteBlackMetal,
      mx,
      railBotY,
      mz,
      false,
      false,
    );

    // End posts
    addBox(group, 0.075, railTopY + 0.04, 0.075, mats.matteBlackMetal, x1, railTopY / 2, z1, true, false);
    addBox(group, 0.075, railTopY + 0.04, 0.075, mats.matteBlackMetal, x2, railTopY / 2, z2, true, false);

    // Collect vertical baluster positions every 13cm
    const count = Math.floor(len / 0.13);
    for (let i = 1; i < count; i++) {
      const t = i / count;
      balusterPositions.push(
        new THREE.Vector3(
          THREE.MathUtils.lerp(x1, x2, t),
          (railTopY + railBotY) / 2,
          THREE.MathUtils.lerp(z1, z2, t),
        ),
      );
    }
  }

  const balusterGeo = new THREE.BoxGeometry(0.018, railTopY - railBotY, 0.018);
  const balusters = new THREE.InstancedMesh(balusterGeo, mats.matteBlackMetal, balusterPositions.length);
  balusters.castShadow = true;
  const dummy = new THREE.Object3D();
  balusterPositions.forEach((p, idx) => {
    dummy.position.copy(p);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    balusters.setMatrixAt(idx, dummy.matrix);
  });
  balusters.instanceMatrix.needsUpdate = true;
  balusters.computeBoundingSphere();
  group.add(balusters);

  // =========================================================================
  // 3. OUTDOOR GOURMET BBQ STATION & PATIO DINING (+X side, LEFT in Img6!)
  // =========================================================================
  const bbq = createGourmetGrillStation(mats);
  bbq.position.set(4.62, -0.02, -4.92);
  group.add(bbq);

  // Outdoor Wood Dining Table & 6 Woven Patio Chairs
  const patioDining = new THREE.Group();
  patioDining.position.set(3.25, -0.02, -7.1);
  addBox(patioDining, 1.72, 0.06, 1.05, mats.deckWood, 0, 0.74, 0, true, true);
  for (const [tx, tz] of [
    [-0.74, -0.42],
    [0.74, -0.42],
    [-0.74, 0.42],
    [0.74, 0.42],
  ]) {
    addBox(patioDining, 0.075, 0.72, 0.075, mats.deckWood, tx, 0.36, tz, true, true);
  }
  const fruitBowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.1, 0.08, 16),
    mats.ceramicLight,
  );
  fruitBowl.position.set(0, 0.81, 0);
  patioDining.add(fruitBowl);

  const pChairs: [number, number, number][] = [
    [-0.44, -0.66, 0],
    [0.44, -0.66, 0],
    [-0.44, 0.66, Math.PI],
    [0.44, 0.66, Math.PI],
    [-1.04, 0, Math.PI / 2],
    [1.04, 0, -Math.PI / 2],
  ];
  for (const [cx, cz, ry] of pChairs) {
    const ch = createOutdoorChair(mats);
    ch.position.set(cx, 0, cz);
    ch.rotation.y = ry;
    patioDining.add(ch);
  }
  group.add(patioDining);

  // =========================================================================
  // 4. OUTDOOR LOUNGE SEATING AREA (-X side, RIGHT in Img6!)
  // =========================================================================
  const lounge = new THREE.Group();
  lounge.position.set(-3.45, -0.02, -7.15);

  const outSofa = createOutdoorLoungeSeat(mats, 1.85);
  outSofa.position.set(0, 0, -1.05);
  lounge.add(outSofa);

  const lChair1 = createOutdoorLoungeSeat(mats, 0.84);
  lChair1.position.set(-1.35, 0, 0.12);
  lChair1.rotation.y = Math.PI / 2;
  lounge.add(lChair1);

  const lChair2 = createOutdoorLoungeSeat(mats, 0.84);
  lChair2.position.set(1.22, 0, 0.25);
  lChair2.rotation.y = -Math.PI / 2 - 0.15;
  lounge.add(lChair2);

  // Low outdoor wooden coffee table
  addBox(lounge, 1.05, 0.05, 0.64, mats.deckWood, 0, 0.36, 0.05, true, true);
  addBox(lounge, 0.06, 0.34, 0.56, mats.deckWood, -0.44, 0.17, 0.05, true, false);
  addBox(lounge, 0.06, 0.34, 0.56, mats.deckWood, 0.44, 0.17, 0.05, true, false);
  group.add(lounge);

  // Concrete Planters with ornamental grasses around deck corners
  const planterLocations: [number, number, number, number][] = [
    [-4.35, -0.02, -5.25, 1.15],
    [-4.85, -0.02, -5.55, 0.85],
    [-5.35, -0.02, -8.95, 1.05],
    [5.85, -0.02, -8.85, 0.95],
  ];
  for (const [px, py, pz, sc] of planterLocations) {
    const p = createPlanterPot(mats, sc);
    p.position.set(px, py, pz);
    group.add(p);
  }

  // =========================================================================
  // 5. HORIZONTAL CEDAR BACKYARD PRIVACY FENCE & NATURAL LANDSCAPED GROVE
  // =========================================================================
  const fenceH = 2.05;
  const fenceY = -0.47 + fenceH / 2;
  // Back fence (z = -21.5) & side fences framing the lush backyard
  addBox(group, 28, fenceH, 0.14, mats.cedarExterior, 0, fenceY, -21.5, true, true);
  addBox(group, 0.14, fenceH, 24, mats.cedarExterior, -13.8, fenceY, -9.8, true, true);
  addBox(group, 0.14, fenceH, 24, mats.cedarExterior, 13.8, fenceY, -9.8, true, true);

  // Procedural Multi-Part Deciduous Trees + Instanced Foliage Crowns (tinted per-instance!)
  const treeSpecs: [number, number, number][] = [
    [-9.2, -14.5, 1.25],
    [-4.6, -18.2, 1.15],
    [1.8, -19.2, 1.3],
    [7.4, -17.5, 1.2],
    [11.2, -12.8, 1.18],
    [-11.2, -7.8, 1.1],
    [11.6, -6.5, 1.22],
    [-10.5, -19.5, 1.35],
    [10.2, -19.8, 1.28],
  ];

  // Collect foliage cluster transforms across all trees & garden shrubs into one InstancedMesh
  const leafInstances: { pos: THREE.Vector3; scale: THREE.Vector3; color: THREE.Color }[] = [];
  const greenPalette = [0x4c7138, 0x5d8242, 0x6b914c, 0x436632, 0x7a9a56];

  treeSpecs.forEach(([tx, tz, sc], tIdx) => {
    const tree = new THREE.Group();
    tree.position.set(tx, -0.47, tz);

    // Tapered trunk
    const trunkH = 3.2 * sc;
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * sc, 0.26 * sc, trunkH, 10),
      mats.barkWood,
    );
    trunk.position.y = trunkH / 2;
    trunk.castShadow = true;
    tree.add(trunk);

    // 3 primary angled limbs
    for (let b = 0; b < 3; b++) {
      const ang = (b / 3) * Math.PI * 2 + tIdx * 0.7;
      const limb = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06 * sc, 0.11 * sc, 1.9 * sc, 8),
        mats.barkWood,
      );
      limb.position.set(Math.cos(ang) * 0.55 * sc, trunkH * 0.88, Math.sin(ang) * 0.55 * sc);
      limb.rotation.z = -Math.cos(ang) * 0.55;
      limb.rotation.x = Math.sin(ang) * 0.55;
      tree.add(limb);
    }
    group.add(tree);

    // 7 layered foliage canopy spheres per tree
    for (let c = 0; c < 7; c++) {
      const ang = (c / 6) * Math.PI * 2 + tIdx;
      const r = c === 0 ? 0 : (1.1 + (c % 2) * 0.55) * sc;
      const cy = -0.47 + (3.6 + (c === 0 ? 1.05 : (c % 3) * 0.45)) * sc;
      const radius = (1.15 + ((c + tIdx) % 3) * 0.25) * sc;
      leafInstances.push({
        pos: new THREE.Vector3(tx + Math.cos(ang) * r, cy, tz + Math.sin(ang) * r),
        scale: new THREE.Vector3(radius * 1.15, radius * 0.82, radius * 1.05),
        color: new THREE.Color(greenPalette[(tIdx + c) % greenPalette.length]),
      });
    }
  });

  // Low garden shrubs along the backyard fence & deck edge
  const shrubCoords: [number, number, number][] = [
    [-7.8, -11.5, 0.9],
    [-6.2, -16.2, 1.05],
    [-2.5, -17.4, 0.85],
    [0.8, -16.8, 0.95],
    [4.4, -17.2, 1.1],
    [8.2, -14.8, 0.92],
    [9.2, -9.8, 0.82],
    [-8.6, -8.5, 0.88],
    [-1.2, -19.4, 1.15],
    [3.6, -19.2, 1.0],
  ];
  shrubCoords.forEach(([sx, sz, sc], sIdx) => {
    for (let k = 0; k < 3; k++) {
      leafInstances.push({
        pos: new THREE.Vector3(sx + (k - 1) * 0.55 * sc, -0.47 + 0.58 * sc, sz + (k % 2) * 0.38 * sc),
        scale: new THREE.Vector3(0.75 * sc, 0.58 * sc, 0.72 * sc),
        color: new THREE.Color(greenPalette[(sIdx + k + 1) % greenPalette.length]),
      });
    }
  });

  const foliageGeo = new THREE.IcosahedronGeometry(1, 2);
  const foliageMesh = new THREE.InstancedMesh(foliageGeo, mats.foliageLeaf, leafInstances.length);
  foliageMesh.castShadow = true;
  foliageMesh.receiveShadow = true;

  leafInstances.forEach((inst, i) => {
    dummy.position.copy(inst.pos);
    dummy.rotation.set(i * 0.4, i * 0.9, 0);
    dummy.scale.copy(inst.scale);
    dummy.updateMatrix();
    foliageMesh.setMatrixAt(i, dummy.matrix);
    foliageMesh.setColorAt(i, inst.color);
  });
  foliageMesh.instanceMatrix.needsUpdate = true;
  if (foliageMesh.instanceColor) foliageMesh.instanceColor.needsUpdate = true;
  foliageMesh.computeBoundingSphere();
  group.add(foliageMesh);

  // Decorative landscape boulders near rear garden beds
  const rockGeo = new THREE.DodecahedronGeometry(0.45, 1);
  for (const [rx, rz, sx, sy] of [
    [-2.8, -15.8, 1.3, 0.75],
    [2.2, -16.4, 1.1, 0.65],
    [6.4, -13.2, 1.0, 0.6],
  ]) {
    const rock = new THREE.Mesh(rockGeo, mats.concreteWalkway);
    rock.position.set(rx, -0.35, rz);
    rock.scale.set(sx, sy, sx * 0.9);
    rock.rotation.set(0.3, rx, 0.1);
    rock.receiveShadow = true;
    group.add(rock);
  }

  return group;
}
