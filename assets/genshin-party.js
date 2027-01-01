// Shared Interactive 3D Genshin Impact VRM Character Studio & Companion Dock
// Loads real rigged CC0 VRoid .vrm anime models via @pixiv/three-vrm with stylized Genshin Elemental halos,
// weapons, spring-bone physics, eye tracking, and instant WebGL fallback.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import { GLTFLoader } from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from 'https://cdn.jsdelivr.net/npm/@pixiv/three-vrm@3/lib/three-vrm.module.min.js';

export const GENSHIN_HEROES = {
  kazuha: {
    name: 'Kaedehara Kazuha',
    short: 'Kazuha',
    title: 'Anemo · Wandering Samurai',
    element: 'Anemo',
    vrmUrl: 'https://cdn.jsdelivr.net/gh/madjin/vrm-samples@master/vroid/masc_vroid.vrm',
    color: 0x6ee7d8,
    accent: 0xe64545,
    hair: 0xf4efe4,
    hairTip: 0xc93b32,
    coat: 0xa62626,
    trim: 0xd8b467,
    pants: 0x161926,
    eye: 0xe84a3c,
    weapon: 'katana',
    halo: 'anemo',
    world: 'Six Views · Main Portfolio',
    quip: '“Lines of sumi ink and code share the same wind — every build in Six Views leaves a clear trace.”',
    burstName: 'Kazuha Slash',
  },
  raiden: {
    name: 'Raiden Shogun',
    short: 'Raiden',
    title: 'Electro Archon · Plane of Euthymia',
    element: 'Electro',
    vrmUrl: 'https://cdn.jsdelivr.net/gh/madjin/vrm-samples@master/vroid/fem_vroid.vrm',
    color: 0xc084fc,
    accent: 0x8b5cf6,
    hair: 0x3b2466,
    hairTip: 0x815ad5,
    coat: 0x2d1854,
    trim: 0xd8b467,
    pants: 0x150e28,
    eye: 0xb784ff,
    weapon: 'polearm',
    halo: 'electro',
    world: 'The Sukesh Arc · Anime',
    quip: '“KLAY cuts hours of raw gameplay into lightning-fast 9:16 Reels — stopped only by one human gate.”',
    burstName: 'Musou Shinsetsu',
  },
  zhongli: {
    name: 'Zhongli',
    short: 'Zhongli',
    title: 'Geo Archon · Vago Mundo',
    element: 'Geo',
    vrmUrl: 'https://cdn.jsdelivr.net/gh/madjin/vrm-samples@master/Avatar_Orion.vrm',
    color: 0xffc65c,
    accent: 0xd99b26,
    hair: 0x241914,
    hairTip: 0xd99b26,
    coat: 0x261c16,
    trim: 0xe5b95c,
    pants: 0x140f0c,
    eye: 0xffb838,
    weapon: 'spear',
    halo: 'geo',
    world: 'Night Train · VeilOps & SmartBin+',
    quip: '“A contract of iron: VeilOps scrubs every secret inside Tier 1 before a single byte crosses to the cloud.”',
    burstName: 'Planet Befall',
  },
  furina: {
    name: 'Furina',
    short: 'Furina',
    title: 'Hydro · Solitary Star of Fontaine',
    element: 'Hydro',
    vrmUrl: 'https://cdn.jsdelivr.net/gh/madjin/vrm-samples@master/Seed-san/vrm/Seed-san.vrm',
    color: 0x60d5ff,
    accent: 0x2563eb,
    hair: 0xe6effa,
    hairTip: 0x3b82f6,
    coat: 0x172b66,
    trim: 0xf8fafc,
    pants: 0x101836,
    eye: 0x38bdf8,
    weapon: 'saber',
    halo: 'hydro',
    world: 'Sukesh Records · Apparel ML',
    quip: '“All the world’s a stage — even ViT-B/16 proves its 86.47% score with Grad-CAM spotlights!”',
    burstName: 'Let the People Rejoice',
  },
  traveler: {
    name: 'Traveler',
    short: 'Traveler',
    title: 'Celestia · Descender of Worlds',
    element: 'Celestia',
    vrmUrl: 'https://cdn.jsdelivr.net/gh/madjin/vrm-samples@master/vroid/stable/AvatarSample_B.vrm',
    color: 0xffe59e,
    accent: 0x7fe3ff,
    hair: 0xf2d179,
    hairTip: 0xfff3c4,
    coat: 0xf3ead8,
    trim: 0xd8b467,
    pants: 0x202744,
    eye: 0xffd257,
    weapon: 'sword',
    halo: 'primogem',
    world: 'Island 3D & Pixel Town',
    quip: '“Seven playable worlds, one traveler across all of them — drag to orbit or unleash Burst (Q)!”',
    burstName: 'Celestia Starfall',
  },
};

