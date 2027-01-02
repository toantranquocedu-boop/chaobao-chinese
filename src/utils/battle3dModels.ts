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
  } = {}
): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: opts.roughness ?? 0.32,
    metalness: opts.metalness ?? 0.12,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    clearcoat: opts.clearcoat ?? 0.35,
    clearcoatRoughness: 0.25,
  });
}

function addIceCage(parent: THREE.Group): THREE.Group {
  const iceCage = new THREE.Group();
  const iceMat = makeMat(0x67e8f9, {
    roughness: 0.12,
    metalness: 0.15,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.45,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1,
  });
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.26, 1.35 + (i % 2) * 0.4, 5), iceMat);
    shard.position.set(Math.cos(angle) * 0.92, 0.55, Math.sin(angle) * 0.92);
    shard.rotation.z = (Math.random() - 0.5) * 0.28;
    shard.rotation.x = Math.sin(angle) * 0.22;
    iceCage.add(shard);
  }
  const baseCrystal = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.24, 0.14, 6), iceMat);
  baseCrystal.position.y = 0.07;
  iceCage.add(baseCrystal);
  iceCage.visible = false;
  parent.add(iceCage);
  return iceCage;
}

function createCuteEyes(
  head: THREE.Object3D,
  eyeColor: number,
  spacing = 0.23,
  y = 0.08,
  z = 0.46,
  radius = 0.095
): void {
  const scleraMat = makeMat(0x0b1120, { roughness: 0.08, metalness: 0.2, clearcoat: 1 });
  const glowMat = makeMat(eyeColor, {
    roughness: 0.1,
    emissive: eyeColor,
    emissiveIntensity: 1.4,
  });
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * spacing, y, z);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(radius, 16, 16), scleraMat);
    eyeGroup.add(pupil);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.72, 14, 14), glowMat);
    iris.position.z = radius * 0.42;
    eyeGroup.add(iris);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.26, 8, 8), shineMat);
    glint.position.set(side * -0.02, radius * 0.35, radius * 0.85);
    eyeGroup.add(glint);
    head.add(eyeGroup);
  }
}

/**
 * 1. Ngọc Long Con (HSK 2) — Articulated 3D translucent jade dragon holding a golden pearl.
 */
