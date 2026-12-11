/* ============================================================
   EKKS Creations — 3D Open-World Sandbox
   Three.js third-person shooter & vehicle sandbox.
   ES module. Loaded on-demand inside the portfolio modal iframe.
   ============================================================ */

import * as THREE from "three";

/* ---------------- Utilities ---------------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const randInt = (a, b) => Math.floor(rand(a, b + 1));
const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------------- DOM ---------------- */
const canvas = document.getElementById("game-canvas");
const hud = document.getElementById("hud");
const healthFill = document.getElementById("health-fill");
const healthText = document.getElementById("health-text");
const killsEl = document.getElementById("kills");
const ammoEl = document.getElementById("ammo");
const weaponNameEl = document.getElementById("weapon-name");
const reloadEl = document.getElementById("reload-indicator");
const radarCanvas = document.getElementById("radar");
const radarCtx = radarCanvas.getContext("2d");
const crosshair = document.getElementById("crosshair");
const hitmarker = document.getElementById("hitmarker");
const toast = document.getElementById("toast");
const vehicleTag = document.getElementById("vehicle-tag");
const damageVignette = document.getElementById("damage-vignette");
const startOverlay = document.getElementById("start-overlay");
const pauseOverlay = document.getElementById("pause-overlay");
const startBtn = document.getElementById("start-btn");
const resumeBtn = document.getElementById("resume-btn");
const muteBtn = document.getElementById("mute-btn");
const hintEl = document.getElementById("hud-hint");
const wheelSlots = document.querySelectorAll(".wheel-slot");
const touchControls = document.getElementById("touch-controls");

const isTouch =
  window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
if (isTouch) {
  document.body.classList.add("touch");
  touchControls.hidden = false;
}

/* ---------------- Renderer / Scene ---------------- */
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07090d);
scene.fog = new THREE.Fog(0x07090d, 50, 210);

const camera = new THREE.PerspectiveCamera(
  70,
  window.innerWidth / window.innerHeight,
  0.1,
  800
);
camera.position.set(40, 20, 40);

/* Lights — night city: cool moonlight + emerald street glow */
scene.add(new THREE.HemisphereLight(0x8fb8d8, 0x0a0c10, 0.55));
const moon = new THREE.DirectionalLight(0xbfd9ff, 1.6);
moon.position.set(70, 110, 40);
moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
moon.shadow.camera.left = -140;
moon.shadow.camera.right = 140;
moon.shadow.camera.top = 140;
moon.shadow.camera.bottom = -140;
moon.shadow.camera.near = 10;
moon.shadow.camera.far = 300;
moon.shadow.bias = -0.0005;
scene.add(moon);
scene.add(moon.target);

/* Stars + moon sprite */
{
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(320 * 3);
  for (let i = 0; i < 320; i++) {
    const theta = Math.random() * TAU;
    const phi = Math.acos(rand(0.05, 1));
    const r = 420;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 40;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: 0xa5b4fc,
      size: 1.6,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0.8,
      fog: false,
    })
  );
  scene.add(stars);
}

/* ---------------- Canvas textures ---------------- */
function makeGroundTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d");
  // Asphalt base
  g.fillStyle = "#141417";
  g.fillRect(0, 0, 1024, 1024);
  // Sidewalk + block interior
  g.fillStyle = "#1a1a1e";
  g.fillRect(70, 70, 884, 884);
  g.fillStyle = "#16161a";
  g.fillRect(110, 110, 804, 804);
  // Road edge lines
  g.fillStyle = "rgba(212,212,216,0.28)";
  g.fillRect(70, 0, 3, 1024);
  g.fillRect(951, 0, 3, 1024);
  g.fillRect(0, 70, 1024, 3);
  g.fillRect(0, 951, 1024, 3);
  // Centre dashes (roads run along tile edges)
  g.fillStyle = "rgba(212,212,216,0.5)";
  for (let y = 0; y < 1024; y += 80) {
    g.fillRect(0, y, 5, 42);
    g.fillRect(1019, y, 5, 42);
    g.fillRect(y, 0, 42, 5);
    g.fillRect(y, 1019, 42, 5);
  }
  // Noise speckle
  for (let i = 0; i < 1400; i++) {
    g.fillStyle =
      Math.random() > 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.25)";
    g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeFacadeTextures() {
  const S = 256;
  const colorC = document.createElement("canvas");
  colorC.width = colorC.height = S;
  const emitC = document.createElement("canvas");
  emitC.width = emitC.height = S;
  const g = colorC.getContext("2d");
  const e = emitC.getContext("2d");
  g.fillStyle = "#0e0e11";
  g.fillRect(0, 0, S, S);
  e.fillStyle = "#000000";
  e.fillRect(0, 0, S, S);
  const cols = 7, rows = 10, winW = 22, winH = 14;
  const gapX = (S - cols * winW) / (cols + 1);
  const gapY = (S - rows * winH) / (rows + 1);
  const litColors = ["#fcd34d", "#a7f3d0", "#e2e8f0"];
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = gapX + col * (winW + gapX);
      const y = gapY + r * (winH + gapY);
      if (Math.random() < 0.5) {
        const colr = litColors[randInt(0, litColors.length - 1)];
        g.fillStyle = colr;
        e.fillStyle = colr;
      } else {
        g.fillStyle = "#232329";
        e.fillStyle = "#000000";
      }
      g.fillRect(x, y, winW, winH);
      e.fillRect(x, y, winW, winH);
    }
  }
  const map = new THREE.CanvasTexture(colorC);
  map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(emitC);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  [map, emissiveMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  });
  return { map, emissiveMap };
}

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(52,211,153,0.9)");
  grad.addColorStop(0.4, "rgba(52,211,153,0.32)");
  grad.addColorStop(1, "rgba(52,211,153,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const glowTex = makeGlowTexture();

/* Glows, particles and tracers are decoration — never bullet-stoppers. */
function noPick(obj) {
  obj.raycast = () => {};
  return obj;
}

/* ---------------- World ---------------- */
const WORLD_HALF = 180;
const BLOCK = 45;
const BLOCKS = 8;
const GRAVITY = -24;
const SPAWN = { x: 0, z: 14 };

const colliders = []; // {minX,maxX,minZ,maxZ}
function addCollider(cx, cz, w, d) {
  colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2 });
}
function isFree(x, z, r) {
  for (const c of colliders) {
    if (x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) return false;
  }
  return true;
}
function resolveCircle(pos, radius) {
  for (const c of colliders) {
    const nx = clamp(pos.x, c.minX, c.maxX);
    const nz = clamp(pos.z, c.minZ, c.maxZ);
    const dx = pos.x - nx;
    const dz = pos.z - nz;
    const d2 = dx * dx + dz * dz;
    if (d2 < radius * radius) {
      if (d2 > 1e-6) {
        const d = Math.sqrt(d2);
        pos.x = nx + (dx / d) * radius;
        pos.z = nz + (dz / d) * radius;
      } else {
        const left = pos.x - c.minX, right = c.maxX - pos.x;
        const top = pos.z - c.minZ, bottom = c.maxZ - pos.z;
        const m = Math.min(left, right, top, bottom);
        if (m === left) pos.x = c.minX - radius;
        else if (m === right) pos.x = c.maxX + radius;
        else if (m === top) pos.z = c.minZ - radius;
        else pos.z = c.maxZ + radius;
      }
    }
  }
  pos.x = clamp(pos.x, -WORLD_HALF + 2, WORLD_HALF - 2);
  pos.z = clamp(pos.z, -WORLD_HALF + 2, WORLD_HALF - 2);
}