function makeToonGradient() {
  const data = new Uint8Array([92, 92, 92, 255, 178, 178, 178, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}

function buildGenshinAuraAndPedestal(cfg) {
  const group = new THREE.Group();
  const glowMat = new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
  const trimMat = new THREE.MeshBasicMaterial({ color: 0xd8b467, transparent: true, opacity: 0.85, side: THREE.DoubleSide });

  // Outer Elemental Seal Ring on Ground
  const seal = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.58, 48), glowMat);
  seal.rotation.x = -Math.PI / 2;
  seal.position.y = 0.015;

  const innerSeal = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.36, 6), trimMat);
  innerSeal.rotation.x = -Math.PI / 2;
  innerSeal.position.y = 0.02;

  // Archon Chakra Halo / Elemental Emblem hovering behind shoulders
  const halo = new THREE.Group();
  halo.position.set(0, 1.32, -0.26);
  if (cfg.halo === 'electro') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.018, 8, 40), glowMat);
    halo.add(ring);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const g = new THREE.Mesh(new THREE.OctahedronGeometry(0.05, 0), trimMat);
      g.position.set(Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0);
      halo.add(g);
    }
  } else if (cfg.halo === 'geo') {
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * Math.PI * 2;
      const pillar = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), glowMat);
      pillar.scale.set(0.7, 1.9, 0.7);
      pillar.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.25, 0.1);
      halo.add(pillar);
    }
  } else {
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), glowMat);
      gem.scale.set(0.75, 1.4, 0.5);
      gem.position.set(Math.cos(a) * 0.44, Math.sin(a) * 0.36, 0.08);
      halo.add(gem);
    }
  }

  // Orbiting Signature Genshin Weapon beside Right Hip
  const weapon = new THREE.Group();
  weapon.position.set(0.55, 1.05, -0.06);
  weapon.rotation.z = -0.32;
  const bladeCol = new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.92 });
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.28, 8), trimMat);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.05), trimMat);
  guard.position.y = 0.14;
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.95, 0.016), bladeCol);
  blade.position.y = 0.62;
  weapon.add(hilt, guard, blade);

  group.add(seal, innerSeal, halo, weapon);
  return { group, seal, innerSeal, halo, weapon };
}

function buildFallbackRig(cfg, toonGrad) {
  const root = new THREE.Group();
  const toon = (color) => new THREE.MeshToonMaterial({ color, gradientMap: toonGrad, side: THREE.DoubleSide });
  const coatMat = toon(cfg.coat);
  const trimMat = toon(cfg.trim);
  const hairMat = toon(cfg.hair);
  const skinMat = toon(0xffe0cc);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.52, 12), coatMat);
  torso.position.y = 1.12;
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.34, 0.5, 14, 1, true), coatMat);
  skirt.position.y = 0.72;
  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.72, 10), toon(cfg.pants));
  legL.position.set(-0.09, 0.4, 0);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.05, 0.72, 10), toon(cfg.pants));
  legR.position.set(0.09, 0.4, 0);
  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.46, 10), coatMat);
  armL.position.set(-0.24, 1.08, 0); armL.rotation.z = 0.22;
  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.46, 10), coatMat);
  armR.position.set(0.24, 1.08, 0); armR.rotation.z = -0.22;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 14), skinMat);
  head.position.y = 1.56;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.65), hairMat);
  hair.position.y = 1.58;
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 18), trimMat);
  belt.rotation.x = Math.PI / 2; belt.position.y = 0.92;
  root.add(torso, skirt, legL, legR, armL, armR, head, hair, belt);
  return { root, armL, armR, torso, head };
}

