import * as THREE from 'three';

export interface Monster3DRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wings?: { left: THREE.Object3D; right: THREE.Object3D };
  tails?: THREE.Object3D[];
  head?: THREE.Object3D;
  orb?: THREE.Object3D;
  halo?: THREE.Object3D;
  segments?: THREE.Object3D[];
  hitMeshes: THREE.Mesh[];
  iceCage: THREE.Group;
}

export interface Hero3DRig {
  root: THREE.Group;
  standeeGroup: THREE.Group;
  swordGroup: THREE.Group;
  shieldDome: THREE.Mesh;
  auraRing: THREE.Mesh;
  portraitMat: THREE.MeshStandardMaterial;
}

function makeMat(
  color: number,
  opts: {
    roughness?: number;
    metalness?: number;
    emissive?: number;
    emissiveIntensity?: number;
    transparent?: boolean;
    opacity?: number;
    clearcoat?: number;
    sheen?: number;
    side?: THREE.Side;
  } = {}
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: opts.roughness ?? 0.28,
    metalness: opts.metalness ?? 0.14,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    clearcoat: opts.clearcoat ?? 0.5,
    clearcoatRoughness: 0.2,
    sheen: opts.sheen ?? 0,
    side: opts.side ?? THREE.FrontSide,
  });
}

function makeTaperedTube(
  points: THREE.Vector3[],
  rStart: number,
  rEnd: number,
  mat: THREE.Material,
  tubularSegments = 24,
  radialSegments = 12
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const geo = new THREE.TubeGeometry(curve, tubularSegments, 1, radialSegments, false);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const center = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= tubularSegments; i += 1) {
    const t = i / tubularSegments;
    const radius = rStart + (rEnd - rStart) * Math.pow(t, 0.85);
    curve.getPointAt(t, center);
    for (let j = 0; j <= radialSegments; j += 1) {
      const idx = i * (radialSegments + 1) + j;
      v.fromBufferAttribute(pos, idx).sub(center).multiplyScalar(radius).add(center);
      pos.setXYZ(idx, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

function makeFlameTeardropGeo(radius = 0.22, height = 0.72, segs = 16): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 12; i += 1) {
    const t = i / 12;
    const r = radius * Math.sin(t * Math.PI) * (1 - 0.55 * t) + 0.002;
    const y = t * height;
    pts.push(new THREE.Vector2(r, y));
  }
  pts.push(new THREE.Vector2(0.001, height * 1.08));
  return new THREE.LatheGeometry(pts, segs);
}

function makeRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function makeDragonWingShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.quadraticCurveTo(0.45 * scale, 0.78 * scale, 1.42 * scale, 0.96 * scale);
  s.quadraticCurveTo(1.78 * scale, 0.98 * scale, 1.98 * scale, 0.76 * scale);
  // Scalloped bat-dragon trailing edge
  s.quadraticCurveTo(1.52 * scale, 0.5 * scale, 1.44 * scale, 0.14 * scale);
  s.quadraticCurveTo(1.12 * scale, 0.34 * scale, 0.96 * scale, -0.06 * scale);
  s.quadraticCurveTo(0.68 * scale, 0.16 * scale, 0.48 * scale, -0.18 * scale);
  s.quadraticCurveTo(0.24 * scale, 0.04 * scale, 0, -0.12 * scale);
  s.closePath();
  return s;
}

function makeCraneWingShape(scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.55 * scale, 0.62 * scale, 1.38 * scale, 0.68 * scale, 2.15 * scale, 0.22 * scale);
  // Graceful swept feather tips
  s.quadraticCurveTo(1.78 * scale, 0.02 * scale, 1.54 * scale, -0.18 * scale);
  s.quadraticCurveTo(1.36 * scale, -0.08 * scale, 1.18 * scale, -0.3 * scale);
  s.quadraticCurveTo(0.95 * scale, -0.16 * scale, 0.72 * scale, -0.36 * scale);
  s.quadraticCurveTo(0.42 * scale, -0.16 * scale, 0, -0.22 * scale);
  s.closePath();
  return s;
}