/* Ground */
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(WORLD_HALF * 2, WORLD_HALF * 2),
  new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: 0.95 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

/* Buildings */
const buildingsGroup = new THREE.Group();
scene.add(buildingsGroup);
const buildingGeo = new THREE.BoxGeometry(1, 1, 1);
/* Small pool of facade variants — reuse instead of cloning a texture per
   building, which would cost tens of MB of GPU memory for no visual gain. */
const facadeVariants = [];
for (let i = 0; i < 6; i++) {
  const t = makeFacadeTextures();
  t.map.repeat.set(2 + (i % 3), 2 + Math.floor(i / 3));
  t.emissiveMap.repeat.copy(t.map.repeat);
  facadeVariants.push(t);
}
for (let bx = 0; bx < BLOCKS; bx++) {
  for (let bz = 0; bz < BLOCKS; bz++) {
    const cx = -WORLD_HALF + bx * BLOCK + BLOCK / 2;
    const cz = -WORLD_HALF + bz * BLOCK + BLOCK / 2;
    if (Math.abs(cx) < 32 && Math.abs(cz) < 32) continue; // spawn plaza
    if (Math.random() < 0.22) continue; // empty lot
    const n = randInt(1, 2);
    for (let i = 0; i < n; i++) {
      const w = rand(10, 16), d = rand(10, 16), h = rand(10, 34);
      const px = clamp(cx + rand(-6, 6), cx - 7, cx + 7);
      const pz = clamp(cz + rand(-6, 6), cz - 7, cz + 7);
      const variant = facadeVariants[(bx * 3 + bz + i) % facadeVariants.length];
      const mat = new THREE.MeshStandardMaterial({
        map: variant.map,
        emissiveMap: variant.emissiveMap,
        emissive: 0xffffff,
        emissiveIntensity: 0.55,
        roughness: 0.85,
      });
      const mesh = new THREE.Mesh(buildingGeo, mat);
      mesh.scale.set(w, h, d);
      mesh.position.set(px, h / 2, pz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      buildingsGroup.add(mesh);
      addCollider(px, pz, w, d);
    }
  }
}

/* Border walls */
{
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.9 });
  const mk = (x, z, w, d) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 3, d), wallMat);
    m.position.set(x, 1.5, z);
    m.castShadow = true;
    scene.add(m);
  };
  mk(0, -WORLD_HALF, WORLD_HALF * 2, 1);
  mk(0, WORLD_HALF, WORLD_HALF * 2, 1);
  mk(-WORLD_HALF, 0, 1, WORLD_HALF * 2);
  mk(WORLD_HALF, 0, 1, WORLD_HALF * 2);
}

/* Props: trees, lamps, crates, barriers */
const propsGroup = new THREE.Group();
scene.add(propsGroup);

const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 1.6, 7);
const coneGeo = new THREE.ConeGeometry(1.4, 3.2, 8);
const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3f2d1d, roughness: 1 });
const leafMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 1 });
function makeTree(x, z) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.8;
  const c1 = new THREE.Mesh(coneGeo, leafMat);
  c1.position.y = 3;
  const c2 = new THREE.Mesh(coneGeo, leafMat);
  c2.scale.setScalar(0.65);
  c2.position.y = 4.4;
  [trunk, c1, c2].forEach((m) => { m.castShadow = true; g.add(m); });
  propsGroup.add(g);
  addCollider(x, z, 0.7, 0.7);
}

const poleGeo = new THREE.CylinderGeometry(0.09, 0.12, 5.2, 8);
const poleMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.6, metalness: 0.5 });
const bulbGeo = new THREE.SphereGeometry(0.22, 10, 10);
const bulbMat = new THREE.MeshStandardMaterial({
  color: 0x34d399,
  emissive: 0x34d399,
  emissiveIntensity: 2.2,
});
const glowMat = new THREE.SpriteMaterial({
  map: glowTex,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  transparent: true,
});
function makeLamp(x, z, withLight) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pole = new THREE.Mesh(poleGeo, poleMat);
  pole.position.y = 2.6;
  pole.castShadow = true;
  const bulb = new THREE.Mesh(bulbGeo, bulbMat);
  bulb.position.y = 5.3;
  const glow = noPick(new THREE.Sprite(glowMat));
  glow.scale.set(3.4, 3.4, 1);
  glow.position.y = 5.3;
  g.add(pole, bulb, glow);
  if (withLight) {
    const pl = new THREE.PointLight(0x34d399, 26, 22, 1.8);
    pl.position.y = 5.1;
    g.add(pl);
  }
  propsGroup.add(g);
  addCollider(x, z, 0.5, 0.5);
}
let lampCount = 0;
for (let bx = 0; bx <= BLOCKS; bx++) {
  for (let bz = 0; bz <= BLOCKS; bz++) {
    if ((bx + bz) % 2 !== 0) continue;
    const x = -WORLD_HALF + bx * BLOCK + 3;
    const z = -WORLD_HALF + bz * BLOCK + 3;
    if (Math.abs(x) < 20 && Math.abs(z) < 20) continue;
    makeLamp(x, z, lampCount++ % 9 === 0);
  }
}

const crateGeo = new THREE.BoxGeometry(1.3, 1.3, 1.3);
const crateMat = new THREE.MeshStandardMaterial({ color: 0x3f3f46, roughness: 0.9 });
function makeCrate(x, z, y) {
  const m = new THREE.Mesh(crateGeo, crateMat);
  m.position.set(x, y, z);
  m.rotation.y = rand(0, TAU);
  m.castShadow = true;
  m.receiveShadow = true;
  propsGroup.add(m);
  if (y < 1) addCollider(x, z, 1.4, 1.4);
}
function randomFreePoint(minDistFromPlayer, r) {
  const minD = minDistFromPlayer || 0;
  const radius = r || 1;
  for (let i = 0; i < 40; i++) {
    const x = rand(-WORLD_HALF + 14, WORLD_HALF - 14);
    const z = rand(-WORLD_HALF + 14, WORLD_HALF - 14);
    if (Math.abs(x) < 10 && Math.abs(z - SPAWN.z) < 10) continue; // keep spawn clear
    if (!isFree(x, z, radius)) continue;
    if (minD && Math.hypot(x - SPAWN.x, z - SPAWN.z) < minD) continue;
    return { x, z };
  }
  return { x: 0, z: 30 };
}
for (let i = 0; i < 55; i++) {
  const p = randomFreePoint(8, 1.4);
  makeTree(p.x, p.z);
}
for (let i = 0; i < 18; i++) {
  const p = randomFreePoint(10, 1.2);
  makeCrate(p.x, p.z, 0.65);
  if (Math.random() < 0.4) makeCrate(p.x + rand(-0.2, 0.2), p.z + rand(-0.2, 0.2), 1.95);
}
const barrierMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.8 });
for (let i = 0; i < 8; i++) {
  const p = randomFreePoint(12, 1.6);
  const m = new THREE.Mesh(new THREE.BoxGeometry(3, 1, 0.5), barrierMat);
  m.position.set(p.x, 0.5, p.z);
  m.rotation.y = rand(0, TAU);
  m.castShadow = true;
  propsGroup.add(m);
  addCollider(p.x, p.z, 2.6, 1);
}