export function mountGenshinStage(container, options = {}) {
  const initialHero = options.hero && GENSHIN_HEROES[options.hero] ? options.hero : 'kazuha';
  const compact = Boolean(options.compact);

  container.innerHTML = '';
  container.style.position = container.style.position || 'relative';

  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'width:100%;height:100%;display:block;touch-action:none;cursor:grab;';
  container.appendChild(canvas);

  const hud = document.createElement('div');
  hud.style.cssText =
    'position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:' +
    (compact ? '10px' : '14px 16px') +
    ';';
  container.appendChild(hud);

  const topRow = document.createElement('div');
  topRow.style.cssText = 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px;flex-wrap:wrap;';
  const nameTag = document.createElement('div');
  nameTag.style.cssText =
    'pointer-events:auto;background:rgba(8,13,31,0.84);backdrop-filter:blur(8px);border:1px solid rgba(216,180,103,0.5);border-radius:10px;padding:6px 10px;color:#f6ecd4;font-family:system-ui,sans-serif;';
  const badgeTitle = document.createElement('div');
  badgeTitle.style.cssText = 'font-weight:800;font-size:' + (compact ? '12.5px' : '14.5px') + ';color:#ffe59e;line-height:1.2;';
  const badgeSub = document.createElement('div');
  badgeSub.style.cssText = 'font-size:' + (compact ? '10.5px' : '11.5px') + ';color:#9fb2d9;';
  nameTag.append(badgeTitle, badgeSub);

  const partyRow = document.createElement('div');
  partyRow.style.cssText = 'pointer-events:auto;display:flex;gap:5px;flex-wrap:wrap;';
  topRow.append(nameTag, partyRow);

  const speechBox = document.createElement('div');
  speechBox.style.cssText =
    'align-self:flex-start;max-width:' +
    (compact ? '92%' : '42ch') +
    ';background:rgba(8,13,31,0.88);border:1px solid rgba(127,227,255,0.45);border-radius:10px;padding:7px 10px;color:#e2e8f0;font-size:' +
    (compact ? '11.5px' : '13px') +
    ';line-height:1.35;margin:auto 0 8px;display:none;pointer-events:auto;';

  const actionRow = document.createElement('div');
  actionRow.style.cssText = 'pointer-events:auto;display:flex;gap:6px;flex-wrap:wrap;align-items:center;';

  const mkBtn = (label, gold = false) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = gold
      ? 'border:1px solid #ffe59e;background:linear-gradient(135deg,#ffe7a3,#cfa24f);color:#091024;font-weight:800;font-size:11.5px;padding:6px 11px;border-radius:999px;cursor:pointer;'
      : 'border:1px solid rgba(216,180,103,0.48);background:rgba(8,13,31,0.86);color:#f6ecd4;font-weight:700;font-size:11.5px;padding:6px 11px;border-radius:999px;cursor:pointer;';
    return b;
  };

  const atkBtn = mkBtn('Attack');
  const skillBtn = mkBtn('Skill (E)');
  const burstBtn = mkBtn('Burst (Q) ★', true);
  const talkBtn = mkBtn('Dialogue');
  actionRow.append(atkBtn, skillBtn, burstBtn, talkBtn);
  hud.append(topRow, speechBox, actionRow);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    container.innerHTML = `<div style="padding:20px;color:#ffe59e;font-weight:700;">Interactive 3D Genshin Stage ready.</div>`;
    return { setHero() {}, triggerMove() {}, destroy() {} };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 1.32, compact ? 3.15 : 2.9);
  camera.lookAt(0, 0.96, 0);

  const keyLight = new THREE.DirectionalLight(0xfff6e0, 2.3);
  keyLight.position.set(2.2, 3.6, 3.2);
  const rimLight = new THREE.DirectionalLight(0x7fe3ff, 1.5);
  rimLight.position.set(-2.4, 2.0, -2.5);
  scene.add(keyLight, rimLight, new THREE.AmbientLight(0xd0dcf8, 1.1));

  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));

  const vrmCache = new Map();
  const toonGrad = makeToonGradient();
  const rootStage = new THREE.Group();
  scene.add(rootStage);

  let currentId = initialHero;
  let activeVrm = null;
  let activeFallback = null;
  let activeAura = null;
  let loadSeq = 0;

  const particles = [];
  const pGroup = new THREE.Group();
  scene.add(pGroup);

  const spawnBurstParticles = (col, count = 22, speed = 2.5) => {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.036 + Math.random() * 0.036, 0),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 }),
      );
      const a = Math.random() * Math.PI * 2;
      m.position.set(0, 0.95, 0);
      m.userData = {
        vx: Math.cos(a) * speed * (0.4 + Math.random() * 0.7),
        vy: (0.6 + Math.random() * 1.6) * speed * 0.45,
        vz: Math.sin(a) * speed * (0.4 + Math.random() * 0.7),
        life: 1.0,
      };
      pGroup.add(m);
      particles.push(m);
    }
  };

  const poseVrmNatural = (vrm) => {
    const h = vrm.humanoid;
    if (!h) return;
    const lUA = h.getNormalizedBoneNode('leftUpperArm');
    const rUA = h.getNormalizedBoneNode('rightUpperArm');
    const lLA = h.getNormalizedBoneNode('leftLowerArm');
    const rLA = h.getNormalizedBoneNode('rightLowerArm');
    if (lUA) lUA.rotation.z = 1.25;
    if (rUA) rUA.rotation.z = -1.25;
    if (lLA) lLA.rotation.y = 0.28;
    if (rLA) rLA.rotation.y = -0.28;
  };

  const clearStageModels = () => {
    if (activeVrm) rootStage.remove(activeVrm.scene);
    if (activeFallback) rootStage.remove(activeFallback.root);
    if (activeAura) rootStage.remove(activeAura.group);
    activeVrm = null;
    activeFallback = null;
    activeAura = null;
  };

  const setHero = (id) => {
    const key = GENSHIN_HEROES[id] ? id : 'kazuha';
    currentId = key;
    const cfg = GENSHIN_HEROES[key];
    const seq = ++loadSeq;

    clearStageModels();
    activeAura = buildGenshinAuraAndPedestal(cfg);
    rootStage.add(activeAura.group);

    badgeTitle.textContent = `${cfg.name} ★5`;
    badgeSub.textContent = `${cfg.element} · Loading 3D VRM...`;
    speechBox.textContent = cfg.quip;
    rimLight.color.setHex(cfg.color);

    [...partyRow.children].forEach((b) => {
      const active = b.dataset.hero === key;
      b.style.background = active ? '#ffe59e' : 'rgba(8,13,31,0.84)';
      b.style.color = active ? '#091024' : '#f6ecd4';
    });

    if (vrmCache.has(key)) {
      activeVrm = vrmCache.get(key);
      rootStage.add(activeVrm.scene);
      poseVrmNatural(activeVrm);
      badgeSub.textContent = `${cfg.title} · 3D VRM Ready`;
      spawnBurstParticles(cfg.color, 18, 1.8);
      return;
    }

    // Immediate non-blocking styled rig until VRM stream completes
    activeFallback = buildFallbackRig(cfg, toonGrad);
    rootStage.add(activeFallback.root);
    spawnBurstParticles(cfg.color, 14, 1.5);

    loader.load(
      cfg.vrmUrl,
      (gltf) => {
        const vrm = gltf.userData.vrm;
        if (!vrm) return;
        VRMUtils.removeUnnecessaryVertices(gltf.scene);
        VRMUtils.removeUnnecessaryJoints(gltf.scene);
        vrm.scene.rotation.y = Math.PI;
        vrm.scene.traverse((obj) => {
          obj.frustumCulled = false;
        });
        vrmCache.set(key, vrm);
        if (seq !== loadSeq) return; // user switched hero mid-download
        if (activeFallback) {
          rootStage.remove(activeFallback.root);
          activeFallback = null;
        }
        activeVrm = vrm;
        rootStage.add(vrm.scene);
        poseVrmNatural(vrm);
        badgeSub.textContent = `${cfg.title} · 3D VRM Ready`;
        spawnBurstParticles(cfg.color, 26, 2.4);
      },
      (prog) => {
        if (seq === loadSeq && prog.total > 0) {
          const pct = Math.min(99, Math.round((prog.loaded / prog.total) * 100));
          badgeSub.textContent = `${cfg.element} · Streaming 3D (${pct}%)`;
        }
      },
      () => {
        if (seq === loadSeq) {
          badgeSub.textContent = `${cfg.title} · Drag to rotate`;
        }
      },
    );
  };

  Object.keys(GENSHIN_HEROES).forEach((hid) => {
    const h = GENSHIN_HEROES[hid];
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.hero = hid;
    b.textContent = h.short;
    b.style.cssText =
      'border:1px solid rgba(216,180,103,0.45);background:rgba(8,13,31,0.84);color:#f6ecd4;font-weight:700;font-size:10.5px;padding:4px 8px;border-radius:999px;cursor:pointer;';
    b.onclick = () => {
      setHero(hid);
      if (options.onHeroChange) options.onHeroChange(hid, GENSHIN_HEROES[hid]);
    };
    partyRow.appendChild(b);
  });

  let actionMode = 'idle';
  let actionTimer = 0;
  let yaw = 0.18;
  let pitch = 0.05;
  let targetMouse = { x: 0, y: 0 };
  let dragging = false;
  let lastPtr = { x: 0, y: 0 };

  const triggerMove = (mode) => {
    actionMode = mode;
    actionTimer = mode === 'burst' ? 1.4 : mode === 'skill' ? 0.95 : 0.55;
    const cfg = GENSHIN_HEROES[currentId];
    if (mode === 'attack') {
      spawnBurstParticles(cfg.color, 12, 2.0);
    } else if (mode === 'skill') {
      spawnBurstParticles(cfg.color, 24, 2.7);
    } else if (mode === 'burst') {
      speechBox.style.display = 'block';
      speechBox.innerHTML = `<b style="color:#ffe59e">${cfg.burstName}!</b> ${cfg.quip}`;
      spawnBurstParticles(cfg.color, 36, 3.6);
      spawnBurstParticles(0xffe59e, 18, 3.0);
    }
    if (options.onAction) options.onAction(mode, cfg);
  };

  atkBtn.onclick = () => triggerMove('attack');
  skillBtn.onclick = () => triggerMove('skill');
  burstBtn.onclick = () => triggerMove('burst');
  talkBtn.onclick = () => {
    speechBox.style.display = speechBox.style.display === 'none' ? 'block' : 'none';
  };

  canvas.addEventListener('pointerdown', (e) => {
    dragging = true;
    lastPtr = { x: e.clientX, y: e.clientY };
    canvas.style.cursor = 'grabbing';
  });
  window.addEventListener('pointerup', () => {
    dragging = false;
    canvas.style.cursor = 'grab';
  });
  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    targetMouse.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    targetMouse.y = ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1;
    if (dragging) {
      yaw += (e.clientX - lastPtr.x) * 0.012;
      pitch = Math.max(-0.32, Math.min(0.42, pitch + (e.clientY - lastPtr.y) * 0.008));
      lastPtr = { x: e.clientX, y: e.clientY };
    }
  });
  canvas.addEventListener('dblclick', () => triggerMove('burst'));

  const syncSize = () => {
    const w = container.clientWidth || 320;
    const h = container.clientHeight || 360;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(syncSize);
  ro.observe(container);
  syncSize();
  setHero(initialHero);

  let raf = 0;
  let lastT = performance.now();
  let t = 0;
  const render = (now) => {
    raf = requestAnimationFrame(render);
    const dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    t += dt;

    if (!dragging) yaw += dt * 0.18;
    rootStage.rotation.y = THREE.MathUtils.lerp(rootStage.rotation.y, yaw, 0.14);
    rootStage.rotation.x = THREE.MathUtils.lerp(rootStage.rotation.x, pitch, 0.12);

    if (activeAura) {
      activeAura.seal.rotation.z -= dt * 0.45;
      activeAura.innerSeal.rotation.z += dt * 0.65;
      activeAura.halo.rotation.z += dt * 0.85;
      activeAura.weapon.position.y = 1.04 + Math.sin(t * 2.5) * 0.06;
    }

    if (actionTimer > 0) actionTimer = Math.max(0, actionTimer - dt);
    else actionMode = 'idle';

    if (activeVrm) {
      const h = activeVrm.humanoid;
      const rUA = h?.getNormalizedBoneNode('rightUpperArm');
      const lUA = h?.getNormalizedBoneNode('leftUpperArm');
      const spine = h?.getNormalizedBoneNode('spine');
      const head = h?.getNormalizedBoneNode('head');
      if (head) {
        head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, -targetMouse.x * 0.3, 0.1);
        head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, targetMouse.y * 0.18, 0.1);
      }
      if (activeVrm.expressionManager) {
        const blink = (t % 4.0) < 0.12 ? 1.0 : 0.0;
        activeVrm.expressionManager.setValue('blink', blink);
        activeVrm.expressionManager.setValue('happy', actionMode === 'burst' ? 0.9 : 0.15);
      }
      if (actionMode === 'attack' && rUA) {
        const s = Math.sin((1 - actionTimer / 0.55) * Math.PI * 2);
        rUA.rotation.z = -0.35 + s * 0.8;
        rUA.rotation.x = -0.9 + s * 0.7;
        if (spine) spine.rotation.y = s * 0.35;
      } else if (actionMode === 'skill' && rUA && lUA) {
        rUA.rotation.z = -0.25;
        lUA.rotation.z = 0.25;
        if (spine) spine.position.y = Math.sin((actionTimer / 0.95) * Math.PI) * 0.12;
      } else if (actionMode === 'burst' && rUA && lUA) {
        const k = Math.sin((actionTimer / 1.4) * Math.PI);
        rUA.rotation.z = -0.15;
        lUA.rotation.z = 0.15;
        rUA.rotation.x = -1.3 * k;
        lUA.rotation.x = -1.3 * k;
        if (activeAura) activeAura.halo.scale.setScalar(1 + k * 0.8);
        camera.position.z = (compact ? 3.15 : 2.9) - k * 0.5;
      } else {
        if (rUA) { rUA.rotation.z = THREE.MathUtils.lerp(rUA.rotation.z, -1.25 + Math.sin(t * 2) * 0.04, 0.1); rUA.rotation.x = THREE.MathUtils.lerp(rUA.rotation.x, 0, 0.1); }
        if (lUA) { lUA.rotation.z = THREE.MathUtils.lerp(lUA.rotation.z, 1.25 - Math.sin(t * 2) * 0.04, 0.1); lUA.rotation.x = THREE.MathUtils.lerp(lUA.rotation.x, 0, 0.1); }
        if (spine) spine.rotation.y = THREE.MathUtils.lerp(spine.rotation.y, 0, 0.1);
        if (activeAura) activeAura.halo.scale.lerp(new THREE.Vector3(1, 1, 1), 0.12);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, compact ? 3.15 : 2.9, 0.1);
      }
      activeVrm.update(dt);
    } else if (activeFallback) {
      activeFallback.root.position.y = Math.sin(t * 2.4) * 0.02;
      activeFallback.head.rotation.y = THREE.MathUtils.lerp(activeFallback.head.rotation.y, targetMouse.x * 0.28, 0.1);
      if (actionMode !== 'idle') {
        activeFallback.armR.rotation.z = -1.6;
        activeFallback.armL.rotation.z = 1.6;
      } else {
        activeFallback.armR.rotation.z = -0.22;
        activeFallback.armL.rotation.z = 0.22;
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const m = particles[i];
      m.position.x += m.userData.vx * dt;
      m.position.y += m.userData.vy * dt;
      m.position.z += m.userData.vz * dt;
      m.rotation.y += dt * 5;
      m.userData.life -= dt * 1.15;
      m.material.opacity = Math.max(0, m.userData.life);
      if (m.userData.life <= 0) {
        pGroup.remove(m);
        particles.splice(i, 1);
      }
    }

    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(render);

  return {
    setHero,
    triggerMove,
    destroy: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      renderer.dispose();
    },
  };
}