function createExpressiveEyes(
  head: THREE.Object3D,
  irisColor: number,
  browColor: number,
  spacing = 0.24,
  y = 0.08,
  z = 0.46,
  radius = 0.115
): void {
  const whiteMat = makeMat(0xf8fafc, { roughness: 0.12, clearcoat: 1 });
  const pupilMat = makeMat(0x090d16, { roughness: 0.04, metalness: 0.3, clearcoat: 1 });
  const irisMat = makeMat(irisColor, {
    roughness: 0.08,
    emissive: irisColor,
    emissiveIntensity: 1.3,
    clearcoat: 1,
  });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const browMat = makeMat(browColor, { roughness: 0.28, metalness: 0.35 });

  for (const side of [-1, 1]) {
    const eye = new THREE.Group();
    eye.position.set(side * spacing, y, z);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 18), whiteMat);
    sclera.scale.set(1.04, 1.08, 0.72);
    eye.add(sclera);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.78, 16, 16), irisMat);
    iris.scale.set(1, 1.05, 0.5);
    iris.position.set(0, 0, radius * 0.48);
    eye.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.46, 14, 14), pupilMat);
    pupil.scale.set(1, 1.08, 0.45);
    pupil.position.set(0, 0, radius * 0.74);
    eye.add(pupil);

    const glintBig = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.22, 10, 10), shineMat);
    glintBig.position.set(side * -0.024, radius * 0.36, radius * 0.92);
    eye.add(glintBig);

    const glintSm = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.11, 8, 8), shineMat);
    glintSm.position.set(side * 0.026, -radius * 0.22, radius * 0.88);
    eye.add(glintSm);

    head.add(eye);

    // Sculpted arched eyebrow
    const brow = makeTaperedTube(
      [
        new THREE.Vector3(side * (spacing - radius * 0.9), y + radius * 0.95, z + 0.02),
        new THREE.Vector3(side * spacing, y + radius * 1.28, z + 0.06),
        new THREE.Vector3(side * (spacing + radius * 1.15), y + radius * 1.02, z - 0.04),
      ],
      radius * 0.28,
      radius * 0.08,
      browMat,
      10,
      8
    );
    head.add(brow);
  }
}

function addIceCage(parent: THREE.Group): THREE.Group {
  const iceCage = new THREE.Group();
  const iceMat = makeMat(0x67e8f9, {
    roughness: 0.08,
    metalness: 0.1,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.52,
    transparent: true,
    opacity: 0.44,
    clearcoat: 1,
  });
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const h = 1.25 + (i % 3) * 0.34;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), iceMat);
    shard.scale.set(0.85, h * 1.15, 0.72);
    shard.position.set(Math.cos(angle) * 0.96, h * 0.48, Math.sin(angle) * 0.96);
    shard.rotation.z = Math.cos(angle) * -0.22;
    shard.rotation.x = Math.sin(angle) * 0.22;
    iceCage.add(shard);
  }
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.12, 8), iceMat);
  ring.position.y = 0.06;
  iceCage.add(ring);
  iceCage.visible = false;
  parent.add(iceCage);
  return iceCage;
}