function buildJadeDragon(): Monster3DRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  const hitMeshes: THREE.Mesh[] = [];

  const jadeMat = makeMat(0x10b981, {
    roughness: 0.2,
    metalness: 0.15,
    emissive: 0x064e3b,
    emissiveIntensity: 0.35,
    clearcoat: 0.9,
  });
  const bellyMat = makeMat(0x6ee7b7, { roughness: 0.3, metalness: 0.08 });
  const goldMat = makeMat(0xfbbf24, {
    roughness: 0.22,
    metalness: 0.85,
    emissive: 0xb45309,
    emissiveIntensity: 0.25,
  });

  // Pedestal base
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.08, 0.18, 24), jadeMat);
  plinth.position.y = 0.09;
  plinth.receiveShadow = true;
  root.add(plinth);

  // Chubby body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.68, 24, 24), jadeMat);
  torso.scale.set(0.92, 1.08, 0.88);
  torso.position.y = 0.78;
  torso.castShadow = true;
  bodyGroup.add(torso);
  hitMeshes.push(torso);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.49, 20, 20), bellyMat);
  belly.scale.set(0.86, 0.95, 0.55);
  belly.position.set(0, 0.74, 0.38);
  bodyGroup.add(belly);

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.56, 0.12);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 24), jadeMat);
  cranium.scale.set(1.08, 0.92, 0.98);
  cranium.castShadow = true;
  head.add(cranium);
  hitMeshes.push(cranium);

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 18), bellyMat);
  snout.scale.set(1.15, 0.72, 0.92);
  snout.position.set(0, -0.1, 0.42);
  head.add(snout);

  createCuteEyes(head, 0xf59e0b, 0.25, 0.1, 0.46, 0.11);

  // Golden horns
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.48, 12), goldMat);
    horn.position.set(side * 0.28, 0.48, -0.05);
    horn.rotation.z = side * -0.32;
    horn.rotation.x = -0.25;
    head.add(horn);
    const cheek = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.24, 8), goldMat);
    cheek.position.set(side * 0.52, -0.06, 0.08);
    cheek.rotation.z = side * -1.1;
    head.add(cheek);
  }
  bodyGroup.add(head);

  // Articulated flapping wings
  const leftWing = new THREE.Group();
  leftWing.position.set(-0.56, 1.08, -0.22);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.56, 1.08, -0.22);
  for (const [wg, side] of [[leftWing, -1], [rightWing, 1]] as const) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.09), jadeMat);
    blade.position.set(side * 0.42, 0.16, -0.08);
    blade.rotation.z = side * 0.28;
    blade.castShadow = true;
    wg.add(blade);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.09, 0.11), goldMat);
    trim.position.set(side * 0.42, 0.42, -0.08);
    trim.rotation.z = side * 0.28;
    wg.add(trim);
    bodyGroup.add(wg);
  }

  // Segmented curved tail
  const segments: THREE.Object3D[] = [];
  for (let i = 0; i < 4; i += 1) {
    const seg = new THREE.Mesh(
      new THREE.SphereGeometry(0.28 - i * 0.045, 14, 14),
      i === 3 ? goldMat : jadeMat
    );
    seg.position.set(Math.sin(i * 0.6) * 0.2, 0.42 + i * 0.12, -0.62 - i * 0.28);
    bodyGroup.add(seg);
    segments.push(seg);
  }

  // Floating golden dragon pearl orb
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 20, 20),
    makeMat(0xfde047, {
      roughness: 0.08,
      metalness: 0.4,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
    })
  );
  orb.position.set(0, 0.86, 0.92);
  bodyGroup.add(orb);

  // Cute feet & arms
  for (const side of [-1, 1]) {
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 14), jadeMat);
    foot.scale.set(0.95, 0.72, 1.3);
    foot.position.set(side * 0.38, 0.25, 0.28);
    bodyGroup.add(foot);
    const arm = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), jadeMat);
    arm.scale.set(0.85, 0.85, 1.45);
    arm.position.set(side * 0.46, 0.86, 0.56);
    arm.rotation.y = side * -0.45;
    bodyGroup.add(arm);
  }

  // Rotate slightly so dragon faces hero on the left
  root.rotation.y = -0.58;
  const iceCage = addIceCage(root);
  return { root, bodyGroup, wings: { left: leftWing, right: rightWing }, head, orb, segments, hitMeshes, iceCage };
}

/**
 * 2. Xích Viêm Hồ (HSK 3) — Sculpted 3D crimson nine-tail fire fox with fanning ember tails.
 */