/* Moon sprite */
{
  const moonSprite = noPick(new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xcbd5e1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      fog: false,
    })
  ));
  moonSprite.scale.set(60, 60, 1);
  moonSprite.position.set(150, 170, -260);
  scene.add(moonSprite);
}

/* ---------------- Character builder ---------------- */
function buildHumanoid(palette) {
  const g = new THREE.Group();
  const jacketMat = new THREE.MeshStandardMaterial({ color: palette.jacket, roughness: 0.8 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: palette.pants, roughness: 0.9 });
  const skinMat = new THREE.MeshStandardMaterial({ color: palette.skin, roughness: 0.7 });

  const legGeo = new THREE.BoxGeometry(0.2, 0.55, 0.24);
  legGeo.translate(0, -0.275, 0);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.13, 0.55, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.13, 0.55, 0);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.3), jacketMat);
  torso.position.y = 0.86;

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.32, 0.3), skinMat);
  head.position.y = 1.35;

  const armGeo = new THREE.BoxGeometry(0.16, 0.5, 0.18);
  armGeo.translate(0, -0.2, 0);
  const armL = new THREE.Mesh(armGeo, jacketMat);
  armL.position.set(-0.34, 1.12, 0);
  const armR = new THREE.Mesh(armGeo, jacketMat);
  armR.position.set(0.34, 1.12, 0);
  armR.rotation.x = 1.25; // raised forward, holding gun

  const gunGroup = new THREE.Group();
  gunGroup.position.set(0, -0.42, -0.08);
  armR.add(gunGroup);

  [legL, legR, torso, head, armL, armR].forEach((m) => {
    m.castShadow = true;
    g.add(m);
  });
  g.userData = { legL, legR, armL, armR, torso, head, gunGroup, mats: [jacketMat, pantsMat] };
  return g;
}

/* ---------------- Weapons ---------------- */
const WEAPONS = [
  { id: "pistol", name: "Pistol", damage: 34, fireRate: 0.22, auto: false, mag: 12, range: 130, spread: 0.012, kick: 0.014, reloadTime: 1.3 },
  { id: "rifle", name: "Rifle", damage: 18, fireRate: 0.09, auto: true, mag: 30, range: 170, spread: 0.02, kick: 0.009, reloadTime: 1.6 },
  { id: "sniper", name: "Sniper", damage: 95, fireRate: 1.1, auto: false, mag: 5, range: 320, spread: 0.0015, kick: 0.055, reloadTime: 2.2 },
];
let curWeapon = 0;
const ammo = WEAPONS.map((w) => w.mag);
let reloading = 0;
let lastShot = -10;

function buildGun(type) {
  const g = new THREE.Group();
  const dark = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.4, metalness: 0.6 });
  const accent = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.5 });
  const muzzle = new THREE.Object3D();
  const add = (geo, mat, x, y, z) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  if (type === "pistol") {
    add(new THREE.BoxGeometry(0.07, 0.12, 0.3), dark, 0, 0, -0.1);
    add(new THREE.BoxGeometry(0.06, 0.16, 0.09), dark, 0, -0.12, 0.02);
    add(new THREE.BoxGeometry(0.075, 0.03, 0.1), accent, 0, 0.07, -0.05);
    muzzle.position.set(0, 0.01, -0.28);
  } else if (type === "rifle") {
    add(new THREE.BoxGeometry(0.07, 0.11, 0.55), dark, 0, 0, -0.18);
    const barrel = add(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), dark, 0, 0.01, -0.55);
    barrel.rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.05, 0.18, 0.08), dark, 0, -0.13, -0.12);
    add(new THREE.BoxGeometry(0.06, 0.09, 0.18), dark, 0, -0.01, 0.12);
    add(new THREE.BoxGeometry(0.075, 0.03, 0.16), accent, 0, 0.07, -0.2);
    muzzle.position.set(0, 0.01, -0.72);
  } else {
    add(new THREE.BoxGeometry(0.07, 0.11, 0.7), dark, 0, 0, -0.22);
    const barrel = add(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 8), dark, 0, 0.01, -0.72);
    barrel.rotation.x = Math.PI / 2;
    const scope = add(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 8), dark, 0, 0.1, -0.15);
    scope.rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.05, 0.18, 0.08), dark, 0, -0.13, -0.05);
    add(new THREE.BoxGeometry(0.06, 0.09, 0.2), dark, 0, -0.01, 0.16);
    muzzle.position.set(0, 0.01, -0.96);
  }
  g.add(muzzle);
  return { group: g, muzzle };
}

/* ---------------- Player ---------------- */
const player = {
  mesh: buildHumanoid({ jacket: 0x10b981, pants: 0x1f2937, skin: 0xd9a066 }),
  pos: new THREE.Vector3(SPAWN.x, 0, SPAWN.z),
  vel: new THREE.Vector3(),
  yaw: 0,
  pitch: 0.12,
  radius: 0.55,
  health: 100,
  maxHealth: 100,
  onGround: true,
  inVehicle: false,
  dead: false,
  lastDamage: -100,
  walkPhase: 0,
};
player.mesh.position.copy(player.pos);
scene.add(player.mesh);
const playerParts = player.mesh.userData;
const guns = WEAPONS.map((w, i) => {
  const g = buildGun(w.id);
  g.group.visible = i === 0;
  playerParts.gunGroup.add(g.group);
  return g;
});