function makePlinth(radius: number, color: number, accent: number): THREE.Group {
  const g = new THREE.Group();
  const pts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 1.12, 0),
    new THREE.Vector2(radius * 1.06, 0.1),
    new THREE.Vector2(radius * 0.92, 0.16),
    new THREE.Vector2(radius * 0.96, 0.22),
    new THREE.Vector2(0, 0.22),
  ];
  const base = new THREE.Mesh(
    new THREE.LatheGeometry(pts, 32),
    makeMat(color, { roughness: 0.25, metalness: 0.35, clearcoat: 0.85 })
  );
  base.receiveShadow = true;
  g.add(base);

  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 0.96, 0.036, 12, 48),
    makeMat(accent, { roughness: 0.2, metalness: 0.9, emissive: accent, emissiveIntensity: 0.55 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.19;
  g.add(rim);
  return g;
}

/**
 * 1. Ngọc Long Con (HSK 2) — Smooth Pop Mart jade baby dragon with curved horns,
 *    scalloped translucent wings, S-curved tail, expressive glossy eyes, and golden pearl.
 */
function buildJadeDragon(): Monster3DRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  const hitMeshes: THREE.Mesh[] = [];

  const jadeMat = makeMat(0x10b981, {
    roughness: 0.14,
    metalness: 0.12,
    emissive: 0x065f46,
    emissiveIntensity: 0.36,
    clearcoat: 1.0,
  });
  const mintMat = makeMat(0x6ee7b7, { roughness: 0.22, metalness: 0.05, clearcoat: 0.8 });
  const wingMemMat = makeMat(0x34d399, {
    roughness: 0.2,
    emissive: 0x059669,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.86,
    clearcoat: 0.9,
  });
  const goldMat = makeMat(0xfbbf24, {
    roughness: 0.16,
    metalness: 0.92,
    emissive: 0xb45309,
    emissiveIntensity: 0.28,
    clearcoat: 1,
  });

  root.add(makePlinth(1.02, 0x064e3b, 0x34d399));

  // Sculpted pear-shaped body via LatheGeometry
  const bodyPts = [
    new THREE.Vector2(0.01, 0.22),
    new THREE.Vector2(0.56, 0.28),
    new THREE.Vector2(0.72, 0.62),
    new THREE.Vector2(0.62, 1.02),
    new THREE.Vector2(0.38, 1.32),
    new THREE.Vector2(0.24, 1.44),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 32), jadeMat);
  torso.castShadow = true;
  bodyGroup.add(torso);
  hitMeshes.push(torso);

  // Layered segmented golden belly scales
  for (let i = 0; i < 4; i += 1) {
    const scalePlate = new THREE.Mesh(
      new THREE.TorusGeometry(0.42 - i * 0.04, 0.095, 10, 20, Math.PI * 0.72),
      mintMat
    );
    scalePlate.position.set(0, 0.48 + i * 0.19, 0.22 - i * 0.03);
    scalePlate.rotation.set(Math.PI / 2 - 0.18, 0, Math.PI * 0.14);
    bodyGroup.add(scalePlate);
  }

  // Smooth sculpted head
  const head = new THREE.Group();
  head.position.set(0, 1.62, 0.14);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 32), jadeMat);
  skull.scale.set(1.1, 0.94, 1.0);
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 24), mintMat);
  snout.scale.set(1.18, 0.7, 0.92);
  snout.position.set(0, -0.1, 0.42);
  head.add(snout);

  for (const side of [-1, 1]) {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), makeMat(0x064e3b));
    nostril.position.set(side * 0.12, -0.02, 0.69);
    head.add(nostril);

    // Sweeping organic curved golden antlers
    const horn = makeTaperedTube(
      [
        new THREE.Vector3(side * 0.22, 0.36, -0.02),
        new THREE.Vector3(side * 0.44, 0.68, -0.16),
        new THREE.Vector3(side * 0.34, 0.94, -0.28),
      ],
      0.11,
      0.022,
      goldMat,
      18,
      12
    );
    head.add(horn);

    // Curly flowing golden whiskers
    const whisker = makeTaperedTube(
      [
        new THREE.Vector3(side * 0.34, -0.12, 0.56),
        new THREE.Vector3(side * 0.68, -0.18, 0.44),
        new THREE.Vector3(side * 0.82, 0.04, 0.22),
      ],
      0.036,
      0.01,
      goldMat,
      16,
      8
    );
    head.add(whisker);

    // Leaf-like jade ears
    const earShape = new THREE.Shape();
    earShape.moveTo(0, 0);
    earShape.quadraticCurveTo(0.24, 0.14, 0.4, 0.02);
    earShape.quadraticCurveTo(0.22, -0.18, 0, -0.06);
    const ear = new THREE.Mesh(
      new THREE.ExtrudeGeometry(earShape, { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3 }),
      mintMat
    );
    ear.position.set(side * 0.46, 0.12, -0.08);
    ear.rotation.y = side * (side > 0 ? 0.4 : Math.PI - 0.4);
    ear.rotation.z = side * 0.18;
    head.add(ear);
  }

  createExpressiveEyes(head, 0xf59e0b, 0xfbbf24, 0.26, 0.1, 0.46, 0.12);
  bodyGroup.add(head);

  // Scalloped curved dragon wings with golden leading rib
  const leftWing = new THREE.Group();
  leftWing.position.set(-0.46, 1.12, -0.18);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.46, 1.12, -0.18);
  const dWingGeo = new THREE.ExtrudeGeometry(makeDragonWingShape(0.76), {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  for (const [wg, side] of [[leftWing, -1], [rightWing, 1]] as const) {
    const wMesh = new THREE.Mesh(dWingGeo, wingMemMat);
    wMesh.scale.x = side;
    wMesh.rotation.y = side * -0.25;
    wMesh.castShadow = true;
    wg.add(wMesh);
    const rib = makeTaperedTube(
      [
        new THREE.Vector3(0, 0, 0.02),
        new THREE.Vector3(side * 0.42, 0.56, 0.02),
        new THREE.Vector3(side * 1.48, 0.58, 0.02),
      ],
      0.06,
      0.015,
      goldMat,
      16,
      8
    );
    wg.add(rib);
    bodyGroup.add(wg);
  }

  // Smooth S-curved dragon tail + glowing lotus fin
  const tail = makeTaperedTube(
    [
      new THREE.Vector3(0, 0.42, -0.45),
      new THREE.Vector3(0.42, 0.36, -0.98),
      new THREE.Vector3(0.18, 0.68, -1.52),
      new THREE.Vector3(-0.22, 1.05, -1.42),
    ],
    0.26,
    0.06,
    jadeMat,
    28,
    14
  );
  bodyGroup.add(tail);
  const tailTip = new THREE.Mesh(makeFlameTeardropGeo(0.22, 0.56), goldMat);
  tailTip.position.set(-0.22, 1.02, -1.42);
  tailTip.rotation.z = 0.45;
  bodyGroup.add(tailTip);

  // Cute cupped paws holding radiant golden pearl
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 28, 28),
    makeMat(0xfef08a, { roughness: 0.05, metalness: 0.3, emissive: 0xf59e0b, emissiveIntensity: 1.7, clearcoat: 1 })
  );
  orb.position.set(0, 0.96, 0.88);
  bodyGroup.add(orb);

  for (const side of [-1, 1]) {
    const arm = makeTaperedTube(
      [
        new THREE.Vector3(side * 0.44, 1.02, 0.16),
        new THREE.Vector3(side * 0.48, 0.9, 0.56),
        new THREE.Vector3(side * 0.24, 0.94, 0.8),
      ],
      0.13,
      0.1,
      jadeMat,
      14,
      10
    );
    bodyGroup.add(arm);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 18), jadeMat);
    foot.scale.set(0.95, 0.66, 1.32);
    foot.position.set(side * 0.4, 0.3, 0.28);
    bodyGroup.add(foot);
  }

  root.rotation.y = -0.58;
  const iceCage = addIceCage(root);
  return { root, bodyGroup, wings: { left: leftWing, right: rightWing }, head, orb, segments: [tail, tailTip], hitMeshes, iceCage };
}