function buildFireFox(): Monster3DRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);
  const hitMeshes: THREE.Mesh[] = [];

  const furMat = makeMat(0xea580c, {
    roughness: 0.36,
    metalness: 0.06,
    emissive: 0x7c2d12,
    emissiveIntensity: 0.25,
  });
  const creamMat = makeMat(0xfef3c7, { roughness: 0.5 });
  const flameMat = makeMat(0xfbbf24, {
    roughness: 0.15,
    emissive: 0xf97316,
    emissiveIntensity: 1.15,
  });
  const jadeMat = makeMat(0x10b981, {
    roughness: 0.15,
    metalness: 0.3,
    emissive: 0x10b981,
    emissiveIntensity: 0.6,
  });

  // Body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.56, 22, 22), furMat);
  torso.scale.set(0.88, 0.86, 1.28);
  torso.position.set(0, 0.72, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);
  hitMeshes.push(torso);

  // Fluffy chest ruff
  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 18, 18), creamMat);
  chest.scale.set(0.95, 1.0, 0.75);
  chest.position.set(0, 0.74, 0.52);
  bodyGroup.add(chest);

  // 4 paws
  for (const [x, z] of [[-0.3, 0.45], [0.3, 0.45], [-0.3, -0.42], [0.3, -0.42]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.58, 12), furMat);
    leg.position.set(x, 0.32, z);
    leg.castShadow = true;
    bodyGroup.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), creamMat);
    paw.scale.set(0.95, 0.65, 1.2);
    paw.position.set(x, 0.08, z + 0.04);
    bodyGroup.add(paw);
  }

  // Head
  const head = new THREE.Group();
  head.position.set(0, 1.28, 0.56);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 22), furMat);
  skull.scale.set(1.12, 0.94, 1.0);
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 16), creamMat);
  cheek.scale.set(1.18, 0.56, 0.72);
  cheek.position.set(0, -0.14, 0.18);
  head.add(cheek);

  const muzzle = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.38, 14), creamMat);
  muzzle.rotation.x = Math.PI / 2;
  muzzle.position.set(0, -0.1, 0.5);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), makeMat(0x1e293b));
  nose.position.set(0, -0.06, 0.67);
  head.add(nose);

  // Pointy fox ears
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 10), furMat);
    ear.position.set(side * 0.28, 0.44, -0.04);
    ear.rotation.z = side * -0.22;
    head.add(ear);
    const innerEar = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.32, 8), creamMat);
    innerEar.position.set(side * 0.28, 0.41, 0.04);
    innerEar.rotation.z = side * -0.22;
    head.add(innerEar);
  }

  // Jade forehead crest
  const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), jadeMat);
  crest.scale.set(0.85, 1.35, 0.5);
  crest.position.set(0, 0.28, 0.42);
  head.add(crest);

  createCuteEyes(head, 0xfde047, 0.22, 0.04, 0.39, 0.095);
  bodyGroup.add(head);

  // 7 fanning animated flame-tipped tails (visually lush & iconic nine-tail silhouette)
  const tails: THREE.Object3D[] = [];
  for (let i = 0; i < 7; i += 1) {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.78, -0.52);
    const spread = (i - 3) * 0.36;
    pivot.rotation.y = spread * 0.55;
    pivot.rotation.z = spread * 0.45;
    const baseTail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.15, 12), furMat);
    baseTail.position.set(0, 0.56, -0.18);
    baseTail.rotation.x = -0.35;
    baseTail.castShadow = true;
    pivot.add(baseTail);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.52, 12), flameMat);
    tip.position.set(0, 1.18, -0.4);
    tip.rotation.x = -0.42;
    pivot.add(tip);
    bodyGroup.add(pivot);
    tails.push(pivot);
  }

  // Orbiting fire wisp orb
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), flameMat);
  orb.position.set(0.95, 1.4, 0.3);
  bodyGroup.add(orb);

  root.rotation.y = -0.62;
  const iceCage = addIceCage(root);
  return { root, bodyGroup, head, tails, orb, hitMeshes, iceCage };
}

/**
 * 3. Kim Hạc Thần Sứ (HSK 4) — Majestic 3D celestial white-and-gold crane with rune halo.
 */
function buildGoldenCrane(): Monster3DRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.28;
  root.add(bodyGroup);
  const hitMeshes: THREE.Mesh[] = [];

  const featherMat = makeMat(0xf8fafc, { roughness: 0.28, metalness: 0.08, clearcoat: 0.4 });
  const goldMat = makeMat(0xfbbf24, {
    roughness: 0.2,
    metalness: 0.9,
    emissive: 0xd97706,
    emissiveIntensity: 0.32,
  });
  const cyanMat = makeMat(0x22d3ee, {
    roughness: 0.14,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.1,
  });

  // Body
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.58, 22, 22), featherMat);
  torso.scale.set(0.84, 0.88, 1.32);
  torso.position.y = 0.86;
  torso.castShadow = true;
  bodyGroup.add(torso);
  hitMeshes.push(torso);

  // Curved neck + regal head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.22, 0.98, 14), featherMat);
  neck.position.set(0, 1.44, 0.46);
  neck.rotation.x = 0.26;
  bodyGroup.add(neck);

  const head = new THREE.Group();
  head.position.set(0, 1.92, 0.62);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 18), featherMat);
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.56, 12), goldMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, -0.02, 0.42);
  head.add(beak);

  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 10), makeMat(0xef4444, { emissive: 0xb91c1c, emissiveIntensity: 0.5 }));
  crown.position.set(0, 0.26, 0.04);
  head.add(crown);
  createCuteEyes(head, 0x06b6d4, 0.16, 0.05, 0.22, 0.065);
  bodyGroup.add(head);

  // Giant articulated layered wings
  const leftWing = new THREE.Group();
  leftWing.position.set(-0.46, 1.02, 0.05);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.46, 1.02, 0.05);
  for (const [wg, side] of [[leftWing, -1], [rightWing, 1]] as const) {
    const main = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 0.72), featherMat);
    main.position.set(side * 0.76, 0.08, -0.06);
    main.castShadow = true;
    wg.add(main);
    const goldEdge = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.06, 0.18), goldMat);
    goldEdge.position.set(side * 0.78, 0.12, 0.26);
    wg.add(goldEdge);
    const tips = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.08, 0.56), cyanMat);
    tips.position.set(side * 1.48, 0.04, -0.14);
    tips.rotation.z = side * -0.16;
    wg.add(tips);
    bodyGroup.add(wg);
  }

  // Spinning golden rune halo ring behind back
  const halo = new THREE.Group();
  halo.position.set(0, 1.38, -0.45);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.055, 12, 36), goldMat);
  halo.add(ring);
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), cyanMat);
    gem.position.set(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0);
    halo.add(gem);
  }
  bodyGroup.add(halo);

  // Tail feathers
  for (let i = -1; i <= 1; i += 1) {
    const feather = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.95), i === 0 ? goldMat : featherMat);
    feather.position.set(i * 0.2, 0.76, -0.95);
    feather.rotation.x = -0.25;
    feather.rotation.y = i * 0.22;
    bodyGroup.add(feather);
  }

  root.rotation.y = -0.62;
  const iceCage = addIceCage(root);
  return { root, bodyGroup, wings: { left: leftWing, right: rightWing }, head, halo, hitMeshes, iceCage };
}

