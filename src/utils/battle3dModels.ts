import * as THREE from 'three';

export interface Monster3DRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  spriteMat: THREE.MeshBasicMaterial;
  spriteMesh: THREE.Mesh;
  halo: THREE.Group;
  hitMeshes: THREE.Mesh[];
  iceCage: THREE.Group;
  baseY: number;
}

export interface Hero3DRig {
  root: THREE.Group;
  standeeGroup: THREE.Group;
  spriteMat: THREE.MeshBasicMaterial;
  spriteMesh: THREE.Mesh;
  swordGroup: THREE.Group;
  shieldDome: THREE.Mesh;
  auraRing: THREE.Mesh;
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
    roughness: opts.roughness ?? 0.25,
    metalness: opts.metalness ?? 0.25,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    clearcoat: opts.clearcoat ?? 0.65,
    clearcoatRoughness: 0.2,
  });
}

function makeContactShadow(radiusX: number, radiusZ: number): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    g.addColorStop(0, 'rgba(0,0,0,0.68)');
    g.addColorStop(0.55, 'rgba(0,0,0,0.28)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.04;
  return mesh;
}

function makePedestalRing(radius: number, accentHex: number): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.048, 12, 64),
    makeMat(accentHex, {
      roughness: 0.16,
      metalness: 0.85,
      emissive: accentHex,
      emissiveIntensity: 0.9,
    })
  );
  base.rotation.x = Math.PI / 2;
  base.position.y = 0.05;
  g.add(base);

  const outer = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.18, 0.022, 10, 64),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.45 })
  );
  outer.rotation.x = Math.PI / 2;
  outer.position.y = 0.03;
  g.add(outer);

  // Soft glowing floor disc under character
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.98, 40),
    new THREE.MeshBasicMaterial({ color: accentHex, transparent: true, opacity: 0.16, depthWrite: false })
  );
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.025;
  g.add(disc);
  return g;
}

function makeIceCage(parent: THREE.Group): THREE.Group {
  const iceCage = new THREE.Group();
  const iceMat = makeMat(0x67e8f9, {
    roughness: 0.08,
    metalness: 0.1,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.46,
    clearcoat: 1,
  });
  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    const h = 1.25 + (i % 3) * 0.36;
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), iceMat);
    shard.scale.set(0.85, h * 1.15, 0.65);
    shard.position.set(Math.cos(angle) * 1.1, h * 0.46, Math.sin(angle) * 0.9);
    shard.rotation.z = Math.cos(angle) * -0.22;
    shard.rotation.x = Math.sin(angle) * 0.22;
    iceCage.add(shard);
  }
  iceCage.visible = false;
  parent.add(iceCage);
  return iceCage;
}

const MONSTER_CUTOUTS: Record<string, { src: string; height: number; flipX?: boolean; accent: number; float?: boolean }> = {
  'jade-slime': { src: '/battle/cutouts/jade-dragon.webp', height: 2.85, accent: 0x10b981 },
  'fire-fox': { src: '/battle/cutouts/fire-fox.webp', height: 2.8, accent: 0xf97316 },
  'stone-golem': { src: '/battle/cutouts/golden-crane.webp', height: 3.0, accent: 0x22d3ee, float: true },
  'shadow-dragon': { src: '/battle/cutouts/shadow-dragon.webp', height: 3.25, accent: 0xef4444, float: true },
};

export function getHeroCutoutUrl(portraitSrc: string): string {
  if (portraitSrc.includes('imperial')) return '/battle/cutouts/hero-imperial.webp';
  if (portraitSrc.includes('tet')) return '/battle/cutouts/hero-tet.webp';
  if (portraitSrc.includes('hanfu')) return '/battle/cutouts/hero-hanfu.webp';
  return '/battle/cutouts/hero-default.webp';
}