/* ---------------- Vehicle ---------------- */
function buildCar() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35, metalness: 0.4 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x121215, roughness: 0.6 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.15, metalness: 0.8 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 4.3), bodyMat);
  body.position.y = 0.55;
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.42, 2.1), glassMat);
  cabin.position.set(0, 1.0, 0.2);
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.4), darkMat);
  spoiler.position.set(0, 1.02, 1.95);
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), darkMat);
  strutL.position.set(-0.7, 0.85, 1.95);
  const strutR = strutL.clone();
  strutR.position.x = 0.7;

  const headMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef9c3, emissiveIntensity: 2.5 });
  const tailMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2 });
  const hl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.06), headMat);
  hl.position.set(-0.6, 0.62, -2.16);
  const hr = hl.clone();
  hr.position.x = 0.6;
  const tl = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.12, 0.06), tailMat);
  tl.position.set(-0.6, 0.62, 2.16);
  const tr = tl.clone();
  tr.position.x = 0.6;

  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.3, 18);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x09090b, roughness: 0.9 });
  const mkWheel = (x, z) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.38, z);
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.castShadow = true;
    pivot.add(w);
    g.add(pivot);
    return { pivot, wheel: w };
  };
  const fl = mkWheel(-0.95, -1.45);
  const fr = mkWheel(0.95, -1.45);
  const rl = mkWheel(-0.95, 1.45);
  const rr = mkWheel(0.95, 1.45);

  const underglow = new THREE.PointLight(0x10b981, 8, 8, 1.8);
  underglow.position.y = 0.25;
  g.add(underglow);

  const headlight = new THREE.SpotLight(0xfff2c4, 120, 45, 0.45, 0.6, 1.2);
  headlight.position.set(0, 0.8, -2);
  headlight.target.position.set(0, 0, -22);
  g.add(headlight);
  g.add(headlight.target);

  [body, cabin, spoiler, strutL, strutR, hl, hr, tl, tr].forEach((m) => {
    m.castShadow = true;
    g.add(m);
  });
  g.userData = { wheels: [fl, fr, rl, rr], front: [fl, fr], isCar: true };
  return g;
}
const car = {
  mesh: buildCar(),
  pos: new THREE.Vector3(SPAWN.x + 7, 0, SPAWN.z - 4),
  heading: 0.6,
  speed: 0,
  steer: 0,
  radius: 1.7,
};
car.mesh.position.copy(car.pos);
car.mesh.rotation.y = car.heading;
scene.add(car.mesh);

/* ---------------- Bots ---------------- */
const botsGroup = new THREE.Group();
scene.add(botsGroup);
const bots = [];
const BOT_COUNT = 8;
for (let i = 0; i < BOT_COUNT; i++) {
  const mesh = buildHumanoid({ jacket: 0x7f1d1d, pants: 0x27272a, skin: 0xc98d5e });
  const bot = {
    mesh,
    parts: mesh.userData,
    pos: mesh.position,
    health: 100,
    state: "wander",
    target: new THREE.Vector3(),
    attackCd: 0,
    flashUntil: -1,
    respawnAt: 0,
    walkPhase: rand(0, TAU),
  };
  mesh.userData.head.userData.bot = bot;
  mesh.userData.head.userData.part = "head";
  ["torso", "legL", "legR", "armL", "armR"].forEach((k) => {
    mesh.userData[k].userData.bot = bot;
    mesh.userData[k].userData.part = "body";
  });
  botsGroup.add(mesh);
  bots.push(bot);
}
function respawnBot(bot) {
  const p = randomFreePoint(28, 1);
  bot.pos.set(p.x, 0, p.z);
  bot.health = 100;
  bot.state = "wander";
  bot.mesh.rotation.set(0, rand(0, TAU), 0);
  bot.target.set(p.x, 0, p.z);
}
bots.forEach(respawnBot);

/* ---------------- FX: tracers, particles, flash ---------------- */
const tracers = [];
for (let i = 0; i < 14; i++) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
  const line = noPick(new THREE.Line(
    geo,
    new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0 })
  ));
  line.frustumCulled = false;
  scene.add(line);
  tracers.push({ line, life: 0 });
}
function spawnTracer(from, to) {
  const t = tracers.find((x) => x.life <= 0) || tracers[0];
  const pos = t.line.geometry.attributes.position;
  pos.setXYZ(0, from.x, from.y, from.z);
  pos.setXYZ(1, to.x, to.y, to.z);
  pos.needsUpdate = true;
  t.life = 0.07;
  t.line.material.opacity = 0.9;
}
function updateTracers(dt) {
  for (const t of tracers) {
    if (t.life > 0) {
      t.life -= dt;
      t.line.material.opacity = Math.max(0, (t.life / 0.07) * 0.9);
    }
  }
}

const P_MAX = 500;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(P_MAX * 3);
const pCol = new Float32Array(P_MAX * 3);
const pVel = new Float32Array(P_MAX * 3);
const pLife = new Float32Array(P_MAX);
for (let i = 0; i < P_MAX; i++) pPos[i * 3 + 1] = -999;
pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
const points = noPick(new THREE.Points(
  pGeo,
  new THREE.PointsMaterial({
    size: 0.16,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
));
points.frustumCulled = false;
scene.add(points);
let pCursor = 0;
const tmpColor = new THREE.Color();
function spawnBurst(pos, colorHex, count, speed) {
  tmpColor.setHex(colorHex);
  for (let n = 0; n < count; n++) {
    const i = pCursor;
    pCursor = (pCursor + 1) % P_MAX;
    pPos[i * 3] = pos.x;
    pPos[i * 3 + 1] = pos.y;
    pPos[i * 3 + 2] = pos.z;
    const theta = Math.random() * TAU;
    const phi = Math.acos(rand(-1, 1));
    const s = speed * rand(0.4, 1);
    pVel[i * 3] = Math.sin(phi) * Math.cos(theta) * s;
    pVel[i * 3 + 1] = Math.cos(phi) * s + 1.5;
    pVel[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * s;
    pCol[i * 3] = tmpColor.r;
    pCol[i * 3 + 1] = tmpColor.g;
    pCol[i * 3 + 2] = tmpColor.b;
    pLife[i] = rand(0.3, 0.7);
  }
}
function updateParticles(dt) {
  for (let i = 0; i < P_MAX; i++) {
    if (pLife[i] <= 0) continue;
    pLife[i] -= dt;
    if (pLife[i] <= 0) {
      pPos[i * 3 + 1] = -999;
      continue;
    }
    pVel[i * 3 + 1] -= 10 * dt;
    pPos[i * 3] += pVel[i * 3] * dt;
    pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt;
    pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
    if (pPos[i * 3 + 1] < 0.05) {
      pPos[i * 3 + 1] = 0.05;
      pVel[i * 3 + 1] *= -0.4;
    }
  }
  pGeo.attributes.position.needsUpdate = true;
  pGeo.attributes.color.needsUpdate = true;
}

const flashLight = new THREE.PointLight(0xffd27a, 0, 14, 1.6);
scene.add(flashLight);

/* ---------------- Audio (WebAudio synth, no assets) ---------------- */
let audioCtx = null;
let noiseBuffer = null;
let muted = false;
function ensureAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    const len = Math.floor(audioCtx.sampleRate * 0.5);
    noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
}
function playNoise({ duration = 0.15, freq = 1200, sweepTo = null, gain = 0.25, type = "lowpass" }) {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime;
  const src = audioCtx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(freq, t);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t + duration);
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + duration);
  src.connect(filter);
  filter.connect(g);
  g.connect(audioCtx.destination);
  src.start(t);
  src.stop(t + duration + 0.02);
}
function playTone({ freq = 800, duration = 0.08, gain = 0.15, type = "square", delay = 0 }) {
  if (!audioCtx || muted) return;
  const t = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + duration);
  osc.connect(g);
  g.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}