/**
 * 2. Xích Viêm Hồ (HSK 3) — Sculpted organic nine-tail fire fox with sweeping
 *    S-curved flame-tipped tails, fluffy cream ruff, jade seal, and ember wisp.
 */
function buildFireFox(): Monster3DRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  const hitMeshes: THREE.Mesh[] = [];

  const furMat = makeMat(0xea580c, {
    roughness: 0.42,
    metalness: 0.04,
    emissive: 0x7c2d12,
    emissiveIntensity: 0.24,
    sheen: 0.6,
  });
  const creamMat = makeMat(0xfef3c7, { roughness: 0.52, sheen: 0.5 });
  const flameMat = makeMat(0xfbbf24, {
    roughness: 0.12,
    emissive: 0xf97316,
    emissiveIntensity: 1.35,
    clearcoat: 0.8,
  });
  const jadeMat = makeMat(0x10b981, {
    roughness: 0.12,
    metalness: 0.25,
    emissive: 0x10b981,
    emissiveIntensity: 0.72,
    clearcoat: 1,
  });

  root.add(makePlinth(1.06, 0x451a03, 0xf97316));

  // Organic curved fox torso
  const spine = makeTaperedTube(
    [
      new THREE.Vector3(0, 0.72, -0.55),
      new THREE.Vector3(0, 0.82, 0.0),
      new THREE.Vector3(0, 0.96, 0.45),
    ],
    0.34,
    0.44,
    furMat,
    24,
    20
  );
  bodyGroup.add(spine);
  hitMeshes.push(spine);

  // Fluffy layered cream chest ruff
  for (let i = 0; i < 3; i += 1) {
    const tuft = new THREE.Mesh(makeFlameTeardropGeo(0.24 - i * 0.04, 0.52, 16), creamMat);
    tuft.position.set((i - 1) * 0.18, 0.62 - (i === 1 ? 0.08 : 0), 0.72);
    tuft.rotation.x = Math.PI - 0.35;
    tuft.rotation.z = (i - 1) * 0.24;
    bodyGroup.add(tuft);
  }

  // Graceful tapered legs + cream socks
  for (const [x, z] of [[-0.28, 0.48], [0.28, 0.48], [-0.32, -0.46], [0.32, -0.46]]) {
    const leg = makeTaperedTube(
      [
        new THREE.Vector3(x, 0.68, z),
        new THREE.Vector3(x * 1.05, 0.4, z + (z > 0 ? 0.05 : -0.06)),
        new THREE.Vector3(x, 0.24, z + (z > 0 ? 0.08 : -0.02)),
      ],
      0.13,
      0.09,
      furMat,
      12,
      12
    );
    bodyGroup.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 16), creamMat);
    paw.scale.set(0.95, 0.62, 1.32);
    paw.position.set(x, 0.25, z + 0.08);
    bodyGroup.add(paw);
  }

  // Sculpted fox head
  const head = new THREE.Group();
  head.position.set(0, 1.36, 0.58);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.45, 28, 28), furMat);
  skull.scale.set(1.14, 0.94, 0.96);
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  // Cream sculpted cheeks
  for (const side of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 18), creamMat);
    cheek.scale.set(1.22, 0.64, 0.78);
    cheek.position.set(side * 0.28, -0.14, 0.12);
    head.add(cheek);
  }

  // Rounded tapered snout
  const snout = makeTaperedTube(
    [
      new THREE.Vector3(0, -0.1, 0.28),
      new THREE.Vector3(0, -0.12, 0.54),
      new THREE.Vector3(0, -0.11, 0.68),
    ],
    0.22,
    0.075,
    creamMat,
    12,
    14
  );
  head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), makeMat(0x1e293b, { clearcoat: 1 }));
  nose.position.set(0, -0.08, 0.71);
  head.add(nose);

  // Tall curved fox ears
  for (const side of [-1, 1]) {
    const ear = makeTaperedTube(
      [
        new THREE.Vector3(side * 0.24, 0.3, -0.06),
        new THREE.Vector3(side * 0.34, 0.66, -0.08),
        new THREE.Vector3(side * 0.4, 0.88, -0.04),
      ],
      0.19,
      0.025,
      furMat,
      14,
      12
    );
    head.add(ear);
    const inner = new THREE.Mesh(makeFlameTeardropGeo(0.09, 0.36, 12), creamMat);
    inner.position.set(side * 0.29, 0.38, 0.03);
    inner.rotation.z = side * -0.22;
    head.add(inner);
  }

  // Glowing carved jade forehead seal
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 1), jadeMat);
  crest.scale.set(0.85, 1.38, 0.45);
  crest.position.set(0, 0.26, 0.4);
  head.add(crest);

  createExpressiveEyes(head, 0xf59e0b, 0xfef3c7, 0.23, 0.05, 0.38, 0.11);
  bodyGroup.add(head);

  // 7 lush S-curved flame-tipped fox tails!
  const tails: THREE.Object3D[] = [];
  for (let i = 0; i < 7; i += 1) {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.74, -0.5);
    const spread = (i - 3) * 0.34;
    const heightBoost = 1.15 - Math.abs(i - 3) * 0.12;
    const tCurve = makeTaperedTube(
      [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(Math.sin(spread) * 0.42, 0.55 * heightBoost, -0.35),
        new THREE.Vector3(Math.sin(spread) * 0.86, 1.18 * heightBoost, -0.52),
        new THREE.Vector3(Math.sin(spread) * 0.74, 1.62 * heightBoost, -0.28),
      ],
      0.14,
      0.06,
      furMat,
      20,
      12
    );
    pivot.add(tCurve);
    const tip = new THREE.Mesh(makeFlameTeardropGeo(0.19, 0.52, 14), flameMat);
    tip.position.set(Math.sin(spread) * 0.74, 1.56 * heightBoost, -0.28);
    tip.rotation.z = -spread * 0.4;
    pivot.add(tip);
    bodyGroup.add(pivot);
    tails.push(pivot);
  }

  // Orbiting ember spirit wisp
  const orb = new THREE.Mesh(makeFlameTeardropGeo(0.16, 0.38, 16), flameMat);
  orb.position.set(0.95, 1.38, 0.38);
  bodyGroup.add(orb);

  root.rotation.y = -0.6;
  const iceCage = addIceCage(root);
  return { root, bodyGroup, head, tails, orb, hitMeshes, iceCage };
}

