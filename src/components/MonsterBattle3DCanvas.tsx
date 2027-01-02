import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { SkillId } from '../utils/monsterBattle';
import { buildHero3D, buildMonster3D, type Hero3DRig, type Monster3DRig } from '../utils/battle3dModels';

export interface MonsterBattle3DCanvasProps {
  stageId: string;
  accentHex: string;
  heroPortraitUrl: string;
  heroAnim: 'idle' | 'attack' | 'hit' | 'heal' | 'victory';
  monsterAnim: 'idle' | 'attack' | 'hit' | 'defeat';
  activeSkillFx: SkillId | 'monster' | null;
  shieldActive: boolean;
  monsterFrozen: boolean;
  isBoss?: boolean;
}

interface BurstParticle {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

export function MonsterBattle3DCanvas({
  stageId,
  accentHex,
  heroPortraitUrl,
  heroAnim,
  monsterAnim,
  activeSkillFx,
  shieldActive,
  monsterFrozen,
  isBoss = false,
}: MonsterBattle3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    heroAnim,
    monsterAnim,
    activeSkillFx,
    shieldActive,
    monsterFrozen,
    lastFxToken: null as SkillId | 'monster' | null,
    fxAge: 0,
    dragYaw: 0,
    targetYaw: 0,
    shake: 0,
  });

  stateRef.current.heroAnim = heroAnim;
  stateRef.current.monsterAnim = monsterAnim;
  stateRef.current.shieldActive = shieldActive;
  stateRef.current.monsterFrozen = monsterFrozen;

  if (activeSkillFx !== stateRef.current.activeSkillFx) {
    stateRef.current.activeSkillFx = activeSkillFx;
    stateRef.current.fxAge = 0;
    if (activeSkillFx) {
      stateRef.current.shake = activeSkillFx === 'dragon' || activeSkillFx === 'phoenix' ? 0.24 : 0.14;
    }
  }

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const accentColor = new THREE.Color(accentHex);
    const width = Math.max(280, container.clientWidth);
    const height = Math.max(200, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a1426, 0.048);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 60);
    camera.position.set(0, 2.75, 8.8);
    camera.lookAt(0, 1.38, 0);

    // 3-point + dramatic rim lighting + soft front fill so sculpted faces read clearly
    const hemi = new THREE.HemisphereLight(0xf1f5f9, 0x1e293b, 1.45);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.55);
    keyLight.position.set(-4, 8, 7);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe0f2fe, 1.1);
    fillLight.position.set(3, 3, 8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(accentColor.getHex(), 1.9);
    rimLight.position.set(5, 4, -5);
    scene.add(rimLight);

    const monsterPoint = new THREE.PointLight(accentColor.getHex(), 2.4, 9);
    monsterPoint.position.set(2.5, 2.0, 1.5);
    scene.add(monsterPoint);

    const heroPoint = new THREE.PointLight(0x38bdf8, 1.8, 8);
    heroPoint.position.set(-2.5, 2.0, 1.5);
    scene.add(heroPoint);

    // Floating octagonal 3D battle arena dais
    const arenaGroup = new THREE.Group();
    scene.add(arenaGroup);

    const floorMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.2, 0.52, 8),
      new THREE.MeshStandardMaterial({ color: 0x162238, roughness: 0.42, metalness: 0.45 })
    );
    floorMesh.position.y = -0.26;
    floorMesh.receiveShadow = true;
    arenaGroup.add(floorMesh);

    const trimRing = new THREE.Mesh(
      new THREE.TorusGeometry(5.25, 0.09, 12, 8),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        roughness: 0.25,
        metalness: 0.85,
        emissive: 0x78350f,
        emissiveIntensity: 0.35,
      })
    );
    trimRing.rotation.x = Math.PI / 2;
    trimRing.rotation.z = Math.PI / 8;
    trimRing.position.y = 0.02;
    arenaGroup.add(trimRing);

    const innerCircle = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.04, 8, 48),
      new THREE.MeshBasicMaterial({ color: accentColor.getHex(), transparent: true, opacity: 0.55 })
    );
    innerCircle.rotation.x = Math.PI / 2;
    innerCircle.position.y = 0.02;
    arenaGroup.add(innerCircle);

    // Glowing Chinese golden magic rune formation painted on 3D arena floor
    const runeCanvas = document.createElement('canvas');
    runeCanvas.width = 512;
    runeCanvas.height = 512;
    const rctx = runeCanvas.getContext('2d');
    if (rctx) {
      const cx = 256;
      const cy = 256;
      const grad = rctx.createRadialGradient(cx, cy, 12, cx, cy, 248);
      grad.addColorStop(0, 'rgba(250, 204, 21, 0.35)');
      grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.16)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      rctx.fillStyle = grad;
      rctx.fillRect(0, 0, 512, 512);

      rctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      rctx.lineWidth = 5;
      rctx.beginPath();
      rctx.arc(cx, cy, 224, 0, Math.PI * 2);
      rctx.stroke();

      rctx.strokeStyle = 'rgba(103, 232, 249, 0.72)';
      rctx.lineWidth = 3;
      rctx.beginPath();
      rctx.arc(cx, cy, 186, 0, Math.PI * 2);
      rctx.stroke();

      // 8-point sacred star geometry
      rctx.strokeStyle = 'rgba(253, 224, 71, 0.65)';
      rctx.lineWidth = 2.5;
      for (let k = 0; k < 2; k += 1) {
        rctx.beginPath();
        for (let i = 0; i <= 4; i += 1) {
          const a = (i / 4) * Math.PI * 2 + k * (Math.PI / 4);
          const x = cx + Math.cos(a) * 186;
          const y = cy + Math.sin(a) * 186;
          if (i === 0) rctx.moveTo(x, y);
          else rctx.lineTo(x, y);
        }
        rctx.stroke();
      }
      // Subtle ring dots
      rctx.fillStyle = 'rgba(254, 240, 138, 0.9)';
      for (let i = 0; i < 16; i += 1) {
        const a = (i / 16) * Math.PI * 2;
        rctx.beginPath();
        rctx.arc(cx + Math.cos(a) * 205, cy + Math.sin(a) * 205, 5, 0, Math.PI * 2);
        rctx.fill();
      }
    }
    const runeTex = new THREE.CanvasTexture(runeCanvas);
    runeTex.colorSpace = THREE.SRGBColorSpace;
    const runeDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(8.8, 8.8),
      new THREE.MeshBasicMaterial({
        map: runeTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    runeDisc.rotation.x = -Math.PI / 2;
    runeDisc.position.y = 0.03;
    arenaGroup.add(runeDisc);

    // 4 floating lantern pillars around arena rim
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.5 });
    const lanternMat = new THREE.MeshStandardMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.15,
    });
    const lanterns: THREE.Object3D[] = [];
    for (const [px, pz] of [[-4.1, -2.5], [4.1, -2.5], [-4.5, 1.5], [4.5, 1.5]]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.4, 8), pillarMat);
      p.position.set(px, 0.7, pz);
      arenaGroup.add(p);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), lanternMat);
      orb.position.set(px, 1.72, pz);
      arenaGroup.add(orb);
      lanterns.push(orb);
    }

    // Floating atmospheric spirit embers
    const emberGeo = new THREE.BufferGeometry();
    const emberCount = 70;
    const emberPos = new Float32Array(emberCount * 3);
    for (let i = 0; i < emberCount; i += 1) {
      emberPos[i * 3] = (Math.random() - 0.5) * 11;
      emberPos[i * 3 + 1] = Math.random() * 5.2;
      emberPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
    const emberPoints = new THREE.Points(
      emberGeo,
      new THREE.PointsMaterial({
        color: accentColor.getHex(),
        size: 0.09,
        transparent: true,
        opacity: 0.75,
        blending: THREE.AdditiveBlending,
      })
    );
    scene.add(emberPoints);

    // Mount Hero 3D standee (using Khôi Nguyên's exact 3D portrait!)
    const heroRig: Hero3DRig = buildHero3D(heroPortraitUrl);
    heroRig.root.position.set(-2.55, 0, 0.25);
    arenaGroup.add(heroRig.root);

    // Mount Monster 3D articulated model
    const monsterRig: Monster3DRig = buildMonster3D(stageId);
    const baseMonsterScale = isBoss ? 1.12 : 1.0;
    monsterRig.root.scale.setScalar(baseMonsterScale);
    monsterRig.root.position.set(2.45, 0, 0.1);
    arenaGroup.add(monsterRig.root);

    // Spell VFX 3D Group
    const fxGroup = new THREE.Group();
    arenaGroup.add(fxGroup);

    const slashMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.14, 10, 28, Math.PI * 1.15),
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.92 })
    );
    slashMesh.visible = false;
    fxGroup.add(slashMesh);

    const dragonOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.46, 20, 20),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    dragonOrb.visible = false;
    fxGroup.add(dragonOrb);

    const dragonRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.09, 10, 32),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.85 })
    );
    dragonRing.visible = false;
    fxGroup.add(dragonRing);

    const thunderBolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.22, 5.2, 6),
      new THREE.MeshBasicMaterial({ color: 0xd8b4fe, transparent: true, opacity: 0.95 })
    );
    thunderBolt.position.set(2.45, 2.8, 0.1);
    thunderBolt.visible = false;
    fxGroup.add(thunderBolt);

    const iceSpears: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i += 1) {
      const spear = new THREE.Mesh(
        new THREE.ConeGeometry(0.11, 0.86, 5),
        new THREE.MeshBasicMaterial({ color: 0x67e8f9, transparent: true, opacity: 0.92 })
      );
      spear.rotation.z = -Math.PI / 2;
      spear.visible = false;
      fxGroup.add(spear);
      iceSpears.push(spear);
    }

    const monsterOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.38, 18, 18),
      new THREE.MeshBasicMaterial({ color: accentColor.getHex() })
    );
    monsterOrb.visible = false;
    fxGroup.add(monsterOrb);

    // Reusable particle burst pool
    const burstParticles: BurstParticle[] = [];
    const burstGeo = new THREE.OctahedronGeometry(0.1, 0);
    const spawnBurst = (x: number, y: number, z: number, colorHex: number, count = 18) => {
      for (let i = 0; i < count; i += 1) {
        const mesh = new THREE.Mesh(burstGeo, new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 }));
        mesh.position.set(x, y, z);
        fxGroup.add(mesh);
        burstParticles.push({
          mesh,
          vx: (Math.random() - 0.5) * 4.2,
          vy: Math.random() * 3.4 + 0.8,
          vz: (Math.random() - 0.5) * 3.4,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
        });
      }
    };

    // Drag-to-orbit pointer controls
    let dragging = false;
    let lastX = 0;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      stateRef.current.targetYaw = Math.max(-0.55, Math.min(0.55, stateRef.current.targetYaw + dx * 0.006));
    };
    const onPointerUp = () => {
      dragging = false;
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for seamless mobile/desktop resizing
    const onResize = () => {
      if (!container || !renderer) return;
      const w = Math.max(280, container.clientWidth);
      const h = Math.max(200, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    // Main 60fps animation loop
    let rafId = 0;
    const clock = new THREE.Clock();
    let prevBurstFx: SkillId | 'monster' | null = null;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;
      const s = stateRef.current;

      // Smooth orbit drag + subtle gentle alive sway
      s.dragYaw += (s.targetYaw - s.dragYaw) * Math.min(1, dt * 6);
      const autoSway = Math.sin(t * 0.42) * 0.08;
      arenaGroup.rotation.y = s.dragYaw + autoSway;

      // Camera shake & subtle attack zoom
      s.shake = Math.max(0, s.shake - dt * 0.75);
      const camZoom = s.activeSkillFx ? 8.1 : 8.8;
      camera.position.z += (camZoom - camera.position.z) * Math.min(1, dt * 5);
      camera.position.x = (Math.random() - 0.5) * s.shake;
      camera.position.y = 2.75 + (Math.random() - 0.5) * s.shake * 0.7;
      camera.lookAt(0, 1.38, 0);

      // Lantern & ember ambience
      lanterns.forEach((l, i) => {
        l.position.y = 1.72 + Math.sin(t * 2.1 + i) * 0.14;
        l.rotation.y = t * 0.9 + i;
      });
      emberPoints.rotation.y = t * 0.08;
      runeDisc.rotation.z = t * 0.22;

      // Hero idle & combat choreography
      heroRig.auraRing.rotation.z = t * 1.1;
      heroRig.shieldDome.visible = s.shieldActive;
      if (s.shieldActive) {
        heroRig.shieldDome.rotation.y = t * 0.9;
        heroRig.shieldDome.scale.setScalar(1 + Math.sin(t * 4) * 0.03);
      }
      heroRig.swordGroup.position.y = 1.32 + Math.sin(t * 3.1) * 0.12;
      heroRig.swordGroup.rotation.z = -0.32 + Math.sin(t * 2.2) * 0.1;

      if (s.heroAnim === 'attack') {
        const lunge = Math.sin(Math.min(1, s.fxAge * 1.8) * Math.PI);
        heroRig.root.position.x = -2.55 + lunge * 2.65;
        heroRig.standeeGroup.rotation.z = -lunge * 0.18;
        heroRig.swordGroup.rotation.z = -1.4 * lunge;
      } else if (s.heroAnim === 'hit') {
        heroRig.root.position.x = -2.55 - Math.abs(Math.sin(t * 28)) * 0.25;
        heroRig.standeeGroup.rotation.z = Math.sin(t * 32) * 0.12;
      } else if (s.heroAnim === 'victory') {
        heroRig.root.position.x = -2.55;
        heroRig.standeeGroup.position.y = Math.abs(Math.sin(t * 6.5)) * 0.55;
        heroRig.standeeGroup.rotation.z = Math.sin(t * 4) * 0.08;
      } else {
        heroRig.root.position.x += (-2.55 - heroRig.root.position.x) * Math.min(1, dt * 8);
        heroRig.standeeGroup.position.y = Math.sin(t * 2.4) * 0.1;
        heroRig.standeeGroup.rotation.z *= 0.88;
      }

      // Keep hero & monster cutouts gently billboarding toward camera so they ALWAYS look crisp as you orbit!
      const faceYaw = -arenaGroup.rotation.y;
      heroRig.standeeGroup.rotation.y = faceYaw + 0.08;
      monsterRig.bodyGroup.rotation.y = faceYaw - 0.08;

      // Monster alive breathing / levitation squash-and-stretch
      monsterRig.iceCage.visible = s.monsterFrozen;
      const slow = s.monsterFrozen ? 0.35 : 1;
      const mBreath = 1 + Math.sin(t * 2.5 * slow) * 0.028;
      monsterRig.spriteMesh.scale.y = mBreath;
      monsterRig.spriteMesh.scale.x = 1 / Math.sqrt(mBreath);
      if (monsterRig.halo) {
        monsterRig.halo.rotation.y = t * 0.75 * slow;
      }

      if (s.monsterAnim === 'attack') {
        const lunge = Math.sin(Math.min(1, s.fxAge * 1.8) * Math.PI);
        monsterRig.root.position.x = 2.45 - lunge * 2.75;
        monsterRig.bodyGroup.position.y = monsterRig.baseY + lunge * 0.42;
        monsterRig.bodyGroup.rotation.z = lunge * 0.14;
      } else if (s.monsterAnim === 'hit') {
        monsterRig.root.position.x = 2.45 + Math.abs(Math.sin(t * 32)) * 0.34;
        monsterRig.bodyGroup.rotation.z = -0.16;
      } else if (s.monsterAnim === 'defeat') {
        monsterRig.root.rotation.y += dt * 6;
        monsterRig.root.scale.multiplyScalar(Math.max(0.01, 1 - dt * 1.5));
        monsterRig.bodyGroup.position.y = Math.max(-0.5, monsterRig.bodyGroup.position.y - dt * 0.65);
      } else {
        monsterRig.root.position.x += (2.45 - monsterRig.root.position.x) * Math.min(1, dt * 8);
        monsterRig.bodyGroup.position.y = monsterRig.baseY + Math.sin(t * 2.2 * slow) * 0.09;
        monsterRig.bodyGroup.rotation.z *= 0.88;
      }

      // Hero breathing squash-and-stretch
      const hBreath = 1 + Math.sin(t * 2.6 + 1.2) * 0.024;
      heroRig.spriteMesh.scale.y = hBreath;
      heroRig.spriteMesh.scale.x = 1 / Math.sqrt(hBreath);

      // Flash monster bright white/crimson on hit, ice cyan when frozen
      if (s.monsterAnim === 'hit') {
        monsterRig.spriteMat.color.setHex(0xffd6d6);
      } else if (s.monsterFrozen) {
        monsterRig.spriteMat.color.setHex(0x9beeff);
      } else {
        monsterRig.spriteMat.color.setHex(0xffffff);
      }
      if (s.heroAnim === 'hit') {
        heroRig.spriteMat.color.setHex(0xffb4b4);
      } else {
        heroRig.spriteMat.color.setHex(0xffffff);
      }

      // Spell VFX progression
      slashMesh.visible = false;
      dragonOrb.visible = false;
      dragonRing.visible = false;
      thunderBolt.visible = false;
      monsterOrb.visible = false;
      for (const sp of iceSpears) sp.visible = false;

      if (s.activeSkillFx) {
        s.fxAge += dt;
        const p = Math.min(1, s.fxAge / 0.56);

        if (prevBurstFx !== s.activeSkillFx && p > 0.45) {
          prevBurstFx = s.activeSkillFx;
          if (s.activeSkillFx === 'monster') spawnBurst(-2.45, 1.35, 0.25, accentColor.getHex(), 20);
          else if (s.activeSkillFx === 'ice') spawnBurst(2.4, 1.35, 0.1, 0x67e8f9, 24);
          else if (s.activeSkillFx === 'thunder') spawnBurst(2.4, 1.5, 0.1, 0xc084fc, 26);
          else if (s.activeSkillFx === 'dragon') spawnBurst(2.4, 1.4, 0.1, 0xf97316, 32);
          else if (s.activeSkillFx === 'phoenix') spawnBurst(2.4, 1.5, 0.1, 0xec4899, 34);
          else if (s.activeSkillFx === 'slash') spawnBurst(2.4, 1.3, 0.1, 0x38bdf8, 22);
        }

        if (s.activeSkillFx === 'slash') {
          slashMesh.visible = true;
          slashMesh.position.set(-1.5 + p * 4.2, 1.35, 0.35);
          slashMesh.rotation.z = -0.6 + p * 2.2;
          slashMesh.scale.setScalar(0.8 + p * 0.5);
        } else if (s.activeSkillFx === 'dragon' || s.activeSkillFx === 'phoenix') {
          dragonOrb.visible = true;
          dragonRing.visible = true;
          (dragonOrb.material as THREE.MeshBasicMaterial).color.setHex(
            s.activeSkillFx === 'phoenix' ? 0xec4899 : 0xf59e0b
          );
          (dragonRing.material as THREE.MeshBasicMaterial).color.setHex(
            s.activeSkillFx === 'phoenix' ? 0xfbbf24 : 0xef4444
          );
          const x = -1.6 + p * 4.1;
          dragonOrb.position.set(x, 1.4 + Math.sin(p * Math.PI) * 0.6, 0.25);
          dragonOrb.scale.setScalar(s.activeSkillFx === 'phoenix' ? 1.25 : 0.95);
          dragonRing.position.copy(dragonOrb.position);
          dragonRing.rotation.y = p * 8;
          dragonRing.scale.setScalar(0.9 + p * 1.4);
        } else if (s.activeSkillFx === 'ice') {
          iceSpears.forEach((sp, i) => {
            sp.visible = true;
            sp.position.set(-1.8 + p * 4.4 - i * 0.35, 1.0 + i * 0.26, (i - 1.5) * 0.32);
            sp.rotation.x = t * 14 + i;
          });
        } else if (s.activeSkillFx === 'thunder') {
          thunderBolt.visible = p > 0.2 && p < 0.85;
          thunderBolt.scale.set(1 + Math.sin(t * 50) * 0.4, 1, 1);
        } else if (s.activeSkillFx === 'monster') {
          monsterOrb.visible = true;
          monsterOrb.position.set(1.6 - p * 4.0, 1.45 + Math.sin(p * Math.PI) * 0.5, 0.25);
          monsterOrb.scale.setScalar(0.8 + p * 0.5);
        }
      } else {
        prevBurstFx = null;
      }

      // Update spark burst particles
      for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
        const bp = burstParticles[i];
        bp.life += dt;
        if (bp.life >= bp.maxLife) {
          fxGroup.remove(bp.mesh);
          (bp.mesh.material as THREE.Material).dispose();
          burstParticles.splice(i, 1);
          continue;
        }
        bp.mesh.position.x += bp.vx * dt;
        bp.mesh.position.y += bp.vy * dt;
        bp.mesh.position.z += bp.vz * dt;
        bp.vy -= 5.8 * dt;
        bp.mesh.rotation.x += dt * 7;
        bp.mesh.rotation.y += dt * 9;
        const alpha = 1 - bp.life / bp.maxLife;
        (bp.mesh.material as THREE.MeshBasicMaterial).opacity = alpha;
        bp.mesh.scale.setScalar(alpha);
      }

      renderer?.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer?.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      burstParticles.forEach((bp) => {
        fxGroup.remove(bp.mesh);
        (bp.mesh.material as THREE.Material).dispose();
      });
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
      renderer?.dispose();
    };
  }, [stageId, accentHex, heroPortraitUrl, isBoss]);

  return (
    <div
      ref={containerRef}
      className="mb-webgl-canvas"
      aria-label="Sân đấu 3D — kéo trái hoặc phải để xoay góc nhìn"
    />
  );
}