/**
 * 4. Ám Diệm Thần Long (HSK 5 Boss) — Imposing obsidian & molten-gold imperial dragon boss.
 */
function buildObsidianDragonBoss(): Monster3DRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.24;
  root.add(bodyGroup);
  const hitMeshes: THREE.Mesh[] = [];

  const scaleMat = makeMat(0x1f2937, {
    roughness: 0.18,
    metalness: 0.72,
    emissive: 0x3b0764,
    emissiveIntensity: 0.2,
    clearcoat: 0.95,
  });
  const goldMat = makeMat(0xf59e0b, {
    roughness: 0.18,
    metalness: 0.92,
    emissive: 0xb45309,
    emissiveIntensity: 0.35,
  });
  const magmaMat = makeMat(0xef4444, {
    roughness: 0.15,
    emissive: 0xdc2626,
    emissiveIntensity: 1.35,
  });

  // Serpentine muscular segmented torso
  const segments: THREE.Object3D[] = [];
  const spinePositions = [
    [0, 1.25, 0.36, 0.62],
    [0.08, 0.92, -0.22, 0.56],
    [0.24, 0.78, -0.82, 0.46],
    [0.02, 1.05, -1.32, 0.36],
    [-0.22, 1.48, -1.55, 0.26],
  ];
  for (let i = 0; i < spinePositions.length; i += 1) {
    const [x, y, z, r] = spinePositions[i];
    const seg = new THREE.Group();
    seg.position.set(x, y, z);
    const body = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 20), scaleMat);
    body.castShadow = true;
    seg.add(body);
    hitMeshes.push(body);
    const plate = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, r * 0.72, 6), i % 2 === 0 ? magmaMat : goldMat);
    plate.position.set(0, r * 0.98, 0);
    seg.add(plate);
    bodyGroup.add(seg);
    segments.push(seg);
  }

  // Fierce regal dragon head
  const head = new THREE.Group();
  head.position.set(0, 1.88, 0.76);
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.74, 1.02), scaleMat);
  skull.castShadow = true;
  head.add(skull);
  hitMeshes.push(skull);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.72), scaleMat);
  snout.position.set(0, -0.1, 0.72);
  head.add(snout);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.68), magmaMat);
  jaw.position.set(0, -0.34, 0.68);
  head.add(jaw);

  // Sweeping crimson horns & golden mane
  for (const side of [-1, 1]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.86, 10), magmaMat);
    horn.position.set(side * 0.38, 0.56, -0.25);
    horn.rotation.x = -0.58;
    horn.rotation.z = side * -0.26;
    head.add(horn);

    const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 8), goldMat);
    whisker.position.set(side * 0.46, -0.14, 0.86);
    whisker.rotation.z = side * 1.1;
    whisker.rotation.x = 0.25;
    head.add(whisker);
  }

  // Golden crown crest
  for (let i = -2; i <= 2; i += 1) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.42, 8), goldMat);
    spike.position.set(i * 0.2, 0.42, -0.45);
    spike.rotation.x = -0.4;
    head.add(spike);
  }
  createCuteEyes(head, 0xfbbf24, 0.32, 0.08, 0.52, 0.12);
  bodyGroup.add(head);

  // Huge obsidian-and-crimson wings
  const leftWing = new THREE.Group();
  leftWing.position.set(-0.56, 1.45, 0.12);
  const rightWing = new THREE.Group();
  rightWing.position.set(0.56, 1.45, 0.12);
  for (const [wg, side] of [[leftWing, -1], [rightWing, 1]] as const) {
    const membrane = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.78, 0.08), scaleMat);
    membrane.position.set(side * 0.84, 0.28, -0.2);
    membrane.rotation.z = side * 0.22;
    membrane.castShadow = true;
    wg.add(membrane);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.11, 0.13), goldMat);
    frame.position.set(side * 0.86, 0.65, -0.2);
    frame.rotation.z = side * 0.22;
    wg.add(frame);
    const glowEdge = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.1), magmaMat);
    glowEdge.position.set(side * 0.76, -0.06, -0.2);
    glowEdge.rotation.z = side * 0.22;
    wg.add(glowEdge);
    bodyGroup.add(wg);
  }

  // Roaring molten fire orb
  const orb = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    makeMat(0xfde047, { emissive: 0xef4444, emissiveIntensity: 1.85, roughness: 0.1 })
  );
  orb.position.set(-0.85, 1.15, 1.15);
  bodyGroup.add(orb);

  // Orbiting ember halo ring
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.045, 12, 48), goldMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.22;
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
 * mounted on a beveled metallic jade-and-gold 3D medallion with floating spirit sword & shield dome.
 */