/**
 * 3. Kim Hạc Thần Sứ (HSK 4) — Majestic curved-neck white-and-gold celestial crane
 *    with sculpted feathered wings & ornate rotating cyan rune halo.
 */
function buildGoldenCrane(): Monster3DRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.28;
  root.add(bodyGroup);
  const hitMeshes: THREE.Mesh[] = [];

  const featherMat = makeMat(0xf8fafc, { roughness: 0.24, metalness: 0.08, clearcoat: 0.55 });
  const goldMat = makeMat(0xfbbf24, {
    roughness: 0.16,
    metalness: 0.94,
    emissive: 0xd97706,
    emissiveIntensity: 0.32,
    clearcoat: 1,
  });
  const cyanMat = makeMat(0x22d3ee, {
    roughness: 0.12,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.25,
    clearcoat: 0.95,
  });
  const crimsonMat = makeMat(0xef4444, { roughness: 0.25, emissive: 0xb91c1c, emissiveIntensity: 0.45 });

  root.add(makePlinth(1.04, 0x0c4a6e, 0x22d3ee));

  // Sleek aerodynamic avian torso
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 28), featherMat);
  torso.scale.set(0.84, 0.86, 1.38);
  torso.position.y = 0.88;
  torso.castShadow = true;
  bodyGroup.add(torso);
  hitMeshes.push(torso);

  // Elegant S-curved crane neck
  const neck = makeTaperedTube(
    [
      new THREE.Vector3(0, 1.02, 0.48),
      new THREE.Vector3(0, 1.48, 0.62),
      new THREE.Vector3(0, 1.92, 0.42),
      new THREE.Vector3(0, 2.12, 0.64),
    ],
    0.26,
    0.13,
    featherMat,
    24,
    14
  );
  bodyGroup.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 2.12, 0.68);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.25, 22, 22), featherMat);
  skull.scale.set(1.0, 0.92, 1.15);
  head.add(skull);
  hitMeshes.push(skull);

  const beak = makeTaperedTube(
    [
      new THREE.Vector3(0, -0.02, 0.2),
      new THREE.Vector3(0, -0.04, 0.56),
      new THREE.Vector3(0, -0.06, 0.82),
    ],
    0.095,
    0.012,
    goldMat,
    12,
    10
  );
  head.add(beak);

  const crest = new THREE.Mesh(makeFlameTeardropGeo(0.11, 0.34, 12), crimsonMat);
  crest.position.set(0, 0.18, 0.04);
  crest.rotation.x = -0.3;
  head.add(crest);

  createExpressiveEyes(head, 0x06b6d4, 0xfbbf24, 0.16, 0.05, 0.2, 0.072);
  bodyGroup.add(head);

  // Sweeping sculpted feathered wings
  const leftWing = new THREE.Group();
  leftWing.position.set(-0.4, 1.02, 0.06);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.4, 1.02, 0.06);
  const cWingGeo = new THREE.ExtrudeGeometry(makeCraneWingShape(0.84), {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  for (const [wg, side] of [[leftWing, -1], [rightWing, 1]] as const) {
    const wMesh = new THREE.Mesh(cWingGeo, featherMat);
    wMesh.scale.x = side;
    wMesh.rotation.y = side * -0.18;
    wMesh.castShadow = true;
    wg.add(wMesh);
    const goldEdge = makeTaperedTube(
      [
        new THREE.Vector3(0, 0, 0.03),
        new THREE.Vector3(side * 0.82, 0.42, 0.03),
        new THREE.Vector3(side * 1.78, 0.18, 0.03),
      ],
      0.065,
      0.015,
      goldMat,
      16,
      8
    );
    wg.add(goldEdge);
    const tipGlow = new THREE.Mesh(makeFlameTeardropGeo(0.11, 0.44, 10), cyanMat);
    tipGlow.position.set(side * 1.7, 0.14, 0.02);
    tipGlow.rotation.z = side * -1.35;
    wg.add(tipGlow);
    bodyGroup.add(wg);
  }

  // Ornate rotating golden rune halo behind crane
  const halo = new THREE.Group();
  halo.position.set(0, 1.38, -0.44);
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.048, 12, 48), goldMat));
  halo.add(new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.024, 10, 36), cyanMat));
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), cyanMat);
    gem.position.set(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0);
    halo.add(gem);
  }
  bodyGroup.add(halo);

  // Flowing tail ribbons
  const tails: THREE.Object3D[] = [];
  for (let i = -1; i <= 1; i += 1) {
    const ribbon = makeTaperedTube(
      [
        new THREE.Vector3(i * 0.14, 0.78, -0.66),
        new THREE.Vector3(i * 0.28, 0.62, -1.24),
        new THREE.Vector3(i * 0.36, 0.46, -1.78),
      ],
      0.11,
      0.018,
      i === 0 ? goldMat : cyanMat,
      16,
      8
    );
    bodyGroup.add(ribbon);
    tails.push(ribbon);
  }

  root.rotation.y = -0.6;
  const iceCage = addIceCage(root);
  return { root, bodyGroup, wings: { left: leftWing, right: rightWing }, head, halo, tails, hitMeshes, iceCage };
}