function playShot(id) {
  if (id === "pistol") playNoise({ duration: 0.12, freq: 1800, sweepTo: 300, gain: 0.3 });
  else if (id === "rifle") playNoise({ duration: 0.08, freq: 2200, sweepTo: 500, gain: 0.22 });
  else {
    playNoise({ duration: 0.35, freq: 900, sweepTo: 120, gain: 0.5 });
    playTone({ freq: 90, duration: 0.25, gain: 0.3, type: "sine" });
  }
}
const playHit = () => playTone({ freq: 1400, duration: 0.05, gain: 0.12 });
const playKill = () => {
  playTone({ freq: 880, duration: 0.08, gain: 0.15 });
  playTone({ freq: 1320, duration: 0.12, gain: 0.15, delay: 0.07 });
};
const playEmpty = () => playTone({ freq: 2000, duration: 0.03, gain: 0.08 });
const playClick = () => playTone({ freq: 600, duration: 0.04, gain: 0.1 });
const playReload = () => {
  playNoise({ duration: 0.05, freq: 3000, gain: 0.12, type: "highpass" });
  playNoise({ duration: 0.05, freq: 2500, gain: 0.12, type: "highpass" });
};
function toggleMute() {
  muted = !muted;
  muteBtn.textContent = muted ? "🔇" : "🔊";
}
muteBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  ensureAudio();
  toggleMute();
});
document.querySelectorAll("[data-exit]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    try {
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: "ekks-close-sandbox" }, "*");
      }
    } catch (err) {
      /* standalone tab: nothing to close */
    }
  });
});

/* ---------------- Input ---------------- */
const keys = {};
let triggerHeld = false;
let triggerEdge = false;
let jumpQueued = false;
let jumpWasHeld = false;
const moveStick = { x: 0, y: 0 };
const lookStick = { x: 0, y: 0 };

window.addEventListener("keydown", (e) => {
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
  }
  keys[e.code] = true;
  if (e.repeat || !running) return;
  if (e.code === "KeyE") toggleVehicle();
  else if (e.code === "KeyR") startReload();
  else if (e.code === "Digit1") switchWeapon(0);
  else if (e.code === "Digit2") switchWeapon(1);
  else if (e.code === "Digit3") switchWeapon(2);
  else if (e.code === "KeyQ") switchWeapon((curWeapon + 1) % WEAPONS.length);
  else if (e.code === "KeyM") toggleMute();
  else if (e.code === "KeyH") hintEl.hidden = !hintEl.hidden;
});
window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

let locked = false;
let aiming = false;
canvas.addEventListener("mousedown", (e) => {
  if (!locked || !running) return;
  if (e.button === 0) {
    triggerHeld = true;
    triggerEdge = true;
  } else if (e.button === 2) {
    aiming = true;
  }
});
window.addEventListener("mouseup", (e) => {
  if (e.button === 0) triggerHeld = false;
  else if (e.button === 2) aiming = false;
});
document.addEventListener("mousemove", (e) => {
  if (!locked || !running) return;
  player.yaw -= e.movementX * 0.0021;
  player.pitch = clamp(player.pitch + e.movementY * 0.0021, -1.25, 1.35);
});
window.addEventListener(
  "wheel",
  (e) => {
    if (!locked || !running) return;
    switchWeapon((curWeapon + (e.deltaY > 0 ? 1 : WEAPONS.length - 1)) % WEAPONS.length);
  },
  { passive: true }
);
canvas.addEventListener("contextmenu", (e) => e.preventDefault());

function lockFailed() {
  startOverlay.hidden = true;
  pauseOverlay.hidden = false;
  showToast("Click Resume to capture the mouse");
}
function requestLock() {
  try {
    const p = canvas.requestPointerLock();
    if (p && typeof p.catch === "function") p.catch(lockFailed);
  } catch (err) {
    lockFailed();
  }
}

/* Touch sticks + buttons */
function setupStick(el, knob, onMove) {
  let id = null;
  const move = (e) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    let dx = e.clientX - cx;
    let dy = e.clientY - cy;
    const max = r.width / 2 - 8;
    const len = Math.hypot(dx, dy);
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    onMove(dx / max, dy / max);
  };
  el.addEventListener("pointerdown", (e) => {
    id = e.pointerId;
    el.setPointerCapture(id);
    move(e);
    e.preventDefault();
  });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId === id) move(e);
  });
  const end = (e) => {
    if (e.pointerId === id) {
      id = null;
      knob.style.transform = "translate(0,0)";
      onMove(0, 0);
    }
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
}
setupStick(document.getElementById("stick-left"), document.querySelector("#stick-left .stick-knob"), (x, y) => {
  moveStick.x = x;
  moveStick.y = y;
});
setupStick(document.getElementById("stick-right"), document.querySelector("#stick-right .stick-knob"), (x, y) => {
  lookStick.x = x;
  lookStick.y = y;
});
const bindHold = (id, down, up) => {
  const el = document.getElementById(id);
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    down();
  });
  el.addEventListener("pointerup", () => up && up());
  el.addEventListener("pointercancel", () => up && up());
  el.addEventListener("pointerleave", () => up && up());
};
bindHold("btn-fire", () => { triggerHeld = true; triggerEdge = true; }, () => { triggerHeld = false; });
bindHold("btn-jump", () => { jumpQueued = true; }, () => { jumpQueued = false; });
bindHold("btn-enter", () => toggleVehicle());
bindHold("btn-weapon", () => switchWeapon((curWeapon + 1) % WEAPONS.length));

/* ---------------- Game state ---------------- */
let running = false;
let started = false;
let elapsed = 0;
let kills = 0;
let deathTimer = 0;
let crosshairSpread = 6;
let vignetteOp = 0;

const forwardVec = new THREE.Vector3();
const rightVec = new THREE.Vector3();
const aimDir = new THREE.Vector3();
const camLook = new THREE.Vector3();
/* ~7deg of look-down bias: without it a level crosshair floats at the
   top of enemies' heads and shots sail over them. */
const PITCH_BIAS = 0.12;
const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();

function showToast(msg) {
  toast.textContent = msg;
  toast.hidden = false;
  toast.classList.remove("show");
  void toast.offsetWidth;
  toast.classList.add("show");
}
function showHitmarker(kill) {
  hitmarker.classList.toggle("kill", !!kill);
  hitmarker.classList.remove("show");
  void hitmarker.offsetWidth;
  hitmarker.classList.add("show");
}

/* ---------------- Player / vehicle logic ---------------- */
function toggleVehicle() {
  if (!running || player.dead) return;
  if (!player.inVehicle) {
    if (player.pos.distanceTo(car.pos) < 5) {
      player.inVehicle = true;
      aiming = false;
      snapCamera();
      player.mesh.visible = false;
      vehicleTag.hidden = false;
      showToast("Entered vehicle — WASD to drive");
      // Snap camera behind car
      tmpV.set(Math.sin(car.heading), 0, Math.cos(car.heading));
      camera.position.copy(car.pos).addScaledVector(tmpV, 9.5);
      camera.position.y = 4.2;
    } else {
      showToast("No vehicle nearby");
    }
  } else {
    player.inVehicle = false;
    player.mesh.visible = true;
    rightVec.set(Math.cos(car.heading), 0, -Math.sin(car.heading));
    player.pos.copy(car.pos).addScaledVector(rightVec, 2.4);
    player.pos.y = 0;
    player.yaw = car.heading;
    player.vel.set(0, 0, 0);
    snapCamera();
    vehicleTag.hidden = true;
    showToast("Exited vehicle");
  }
}

