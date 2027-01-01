// Shared Interactive 3D Genshin Impact Character Studio & Companion Dock
// Powers both the full Teyvat Sanctuary stage on the Hub and the interactive 3D companion across all 7 themes.
import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';

export const GENSHIN_HEROES = {
  kazuha: {
    name: 'Kaedehara Kazuha',
    title: 'Anemo · Wandering Samurai',
    element: 'Anemo',
    color: 0x6ee7d8,
    accent: 0xe64545,
    hair: 0xf4efe4,
    hairTip: 0xc93b32,
    coat: 0xa62626,
    trim: 0xd8b467,
    pants: 0x161926,
    eye: 0xe84a3c,
    weapon: 'katana',
    world: 'Six Views · Main Portfolio',
    quip: '“Lines of sumi ink and code share the same wind — every build in Six Views leaves a clear trace.”',
    burstName: 'Kazuha Slash',
  },
  raiden: {
    name: 'Raiden Shogun',
    title: 'Electro Archon · Plane of Euthymia',
    element: 'Electro',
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
    title: 'Geo Archon · Vago Mundo',
    element: 'Geo',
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
    title: 'Hydro · Solitary Star of Fontaine',
    element: 'Hydro',
    color: 0x60d5ff,
    accent: 0x2563eb,
    hair: 0xe6effa,
    hairTip: 0x3b82f6,
    coat: 0x172b66,
    trim: 0xf8fafc,
    pants: 0x101836,
    eye: 0x38bdf8,
    weapon: 'saber',
    hat: 'tophat',
    world: 'Sukesh Records · Apparel ML',
    quip: '“All the world’s a stage — even ViT-B/16 proves its 86.47% score with Grad-CAM spotlights!”',
    burstName: 'Let the People Rejoice',
  },
  traveler: {
    name: 'Traveler',
    title: 'Celestia · Descender of Worlds',
    element: 'Celestia',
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
    quip: '“Seven playable worlds, one traveler across all of them — try dragging me or unleashing Burst (Q)!”',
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

function addOutline(mesh, thickness = 1.045) {
  const mat = new THREE.MeshBasicMaterial({ color: 0x070a18, side: THREE.BackSide });
  const copy = new THREE.Mesh(mesh.geometry, mat);
  copy.scale.setScalar(thickness);
  mesh.add(copy);
}

function buildGenshinHero(id, toonGrad) {
  const cfg = GENSHIN_HEROES[id] || GENSHIN_HEROES.kazuha;
  const root = new THREE.Group();

  const toon = (color, opts = {}) =>
    new THREE.MeshToonMaterial({ color, gradientMap: toonGrad, ...opts });

  const skinMat = toon(0xffe0cc);
  const hairMat = toon(cfg.hair);
  const tipMat = toon(cfg.hairTip);
  const coatMat = toon(cfg.coat, { side: THREE.DoubleSide });
  const trimMat = toon(cfg.trim, { side: THREE.DoubleSide });
  const pantsMat = toon(cfg.pants);
  const glowMat = new THREE.MeshBasicMaterial({ color: cfg.color, transparent: true, opacity: 0.92 });

  // Torso & Layered Coat
  const torso = new THREE.Group();
  torso.position.y = 1.05;
  root.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.16, 0.5, 12), coatMat);
  chest.position.y = 0.2;
  addOutline(chest);
  torso.add(chest);

  // Obi / Belt Sash + Vision Gem
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.185, 0.1, 12), trimMat);
  belt.position.y = -0.02;
  torso.add(belt);

  const visionGroup = new THREE.Group();
  visionGroup.position.set(0.18, -0.02, 0.1);
  const visionFrame = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), trimMat);
  const visionCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), glowMat);
  visionGroup.add(visionFrame, visionCore);
  torso.add(visionGroup);

  // Layered Flowing Split Coat-Tail / Kimono Skirt
  const capePivot = new THREE.Group();
  capePivot.position.set(0, 0.36, -0.16);
  const capeGeo = new THREE.PlaneGeometry(0.56, 0.88, 4, 4);
  const pos = capeGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < 0) pos.setZ(i, -0.08 * (-y));
    pos.setX(i, pos.getX(i) * (1 + (-y + 0.4) * 0.22));
  }
  capeGeo.computeVertexNormals();
  const cape = new THREE.Mesh(capeGeo, coatMat);
  cape.position.y = -0.42;
  cape.rotation.x = 0.16;
  const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.02), trimMat);
  capeTrim.position.set(0, -0.84, 0.04);
  capePivot.add(cape, capeTrim);
  torso.add(capePivot);

  // Scarf / Shoulder Drape
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 8, 16), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.44;
  torso.add(collar);

  // Legs & Boots
  const legGeo = new THREE.CylinderGeometry(0.075, 0.055, 0.65, 10);
  const bootGeo = new THREE.CylinderGeometry(0.065, 0.07, 0.28, 10);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.1, -0.34, 0);
  const bootL = new THREE.Mesh(bootGeo, trimMat);
  bootL.position.y = -0.22;
  legL.add(bootL);

  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.1, -0.34, 0);
  const bootR = new THREE.Mesh(bootGeo, trimMat);
  bootR.position.y = -0.22;
  legR.add(bootR);
  torso.add(legL, legR);

  // Arms + Right-hand Weapon Pivot
  const armL = new THREE.Group();
  armL.position.set(-0.26, 0.38, 0);
  const armLMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.48, 10), coatMat);
  armLMesh.position.y = -0.2;
  addOutline(armLMesh);
  armL.add(armLMesh);
  torso.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.26, 0.38, 0);
  const armRMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.48, 10), coatMat);
  armRMesh.position.y = -0.2;
  addOutline(armRMesh);
  armR.add(armRMesh);

  // Signature Weapon in Right Hand
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0, -0.44, 0.08);
  weaponGroup.rotation.x = Math.PI / 2.2;
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.32, 8), trimMat);
  weaponGroup.add(hilt);
  if (cfg.weapon === 'polearm' || cfg.weapon === 'spear') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.55, 8), trimMat);
    shaft.position.y = 0.45;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.38, 4), glowMat);
    tip.position.y = 1.32;
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.015, 6, 12), trimMat);
    guard.position.y = 1.12;
    weaponGroup.add(shaft, tip, guard);
  } else {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.03, 0.06), trimMat);
    guard.position.y = 0.14;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.92, 0.018), glowMat);
    blade.position.y = 0.62;
    addOutline(blade, 1.08);
    weaponGroup.add(guard, blade);
  }
  armR.add(weaponGroup);
  torso.add(armR);

  // Head + Expressive Anime Eyes + Layered Sweeping Hair
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0.02);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 16), skinMat);
  addOutline(skull, 1.04);
  head.add(skull);

  // Eyes + Eyelid Blink Rig
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const irisMat = new THREE.MeshBasicMaterial({ color: cfg.eye });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x090b16 });
  const eyes = new THREE.Group();
  [-0.075, 0.075].forEach((ex) => {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), eyeWhiteMat);
    w.scale.set(0.95, 1.25, 0.5);
    w.position.set(ex, -0.01, 0.185);
    const ir = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), irisMat);
    ir.scale.set(0.9, 1.2, 0.5);
    ir.position.set(ex, -0.015, 0.197);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), pupilMat);
    pu.position.set(ex, -0.015, 0.206);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), eyeWhiteMat);
    gl.position.set(ex + 0.012, 0.005, 0.211);
    eyes.add(w, ir, pu, gl);
  });
  head.add(eyes);

  // Layered Crown Hair + Side Locks + Back Flowing Braid/Ponytail
  const crown = new THREE.Mesh(new THREE.SphereGeometry(0.228, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.65), hairMat);
  crown.rotation.x = -0.18;
  addOutline(crown, 1.035);
  head.add(crown);

  for (let b = -2; b <= 2; b++) {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.19, 5), b === 0 ? tipMat : hairMat);
    bang.position.set(b * 0.052, 0.09, 0.19 - Math.abs(b) * 0.02);
    bang.rotation.x = Math.PI + 0.16;
    bang.rotation.z = b * -0.18;
    head.add(bang);
  }

  const tailHair = new THREE.Group();
  tailHair.position.set(0, -0.04, -0.18);
  const backHair = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.58, 7), hairMat);
  backHair.position.y = -0.26;
  backHair.rotation.x = Math.PI - 0.18;
  const backTip = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.26, 6), tipMat);
  backTip.position.set(0, -0.5, -0.05);
  backTip.rotation.x = Math.PI - 0.22;
  tailHair.add(backHair, backTip);
  head.add(tailHair);

  // Optional Furina Top Hat
  if (cfg.hat === 'tophat') {
    const hatGroup = new THREE.Group();
    hatGroup.position.set(0.05, 0.24, -0.01);
    hatGroup.rotation.z = -0.18;
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.02, 16), coatMat);
    const crownHat = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.13, 0.22, 16), coatMat);
    crownHat.position.y = 0.11;
    const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.142, 0.05, 16), glowMat);
    ribbon.position.y = 0.05;
    hatGroup.add(brim, crownHat, ribbon);
    head.add(hatGroup);
  }
  torso.add(head);

  // Archon Halo / Floating Celestia Emblem
  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 0.42, -0.24);
  if (cfg.halo === 'electro') {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.018, 8, 36), glowMat);
    haloGroup.add(ring);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), trimMat);
      gem.position.set(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0);
      haloGroup.add(gem);
    }
  } else if (cfg.halo === 'geo') {
    const pill = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
    pill.position.set(-0.46, 0.18, 0.1);
    haloGroup.add(pill);
  } else {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), glowMat);
    star.scale.set(0.8, 1.35, 0.5);
    star.position.set(-0.42, 0.24, 0.14);
    haloGroup.add(star);
  }
  torso.add(haloGroup);

  // Pedestal Seal Ring
  const seal = new THREE.Mesh(
    new THREE.RingGeometry(0.42, 0.52, 32),
    new THREE.MeshBasicMaterial({ color: cfg.color, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }),
  );
  seal.rotation.x = -Math.PI / 2;
  seal.position.y = 0.02;
  root.add(seal);

  return {
    root,
    cfg,
    parts: { torso, head, eyes, tailHair, capePivot, armL, armR, weaponGroup, haloGroup, visionGroup, legL, legR, seal },
  };
}