// Floating Expandable 3D Companion Dock for All 7 Portfolio Worlds (including Six Views Main)
export function mountCompanionDock(options = {}) {
  if (typeof document === 'undefined' || document.documentElement.classList.contains('capture')) return;
  if (document.getElementById('genshin-dock')) return;

  const heroKey = options.hero || 'kazuha';
  const cfg = GENSHIN_HEROES[heroKey] || GENSHIN_HEROES.kazuha;

  const wrap = document.createElement('div');
  wrap.id = 'genshin-dock';
  wrap.style.cssText =
    'position:fixed;right:14px;bottom:14px;z-index:98;font-family:system-ui,-apple-system,sans-serif;';

  const pill = document.createElement('button');
  pill.type = 'button';
  pill.setAttribute('aria-expanded', 'false');
  pill.style.cssText =
    'display:flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:1.5px solid #ffe59e;background:rgba(9,16,36,0.92);color:#ffe59e;font-weight:800;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,0.45);cursor:pointer;backdrop-filter:blur(10px);';
  pill.innerHTML = `<span style="font-size:15px">✦</span><span>3D ${cfg.short} · Genshin Party</span>`;

  const panel = document.createElement('div');
  panel.style.cssText =
    'display:none;width:min(380px, calc(100vw - 28px));height:420px;margin-bottom:10px;border-radius:16px;overflow:hidden;border:1.5px solid #d8b467;background:radial-gradient(circle at 50% 35%, #162a58, #070d1f 85%);box-shadow:0 20px 50px rgba(0,0,0,0.65);position:relative;';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.title = 'Collapse 3D Companion';
  closeBtn.style.cssText =
    'position:absolute;top:8px;right:8px;z-index:10;width:28px;height:28px;border-radius:50%;border:1px solid rgba(216,180,103,0.5);background:rgba(8,13,31,0.9);color:#ffe59e;font-weight:800;cursor:pointer;';

  const stageHost = document.createElement('div');
  stageHost.style.cssText = 'width:100%;height:100%;';
  panel.append(closeBtn, stageHost);
  wrap.append(panel, pill);
  document.body.appendChild(wrap);

  let stageApi = null;
  let open = Boolean(options.defaultOpen);

  const syncOpen = () => {
    panel.style.display = open ? 'block' : 'none';
    pill.setAttribute('aria-expanded', String(open));
    if (open && !stageApi) {
      stageApi = mountGenshinStage(stageHost, { hero: heroKey, compact: true });
    }
  };

  pill.onclick = () => {
    open = !open;
    syncOpen();
  };
  closeBtn.onclick = () => {
    open = false;
    syncOpen();
  };

  if (open) syncOpen();
}