function updatePlayer(dt) {
  if (keys.Space && !jumpWasHeld) jumpQueued = true;
  jumpWasHeld = !!keys.Space;

  forwardVec.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
  rightVec.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw));

  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - moveStick.y;
  let r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0) + moveStick.x;
  const len = Math.hypot(f, r);
  if (len > 1) {
    f /= len;
    r /= len;
  }
  const sprint = keys.ShiftLeft || keys.ShiftRight;
  const speed = sprint ? 9 : 5.6;
  const blend = 1 - Math.pow(0.0001, dt);
  player.vel.x = lerp(player.vel.x, (forwardVec.x * f + rightVec.x * r) * speed, blend);
  player.vel.z = lerp(player.vel.z, (forwardVec.z * f + rightVec.z * r) * speed, blend);

  if (jumpQueued && player.onGround && !player.dead) {
    player.vel.y = 8.6;
    player.onGround = false;
    jumpQueued = false;
  }
  player.vel.y += GRAVITY * dt;
  player.pos.x += player.vel.x * dt;
  player.pos.z += player.vel.z * dt;
  player.pos.y += player.vel.y * dt;
  if (player.pos.y <= 0) {
    player.pos.y = 0;
    player.vel.y = 0;
    player.onGround = true;
  }
  resolveCircle(player.pos, player.radius);

  player.mesh.position.copy(player.pos);
  player.mesh.rotation.y = player.yaw;

  // Walk animation
  const hSpeed = Math.hypot(player.vel.x, player.vel.z);
  player.walkPhase += hSpeed * dt * 1.6;
  const swing = Math.min(hSpeed / 5, 1) * 0.65;
  playerParts.legL.rotation.x = Math.sin(player.walkPhase) * swing;
  playerParts.legR.rotation.x = -Math.sin(player.walkPhase) * swing;
  playerParts.armL.rotation.x = -Math.sin(player.walkPhase) * swing * 0.7;
}

function updateCar(dt) {
  const f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0) - moveStick.y;
  const steerInput = (keys.KeyA || keys.ArrowLeft ? 1 : 0) - (keys.KeyD || keys.ArrowRight ? 1 : 0) + moveStick.x;

  if (f > 0) car.speed += 15 * dt;
  else if (f < 0) car.speed -= 11 * dt;
  else car.speed -= car.speed * 1.4 * dt; // drag
  if (keys.Space || jumpQueued) car.speed -= car.speed * 4 * dt; // brake
  car.speed = clamp(car.speed, -10, 30);

  car.steer = lerp(car.steer, clamp(steerInput, -1, 1), Math.min(1, 8 * dt));
  car.heading += car.steer * car.speed * dt * 0.14;

  forwardVec.set(-Math.sin(car.heading), 0, -Math.cos(car.heading));
  car.pos.addScaledVector(forwardVec, car.speed * dt);
  const beforeX = car.pos.x, beforeZ = car.pos.z;
  resolveCircle(car.pos, car.radius);
  if (Math.abs(car.pos.x - beforeX) > 0.001 || Math.abs(car.pos.z - beforeZ) > 0.001) {
    car.speed *= 0.55; // bump
  }

  car.mesh.position.copy(car.pos);
  car.mesh.rotation.y = car.heading;
  const spin = (car.speed * dt) / 0.38;
  car.mesh.userData.wheels.forEach((w) => {
    w.wheel.rotation.x += spin;
  });
  car.mesh.userData.front.forEach((w) => {
    w.pivot.rotation.y = car.steer * 0.45;
  });

  player.pos.copy(car.pos);
  player.mesh.position.copy(car.pos);
  player.yaw = car.heading;
}

/* ---------------- Bots ---------------- */
function damageBot(bot, dmg, point) {
  if (bot.state === "dead") return;
  bot.health -= dmg;
  bot.flashUntil = elapsed + 0.09;
  spawnBurst(point, 0xef4444, 8, 3.5);
  playHit();
  if (bot.health <= 0) {
    bot.state = "dead";
    bot.respawnAt = elapsed + 5;
    bot.mesh.rotation.x = -Math.PI / 2;
    bot.mesh.position.y = 0.15;
    kills++;
    killsEl.textContent = kills;
    playKill();
    showToast("Target eliminated");
  }
}

function updateBots(dt) {
  const focus = player.inVehicle ? car.pos : player.pos;
  for (const bot of bots) {
    if (bot.state === "dead") {
      if (elapsed >= bot.respawnAt) respawnBot(bot);
      continue;
    }
    const dx = focus.x - bot.pos.x;
    const dz = focus.z - bot.pos.z;
    const dist = Math.hypot(dx, dz);
    let moveX = 0, moveZ = 0, speed = 0;

    if (dist < 24 && !player.dead) {
      // Chase
      moveX = dx / dist;
      moveZ = dz / dist;
      speed = 4.2;
      bot.attackCd -= dt;
      if (dist < 1.9 && bot.attackCd <= 0) {
        bot.attackCd = 0.9;
        damagePlayer(7);
      }
    } else {
      // Wander
      const tdx = bot.target.x - bot.pos.x;
      const tdz = bot.target.z - bot.pos.z;
      if (Math.hypot(tdx, tdz) < 2) {
        const p = randomFreePoint(0, 1);
        bot.target.set(p.x, 0, p.z);
      } else {
        const d = Math.hypot(tdx, tdz);
        moveX = tdx / d;
        moveZ = tdz / d;
        speed = 3.0;
      }
    }

    if (speed > 0) {
      bot.pos.x += moveX * speed * dt;
      bot.pos.z += moveZ * speed * dt;
      resolveCircle(bot.pos, 0.5);
      bot.mesh.rotation.y = Math.atan2(-moveX, -moveZ);
      bot.walkPhase += speed * dt * 1.6;
      const swing = 0.55;
      bot.parts.legL.rotation.x = Math.sin(bot.walkPhase) * swing;
      bot.parts.legR.rotation.x = -Math.sin(bot.walkPhase) * swing;
    }

    const flashing = elapsed < bot.flashUntil;
    bot.parts.mats.forEach((m) => {
      m.emissive.setHex(flashing ? 0xef4444 : 0x000000);
      m.emissiveIntensity = flashing ? 0.8 : 0;
    });
  }
}

function damagePlayer(amount) {
  if (player.dead) return;
  player.health -= amount;
  player.lastDamage = elapsed;
  vignetteOp = 0.55;
  if (player.health <= 0) {
    player.health = 0;
    player.dead = true;
    deathTimer = 1.6;
    showToast("You were taken down — respawning…");
    if (player.inVehicle) {
      player.inVehicle = false;
      player.mesh.visible = true;
      vehicleTag.hidden = true;
    }
  }
}