export function mountGenshinStage(container, options = {}) {
  const initialHero = options.hero && GENSHIN_HEROES[options.hero] ? options.hero : 'kazuha';
  const compact = Boolean(options.compact);

  container.innerHTML = '';
  container.style.position = container.style.position || 'relative';

  // Build Canvas + Overlay Controls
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
    'pointer-events:auto;background:rgba(8,13,31,0.82);backdrop-filter:blur(8px);border:1px solid rgba(216,180,103,0.45);border-radius:10px;padding:6px 10px;color:#f6ecd4;font-family:system-ui,sans-serif;';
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
    ';background:rgba(8,13,31,0.88);border:1px solid rgba(127,227,255,0.4);border-radius:10px;padding:7px 10px;color:#e2e8f0;font-size:' +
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
      : 'border:1px solid rgba(216,180,103,0.45);background:rgba(8,13,31,0.84);color:#f6ecd4;font-weight:700;font-size:11.5px;padding:6px 11px;border-radius:999px;cursor:pointer;';
    return b;
  };

  const atkBtn = mkBtn('Attack');
  const skillBtn = mkBtn('Skill (E)');
  const burstBtn = mkBtn('Burst (Q) ★', true);
  const talkBtn = mkBtn('Dialogue');
  actionRow.append(atkBtn, skillBtn, burstBtn, talkBtn);

  hud.append(topRow, speechBox, actionRow);

  // WebGL Setup (graceful fallback if context creation fails)
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  } catch {
    container.innerHTML = `<div style="padding:20px;color:#ffe59e;font-weight:700;">Interactive 3D Stage ready (WebGL unavailable in this browser profile).</div>`;
    return { setHero() {}, destroy() {} };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 1.38, compact ? 3.5 : 3.25);
  camera.lookAt(0, 1.05, 0);

  const keyLight = new THREE.DirectionalLight(0xfff5dc, 2.2);
  keyLight.position.set(2.5, 4, 3);
  const rimLight = new THREE.DirectionalLight(0x7fe3ff, 1.4);
  rimLight.position.set(-2.5, 2, -2.5);
  scene.add(keyLight, rimLight, new THREE.AmbientLight(0xb8c8f0, 1.05));

  const toonGrad = makeToonGradient();
  let current = null;
  let currentId = initialHero;

  // VFX Burst Particle Pool
  const particles = [];
  const pGroup = new THREE.Group();
  scene.add(pGroup);

  const spawnBurstParticles = (col, count = 22, speed = 2.6) => {
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.04 + Math.random() * 0.04, 0),
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 }),
      );
      const a = Math.random() * Math.PI * 2;
      const up = 0.6 + Math.random() * 1.8;
      m.position.set(0, 1.0, 0);
      m.userData = {
        vx: Math.cos(a) * speed * (0.4 + Math.random() * 0.7),
        vy: up * speed * 0.45,
        vz: Math.sin(a) * speed * (0.4 + Math.random() * 0.7),
        life: 1.0,
      };
      pGroup.add(m);
      particles.push(m);
    }
  };

  const setHero = (id) => {
    if (current) scene.remove(current.root);
    currentId = GENSHIN_HEROES[id] ? id : 'kazuha';
    current = buildGenshinHero(currentId, toonGrad);
    scene.add(current.root);
    const cfg = current.cfg;
    badgeTitle.textContent = `${cfg.name} ★5`;
    badgeSub.textContent = `${cfg.title} · Drag to rotate`;
    speechBox.textContent = cfg.quip;
    rimLight.color.setHex(cfg.color);
    [...partyRow.children].forEach((b) => {
      const active = b.dataset.hero === currentId;
      b.style.background = active ? '#ffe59e' : 'rgba(8,13,31,0.82)';
      b.style.color = active ? '#091024' : '#f6ecd4';
    });
    spawnBurstParticles(cfg.color, 14, 1.6);
  };

  Object.keys(GENSHIN_HEROES).forEach((hid) => {
    const h = GENSHIN_HEROES[hid];
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.hero = hid;
    b.title = h.name;
    b.textContent = h.name.split(' ')[0];
    b.style.cssText =
      'border:1px solid rgba(216,180,103,0.42);background:rgba(8,13,31,0.82);color:#f6ecd4;font-weight:700;font-size:10.5px;padding:4px 8px;border-radius:999px;cursor:pointer;';
    b.onclick = () => {
      setHero(hid);
      if (options.onHeroChange) options.onHeroChange(hid, GENSHIN_HEROES[hid]);
    };
    partyRow.appendChild(b);
  });

  // Combat & Interactive Animations
  let actionMode = 'idle';
  let actionTimer = 0;
  let yaw = 0.25;
  let pitch = 0.08;
  let targetMouse = { x: 0, y: 0 };
  let dragging = false;
  let lastPtr = { x: 0, y: 0 };

  const triggerMove = (mode) => {
    actionMode = mode;
    actionTimer = mode === 'burst' ? 1.35 : mode === 'skill' ? 0.95 : 0.55;
    if (!current) return;
    if (mode === 'attack') {
      spawnBurstParticles(current.cfg.color, 10, 2.0);
    } else if (mode === 'skill') {
      spawnBurstParticles(current.cfg.color, 20, 2.5);
    } else if (mode === 'burst') {
      speechBox.style.display = 'block';
      speechBox.innerHTML = `<b style="color:#ffe59e">${current.cfg.burstName}!</b> ${current.cfg.quip}`;
      spawnBurstParticles(current.cfg.color, 34, 3.4);
      spawnBurstParticles(0xffe59e, 16, 2.8);
    }
    if (options.onAction) options.onAction(mode, current.cfg);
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
      pitch = Math.max(-0.35, Math.min(0.45, pitch + (e.clientY - lastPtr.y) * 0.008));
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

    if (current) {
      const p = current.parts;
      if (!dragging) yaw += dt * 0.22;
      current.root.rotation.y = THREE.MathUtils.lerp(current.root.rotation.y, yaw, 0.14);
      current.root.rotation.x = THREE.MathUtils.lerp(current.root.rotation.x, pitch, 0.12);

      // Idle Breathing, Hair & Cape Wind, Eyes Blink, Pointer Gaze
      const breath = Math.sin(t * 2.4) * 0.025;
      p.torso.position.y = 1.05 + breath;
      p.tailHair.rotation.x = 0.08 + Math.sin(t * 2.8) * 0.06;
      p.capePivot.rotation.x = 0.14 + Math.sin(t * 2.1 + 0.6) * 0.08;
      p.haloGroup.rotation.z += dt * 0.85;
      p.visionGroup.rotation.y += dt * 1.4;
      p.seal.rotation.z -= dt * 0.5;
      const blink = (t % 4.2) < 0.12 ? 0.15 : 1.0;
      p.eyes.scale.y = blink;
      p.head.rotation.y = THREE.MathUtils.lerp(p.head.rotation.y, targetMouse.x * 0.28, 0.1);
      p.head.rotation.x = THREE.MathUtils.lerp(p.head.rotation.x, targetMouse.y * 0.18, 0.1);

      // Action Kinematics
      if (actionTimer > 0) {
        actionTimer = Math.max(0, actionTimer - dt);
        if (actionMode === 'attack') {
          const swing = Math.sin((1 - actionTimer / 0.55) * Math.PI * 2);
          p.armR.rotation.x = -1.35 + swing * 1.1;
          p.armR.rotation.z = -0.5 + swing * 0.8;
          p.torso.rotation.y = swing * 0.45;
        } else if (actionMode === 'skill') {
          p.torso.position.y = 1.05 + Math.sin((actionTimer / 0.95) * Math.PI) * 0.35;
          p.armL.rotation.z = 1.4;
          p.armR.rotation.x = -1.8;
          p.haloGroup.scale.setScalar(1.35);
          p.seal.scale.setScalar(1.45);
        } else if (actionMode === 'burst') {
          const k = Math.sin((actionTimer / 1.35) * Math.PI);
          p.torso.position.y = 1.05 + k * 0.55;
          p.armL.rotation.z = 1.8 * k;
          p.armR.rotation.x = -2.2 * k;
          p.haloGroup.scale.setScalar(1 + k * 0.75);
          p.seal.scale.setScalar(1 + k * 0.9);
          camera.position.z = (compact ? 3.5 : 3.25) - k * 0.55;
        }
      } else {
        actionMode = 'idle';
        p.armR.rotation.x = THREE.MathUtils.lerp(p.armR.rotation.x, -0.35 + Math.sin(t * 2.2) * 0.08, 0.12);
        p.armR.rotation.z = THREE.MathUtils.lerp(p.armR.rotation.z, -0.22, 0.12);
        p.armL.rotation.z = THREE.MathUtils.lerp(p.armL.rotation.z, 0.24, 0.12);
        p.torso.rotation.y = THREE.MathUtils.lerp(p.torso.rotation.y, 0, 0.12);
        p.haloGroup.scale.lerp(new THREE.Vector3(1, 1, 1), 0.12);
        p.seal.scale.lerp(new THREE.Vector3(1, 1, 1), 0.12);
        camera.position.z = THREE.MathUtils.lerp(camera.position.z, compact ? 3.5 : 3.25, 0.1);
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
  pill.innerHTML = `<span style="font-size:15px">✦</span><span>3D ${cfg.name.split(' ')[0]} · Party</span>`;

  const panel = document.createElement('div');
  panel.style.cssText =
    'display:none;width:min(360px, calc(100vw - 28px));height:390px;margin-bottom:10px;border-radius:16px;overflow:hidden;border:1.5px solid #d8b467;background:radial-gradient(circle at 50% 35%, #162a58, #070d1f 85%);box-shadow:0 20px 50px rgba(0,0,0,0.65);position:relative;';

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