/**
 * 4. Ám Diệm Thần Long (HSK 5 Boss) — Monumental sculpted S-curved obsidian & molten-gold
 *    imperial boss dragon with scalloped bat wings, roaring fiery jaws, crimson horns & fire orb.
 */
function buildObsidianDragonBoss(): Monster3DRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.22;
  root.add(bodyGroup);
  const hitMeshes: THREE.Mesh[] = [];

  const scaleMat = makeMat(0x1f2937, {
    roughness: 0.16,
    metalness: 0.76,
    emissive: 0x3b0764,
    emissiveIntensity: 0.22,
    clearcoat: 1.0,
  });
  const goldMat = makeMat(0xf59e0b, {
    roughness: 0.16,
    metalness: 0.94,
    emissive: 0xb45309,
    emissiveIntensity: 0.38,
    clearcoat: 1,
  });
  const magmaMat = makeMat(0xef4444, {
    roughness: 0.12,
    emissive: 0xdc2626,
    emissiveIntensity: 1.45,
    clearcoat: 0.9,
  });
  const wingMemMat = makeMat(0x450a0a, {
    roughness: 0.24,
    metalness: 0.3,
    emissive: 0x991b1b,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.9,
  });

  root.add(makePlinth(1.22, 0x18181b, 0xef4444));

  // Continuous sweeping S-curved muscular serpentine dragon body!
  const spinePts = [
    new THREE.Vector3(0, 1.82, 0.74),
    new THREE.Vector3(0.06, 1.38, 0.34),
    new THREE.Vector3(0.18, 0.92, -0.22),
    new THREE.Vector3(0.32, 0.72, -0.86),
    new THREE.Vector3(0.06, 0.96, -1.42),
    new THREE.Vector3(-0.28, 1.42, -1.64),
  ];
  const bodyTube = makeTaperedTube(spinePts, 0.54, 0.14, scaleMat, 40, 18);
  bodyGroup.add(bodyTube);
  hitMeshes.push(bodyTube);

  // Glowing molten dorsal spine blades along curve
  const curve = new THREE.CatmullRomCurve3(spinePts);
  const segments: THREE.Object3D[] = [bodyTube];
  for (let i = 1; i <= 7; i += 1) {
    const t = i / 8;
    const p = curve.getPointAt(t);
    const fin = new THREE.Mesh(makeFlameTeardropGeo(0.13, 0.44, 10), i % 2 === 0 ? goldMat : magmaMat);
    fin.position.set(p.x, p.y + 0.36 * (1 - t * 0.55), p.z);
    fin.rotation.x = -0.35;
    bodyGroup.add(fin);
    segments.push(fin);
  }

  // Sculpted fierce rounded imperial dragon head
  const head = new THREE.Group();
  head.position.set(0, 1.94, 0.84);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.56, 28, 28), scaleMat);
  skull.scale.set(1.06, 0.88, 1.18);
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const snout = makeTaperedTube(
    [
      new THREE.Vector3(0, -0.06, 0.34),
      new THREE.Vector3(0, -0.08, 0.72),
      new THREE.Vector3(0, -0.06, 0.98),
    ],
    0.34,
    0.2,
    scaleMat,
    14,
    16
  );
  head.add(snout);

  const lowerJaw = makeTaperedTube(
    [
      new THREE.Vector3(0, -0.26, 0.25),
      new THREE.Vector3(0, -0.34, 0.68),
      new THREE.Vector3(0, -0.28, 0.92),
    ],
    0.22,
    0.12,
    magmaMat,
    12,
    12
  );
  head.add(lowerJaw);

  // Sweeping crimson curved horns & flowing golden imperial whiskers
  for (const side of [-1, 1]) {
    const horn = makeTaperedTube(
      [
        new THREE.Vector3(side * 0.28, 0.32, -0.1),
        new THREE.Vector3(side * 0.56, 0.78, -0.45),
        new THREE.Vector3(side * 0.42, 1.12, -0.78),
      ],
      0.14,
      0.02,
      magmaMat,
      18,
      12
    );
    head.add(horn);

    const whisker = makeTaperedTube(
      [
        new THREE.Vector3(side * 0.28, -0.08, 0.82),
        new THREE.Vector3(side * 0.72, -0.16, 0.62),
        new THREE.Vector3(side * 0.88, 0.14, 0.36),
      ],
      0.04,
      0.01,
      goldMat,
      16,
      8
    );
    head.add(whisker);

    // Golden blazing mane flames behind cheeks
    const mane = new THREE.Mesh(makeFlameTeardropGeo(0.18, 0.58, 12), goldMat);
    mane.position.set(side * 0.46, 0.08, -0.28);
    mane.rotation.z = side * -0.9;
    mane.rotation.x = -0.35;
    head.add(mane);
  }

  createExpressiveEyes(head, 0xfbbf24, 0xef4444, 0.3, 0.12, 0.52, 0.13);
  bodyGroup.add(head);

  // Colossal scalloped obsidian-and-crimson dragon wings
  const leftWing = new THREE.Group();
  leftWing.position.set(-0.46, 1.54, 0.16);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.46, 1.54, 0.16);
  const bossWingGeo = new THREE.ExtrudeGeometry(makeDragonWingShape(1.06), {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.025,
    bevelSegments: 3,
  });
  for (const [wg, side] of [[leftWing, -1], [rightWing, 1]] as const) {
    const wMesh = new THREE.Mesh(bossWingGeo, wingMemMat);
    wMesh.scale.x = side;
    wMesh.rotation.y = side * -0.22;
    wMesh.castShadow = true;
    wg.add(wMesh);
    const goldBone = makeTaperedTube(
      [
        new THREE.Vector3(0, 0, 0.03),
        new THREE.Vector3(side * 0.58, 0.82, 0.03),
        new THREE.Vector3(side * 2.02, 0.78, 0.03),
      ],
      0.085,
      0.02,
      goldMat,
      18,
      10
    );
    wg.add(goldBone);
    bodyGroup.add(wg);
  }

  // Roaring molten sun orb
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 28, 28),
    makeMat(0xfde047, { emissive: 0xef4444, emissiveIntensity: 2.0, roughness: 0.06, clearcoat: 1 })
  );
  orb.position.set(-0.88, 1.18, 1.18);
  bodyGroup.add(orb);

  // Rotating molten imperial halo ring around base
  const halo = new THREE.Group();
  halo.position.y = 0.28;
  const hRing = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.045, 12, 64), goldMat);
  hRing.rotation.x = Math.PI / 2;
  halo.add(hRing);
  root.add(halo);

  root.rotation.y = -0.58;
  const iceCage = addIceCage(root);
  return { root, bodyGroup, wings: { left: leftWing, right: rightWing }, head, orb, halo, segments, hitMeshes, iceCage };
}