function respawnPlayer() {
  player.pos.set(SPAWN.x, 0, SPAWN.z);
  player.vel.set(0, 0, 0);
  player.yaw = 0;
  player.pitch = 0.12;
  player.health = player.maxHealth;
  player.dead = false;
  player.mesh.rotation.set(0, 0, 0);
  showToast("Respawned");
}

/* ---------------- Shooting ---------------- */
const raycaster = new THREE.Raycaster();
const shootables = [ground, buildingsGroup, propsGroup, botsGroup, car.mesh];

function botOf(obj) {
  let o = obj;
  while (o) {
    if (o.userData.bot) return o.userData.bot;
    o = o.parent;
  }
  return null;
}

function startReload() {
  const w = WEAPONS[curWeapon];
  if (reloading > 0 || ammo[curWeapon] >= w.mag) return;
  reloading = w.reloadTime;
  playReload();
}

function switchWeapon(i) {
  if (i === curWeapon || i < 0 || i >= WEAPONS.length) return;
  curWeapon = i;
  reloading = 0;
  guns.forEach((g, j) => {
    g.group.visible = j === i;
  });
  playClick();
  updateWeaponHUD();
}

function shoot() {
  const w = WEAPONS[curWeapon];
  if (reloading > 0) return;
  if (ammo[curWeapon] <= 0) {
    playEmpty();
    startReload();
    return;
  }
  ammo[curWeapon]--;
  lastShot = elapsed;

  const dir = new THREE.Vector3();
  camera.updateMatrixWorld();
  player.mesh.updateMatrixWorld(true);
  camera.getWorldDirection(dir);
  const right = new THREE.Vector3().crossVectors(dir, camera.up).normalize();
  const up2 = new THREE.Vector3().crossVectors(right, dir).normalize();
  dir.addScaledVector(right, rand(-w.spread, w.spread));
  dir.addScaledVector(up2, rand(-w.spread, w.spread));
  dir.normalize();

  raycaster.set(camera.position, dir);
  raycaster.camera = camera;
  raycaster.far = w.range;
  const hits = raycaster.intersectObjects(shootables, true).filter((h) => {
    const b = botOf(h.object);
    if (b && b.state === "dead") return false;
    return true;
  });

  let endPoint = camera.position.clone().addScaledVector(dir, w.range);
  if (hits.length) {
    const h = hits[0];
    endPoint = h.point;
    const bot = botOf(h.object);
    if (bot) {
      const part = h.object.userData.part || "body";
      damageBot(bot, w.damage * (part === "head" ? 2 : 1), h.point);
      showHitmarker(bot.state === "dead");
    } else {
      spawnBurst(h.point, 0xfbbf24, 6, 3);
      showHitmarker(false);
    }
  }

  const muzzlePos = new THREE.Vector3();
  guns[curWeapon].muzzle.getWorldPosition(muzzlePos);
  spawnTracer(muzzlePos, endPoint);
  flashLight.position.copy(muzzlePos);
  flashLight.intensity = 60;
  playShot(w.id);

  player.pitch = clamp(player.pitch + w.kick, -1.25, 1.35);
  crosshairSpread = Math.min(crosshairSpread + 7, 28);
  updateWeaponHUD();
  if (ammo[curWeapon] === 0) startReload();
}

function updateWeapons(dt) {
  if (reloading > 0) {
    reloading -= dt;
    if (reloading <= 0) {
      ammo[curWeapon] = WEAPONS[curWeapon].mag;
      updateWeaponHUD();
    }
  }
  const w = WEAPONS[curWeapon];
  if (triggerHeld && (w.auto || triggerEdge) && elapsed - lastShot >= w.fireRate) {
    shoot();
  }
  triggerEdge = false;

  flashLight.intensity = Math.max(0, flashLight.intensity - dt * 500);
  const restSpread = w.id === "sniper" && aiming ? 1.5 : 6;
  crosshairSpread += (restSpread - crosshairSpread) * Math.min(1, dt * 10);
  crosshair.style.setProperty("--spread", crosshairSpread.toFixed(1) + "px");
  crosshair.classList.toggle("aiming", aiming);
  vignetteOp = Math.max(0, vignetteOp - dt * 1.4);
  damageVignette.style.opacity = vignetteOp.toFixed(2);
}

/* ---------------- Camera ---------------- */
function updateCamera(dt) {
  const zoomed = aiming && !player.inVehicle;
  const targetFov = zoomed ? (WEAPONS[curWeapon].id === "sniper" ? 32 : 52) : 70;
  if (Math.abs(camera.fov - targetFov) > 0.2) {
    camera.fov = lerp(camera.fov, targetFov, Math.min(1, dt * 12));
    camera.updateProjectionMatrix();
  }

  if (player.inVehicle) {
    tmpV.set(Math.sin(car.heading), 0, Math.cos(car.heading));
    tmpV2.copy(car.pos).addScaledVector(tmpV, 9.5);
    tmpV2.y = 4.2;
    camera.position.lerp(tmpV2, 1 - Math.pow(0.001, dt));
    forwardVec.set(-Math.sin(car.heading), 0, -Math.cos(car.heading));
    tmpV2.copy(car.pos).addScaledVector(forwardVec, 5);
    tmpV2.y = 1.2;
    camera.lookAt(tmpV2);
    return;
  }

  /* Over-the-shoulder rig: the camera always looks along the aim
     vector, so the crosshair is exactly where bullets go. pitch > 0
     tilts the view downwards. */
  const aimPitch = player.pitch + PITCH_BIAS;
  const cp = Math.cos(aimPitch);
  const sp = Math.sin(aimPitch);
  const sy = Math.sin(player.yaw);
  const cy = Math.cos(player.yaw);
  aimDir.set(-sy * cp, -sp, -cy * cp).normalize();

  tmpV.copy(player.pos);          // shoulder anchor at head height
  tmpV.y += 1.6;
  rightVec.set(cy, 0, -sy);
  tmpV.addScaledVector(rightVec, 0.85);

  const back = zoomed ? (WEAPONS[curWeapon].id === "sniper" ? 2.2 : 3.6) : 5.6;
  tmpV2.copy(tmpV).addScaledVector(aimDir, -back);

  // Pull in if a building sits between the anchor and the camera
  const toCam = tmpV2.clone().sub(tmpV);
  const dist = toCam.length();
  if (dist > 0.001) {
    toCam.normalize();
    raycaster.set(tmpV, toCam);
    raycaster.camera = camera;
    raycaster.far = dist;
    const hits = raycaster.intersectObjects(buildingsGroup.children, false);
    if (hits.length && hits[0].distance < dist) {
      tmpV2.copy(tmpV).addScaledVector(toCam, Math.max(0.6, hits[0].distance * 0.9));
    }
  }
  tmpV2.y = Math.max(tmpV2.y, 0.5);

  camera.position.lerp(tmpV2, 1 - Math.pow(0.0001, dt));
  camLook.copy(camera.position).add(aimDir);
  camera.lookAt(camLook);
}