function loadCutoutMesh(
  url: string,
  targetHeight: number,
  onLoaded?: (w: number, h: number) => void
): { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial } {
  const loader = new THREE.TextureLoader();
  const mat = new THREE.MeshBasicMaterial({
    transparent: true,
    alphaTest: 0.04,
    side: THREE.DoubleSide,
    color: 0xffffff,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(targetHeight * 0.85, targetHeight), mat);
  mesh.position.y = targetHeight / 2;

  loader.load(url, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    mat.map = tex;
    mat.needsUpdate = true;
    const iw = tex.image?.width || 400;
    const ih = tex.image?.height || 400;
    const aspect = iw / Math.max(1, ih);
    const w = targetHeight * aspect;
    mesh.geometry.dispose();
    mesh.geometry = new THREE.PlaneGeometry(w, targetHeight);
    mesh.position.y = targetHeight / 2;
    onLoaded?.(w, targetHeight);
  });

  return { mesh, mat };
}

/**
 * Museum-quality transparent Pixar/Pop Mart 3D monster figurine standing directly
 * inside the Three.js 3D arena with contact shadow, glowing elemental ring, and ice cage!
 */
export function buildMonster3D(stageId: string): Monster3DRig {
  const cfg = MONSTER_CUTOUTS[stageId] ?? MONSTER_CUTOUTS['jade-slime'];
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  root.add(makeContactShadow(1.28, 0.72));
  const halo = makePedestalRing(1.22, cfg.accent);
  root.add(halo);

  const { mesh: spriteMesh, mat: spriteMat } = loadCutoutMesh(cfg.src, cfg.height);
  if (cfg.flipX) spriteMesh.scale.x = -1;
  bodyGroup.add(spriteMesh);

  const iceCage = makeIceCage(root);
  return {
    root,
    bodyGroup,
    spriteMat,
    spriteMesh,
    halo,
    hitMeshes: [spriteMesh],
    iceCage,
    baseY: cfg.float ? 0.24 : 0.04,
  };
}

/**
 * Khôi Nguyên's exact full-body 3D Pixar figurine (background removed cleanly — ZERO photo frame!)
 * standing directly on a glowing cyan pedestal with floating 3D spirit sword & geodesic shield dome!
 */
export function buildHero3D(portraitUrl: string): Hero3DRig {
  const cutoutUrl = getHeroCutoutUrl(portraitUrl);
  const root = new THREE.Group();
  const standeeGroup = new THREE.Group();
  root.add(standeeGroup);

  root.add(makeContactShadow(0.95, 0.62));
  const ringGroup = makePedestalRing(1.02, 0x38bdf8);
  root.add(ringGroup);

  const auraRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.16, 0.036, 10, 56),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 })
  );
  auraRing.rotation.x = Math.PI / 2;
  auraRing.position.y = 0.08;
  root.add(auraRing);

  const { mesh: spriteMesh, mat: spriteMat } = loadCutoutMesh(cutoutUrl, 2.72);
  standeeGroup.add(spriteMesh);

  // Sleek floating luminous spirit sword beside Khôi Nguyên
  const swordGroup = new THREE.Group();
  swordGroup.position.set(1.02, 1.38, 0.16);
  swordGroup.rotation.z = -0.3;

  const goldMat = makeMat(0xfbbf24, {
    roughness: 0.16,
    metalness: 0.94,
    emissive: 0xb45309,
    emissiveIntensity: 0.3,
  });
  const cyanMat = makeMat(0x7dd3fc, {
    roughness: 0.1,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.5,
  });

  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.48, 4), cyanMat);
  blade.scale.set(1.0, 1.0, 0.35);
  blade.position.y = 0.76;
  swordGroup.add(blade);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.1), goldMat);
  swordGroup.add(guard);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.34, 8), goldMat);
  hilt.position.y = -0.18;
  swordGroup.add(hilt);
  standeeGroup.add(swordGroup);

  // Translucent 3D geodesic shield dome around Khôi Nguyên
  const shieldDome = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.48, 1),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.65,
    })
  );
  shieldDome.position.y = 1.32;
  shieldDome.visible = false;
  root.add(shieldDome);

  return { root, standeeGroup, spriteMat, spriteMesh, swordGroup, shieldDome, auraRing };
}