export function buildHero3D(portraitUrl: string): Hero3DRig {
  const root = new THREE.Group();
  const standeeGroup = new THREE.Group();
  root.add(standeeGroup);

  const goldMat = makeMat(0xfbbf24, {
    roughness: 0.2,
    metalness: 0.9,
    emissive: 0xb45309,
    emissiveIntensity: 0.22,
  });
  const cyanMat = makeMat(0x38bdf8, {
    roughness: 0.16,
    emissive: 0x0284c7,
    emissiveIntensity: 0.9,
  });

  // Glowing 3D Hero pedestal base
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 1.1, 0.18, 28),
    makeMat(0x0f172a, { roughness: 0.25, metalness: 0.65 })
  );
  base.position.y = 0.09;
  base.receiveShadow = true;
  root.add(base);

  const auraRing = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.055, 12, 48), cyanMat);
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.16;
  root.add(auraRing);

  // Beveled 3D Portrait Medallion (shows Khôi Nguyên's actual 3D character render!)
  const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.02, 0.16), goldMat);
  frameOuter.position.y = 1.24;
  frameOuter.castShadow = true;
  standeeGroup.add(frameOuter);

  const loader = new THREE.TextureLoader();
  const tex = loader.load(portraitUrl);
  tex.colorSpace = THREE.SRGBColorSpace;
  const portraitMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.35,
    metalness: 0.05,
  });

  const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.86), portraitMat);
  frontFace.position.set(0, 1.24, 0.09);
  standeeGroup.add(frontFace);

  const backFace = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.86), portraitMat);
  backFace.position.set(0, 1.24, -0.09);
  backFace.rotation.y = Math.PI;
  standeeGroup.add(backFace);

  // Floating 3D luminous spirit sword beside hero
  const swordGroup = new THREE.Group();
  swordGroup.position.set(1.05, 1.32, 0.25);
  swordGroup.rotation.z = -0.35;
  const blade = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 1.35, 4),
    makeMat(0x7dd3fc, { emissive: 0x38bdf8, emissiveIntensity: 1.2, roughness: 0.1, metalness: 0.6 })
  );
  blade.position.y = 0.68;
  swordGroup.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.12), goldMat);
  swordGroup.add(guard);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 8), goldMat);
  hilt.position.y = -0.2;
  swordGroup.add(hilt);
  standeeGroup.add(swordGroup);

  // Translucent 3D geodesic shield dome (shown when shieldActive === true)
  const shieldDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.42, 1),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.62,
    })
  );
  shieldDome.position.y = 1.22;
  shieldDome.visible = false;
  root.add(shieldDome);

  root.rotation.y = 0.56;
  return { root, standeeGroup, swordGroup, shieldDome, auraRing, portraitMat };
}