function updateSun() {
  const focus = player.inVehicle ? car.pos : player.pos;
  moon.position.set(focus.x + 70, 110, focus.z + 40);
  moon.target.position.set(focus.x, 0, focus.z);
  moon.target.updateMatrixWorld();
}

/* ---------------- HUD ---------------- */
function updateWeaponHUD() {
  wheelSlots.forEach((slot, i) => slot.classList.toggle("active", i === curWeapon));
  weaponNameEl.textContent = WEAPONS[curWeapon].name;
  ammoEl.innerHTML = `${ammo[curWeapon]} <span class="ammo-reserve">/ ∞</span>`;
  reloadEl.hidden = reloading <= 0;
}
let lastHealthShown = -1;
function updateHealthHUD() {
  const hp = Math.ceil(player.health);
  if (hp === lastHealthShown) return;
  lastHealthShown = hp;
  const pct = clamp((player.health / player.maxHealth) * 100, 0, 100);
  healthFill.style.width = pct + "%";
  healthFill.classList.toggle("low", pct < 35);
  healthText.textContent = hp;
}

function drawRadar() {
  const S = radarCanvas.width;
  const C = S / 2;
  const R = C - 4;
  radarCtx.clearRect(0, 0, S, S);
  radarCtx.beginPath();
  radarCtx.arc(C, C, R, 0, TAU);
  radarCtx.fillStyle = "rgba(18,18,21,0.85)";
  radarCtx.fill();
  radarCtx.strokeStyle = "#27272a";
  radarCtx.stroke();
  radarCtx.strokeStyle = "rgba(161,161,170,0.18)";
  [0.33, 0.66].forEach((f) => {
    radarCtx.beginPath();
    radarCtx.arc(C, C, R * f, 0, TAU);
    radarCtx.stroke();
  });
  radarCtx.beginPath();
  radarCtx.moveTo(C, C - R);
  radarCtx.lineTo(C, C + R);
  radarCtx.moveTo(C - R, C);
  radarCtx.lineTo(C + R, C);
  radarCtx.stroke();
  // Sweep
  const sa = elapsed * 1.4;
  radarCtx.beginPath();
  radarCtx.moveTo(C, C);
  radarCtx.lineTo(C + Math.cos(sa) * R, C + Math.sin(sa) * R);
  radarCtx.strokeStyle = "rgba(52,211,153,0.5)";
  radarCtx.stroke();

  const range = 70;
  const scale = R / range;
  const yaw = player.inVehicle ? car.heading : player.yaw;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const origin = player.inVehicle ? car.pos : player.pos;

  const plot = (x, z, color, size) => {
    const rx = x - origin.x;
    const rz = z - origin.z;
    const sx = rx * cosY - rz * sinY; // rel · right
    const fwd = -rx * sinY - rz * cosY; // rel · forward
    let px = C + sx * scale;
    let py = C - fwd * scale;
    const dx = px - C;
    const dy = py - C;
    const d = Math.hypot(dx, dy);
    if (d > R - 4) {
      px = C + (dx / d) * (R - 4);
      py = C + (dy / d) * (R - 4);
    }
    radarCtx.beginPath();
    radarCtx.arc(px, py, size, 0, TAU);
    radarCtx.fillStyle = color;
    radarCtx.fill();
  };

  if (!player.inVehicle) plot(car.pos.x, car.pos.z, "#34d399", 4);
  bots.forEach((b) => {
    if (b.state !== "dead") plot(b.pos.x, b.pos.z, "#ef4444", 3.5);
  });
  // Player arrow
  radarCtx.beginPath();
  radarCtx.moveTo(C, C - 7);
  radarCtx.lineTo(C - 5, C + 6);
  radarCtx.lineTo(C + 5, C + 6);
  radarCtx.closePath();
  radarCtx.fillStyle = "#fafafa";
  radarCtx.fill();
}

/* ---------------- Start / pause flow ---------------- */
function snapCamera() {
  aiming = false;
  if (player.inVehicle) {
    tmpV.set(Math.sin(car.heading), 0, Math.cos(car.heading));
    camera.position.copy(car.pos).addScaledVector(tmpV, 9.5);
    camera.position.y = 4.2;
    return;
  }
  const aimPitch = player.pitch + PITCH_BIAS;
  aimDir.set(
    -Math.sin(player.yaw) * Math.cos(aimPitch),
    -Math.sin(aimPitch),
    -Math.cos(player.yaw) * Math.cos(aimPitch)
  ).normalize();
  tmpV.copy(player.pos);
  tmpV.y += 1.6;
  rightVec.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
  tmpV.addScaledVector(rightVec, 0.85);
  camera.position.copy(tmpV).addScaledVector(aimDir, -5.6);
  camLook.copy(camera.position).add(aimDir);
  camera.lookAt(camLook);
}

function startGame() {
  ensureAudio();
  started = true;
  snapCamera();
  if (isTouch) {
    startOverlay.hidden = true;
    pauseOverlay.hidden = true;
    hud.hidden = false;
    running = true;
  } else {
    requestLock();
  }
}
startBtn.addEventListener("click", startGame);
resumeBtn.addEventListener("click", startGame);
document.addEventListener("pointerlockchange", () => {
  locked = document.pointerLockElement === canvas;
  if (locked) {
    startOverlay.hidden = true;
    pauseOverlay.hidden = true;
    hud.hidden = false;
    running = true;
  } else if (started && !isTouch) {
    // Freeze the simulation while paused so the player isn't shot
    // at while the mouse is released.
    running = false;
    triggerHeld = false;
    Object.keys(keys).forEach((k) => { keys[k] = false; });
    pauseOverlay.hidden = false;
  }
});

/* ---------------- Main loop ---------------- */
const clock = new THREE.Clock();
function updateGame(dt) {
  if (player.dead) {
    deathTimer -= dt;
    if (deathTimer <= 0) respawnPlayer();
  }
  if (!player.dead && elapsed - player.lastDamage > 5 && player.health < player.maxHealth) {
    player.health = Math.min(player.maxHealth, player.health + 9 * dt);
  }

  // Touch look
  if (lookStick.x !== 0 || lookStick.y !== 0) {
    player.yaw -= lookStick.x * 2.4 * dt;
    player.pitch = clamp(player.pitch - lookStick.y * 2.4 * dt, -1.25, 1.35);
  }

  if (player.inVehicle) updateCar(dt);
  else updatePlayer(dt);

  updateSun();
  updateBots(dt);
  updateWeapons(dt);
  updateCamera(dt);
  updateHealthHUD();
  if (reloading > 0) reloadEl.hidden = false;
  else reloadEl.hidden = true;
  drawRadar();
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;

  if (!running) {
    if (!started) {
      // Menu backdrop: slow orbit over the city
      const t = elapsed * 0.06;
      camera.position.set(Math.sin(t) * 55, 20, Math.cos(t) * 55);
      camera.lookAt(0, 6, 0);
    }
  } else {
    updateGame(dt);
  }

  updateTracers(dt);
  updateParticles(dt);
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

updateWeaponHUD();
updateHealthHUD();
window.__gameBooted = true;
animate();