export function buildMonster3D(stageId: string): Monster3DRig {
  if (stageId === 'fire-fox') return buildFireFox();
  if (stageId === 'stone-golem') return buildGoldenCrane();
  if (stageId === 'shadow-dragon') return buildObsidianDragonBoss();
  return buildJadeDragon();
}

/**
 * Hero 3D figurine standee using Khôi Nguyên's exact 3D studio portrait
 * mounted on a beveled rounded golden medallion + sculpted luminous spirit sword.
 */
export function buildHero3D(portraitUrl: string): Hero3DRig {
  const root = new THREE.Group();
  const standeeGroup = new THREE.Group();
  root.add(standeeGroup);

  const goldMat = makeMat(0xfbbf24, {
    roughness: 0.16,
    metalness: 0.94,
    emissive: 0xb45309,
    emissiveIntensity: 0.24,
    clearcoat: 1,
  });
  const cyanMat = makeMat(0x38bdf8, {
    roughness: 0.14,
    emissive: 0x0284c7,
    emissiveIntensity: 1.0,
    clearcoat: 0.9,
  });

  root.add(makePlinth(1.06, 0x0f172a, 0x38bdf8));

  const auraRing = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.048, 12, 48), cyanMat);
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.22;
  root.add(auraRing);

  // Beveled rounded-arch 3D golden portrait frame
  const outerShape = makeRoundedRectShape(1.68, 2.02, 0.22);
  const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.045,
    bevelSegments: 5,
  });
  frameGeo.center();
  const frameOuter = new THREE.Mesh(frameGeo, goldMat);
  frameOuter.position.y = 1.28;
  frameOuter.castShadow = true;
  standeeGroup.add(frameOuter);

  const loader = new THREE.TextureLoader();
  const tex = loader.load(portraitUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  const portraitMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.3,
    metalness: 0.04,
  });

  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.84), portraitMat);
  frontFace.position.set(0, 1.28, 0.118);
  standeeGroup.add(frontFace);

  const backFace = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.84), portraitMat);
  backFace.position.set(0, 1.28, -0.118);
  backFace.rotation.y = Math.PI;
  standeeGroup.add(backFace);

  // Sculpted glowing jade-cyan spirit sword hovering beside Khôi Nguyên
  const swordGroup = new THREE.Group();
  swordGroup.position.set(1.12, 1.32, 0.24);
  swordGroup.rotation.z = -0.32;
  const blade = new THREE.Mesh(makeFlameTeardropGeo(0.11, 1.48, 8), cyanMat);
  blade.scale.set(1.1, 1, 0.28);
  blade.position.y = 0.02;
  swordGroup.add(blade);
  const guard = new THREE.Mesh(
    new THREE.ExtrudeGeometry(makeRoundedRectShape(0.46, 0.09, 0.03), { depth: 0.06, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }),
    goldMat
  );
  guard.position.set(0, -0.02, -0.03);
  swordGroup.add(guard);
  const hilt = makeTaperedTube(
    [new THREE.Vector3(0, -0.06, 0), new THREE.Vector3(0, -0.36, 0)],
    0.045,
    0.055,
    goldMat,
    8,
    10
  );
  swordGroup.add(hilt);
  standeeGroup.add(swordGroup);

  // Translucent 3D geodesic shield dome
  const shieldDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.46, 1),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    })
  );
  shieldDome.position.y = 1.26;
  shieldDome.visible = false;
  root.add(shieldDome);

  root.rotation.y = 0.54;
  return { root, standeeGroup, swordGroup, shieldDome, auraRing, portraitMat };
}
