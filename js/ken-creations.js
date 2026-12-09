/* ============================================================================
   KEN_CREATIONS — Highlands Protocol
   An open-world survival shooter written from scratch on vendored Three.js.

   · procedural noise heightfield terrain + shader lake
   · instanced forest / grass / rocks / bushes / flowers / clouds
   · 5 concrete bunkers + central blinking comms tower
   · pointer-lock FPS controls (WASD / sprint / jump / ADS)
   · hitscan rifle: tracers, muzzle flash, recoil, spread, 30-round mag
   · drone enemies: rotor animation, chase/strafe/shoot AI, headshots
   · wave system, drops, score + accuracy, local high score
   · synthesized WebAudio (zero audio files)
   · glass HUD: minimap radar, hitmarkers, vignette, wave banners
   ============================================================================ */

import * as THREE from "../vendor/three.module.min.js";

/* ---------------------------------------------------------------- DOM ---- */
const $ = (id) => document.getElementById(id);

const canvas = $("game-canvas");
const hud = $("hud");
const elScore = $("hud-score");
const elWave = $("hud-wave");
const elAccuracy = $("hud-accuracy");
const elHealthFill = $("health-fill");
const elHealthNum = $("health-num");
const elAmmoCount = $("ammo-count");
const elAmmoReserve = $("ammo-reserve");
const elAmmoLabel = $("ammo-label");
const elReloadHint = $("reload-hint");
const elCrosshair = $("crosshair");
const elHitmarker = $("hitmarker");
const elVignette = $("damage-vignette");
const elWaveBanner = $("wave-banner");
const elGameToast = $("game-toast");
const elMinimap = $("minimap");
const mmCtx = elMinimap.getContext("2d");

const screenTitle = $("screen-title");
const screenPause = $("screen-pause");
const screenGameOver = $("screen-gameover");
const screenMobile = $("screen-mobile");
const screenWebGL = $("screen-webgl");
const pointerToast = $("pointer-toast");
const titleBest = $("title-best");

const btnStart = $("btn-start");
const btnResume = $("btn-resume");
const btnRestartPause = $("btn-restart-pause");
const btnRetry = $("btn-retry");
const btnHudMenu = $("btn-hud-menu");
const btnFallbackFire = $("btn-fallback-fire");
const btnWebGLRetry = $("btn-webgl-retry");

if (btnWebGLRetry) {
  btnWebGLRetry.addEventListener("click", () => window.location.reload());
}

function showEngineError(err) {
  console.error("KEN_CREATIONS: renderer failed to initialise", err);
  if (screenTitle) screenTitle.hidden = true;
  if (hud) hud.hidden = true;
  if (pointerToast) pointerToast.hidden = true;
  if (screenWebGL) screenWebGL.hidden = false;
}

/* ------------------------------------------------------------- utils ---- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const rand = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Seeded RNG (mulberry32) — keeps the world identical across visits */
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const worldRand = mulberry32(0x4b454e5f); // "KENF"

/* ------------------------------------------------------- value noise ---- */
function hash2(x, z) {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
function valueNoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z);
  const xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi);
  const b = hash2(xi + 1, zi);
  const c = hash2(xi, zi + 1);
  const d = hash2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, octaves = 5) {
  let total = 0, amp = 1, freq = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    total += valueNoise(x * freq, z * freq) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return total / norm;
}

/* ------------------------------------------------------ world layout ---- */
const WORLD_SIZE = 400;          // metres (400×400 highlands)
const HALF_WORLD = WORLD_SIZE / 2;
const WATER_LEVEL = -0.8;
const LAKE_POS = { x: 55, z: -45, r: 95 };
const SPAWN_POS = { x: 0, z: 42 };

const BUNKERS = [
  { x: -70, z: 20, rot: 0.4 },
  { x: 60, z: 70, rot: -0.7 },
  { x: -40, z: -80, rot: 1.1 },
  { x: 95, z: -20, rot: 2.0 },
  { x: -90, z: -55, rot: -1.4 }
];

function terrainHeight(x, z) {
  // rolling highlands
  let h = (fbm(x * 0.012 + 13.7, z * 0.012 + 4.2) - 0.42) * 46;
  // ridge lines
  h += Math.abs(fbm(x * 0.03 + 5, z * 0.03 + 9) - 0.5) * 14;
  // central lake basin
  const dl = Math.hypot(x - LAKE_POS.x, z - LAKE_POS.z);
  const lake = sstep(LAKE_POS.r, 26, dl);
  if (lake > 0) h = h * (1 - lake) + (-7.5 + fbm(x * 0.05, z * 0.05) * 2.5) * lake;
  // flatten the deploy zone
  const ds = Math.hypot(x - SPAWN_POS.x, z - SPAWN_POS.z);
  const flat = sstep(40, 15, ds);
  if (flat > 0) h = h * (1 - flat) + 4.5 * flat;
  // flatten under the tower pad
  const dt = Math.hypot(x, z);
  const pad = sstep(16, 7, dt);
  if (pad > 0) h = h * (1 - pad) + 6 * pad;
  return h;
}
function terrainSlope(x, z) {
  const h = terrainHeight(x, z);
  return Math.hypot(terrainHeight(x + 1, z) - h, terrainHeight(x, z + 1) - h);
}

/* ============================================================== AUDIO === */
const AudioSys = (() => {
  let ctx = null;
  let master = null;
  let windGain = null;
  let humOsc = null;
  let humGain = null;
  let noiseBuf = null;
  let ready = false;

  function init() {
    if (ready) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);

    // white-noise buffer reused by every one-shot
    const len = ctx.sampleRate * 1.2;
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    // ambient wind (looped, very quiet)
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;
    windGain = ctx.createGain();
    windGain.gain.value = 0.0;
    src.connect(lp).connect(windGain).connect(master);
    src.start();

    // shared drone hum (gain driven by nearest enemy distance)
    humOsc = ctx.createOscillator();
    humOsc.type = "sawtooth";
    humOsc.frequency.value = 54;
    const humLp = ctx.createBiquadFilter();
    humLp.type = "lowpass";
    humLp.frequency.value = 220;
    humGain = ctx.createGain();
    humGain.gain.value = 0;
    humOsc.connect(humLp).connect(humGain).connect(master);
    humOsc.start();

    ready = true;
  }
  function resume() { if (ctx && ctx.state === "suspended") ctx.resume(); }

  function env(g, t0, a, peak, d) {
    g.gain.cancelScheduledValues(t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  }
  function burst({ dur = 0.18, type = "lowpass", freq = 1200, q = 1, peak = 0.5, when = 0 }) {
    if (!ready) return;
    const t0 = ctx.currentTime + when;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.playbackRate.value = rand(0.9, 1.1);
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    env(g, t0, 0.004, peak, dur);
    src.connect(f).connect(g).connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.1);
  }
  function tone({ freq = 440, endFreq = null, dur = 0.15, type = "sine", peak = 0.2, when = 0 }) {
    if (!ready) return;
    const t0 = ctx.currentTime + when;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (endFreq) o.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + dur);
    const g = ctx.createGain();
    env(g, t0, 0.005, peak, dur);
    o.connect(g).connect(master);
    o.start(t0);
    o.stop(t0 + dur + 0.1);
  }

  return {
    init, resume,
    get ready() { return ready; },
    shot() {
      burst({ dur: 0.14, freq: 2400, q: 0.6, peak: 0.55 });
      burst({ dur: 0.22, type: "lowpass", freq: 420, peak: 0.5 });
      tone({ freq: 160, endFreq: 60, dur: 0.1, type: "square", peak: 0.14 });
    },
    enemyShot() { tone({ freq: 880, endFreq: 220, dur: 0.12, type: "sawtooth", peak: 0.1 }); },
    hit() { tone({ freq: 1500, endFreq: 900, dur: 0.05, peak: 0.16 }); },
    kill() {
      burst({ dur: 0.4, type: "lowpass", freq: 900, peak: 0.5 });
      tone({ freq: 320, endFreq: 50, dur: 0.35, type: "triangle", peak: 0.25 });
    },
    hurt() {
      burst({ dur: 0.25, type: "lowpass", freq: 500, peak: 0.4 });
      tone({ freq: 110, endFreq: 45, dur: 0.28, type: "sawtooth", peak: 0.2 });
    },
    pickup() {
      tone({ freq: 660, dur: 0.07, peak: 0.18 });
      tone({ freq: 990, dur: 0.1, when: 0.07, peak: 0.18 });
    },
    reload() {
      tone({ freq: 300, dur: 0.05, type: "square", peak: 0.14 });
      tone({ freq: 500, dur: 0.05, when: 0.4, type: "square", peak: 0.14 });
      tone({ freq: 760, dur: 0.06, when: 1.05, type: "square", peak: 0.16 });
    },
    wave() {
      tone({ freq: 220, endFreq: 440, dur: 0.5, type: "triangle", peak: 0.22 });
      tone({ freq: 330, dur: 0.35, when: 0.4, type: "sawtooth", peak: 0.1 });
    },
    ui() { tone({ freq: 720, dur: 0.05, peak: 0.12 }); },
    setWind(v) { if (ready) windGain.gain.setTargetAtTime(v, ctx.currentTime, 0.5); },
    setHum(v) { if (ready) humGain.gain.setTargetAtTime(v, ctx.currentTime, 0.15); }
  };
})();

try {
  /* ============================================================ RENDERER == */
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b171c, 90, 360);

  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 900);
  camera.rotation.order = "YXZ";
  scene.add(camera); // viewmodel lives under the camera

  /* ------------------------------------------------------------ lights ---- */
  const hemi = new THREE.HemisphereLight(0x9cc4d6, 0x2b3a26, 0.85);
  scene.add(hemi);
  scene.add(new THREE.AmbientLight(0x1c2830, 0.35));

  const SUN_DIR = new THREE.Vector3(0.35, 0.42, -0.55).normalize();
  const sun = new THREE.DirectionalLight(0xffe6c4, 1.55);
  sun.position.copy(SUN_DIR).multiplyScalar(120);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -70;
  sun.shadow.camera.right = 70;
  sun.shadow.camera.top = 70;
  sun.shadow.camera.bottom = -70;
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 320;
  sun.shadow.bias = -0.0006;
  scene.add(sun);
  scene.add(sun.target);

  /* --------------------------------------------------------------- sky ---- */
  const skyGeo = new THREE.SphereGeometry(600, 32, 18);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uSunDir: { value: SUN_DIR.clone() },
      uTop: { value: new THREE.Color(0x0b1a28) },
      uMid: { value: new THREE.Color(0x1b3d4a) },
      uBot: { value: new THREE.Color(0x33565a) },
      uSunCol: { value: new THREE.Color(0xffd9a0) }
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      uniform vec3 uSunDir, uTop, uMid, uBot, uSunCol;
      void main() {
        float h = vDir.y;
        vec3 col = mix(uBot, uMid, smoothstep(-0.08, 0.28, h));
        col = mix(col, uTop, smoothstep(0.28, 0.8, h));
        float haze = pow(1.0 - clamp(abs(h + 0.02) * 3.2, 0.0, 1.0), 2.0) * 0.12;
        col += vec3(0.35, 0.55, 0.58) * haze;
        float d = dot(normalize(vDir), normalize(uSunDir));
        float glow = pow(max(d, 0.0), 64.0) * 0.42;
        float disc = smoothstep(0.9995, 0.9998, d) * 1.3;
        col += uSunCol * (glow + disc);
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  scene.add(new THREE.Mesh(skyGeo, skyMat));

  /* ============================================================ TERRAIN === */
  const TER_SEG = 180;
  const terGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, TER_SEG, TER_SEG);
  terGeo.rotateX(-Math.PI / 2);
  {
    const pos = terGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);
    const cGrass = new THREE.Color(0x2f5d3a);
    const cGrassDry = new THREE.Color(0x4a6b3c);
    const cRock = new THREE.Color(0x555f63);
    const cSand = new THREE.Color(0x6b6250);
    const cDeep = new THREE.Color(0x17323a);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = terrainHeight(x, z);
      pos.setY(i, h);

      const slope = terrainSlope(x, z);
      const wet = sstep(WATER_LEVEL + 2.2, WATER_LEVEL - 1.5, h);
      const rocky = sstep(1.4, 3.4, slope) * 0.85 + sstep(16, 30, h) * 0.5;
      const patch = fbm(x * 0.08 + 40, z * 0.08 + 17);

      tmp.copy(cGrass).lerp(cGrassDry, patch);
      tmp.lerp(cRock, clamp(rocky, 0, 1));
      tmp.lerp(cSand, wet * 0.7);
      tmp.lerp(cDeep, sstep(WATER_LEVEL - 1, WATER_LEVEL - 6, h));
      // subtle per-vertex variation
      const v = 0.92 + hash2(x * 3.1, z * 2.7) * 0.16;
      colors[i * 3] = tmp.r * v;
      colors[i * 3 + 1] = tmp.g * v;
      colors[i * 3 + 2] = tmp.b * v;
    }
    terGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    terGeo.computeVertexNormals();
  }
  const terrain = new THREE.Mesh(
    terGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 })
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  /* ============================================================== WATER === */
  const waterGeo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, 64, 64);
  waterGeo.rotateX(-Math.PI / 2);
  const waterMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSunDir: { value: SUN_DIR.clone() },
      uDeep: { value: new THREE.Color(0x0b2530) },
      uShallow: { value: new THREE.Color(0x17505a) },
      uSky: { value: new THREE.Color(0x9fd4e0) }
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorld;
      varying vec3 vNormalW;
      void main() {
        vec3 p = position;
        float w1 = sin(p.x * 0.35 + uTime * 1.4) * 0.06;
        float w2 = sin(p.z * 0.28 - uTime * 1.1) * 0.06;
        float w3 = sin((p.x + p.z) * 0.16 + uTime * 0.7) * 0.05;
        p.y += w1 + w2 + w3;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorld = wp.xyz;
        // cheap analytic normal from the same wave field
        float dx = cos(p.x * 0.35 + uTime * 1.4) * 0.35 * 0.06
                 + cos((p.x + p.z) * 0.16 + uTime * 0.7) * 0.16 * 0.05;
        float dz = cos(p.z * 0.28 - uTime * 1.1) * 0.28 * 0.06
                 + cos((p.x + p.z) * 0.16 + uTime * 0.7) * 0.16 * 0.05;
        vNormalW = normalize(vec3(-dx, 1.0, -dz));
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uSunDir, uDeep, uShallow, uSky;
      varying vec3 vWorld;
      varying vec3 vNormalW;
      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorld);
        vec3 n = normalize(vNormalW);
        float fres = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);
        vec3 col = mix(uDeep, uShallow, clamp(n.x * 2.0 + 0.5, 0.0, 1.0));
        col = mix(col, uSky, fres * 0.65);
        // sun glints
        vec3 h = normalize(viewDir + normalize(uSunDir));
        float spec = pow(max(dot(n, h), 0.0), 240.0) * 2.2;
        float spark = pow(max(dot(n, h), 0.0), 60.0) * 0.35;
        col += vec3(1.0, 0.93, 0.8) * (spec + spark);
        gl_FragColor = vec4(col, 0.86);
      }
    `
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = WATER_LEVEL;
  water.renderOrder = 2;
  scene.add(water);

  /* ======================================================== STATIC FLORA == */
  const tmpObj = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  function scatterPoints(count, opts) {
    const pts = [];
    let guard = count * 40;
    const span = WORLD_SIZE - 16;
    while (pts.length < count && guard-- > 0) {
      const x = -HALF_WORLD + 8 + worldRand() * span;
      const z = -HALF_WORLD + 8 + worldRand() * span;
      const h = terrainHeight(x, z);
      if (h < WATER_LEVEL + (opts.minAboveWater ?? 1.2)) continue;
      if (terrainSlope(x, z) > (opts.maxSlope ?? 2.2)) continue;
      if (Math.hypot(x - SPAWN_POS.x, z - SPAWN_POS.z) < (opts.avoidSpawn ?? 0)) continue;
      if (Math.hypot(x, z) < (opts.avoidTower ?? 0)) continue;
      let bad = false;
      for (const b of BUNKERS) {
        if (Math.hypot(x - b.x, z - b.z) < (opts.avoidBunker ?? 0)) { bad = true; break; }
      }
      if (bad) continue;
      if (opts.densityFn && worldRand() > opts.densityFn(x, z)) continue;
      pts.push({ x, z, h });
    }
    return pts;
  }

  /* ---- trees: ~300, instanced trunks + conifer canopies ---- */
  const TREE_COUNT = 300;
  const treePts = scatterPoints(TREE_COUNT, {
    avoidSpawn: 14, avoidTower: 11, avoidBunker: 14, maxSlope: 2.6,
    densityFn: (x, z) => 0.35 + 0.65 * fbm(x * 0.02 + 90, z * 0.02 + 12)
  });
  {
    const trunkGeo = new THREE.CylinderGeometry(0.22, 0.34, 3.2, 6);
    trunkGeo.translate(0, 1.6, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 1 });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treePts.length);
    trunks.castShadow = true;
    trunks.receiveShadow = true;

    const canopyGeo = new THREE.ConeGeometry(1.7, 4.6, 7);
    canopyGeo.translate(0, 4.4, 0);
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, treePts.length);
    canopies.castShadow = true;

    treePts.forEach((p, i) => {
      const s = rand(0.7, 1.5);
      const rot = rand(Math.PI * 2);
      tmpObj.position.set(p.x, p.h - 0.1, p.z);
      tmpObj.rotation.set(0, rot, 0);
      tmpObj.scale.set(s, s * rand(0.85, 1.25), s);
      tmpObj.updateMatrix();
      trunks.setMatrixAt(i, tmpObj.matrix);
      canopies.setMatrixAt(i, tmpObj.matrix);

      tmpColor.setHSL(rand(0.26, 0.36), rand(0.4, 0.6), rand(0.2, 0.34));
      canopies.setColorAt(i, tmpColor);
    });
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
    scene.add(trunks, canopies);
  }

  /* ---- grass: ~2,600 instanced blade clusters (no shadows) ---- */
  const GRASS_COUNT = 2600;
  const grassPts = scatterPoints(GRASS_COUNT, {
    minAboveWater: 0.6, maxSlope: 3.0, avoidSpawn: 4, avoidTower: 5, avoidBunker: 8,
    densityFn: (x, z) => 0.4 + 0.6 * fbm(x * 0.05 + 3, z * 0.05 + 77)
  });
  {
    // two crossed quads per tuft
    const blade = new THREE.BufferGeometry();
    const W = 0.32, H = 0.55;
    const verts = new Float32Array([
      -W, 0, 0,  W, 0, 0,  W * 0.7, H, 0,  -W * 0.7, H, 0,
      0, 0, -W,  0, 0, W,  0, H, W * 0.7,  0, H, -W * 0.7
    ]);
    const idx = [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7];
    blade.setAttribute("position", new THREE.BufferAttribute(verts, 3));
    blade.setIndex(idx);
    blade.computeVertexNormals();
    const grassMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: 1, side: THREE.DoubleSide
    });
    const grass = new THREE.InstancedMesh(blade, grassMat, grassPts.length);
    grassPts.forEach((p, i) => {
      tmpObj.position.set(p.x, p.h, p.z);
      tmpObj.rotation.set(0, rand(Math.PI * 2), 0);
      const s = rand(0.65, 1.25);
      tmpObj.scale.set(s, s * rand(0.8, 1.3), s);
      tmpObj.updateMatrix();
      grass.setMatrixAt(i, tmpObj.matrix);
      tmpColor.setHSL(rand(0.24, 0.34), rand(0.38, 0.58), rand(0.22, 0.36));
      grass.setColorAt(i, tmpColor);
    });
    grass.instanceMatrix.needsUpdate = true;
    if (grass.instanceColor) grass.instanceColor.needsUpdate = true;
    scene.add(grass);
  }

  /* ---- rocks ---- */
  {
    const pts = scatterPoints(90, { minAboveWater: 0.3, maxSlope: 6, avoidSpawn: 8, avoidTower: 6, avoidBunker: 6 });
    const geo = new THREE.DodecahedronGeometry(1, 0);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
    const rocks = new THREE.InstancedMesh(geo, mat, pts.length);
    rocks.castShadow = true;
    rocks.receiveShadow = true;
    pts.forEach((p, i) => {
      tmpObj.position.set(p.x, p.h - 0.3, p.z);
      tmpObj.rotation.set(rand(Math.PI), rand(Math.PI), rand(Math.PI));
      tmpObj.scale.set(rand(0.4, 2.2), rand(0.3, 1.4), rand(0.4, 2.2));
      tmpObj.updateMatrix();
      rocks.setMatrixAt(i, tmpObj.matrix);
      const g = rand(0.28, 0.45);
      tmpColor.setRGB(g * rand(0.9, 1.1), g * rand(0.95, 1.05), g);
      rocks.setColorAt(i, tmpColor);
    });
    rocks.instanceMatrix.needsUpdate = true;
    if (rocks.instanceColor) rocks.instanceColor.needsUpdate = true;
    scene.add(rocks);
  }

  /* ---- bushes ---- */
  {
    const pts = scatterPoints(130, { minAboveWater: 0.8, maxSlope: 2.8, avoidSpawn: 8, avoidTower: 6, avoidBunker: 7 });
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    const bushes = new THREE.InstancedMesh(geo, mat, pts.length);
    bushes.castShadow = true;
    pts.forEach((p, i) => {
      tmpObj.position.set(p.x, p.h + 0.2, p.z);
      tmpObj.rotation.set(0, rand(Math.PI * 2), 0);
      tmpObj.scale.set(rand(0.7, 1.7), rand(0.4, 0.9), rand(0.7, 1.7));
      tmpObj.updateMatrix();
      bushes.setMatrixAt(i, tmpObj.matrix);
      tmpColor.setHSL(rand(0.28, 0.4), rand(0.35, 0.55), rand(0.13, 0.24));
      bushes.setColorAt(i, tmpColor);
    });
    bushes.instanceMatrix.needsUpdate = true;
    if (bushes.instanceColor) bushes.instanceColor.needsUpdate = true;
    scene.add(bushes);
  }

  /* ---- flowers ---- */
  {
    const pts = scatterPoints(150, { minAboveWater: 1.0, maxSlope: 2.4, avoidSpawn: 6, avoidTower: 5, avoidBunker: 6 });
    const geo = new THREE.SphereGeometry(0.14, 5, 4);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff, roughness: 0.7,
      emissive: 0xffffff, emissiveIntensity: 0.12
    });
    const flowers = new THREE.InstancedMesh(geo, mat, pts.length);
    pts.forEach((p, i) => {
      tmpObj.position.set(p.x, p.h + rand(0.2, 0.5), p.z);
      tmpObj.rotation.set(0, 0, 0);
      tmpObj.scale.setScalar(rand(0.7, 1.6));
      tmpObj.updateMatrix();
      flowers.setMatrixAt(i, tmpObj.matrix);
      const pick = worldRand();
      if (pick < 0.4) tmpColor.set(0x00e0ff);
      else if (pick < 0.7) tmpColor.set(0xf59e0b);
      else tmpColor.set(0xff5c7a);
      flowers.setColorAt(i, tmpColor);
    });
    flowers.instanceMatrix.needsUpdate = true;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    scene.add(flowers);
  }

  /* ---- drifting clouds ---- */
  const clouds = [];
  {
    const cnv = document.createElement("canvas");
    cnv.width = cnv.height = 128;
    const g = cnv.getContext("2d");
    const grad = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, "rgba(255,255,255,0.85)");
    grad.addColorStop(0.5, "rgba(255,255,255,0.35)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(cnv);

    const mat = new THREE.MeshBasicMaterial({
      map: tex, transparent: true, opacity: rand(0.4, 0.6),
      depthWrite: false, fog: false, color: 0xbcd6de
    });
    for (let i = 0; i < 18; i++) {
      const w = rand(50, 130);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 0.42), mat.clone());
      m.material.opacity = rand(0.25, 0.5);
      m.position.set(rand(-260, 260), rand(75, 130), rand(-260, 260));
      m.rotation.x = -Math.PI / 2 + rand(-0.1, 0.1);
      m.rotation.z = rand(Math.PI * 2);
      m.renderOrder = 1;
      clouds.push({ mesh: m, speed: rand(0.4, 1.4) });
      scene.add(m);
    }
  }

  /* ======================================================== COLLIDERS ====
     Oriented boxes (Y-axis) for bunker walls/roofs/crates + cylinders for
     the comms mast. Shared by player movement, hitscan fire and enemy bolts
     so concrete cover blocks both bodies and shots. */
  const SOLIDS = [];
  const CYLINDERS = [];

  function addSolidBox(cx, cz, y0, y1, w, d, rot) {
    const cos = Math.cos(rot), sin = Math.sin(rot);
    SOLIDS.push({
      cx, cz, y0, y1, hw: w / 2, hd: d / 2, cos, sin,
      r: Math.hypot(w / 2, d / 2)
    });
  }

  // Three.js Y-rotation: world = [cos*x + sin*z, -sin*x + cos*z]
  function localToWorldXZ(bx, bz, rot, lx, lz) {
    const c = Math.cos(rot), s = Math.sin(rot);
    return { x: bx + lx * c + lz * s, z: bz - lx * s + lz * c };
  }

  function addBunkerPart(b, base, mesh, w, h, d, extraRot = 0) {
    const p = localToWorldXZ(b.x, b.z, b.rot, mesh.position.x, mesh.position.z);
    addSolidBox(
      p.x, p.z,
      base - 0.15 + mesh.position.y - h / 2,
      base - 0.15 + mesh.position.y + h / 2,
      w, d, b.rot + extraRot
    );
  }

  function resolvePlayerCollisions(pos, radius = 0.42) {
    const feetY = pos.y - 1.65;
    const headY = pos.y + 0.15;

    for (const cyl of CYLINDERS) {
      if (headY < cyl.y0 || feetY > cyl.y1) continue;
      const dx = pos.x - cyl.x, dz = pos.z - cyl.z;
      const minDist = cyl.r + radius;
      const d2 = dx * dx + dz * dz;
      if (d2 < minDist * minDist) {
        const d = Math.sqrt(d2) || 0.0001;
        const nx = d > 0.0002 ? dx / d : 1;
        const nz = d > 0.0002 ? dz / d : 0;
        pos.x = cyl.x + nx * minDist;
        pos.z = cyl.z + nz * minDist;
      }
    }

    for (const s of SOLIDS) {
      if (headY < s.y0 || feetY > s.y1) continue;
      const dx = pos.x - s.cx, dz = pos.z - s.cz;
      if (dx * dx + dz * dz > (s.r + radius) * (s.r + radius)) continue;

      // world -> box local
      const lx = dx * s.cos - dz * s.sin;
      const lz = dx * s.sin + dz * s.cos;
      const qx = clamp(lx, -s.hw, s.hw);
      const qz = clamp(lz, -s.hd, s.hd);
      let ex = lx - qx, ez = lz - qz;
      const d2 = ex * ex + ez * ez;
      if (d2 >= radius * radius) continue;

      let plx = 0, plz = 0;
      if (d2 > 1e-8) {
        const d = Math.sqrt(d2);
        const push = radius - d;
        plx = (ex / d) * push;
        plz = (ez / d) * push;
      } else {
        // centre is inside the box: exit through the nearest face
        const penX = s.hw - Math.abs(lx);
        const penZ = s.hd - Math.abs(lz);
        if (penX < penZ) plx = (lx >= 0 ? 1 : -1) * (penX + radius);
        else plz = (lz >= 0 ? 1 : -1) * (penZ + radius);
      }
      // box local -> world
      pos.x += plx * s.cos + plz * s.sin;
      pos.z += -plx * s.sin + plz * s.cos;
    }
  }

  function rayBox(ox, oy, oz, dx, dy, dz, s, maxT) {
    const rx = ox - s.cx, rz = oz - s.cz;
    const lox = rx * s.cos - rz * s.sin;
    const loz = rx * s.sin + rz * s.cos;
    const loy = oy;
    const ldx = dx * s.cos - dz * s.sin;
    const ldz = dx * s.sin + dz * s.cos;

    let tmin = 0.01, tmax = maxT;
    const axes = [
      [lox, ldx, -s.hw, s.hw],
      [loy, dy, s.y0, s.y1],
      [loz, ldz, -s.hd, s.hd]
    ];
    for (let i = 0; i < 3; i++) {
      const [o, d, lo, hi] = axes[i];
      if (Math.abs(d) < 1e-8) {
        if (o < lo || o > hi) return null;
      } else {
        let t1 = (lo - o) / d;
        let t2 = (hi - o) / d;
        if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
        if (t1 > tmin) tmin = t1;
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return null;
      }
    }
    return tmin;
  }

  function rayCylinder(ox, oy, oz, dx, dy, dz, cyl, maxT) {
    const rx = ox - cyl.x, rz = oz - cyl.z;
    const a = dx * dx + dz * dz;
    if (a < 1e-8) return null;
    const b = rx * dx + rz * dz;
    const c = rx * rx + rz * rz - cyl.r * cyl.r;
    const disc = b * b - a * c;
    if (disc < 0) return null;
    const t = (-b - Math.sqrt(disc)) / a;
    if (t <= 0.01 || t >= maxT) return null;
    const y = oy + dy * t;
    return y >= cyl.y0 && y <= cyl.y1 ? t : null;
  }

  function raySolids(origin, dir, maxT) {
    let best = null;
    const ox = origin.x, oy = origin.y, oz = origin.z;
    const dx = dir.x, dy = dir.y, dz = dir.z;
    for (const s of SOLIDS) {
      const t = rayBox(ox, oy, oz, dx, dy, dz, s, best === null ? maxT : best);
      if (t !== null && (best === null || t < best)) best = t;
    }
    for (const cyl of CYLINDERS) {
      const t = rayCylinder(ox, oy, oz, dx, dy, dz, cyl, best === null ? maxT : best);
      if (t !== null && (best === null || t < best)) best = t;
    }
    return best;
  }

  /* ---- bunkers: 5 concrete hides with crates ---- */
  {
    const concrete = new THREE.MeshStandardMaterial({ color: 0x6a7076, roughness: 0.92 });
    const concreteDark = new THREE.MeshStandardMaterial({ color: 0x4c5157, roughness: 0.95 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x7a5a38, roughness: 0.9 });

    const box = (w, h, d, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.castShadow = true;
      m.receiveShadow = true;
      return m;
    };

    for (const b of BUNKERS) {
      const base = terrainHeight(b.x, b.z);
      const grp = new THREE.Group();
      grp.position.set(b.x, base - 0.15, b.z);
      grp.rotation.y = b.rot;

      const floor = box(9, 0.3, 7, concreteDark);
      floor.position.y = 0.15;
      const back = box(9, 3.4, 0.4, concrete);
      back.position.set(0, 1.85, -3.3);
      const left = box(0.4, 3.4, 7, concrete);
      left.position.set(-4.3, 1.85, 0);
      const right = box(0.4, 3.4, 7, concrete);
      right.position.set(4.3, 1.85, 0);
      const frontL = box(3.2, 3.4, 0.4, concrete);
      frontL.position.set(-2.9, 1.85, 3.3);
      const frontR = box(3.2, 3.4, 0.4, concrete);
      frontR.position.set(2.9, 1.85, 3.3);
      const roof = box(9.6, 0.45, 7.6, concreteDark);
      roof.position.y = 3.75;
      grp.add(floor, back, left, right, frontL, frontR, roof);

      for (const [m, w, h, d] of [
        [back, 9, 3.4, 0.4],
        [left, 0.4, 3.4, 7],
        [right, 0.4, 3.4, 7],
        [frontL, 3.2, 3.4, 0.4],
        [frontR, 3.2, 3.4, 0.4],
        [roof, 9.6, 0.45, 7.6]
      ]) {
        addBunkerPart(b, base, m, w, h, d);
      }

      // crates inside (solid cover too)
      for (let i = 0; i < 3; i++) {
        const c = box(1.2, 1.2, 1.2, wood);
        c.position.set(-2.2 + i * 2.1, 0.9, i % 2 === 0 ? -1.4 : 0.9);
        c.rotation.y = worldRand() * Math.PI;
        grp.add(c);
        addBunkerPart(b, base, c, 1.2, 1.2, 1.2, c.rotation.y);
      }
      scene.add(grp);
    }
  }

  /* ---- central comms tower + blinking beacon ---- */
  const beacon = (() => {
    const grp = new THREE.Group();
    const padH = terrainHeight(0, 0);
    grp.position.set(0, padH, 0);

    const mastMat = new THREE.MeshStandardMaterial({ color: 0x8b949c, roughness: 0.6, metalness: 0.7 });
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.4, 36, 8), mastMat);
    mast.position.y = 18;
    mast.castShadow = true;
    grp.add(mast);
    CYLINDERS.push({ x: 0, z: 0, r: 1.4, y0: padH, y1: padH + 36 });

    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.6 - i * 0.25, 0.12, 6, 16), mastMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 6 + i * 8;
      grp.add(ring);
    }

    const dish = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide })
    );
    dish.position.set(1.8, 26, 0);
    dish.rotation.z = -0.7;
    grp.add(dish);

    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xff2244, emissive: 0xff2244, emissiveIntensity: 2
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), bulbMat);
    bulb.position.y = 36.6;
    grp.add(bulb);

    const light = new THREE.PointLight(0xff2244, 0, 60, 2);
    light.position.y = 36.6;
    grp.add(light);

    scene.add(grp);
    return { bulbMat, light };
  })();

  /* ============================================================ WEAPON ==== */
  const weaponRig = new THREE.Group();
  camera.add(weaponRig);

  const gunMat = new THREE.MeshStandardMaterial({ color: 0x323b44, roughness: 0.48, metalness: 0.6 });
  const gunMatDark = new THREE.MeshStandardMaterial({ color: 0x1d242b, roughness: 0.65, metalness: 0.4 });
  // short-range camera fill keeps the viewmodel readable without lighting the landscape
  const viewFill = new THREE.PointLight(0xcfe4ee, 0.65, 3.2, 2);
  viewFill.position.set(-0.35, 0.35, 0.15);
  camera.add(viewFill);
  const gunMatAccent = new THREE.MeshStandardMaterial({
    color: 0x00ff9c, emissive: 0x00ff9c, emissiveIntensity: 0.55, roughness: 0.4
  });

  {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.14, 0.62), gunMat);
    body.position.set(0, 0, -0.1);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.42), gunMatDark);
    barrel.position.set(0, 0.03, -0.55);
    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.18, 0.1), gunMatDark);
    mag.position.set(0, -0.15, -0.05);
    mag.rotation.x = 0.18;
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.24), gunMat);
    stock.position.set(0, -0.02, 0.32);
    const scope = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.2), gunMatDark);
    scope.position.set(0, 0.11, -0.12);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 0.3), gunMatAccent);
    strip.position.set(0.05, 0.05, -0.2);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.09), gunMatDark);
    grip.position.set(0, -0.12, 0.12);
    grip.rotation.x = -0.3;
    weaponRig.add(body, barrel, mag, stock, scope, strip, grip);
  }

  const HIP_POS = new THREE.Vector3(0.3, -0.26, -0.52);
  const ADS_POS = new THREE.Vector3(0, -0.132, -0.42);
  weaponRig.position.copy(HIP_POS);

  /* muzzle flash */
  const muzzleFlash = new THREE.Group();
  {
    const spr = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22, 0.22),
      new THREE.MeshBasicMaterial({
        color: 0xffe9a8, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    const spr2 = spr.clone();
    spr2.rotation.z = Math.PI / 4;
    muzzleFlash.add(spr, spr2);
    muzzleFlash.position.set(0, 0.03, -0.78);
    muzzleFlash.visible = false;
    weaponRig.add(muzzleFlash);
  }
  const muzzleLight = new THREE.PointLight(0xffd27a, 0, 14, 2);
  muzzleLight.position.set(0.3, -0.2, -1);
  camera.add(muzzleLight);

  /* ------------------------------------------------------- tracer pool ---- */
  const TRACER_COUNT = 24;
  const tracers = [];
  {
    const mat = new THREE.LineBasicMaterial({
      color: 0xffe9a8, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false, fog: false
    });
    for (let i = 0; i < TRACER_COUNT; i++) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(6), 3));
      const line = new THREE.Line(geo, mat.clone());
      line.visible = false;
      line.frustumCulled = false;
      scene.add(line);
      tracers.push({ line, life: 0 });
    }
  }
  function spawnTracer(from, to) {
    const t = tracers.find((x) => x.life <= 0) || tracers[0];
    const attr = t.line.geometry.attributes.position;
    attr.setXYZ(0, from.x, from.y, from.z);
    attr.setXYZ(1, to.x, to.y, to.z);
    attr.needsUpdate = true;
    t.line.geometry.computeBoundingSphere();
    t.line.visible = true;
    t.life = 0.07;
  }
  function updateTracers(dt) {
    for (const t of tracers) {
      if (t.life > 0) {
        t.life -= dt;
        t.line.material.opacity = clamp(t.life / 0.07, 0, 1) * 0.9;
        if (t.life <= 0) t.line.visible = false;
      }
    }
  }

  /* ---------------------------------------------------- particle pool ----- */
  const PARTICLES = 90;
  const particles = [];
  {
    const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    for (let i = 0; i < PARTICLES; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff9a4d, transparent: true, opacity: 1,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      });
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      scene.add(m);
      particles.push({ mesh: m, vel: new THREE.Vector3(), life: 0, maxLife: 1 });
    }
  }
  function burstParticles(pos, count, color, power = 6) {
    let spawned = 0;
    for (const p of particles) {
      if (spawned >= count) break;
      if (p.life > 0) continue;
      p.mesh.visible = true;
      p.mesh.position.copy(pos);
      p.mesh.material.color.set(color);
      p.mesh.scale.setScalar(rand(0.6, 1.6));
      p.vel.set(rand(-1, 1), rand(0.2, 1.4), rand(-1, 1)).normalize().multiplyScalar(rand(2, power));
      p.maxLife = p.life = rand(0.35, 0.85);
      spawned++;
    }
  }
  function updateParticles(dt) {
    for (const p of particles) {
      if (p.life <= 0) continue;
      p.life -= dt;
      if (p.life <= 0) { p.mesh.visible = false; continue; }
      p.vel.y -= 12 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      const k = p.life / p.maxLife;
      p.mesh.material.opacity = k;
      p.mesh.scale.setScalar(0.4 + k);
      p.mesh.rotation.x += dt * 6;
      p.mesh.rotation.y += dt * 5;
    }
  }

  /* ============================================================ ENEMIES ==== */
  const enemyProjPool = [];
  {
    const geo = new THREE.SphereGeometry(0.17, 8, 6);
    for (let i = 0; i < 40; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xff7a59, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false, fog: false
      });
      const m = new THREE.Mesh(geo, mat);
      m.visible = false;
      scene.add(m);
      enemyProjPool.push({ mesh: m, vel: new THREE.Vector3(), life: 0 });
    }
  }
  function fireEnemyProjectile(from, dir, speed = 26) {
    const p = enemyProjPool.find((x) => x.life <= 0);
    if (!p) return;
    p.mesh.visible = true;
    p.mesh.position.copy(from);
    p.vel.copy(dir).multiplyScalar(speed);
    p.life = 3.2;
  }
  const projPrev = new THREE.Vector3();
  const projStep = new THREE.Vector3();

  function updateEnemyProjectiles(dt) {
    const eye = playerEye();
    for (const p of enemyProjPool) {
      if (p.life <= 0) continue;
      p.life -= dt;
      projPrev.copy(p.mesh.position);
      p.mesh.position.addScaledVector(p.vel, dt);
      const pos = p.mesh.position;

      // concrete / mast cover stops enemy bolts (segment test, no tunnelling)
      projStep.subVectors(pos, projPrev);
      const stepLen = projStep.length();
      if (stepLen > 1e-6) {
        projStep.multiplyScalar(1 / stepLen);
        const tCover = raySolids(projPrev, projStep, stepLen + 0.15);
        if (tCover !== null) {
          pos.copy(projPrev).addScaledVector(projStep, tCover);
          burstParticles(pos, 4, 0xff7a59, 3);
          p.life = 0; p.mesh.visible = false; continue;
        }
      }

      // terrain hit
      if (pos.y < terrainHeight(pos.x, pos.z) + 0.1) {
        burstParticles(pos, 4, 0xff7a59, 3);
        p.life = 0; p.mesh.visible = false; continue;
      }
      // player hit
      if (pos.distanceTo(eye) < 0.85) {
        damagePlayer(9);
        burstParticles(pos, 5, 0xff7a59, 4);
        p.life = 0; p.mesh.visible = false; continue;
      }
      if (p.life <= 0) p.mesh.visible = false;
    }
  }

  /* ---- drone factory ---- */
  const enemies = [];

  /* shared geometries — disposed never (module lifetime), materials per-drone */
  const DRONE_GEO = {
    body: new THREE.OctahedronGeometry(0.95, 0),
    eye: new THREE.SphereGeometry(0.22, 10, 8),
    arm: new THREE.BoxGeometry(0.16, 0.1, 1.15),
    rotor: new THREE.CylinderGeometry(0.55, 0.55, 0.05, 10)
  };

  function createDrone(wave) {
    const grp = new THREE.Group();
    const dark = new THREE.MeshStandardMaterial({
      color: 0x2a3138, roughness: 0.45, metalness: 0.7,
      emissive: 0x000000, emissiveIntensity: 0
    });
    const accent = new THREE.MeshStandardMaterial({
      color: 0xff3355, emissive: 0xff3355, emissiveIntensity: 1.6, roughness: 0.4
    });

    const body = new THREE.Mesh(DRONE_GEO.body, dark);
    body.scale.set(1.25, 0.55, 1.25);
    body.castShadow = true;
    grp.add(body);

    const eye = new THREE.Mesh(DRONE_GEO.eye, accent);
    eye.position.set(0, 0, 0.85);
    grp.add(eye);

    const rotors = [];
    const rotorMat = new THREE.MeshStandardMaterial({
      color: 0x8fa0ad, roughness: 0.4, metalness: 0.6, transparent: true, opacity: 0.85
    });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const arm = new THREE.Mesh(DRONE_GEO.arm, dark);
      arm.position.set(Math.cos(a) * 0.7, 0.1, Math.sin(a) * 0.7);
      arm.rotation.y = -a;
      grp.add(arm);
      const rotor = new THREE.Mesh(DRONE_GEO.rotor, rotorMat);
      rotor.position.set(Math.cos(a) * 1.25, 0.16, Math.sin(a) * 1.25);
      grp.add(rotor);
      rotors.push(rotor);
    }

    // pick a spawn ring around the player
    const p = player.pos;
    let x = 0, z = 0, tries = 0;
    do {
      const ang = rand(Math.PI * 2);
      const dist = rand(55, 95);
      x = clamp(p.x + Math.cos(ang) * dist, -HALF_WORLD + 10, HALF_WORLD - 10);
      z = clamp(p.z + Math.sin(ang) * dist, -HALF_WORLD + 10, HALF_WORLD - 10);
      tries++;
    } while ((terrainHeight(x, z) < WATER_LEVEL + 1.5 || Math.hypot(x - p.x, z - p.z) < 40) && tries < 24);

    const h = Math.max(terrainHeight(x, z), WATER_LEVEL) + rand(7, 13);
    grp.position.set(x, h, z);
    scene.add(grp);

    const speed = Math.min(4 + wave * 0.4, 9.5);
    const drone = {
      grp, body, eye, rotors, dark, accent, rotorMat,
      hp: 100,
      speed,
      phase: rand(Math.PI * 2),
      strafeDir: worldRand() > 0.5 ? 1 : -1,
      shootTimer: rand(0.8, 2),
      contactTimer: 0,
      flashTimer: 0,
      hoverBase: h,
      dead: false
    };
    enemies.push(drone);
    return drone;
  }

  function killDrone(d, headshot) {
    d.dead = true;
    burstParticles(d.grp.position, 16, headshot ? 0x00e0ff : 0xff9a4d, 8);
    scene.remove(d.grp);
    d.dark.dispose();
    d.accent.dispose();
    d.rotorMat.dispose();

    const idx = enemies.indexOf(d);
    if (idx >= 0) enemies.splice(idx, 1);

    const pts = headshot ? 150 : 100;
    state.score += pts;
    state.kills++;
    AudioSys.kill();
    showHitmarker(true);
    gameToast(headshot ? `HEADSHOT +${pts}` : `DRONE DOWN +${pts}`);

    // drops
    const roll = Math.random();
    if (roll < 0.26 && state.health < 85) spawnDrop(d.grp.position, "health");
    else if (roll < 0.6) spawnDrop(d.grp.position, "ammo");

    updateHud();
  }

  function damageDrone(d, dmg, headshot) {
    if (d.dead) return;
    d.hp -= dmg;
    d.flashTimer = 0.09;
    d.dark.emissive.set(0xffffff);
    d.dark.emissiveIntensity = 0.85;
    if (d.hp <= 0) killDrone(d, headshot);
  }

  function updateEnemies(dt, t) {
    const p = player.pos;
    let nearest = Infinity;

    for (const d of enemies) {
      if (d.dead) continue;
      // rotor spin
      for (const r of d.rotors) r.rotation.y += dt * 30;

      // hit flash decay
      if (d.flashTimer > 0) {
        d.flashTimer -= dt;
        if (d.flashTimer <= 0) {
          d.dark.emissive.set(0x000000);
          d.dark.emissiveIntensity = 0;
        }
      }

      const pos = d.grp.position;
      const toPlayer = new THREE.Vector3(p.x - pos.x, 0, p.z - pos.z);
      const dist = toPlayer.length();
      nearest = Math.min(nearest, dist);
      toPlayer.normalize();

      // bob
      const targetY = Math.max(terrainHeight(pos.x, pos.z), WATER_LEVEL) +
        7 + Math.sin(t * 2.2 + d.phase) * 1.4;
      pos.y = lerp(pos.y, targetY, 1 - Math.pow(0.001, dt));

      const preferred = 22;
      if (dist > preferred + 6) {
        // close in
        pos.addScaledVector(toPlayer, d.speed * dt);
      } else if (dist < preferred - 8) {
        // back off
        pos.addScaledVector(toPlayer, -d.speed * 0.7 * dt);
      } else {
        // strafe orbit
        const side = new THREE.Vector3(-toPlayer.z, 0, toPlayer.x).multiplyScalar(d.strafeDir);
        pos.addScaledVector(side, d.speed * 0.75 * dt);
        if (Math.random() < 0.008) d.strafeDir *= -1;
      }

      // face the player
      d.grp.lookAt(p.x, pos.y, p.z);

      // firing
      d.shootTimer -= dt;
      if (d.shootTimer <= 0 && dist < 60) {
        d.shootTimer = Math.max(0.7, 1.9 - state.wave * 0.08) * rand(0.8, 1.3);
        const from = pos.clone();
        const eyeTarget = playerEye();
        const dir = eyeTarget.sub(from).normalize();
        // slight inaccuracy
        dir.x += rand(-0.045, 0.045);
        dir.y += rand(-0.03, 0.03);
        dir.normalize();
        fireEnemyProjectile(from, dir);
        AudioSys.enemyShot();
      }

      // contact damage
      d.contactTimer -= dt;
      if (dist < 3 && d.contactTimer <= 0) {
        d.contactTimer = 0.9;
        damagePlayer(14);
      }
    }

    // shared hum volume by nearest drone
    AudioSys.setHum(nearest < 70 ? clamp(1 - nearest / 70, 0, 1) * 0.05 : 0);
  }

  /* ============================================================= DROPS ===== */
  const drops = [];
  function spawnDrop(pos, kind) {
    const mat = new THREE.MeshStandardMaterial({
      color: kind === "health" ? 0x00ff9c : 0xf59e0b,
      emissive: kind === "health" ? 0x00ff9c : 0xf59e0b,
      emissiveIntensity: 0.9, roughness: 0.4
    });
    const geo = kind === "health"
      ? new THREE.BoxGeometry(0.7, 0.7, 0.7)
      : new THREE.BoxGeometry(0.55, 0.85, 0.55);
    const m = new THREE.Mesh(geo, mat);
    const h = terrainHeight(pos.x, pos.z);
    m.position.set(pos.x, Math.max(h, WATER_LEVEL) + 1.1, pos.z);
    m.castShadow = true;
    scene.add(m);
    drops.push({ mesh: m, kind, life: 25, phase: rand(Math.PI * 2), mat, geo });
  }
  function updateDrops(dt, t) {
    const p = player.pos;
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.life -= dt;
      d.mesh.rotation.y += dt * 2.4;
      d.mesh.position.y += Math.sin(t * 3 + d.phase) * 0.004;
      const dist = Math.hypot(p.x - d.mesh.position.x, p.z - d.mesh.position.z);
      // player.pos.y is already eye height; drop hovers ~1.1m above ground
      if (dist < 1.9 && Math.abs(player.pos.y - d.mesh.position.y) < 2.4) {
        if (d.kind === "health") {
          state.health = Math.min(100, state.health + 30);
          gameToast("✚ HEALTH +30");
        } else {
          mag = MAG_SIZE;
          reloading = false;
          reloadTimer = 0;
          weaponRig.rotation.x = 0;
          elReloadHint.hidden = true;
          gameToast("▣ MAG REFILLED · 30 READY");
        }
        AudioSys.pickup();
        updateHud();
        scene.remove(d.mesh);
        d.mat.dispose(); d.geo.dispose();
        drops.splice(i, 1);
        continue;
      }
      if (d.life <= 0) {
        scene.remove(d.mesh);
        d.mat.dispose(); d.geo.dispose();
        drops.splice(i, 1);
      }
    }
  }

  /* ============================================================ PLAYER ===== */
  const MAG_SIZE = 30;
  const player = {
    pos: new THREE.Vector3(SPAWN_POS.x, terrainHeight(SPAWN_POS.x, SPAWN_POS.z) + 1.7, SPAWN_POS.z),
    vel: new THREE.Vector3(),
    yaw: 0,                // face the tower (origin) from spawn
    pitch: 0,
    grounded: true,
    health: 100
  };

  function playerEye() {
    return player.pos.clone();
  }

  /* input state */
  const keys = Object.create(null);
  let mouseFire = false;   // LMB while pointer-locked
  let keyFire = false;     // F (primary fire input in drag-look fallback)
  let buttonFire = false;  // on-screen FIRE control in drag-look fallback
  let aiming = false;
  let lockAcquired = false;
  let dragLooking = false;
  let dragAiming = false;
  let lockTimer = null;

  function isFiring() {
    return mouseFire || keyFire || buttonFire;
  }

  function clearInput() {
    for (const k of Object.keys(keys)) keys[k] = false;
    mouseFire = keyFire = buttonFire = false;
    aiming = false;
    dragAiming = false;
    if (btnFallbackFire) btnFallbackFire.classList.remove("is-firing");
  }

  function updateFallbackUi() {
    const fallbackActive = state.mode === "playing" && dragLooking && document.pointerLockElement !== canvas;
    if (btnFallbackFire) btnFallbackFire.hidden = !fallbackActive;
    if (pointerToast) pointerToast.hidden = !fallbackActive;
    if (!fallbackActive) buttonFire = false;
  }

  /* weapon state */
  let mag = MAG_SIZE;
  let reloading = false;
  let reloadTimer = 0;
  let shotCooldown = 0;
  let recoilPitch = 0;
  let recoilYaw = 0;
  let spreadHeat = 0;      // grows per shot, drives crosshair + cone
  let bobPhase = 0;
  let muzzleTimer = 0;

  function resetWeapon() {
    mag = MAG_SIZE;
    reloading = false;
    reloadTimer = 0;
    shotCooldown = 0;
    recoilPitch = recoilYaw = 0;
    spreadHeat = 0;
    muzzleTimer = 0;
    weaponRig.position.copy(HIP_POS);
    weaponRig.rotation.set(0, 0, 0);
  }

  function startReload() {
    if (reloading || mag === MAG_SIZE) return;
    reloading = true;
    reloadTimer = 1.6;
    AudioSys.reload();
    elReloadHint.hidden = true;
    updateHud();
  }

  function tryFire(dt) {
    shotCooldown -= dt;
    if (!isFiring() || reloading || shotCooldown > 0) return;
    if (mag <= 0) {
      startReload();
      return;
    }
    shotCooldown = 0.096; // ~620 rpm
    mag--;
    state.shots++;
    AudioSys.shot();

    // recoil + spread
    recoilPitch += aiming ? 0.011 : 0.018;
    recoilYaw += rand(-0.006, 0.006);
    spreadHeat = Math.min(spreadHeat + 1, 8);

    // muzzle feedback
    muzzleTimer = 0.05;
    muzzleFlash.visible = true;
    muzzleFlash.rotation.z = rand(Math.PI * 2);
    muzzleLight.intensity = 3.2;

    // viewmodel kick (relative to current hip/ADS pose)
    weaponRig.position.z = (aiming && !reloading ? ADS_POS.z : HIP_POS.z) + 0.06;

    /* hitscan ------------------------------------------------------------- */
    const origin = camera.getWorldPosition(new THREE.Vector3());
    const dir = camera.getWorldDirection(new THREE.Vector3());
    const baseSpread = (aiming ? 0.004 : 0.011) + spreadHeat * (aiming ? 0.0012 : 0.0022);
    dir.x += rand(-baseSpread, baseSpread);
    dir.y += rand(-baseSpread, baseSpread);
    dir.normalize();

    let impact = 220;
    let hitKind = "none"; // none | drone | solid | terrain
    let hitDrone = null;
    let hitHead = false;

    // enemy hitboxes: hull (r 1.15 @ +0.1) + protruding front sensor eye (r 0.58).
    // Drones face the player, so precision hits on the glowing red core reach the
    // sensor before the hull -> one-shot weak point (body hits deal 40).
    for (const d of enemies) {
      const c = d.grp.position;
      d.grp.updateWorldMatrix(true, false);
      const bodyC = new THREE.Vector3(c.x, c.y + 0.1, c.z);
      const headC = d.eye.getWorldPosition(new THREE.Vector3());
      const th = raySphere(origin, dir, headC, 0.58);
      const tb = raySphere(origin, dir, bodyC, 1.15);
      if (th !== null && th < impact) { impact = th; hitKind = "drone"; hitDrone = d; hitHead = true; }
      if (tb !== null && tb < impact) { impact = tb; hitKind = "drone"; hitDrone = d; hitHead = false; }
    }

    // nearest occluder wins: concrete/mast cover and terrain both stop rounds
    const tSolid = raySolids(origin, dir, impact + 0.001);
    if (tSolid !== null && tSolid < impact - 0.001) {
      impact = tSolid;
      hitKind = "solid";
    }
    const tTerrain = marchTerrain(origin, dir, impact + 0.001);
    if (tTerrain !== null && tTerrain < impact - 0.001) {
      impact = tTerrain;
      hitKind = "terrain";
    }

    const end = origin.clone().addScaledVector(dir, impact);
    spawnTracer(origin.clone().addScaledVector(dir, 1.2), end);

    if (hitKind === "drone" && hitDrone) {
      state.hits++;
      damageDrone(hitDrone, hitHead ? 999 : 40, hitHead);
      AudioSys.hit();
      if (!hitDrone.dead) showHitmarker(false);
      burstParticles(end, 4, hitHead ? 0x00e0ff : 0xffd27a, 3);
    } else if (hitKind === "solid") {
      burstParticles(end, 5, 0xb8c4cc, 3);
      AudioSys.hit();
    } else if (hitKind === "terrain") {
      burstParticles(end, 5, 0xc9c2a8, 3);
      AudioSys.hit();
    }

    updateHud();
  }

  function raySphere(o, d, c, r) {
    const oc = o.clone().sub(c);
    const b = oc.dot(d);
    const cc = oc.dot(oc) - r * r;
    const disc = b * b - cc;
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc);
    return t > 0 ? t : null;
  }

  function marchTerrain(origin, dir, maxT) {
    let t = 0.4;
    let prevT = 0;
    while (t < maxT) {
      const px = origin.x + dir.x * t;
      const py = origin.y + dir.y * t;
      const pz = origin.z + dir.z * t;
      const diff = py - terrainHeight(px, pz);
      if (diff <= 0) {
        // binary refine between the last above-ground sample and this one
        let lo = prevT, hi = t;
        for (let i = 0; i < 8; i++) {
          const mid = (lo + hi) / 2;
          const mx = origin.x + dir.x * mid;
          const my = origin.y + dir.y * mid;
          const mz = origin.z + dir.z * mid;
          if (my - terrainHeight(mx, mz) <= 0) hi = mid; else lo = mid;
        }
        return hi;
      }
      prevT = t;
      t += Math.max(0.3, Math.min(diff * 0.6, 3));
    }
    return null;
  }

  function damagePlayer(amount) {
    if (state.mode !== "playing") return;
    state.health -= amount;
    AudioSys.hurt();
    elVignette.classList.add("is-flash");
    setTimeout(() => elVignette.classList.remove("is-flash"), 140);
    updateHud();
    if (state.health <= 0) {
      state.health = 0;
      gameOver();
    }
  }

  function updatePlayer(dt, t) {
    /* --- look --- */
    camera.rotation.y = player.yaw + recoilYaw;
    camera.rotation.x = clamp(player.pitch + recoilPitch, -1.45, 1.45);
    recoilPitch = lerp(recoilPitch, 0, 1 - Math.pow(0.0005, dt));
    recoilYaw = lerp(recoilYaw, 0, 1 - Math.pow(0.0005, dt));

    /* --- move --- */
    // facing -Z at yaw 0: forward = (-sin, 0, -cos), right = (cos, 0, -sin)
    const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
    const right = new THREE.Vector3(-forward.z, 0, forward.x);
    const wish = new THREE.Vector3();
    if (keys.KeyW || keys.ArrowUp) wish.add(forward);
    if (keys.KeyS || keys.ArrowDown) wish.sub(forward);
    if (keys.KeyD || keys.ArrowRight) wish.add(right);
    if (keys.KeyA || keys.ArrowLeft) wish.sub(right);

    const inWater = terrainHeight(player.pos.x, player.pos.z) < WATER_LEVEL - 0.2;
    const sprinting = (keys.ShiftLeft || keys.ShiftRight) && !aiming && wish.lengthSq() > 0;
    const speed = (sprinting ? 9.5 : aiming ? 4.2 : 6.4) * (inWater ? 0.55 : 1);

    if (wish.lengthSq() > 0) wish.normalize().multiplyScalar(speed);

    // horizontal accel
    const accel = player.grounded ? 14 : 4;
    player.vel.x = lerp(player.vel.x, wish.x, 1 - Math.pow(0.001, dt * accel / 14));
    player.vel.z = lerp(player.vel.z, wish.z, 1 - Math.pow(0.001, dt * accel / 14));

    // gravity + jump
    player.vel.y -= 22 * dt;
    if (keys.Space && player.grounded) {
      player.vel.y = 7.6;
      player.grounded = false;
    }

    player.pos.addScaledVector(player.vel, dt);

    // world bounds
    player.pos.x = clamp(player.pos.x, -HALF_WORLD + 4, HALF_WORLD - 4);
    player.pos.z = clamp(player.pos.z, -HALF_WORLD + 4, HALF_WORLD - 4);

    // ground
    const gh = terrainHeight(player.pos.x, player.pos.z);
    const floorY = Math.max(gh, inWater ? WATER_LEVEL - 1.2 : gh) + 1.7;
    if (player.pos.y <= floorY) {
      player.pos.y = floorY;
      player.vel.y = Math.max(0, player.vel.y);
      player.grounded = true;
    } else {
      player.grounded = false;
    }

    // solid cover: bunker walls/crates + comms mast
    resolvePlayerCollisions(player.pos);

    // eye height + head bob
    let eyeY = player.pos.y;
    const moving = wish.lengthSq() > 0.1 && player.grounded;
    if (moving && !reduceMotion) {
      bobPhase += dt * (sprinting ? 13 : 9.5);
      eyeY += Math.sin(bobPhase) * 0.05;
    } else {
      bobPhase = lerp(bobPhase, 0, dt * 6);
    }
    if (inWater) eyeY = Math.max(eyeY, WATER_LEVEL + 1.45);

    camera.position.set(player.pos.x, eyeY, player.pos.z);

    /* --- weapon --- */
    tryFire(dt);

    let reloadDip = 0;
    if (reloading) {
      reloadTimer -= dt;
      if (reloadTimer <= 0) {
        reloading = false;
        reloadTimer = 0;
        mag = MAG_SIZE;
        updateHud();
      } else {
        reloadDip = Math.sin((1 - reloadTimer / 1.6) * Math.PI);
      }
    }

    // aim / hip lerp first, then apply reload dip so ADS doesn't cancel it
    const target = aiming && !reloading ? ADS_POS : HIP_POS;
    weaponRig.position.x = lerp(weaponRig.position.x, target.x, 1 - Math.pow(0.0001, dt));
    weaponRig.position.y = lerp(weaponRig.position.y, target.y, 1 - Math.pow(0.0001, dt)) - reloadDip * 0.16;
    weaponRig.position.z = lerp(weaponRig.position.z, target.z, 1 - Math.pow(0.00005, dt));
    weaponRig.rotation.x = reloadDip * 0.7;

    // subtle sway
    if (!reduceMotion) {
      weaponRig.rotation.z = lerp(weaponRig.rotation.z, -player.vel.x * 0.004 + Math.sin(t * 1.7) * 0.008, dt * 6);
    } else {
      weaponRig.rotation.z = 0;
    }

    // FOV: 75 hip → 62 ADS (reload eases back to hip FOV)
    const adsActive = aiming && !reloading;
    const targetFov = adsActive ? 62 : 75;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = lerp(camera.fov, targetFov, 1 - Math.pow(0.001, dt));
      camera.updateProjectionMatrix();
    }

    // muzzle decay
    if (muzzleTimer > 0) {
      muzzleTimer -= dt;
      if (muzzleTimer <= 0) {
        muzzleFlash.visible = false;
        muzzleLight.intensity = 0;
      }
    }

    // spread heat decay + crosshair
    spreadHeat = Math.max(0, spreadHeat - dt * 6);
    const spreadPx = (adsActive ? 1.5 : 3.5) + spreadHeat * 1.4;
    elCrosshair.style.setProperty("--spread", spreadPx.toFixed(1) + "px");

    // auto reload hint
    elReloadHint.hidden = !(mag === 0 && !reloading);
  }

  /* ============================================================ WAVES ====== */
  const state = {
    mode: "menu",        // menu | playing | paused | dead
    score: 0,
    kills: 0,
    shots: 0,
    hits: 0,
    wave: 0,
    health: 100
  };

  let waveActive = false;
  let waveTotal = 0;
  let waveSpawned = 0;
  let spawnTimer = 0;
  let intermission = 0;

  function bestScore() {
    try { return parseInt(localStorage.getItem("ken_creations_best") || "0", 10) || 0; }
    catch (e) { return 0; }
  }
  function saveBest(v) {
    try { localStorage.setItem("ken_creations_best", String(v)); } catch (e) { /* private mode */ }
  }

  function startWave(n) {
    state.wave = n;
    waveTotal = Math.min(3 + n * 2, 18);
    waveSpawned = 0;
    spawnTimer = 0.4;
    waveActive = true;
    elWaveBanner.textContent = "WAVE " + n;
    elWaveBanner.classList.add("is-show");
    setTimeout(() => elWaveBanner.classList.remove("is-show"), 1700);
    AudioSys.wave();
    updateHud();
  }

  function updateWaves(dt) {
    if (waveActive) {
      if (waveSpawned < waveTotal && enemies.length < 7) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          spawnTimer = 0.7;
          createDrone(state.wave);
          waveSpawned++;
        }
      }
      if (waveSpawned >= waveTotal && enemies.length === 0) {
        waveActive = false;
        const bonus = state.wave * 25;
        state.score += bonus;
        gameToast(`WAVE ${state.wave} CLEARED +${bonus}`);
        intermission = 4;
        updateHud();
      }
    } else if (state.mode === "playing" && intermission > 0) {
      intermission -= dt;
      if (intermission <= 0) startWave(state.wave + 1);
    }
  }

  /* ============================================================ HUD ======= */
  function updateHud() {
    elScore.textContent = String(state.score);
    elWave.textContent = String(Math.max(1, state.wave));
    const acc = state.shots > 0 ? Math.round((state.hits / state.shots) * 100) : null;
    elAccuracy.textContent = acc === null ? "—" : acc + "%";

    const hp = clamp(state.health, 0, 100);
    elHealthNum.textContent = String(Math.ceil(hp));
    elHealthFill.style.transform = `scaleX(${hp / 100})`;
    elHealthFill.classList.toggle("is-low", hp <= 30);

    elAmmoCount.textContent = String(mag);
    elAmmoCount.classList.toggle("is-empty", mag === 0);
    elAmmoReserve.textContent = "∞";
    elAmmoLabel.textContent = reloading ? "RELOADING…" : "5.56 AUTO";
  }

  let hitmarkerTimer = null;
  function showHitmarker(kill) {
    elHitmarker.classList.toggle("is-kill", !!kill);
    elHitmarker.classList.add("is-hit");
    clearTimeout(hitmarkerTimer);
    hitmarkerTimer = setTimeout(() => elHitmarker.classList.remove("is-hit"), 130);
  }

  let toastTimer = null;
  function gameToast(msg) {
    elGameToast.textContent = msg;
    elGameToast.hidden = false;
    requestAnimationFrame(() => elGameToast.classList.add("is-show"));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      elGameToast.classList.remove("is-show");
      setTimeout(() => { elGameToast.hidden = true; }, 260);
    }, 1800);
  }

  /* ---------------------------------------------------------- minimap ----- */
  const MM_RANGE = 90; // metres shown from centre to edge
  function drawMinimap() {
    const w = elMinimap.width, h = elMinimap.height;
    const cx = w / 2, cy = h / 2, R = w / 2;
    mmCtx.clearRect(0, 0, w, h);

    // disc bg
    mmCtx.save();
    mmCtx.beginPath();
    mmCtx.arc(cx, cy, R, 0, Math.PI * 2);
    mmCtx.clip();
    mmCtx.fillStyle = "rgba(10, 14, 18, 0.72)";
    mmCtx.fillRect(0, 0, w, h);

    // range rings
    mmCtx.strokeStyle = "rgba(255,255,255,0.1)";
    mmCtx.lineWidth = 1;
    for (const r of [R * 0.33, R * 0.66, R - 1]) {
      mmCtx.beginPath();
      mmCtx.arc(cx, cy, r, 0, Math.PI * 2);
      mmCtx.stroke();
    }

    const yaw = player.yaw;
    // rotate so player forward = up
    function toMap(wx, wz) {
      const dx = wx - player.pos.x;
      const dz = wz - player.pos.z;
      // world forward = (-sin yaw, -cos yaw); world right = (cos yaw, -sin yaw)
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      const rx = -fz, rz = fx; // right vector
      const along = dx * fx + dz * fz;
      const side = dx * rx + dz * rz;
      return { x: cx + (side / MM_RANGE) * R, y: cy - (along / MM_RANGE) * R };
    }

    // heading tick at 12 o'clock + true North (world -Z) on the rim
    mmCtx.strokeStyle = "rgba(0, 255, 156, 0.7)";
    mmCtx.beginPath();
    mmCtx.moveTo(cx, cy - R + 2);
    mmCtx.lineTo(cx, cy - R + 8);
    mmCtx.stroke();
    const north = toMap(player.pos.x, player.pos.z - MM_RANGE);
    const nAng = Math.atan2(north.y - cy, north.x - cx);
    const nx = cx + Math.cos(nAng) * (R - 11);
    const ny = cy + Math.sin(nAng) * (R - 11);
    mmCtx.fillStyle = "rgba(148, 163, 184, 0.85)";
    mmCtx.font = "700 9px ui-monospace, Menlo, Consolas, monospace";
    mmCtx.textAlign = "center";
    mmCtx.textBaseline = "middle";
    mmCtx.fillText("N", nx, ny);

    // lake basin
    const lp = toMap(LAKE_POS.x, LAKE_POS.z);
    mmCtx.fillStyle = "rgba(23, 80, 90, 0.38)";
    mmCtx.strokeStyle = "rgba(0, 224, 255, 0.18)";
    mmCtx.beginPath();
    mmCtx.arc(lp.x, lp.y, (LAKE_POS.r * 0.7 / MM_RANGE) * R, 0, Math.PI * 2);
    mmCtx.fill();
    mmCtx.stroke();

    // bunker footprints (project actual rotated corners)
    mmCtx.strokeStyle = "rgba(148, 163, 184, 0.42)";
    for (const b of BUNKERS) {
      const corners = [[-4.5, -3.5], [4.5, -3.5], [4.5, 3.5], [-4.5, 3.5]];
      mmCtx.beginPath();
      corners.forEach(([lx, lz], i) => {
        const w = localToWorldXZ(b.x, b.z, b.rot, lx, lz);
        const p = toMap(w.x, w.z);
        if (i === 0) mmCtx.moveTo(p.x, p.y); else mmCtx.lineTo(p.x, p.y);
      });
      mmCtx.closePath();
      mmCtx.stroke();
    }

    // tower
    const tp = toMap(0, 0);
    mmCtx.fillStyle = "#00E0FF";
    mmCtx.beginPath();
    mmCtx.arc(tp.x, tp.y, 3.5, 0, Math.PI * 2);
    mmCtx.fill();

    function blip(wx, wz, color, r) {
      const p = toMap(wx, wz);
      let bx = p.x, by = p.y;
      const dist = Math.hypot(bx - cx, by - cy);
      const edge = R - r - 3;
      if (dist > edge) {
        bx = cx + ((bx - cx) / dist) * edge;
        by = cy + ((by - cy) / dist) * edge;
        mmCtx.globalAlpha = 0.45;
      }
      mmCtx.fillStyle = color;
      mmCtx.beginPath();
      mmCtx.arc(bx, by, r, 0, Math.PI * 2);
      mmCtx.fill();
      mmCtx.globalAlpha = 1;
    }

    // drops
    for (const d of drops) {
      blip(d.mesh.position.x, d.mesh.position.z, d.kind === "health" ? "#00FF9C" : "#F59E0B", 3);
    }

    // enemies
    for (const d of enemies) {
      blip(d.grp.position.x, d.grp.position.z, "#FF5C7A", 3.8);
    }

    // player arrow (up = facing)
    mmCtx.fillStyle = "#00FF9C";
    mmCtx.beginPath();
    mmCtx.moveTo(cx, cy - 7);
    mmCtx.lineTo(cx + 5, cy + 5);
    mmCtx.lineTo(cx, cy + 2.5);
    mmCtx.lineTo(cx - 5, cy + 5);
    mmCtx.closePath();
    mmCtx.fill();

    mmCtx.restore();
  }

  /* ========================================================== FLOW / UI === */
  function show(el) { el.hidden = false; }
  function hide(el) { el.hidden = true; }

  function enterDragFallback() {
    if (state.mode !== "playing") return;
    dragLooking = true;
    updateFallbackUi();
  }

  function requestLock() {
    clearTimeout(lockTimer);
    if (!canvas.requestPointerLock) {
      enterDragFallback();
      return;
    }
    try {
      const p = canvas.requestPointerLock();
      if (p && typeof p.catch === "function") p.catch(enterDragFallback);
    } catch (e) {
      enterDragFallback();
      return;
    }
    // if lock never engages (e.g. sandboxed iframe), enable drag-look + FIRE control
    lockTimer = setTimeout(() => {
      if (state.mode === "playing" && document.pointerLockElement !== canvas) {
        enterDragFallback();
      }
    }, 450);
  }

  function resetWorldState() {
    clearInput();
    clearTimeout(lockTimer);
    dragLooking = false;

    // clear enemies
    for (const d of enemies.slice()) {
      scene.remove(d.grp);
      d.dark.dispose();
      d.accent.dispose();
      d.rotorMat.dispose();
    }
    enemies.length = 0;
    // clear projectiles + tracers
    for (const p of enemyProjPool) { p.life = 0; p.mesh.visible = false; }
    for (const t of tracers) { t.life = 0; t.line.visible = false; }
    // clear drops
    for (const d of drops) { scene.remove(d.mesh); d.mat.dispose(); d.geo.dispose(); }
    drops.length = 0;
    // clear particles
    for (const p of particles) { p.life = 0; p.mesh.visible = false; }

    state.score = 0;
    state.kills = 0;
    state.shots = 0;
    state.hits = 0;
    state.wave = 0;
    state.health = 100;

    player.pos.set(SPAWN_POS.x, terrainHeight(SPAWN_POS.x, SPAWN_POS.z) + 1.7, SPAWN_POS.z);
    player.vel.set(0, 0, 0);
    player.yaw = 0;
    player.pitch = 0;
    player.grounded = true;

    resetWeapon();
    waveActive = false;
    intermission = 0;
    elWaveBanner.classList.remove("is-show");
    elGameToast.classList.remove("is-show");
    elGameToast.hidden = true;
    elReloadHint.hidden = true;
    updateHud();
    updateFallbackUi();
  }

  function startGame() {
    AudioSys.init();
    AudioSys.resume();
    AudioSys.ui();
    AudioSys.setWind(0.035);

    resetWorldState();
    state.mode = "playing";
    hide(screenTitle);
    hide(screenPause);
    hide(screenGameOver);
    hud.hidden = false;
    updateFallbackUi();
    requestLock();
    startWave(1);
  }

  function pauseGame() {
    if (state.mode !== "playing") return;
    state.mode = "paused";
    clearInput();
    clearTimeout(lockTimer);
    show(screenPause);
    AudioSys.setWind(0.012);
    AudioSys.setHum(0);
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      document.exitPointerLock();
    }
    updateFallbackUi();
    if (btnResume) btnResume.focus();
  }

  function resumeGame() {
    if (state.mode !== "paused") return;
    clearInput();
    state.mode = "playing";
    hide(screenPause);
    AudioSys.resume();
    AudioSys.setWind(0.035);
    AudioSys.ui();
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    requestLock();
    updateFallbackUi();
  }

  function gameOver() {
    if (state.mode === "dead") return;
    state.mode = "dead";
    clearInput();
    clearTimeout(lockTimer);
    AudioSys.setWind(0.01);
    AudioSys.setHum(0);
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      document.exitPointerLock();
    }

    const acc = state.shots > 0 ? Math.round((state.hits / state.shots) * 100) : 0;
    $("go-score").textContent = String(state.score);
    $("go-wave").textContent = String(Math.max(1, state.wave));
    $("go-kills").textContent = String(state.kills);
    $("go-accuracy").textContent = acc + "%";

    const best = bestScore();
    if (state.score > best) {
      saveBest(state.score);
      $("go-best").textContent = `★ new personal best: ${state.score}`;
    } else {
      $("go-best").textContent = `personal best: ${best}`;
    }
    titleBest.textContent = String(Math.max(best, state.score));
    updateHud();
    updateFallbackUi();
    show(screenGameOver);
    if (btnRetry) btnRetry.focus();
  }

  /* pointer lock plumbing */
  document.addEventListener("pointerlockchange", () => {
    clearTimeout(lockTimer);
    if (document.pointerLockElement === canvas) {
      lockAcquired = true;
      dragLooking = false;
      updateFallbackUi();
    } else {
      const wasLocked = lockAcquired;
      lockAcquired = false;
      if (wasLocked && state.mode === "playing") pauseGame();
      else updateFallbackUi();
    }
  });
  document.addEventListener("pointerlockerror", () => {
    enterDragFallback();
  });
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    showEngineError(new Error("WebGL context lost"));
  });

  /* mouse / drag-look */
  document.addEventListener("mousemove", (e) => {
    if (state.mode !== "playing") return;
    if (document.pointerLockElement === canvas) {
      applyLook(e.movementX, e.movementY);
    } else if (dragLooking && dragAiming) {
      applyLook(e.movementX, e.movementY);
    }
  });

  function applyLook(mx, my) {
    const sens = 0.0021;
    player.yaw -= mx * sens;
    player.pitch = clamp(player.pitch - my * sens, -1.45, 1.45);
  }

  canvas.addEventListener("mousedown", (e) => {
    if (state.mode !== "playing") return;
    AudioSys.resume();
    if (e.button === 0) {
      if (document.pointerLockElement === canvas) {
        mouseFire = true;
      } else if (dragLooking) {
        // fallback: LMB-drag aims; hold F or the FIRE control to shoot
        dragAiming = true;
      } else {
        requestLock();
      }
    }
    if (e.button === 2) aiming = true;
  });
  canvas.addEventListener("dblclick", () => {
    if (state.mode === "playing" && document.pointerLockElement !== canvas) {
      dragLooking = false;
      requestLock();
    }
  });
  document.addEventListener("mouseup", (e) => {
    if (e.button === 0) { mouseFire = false; dragAiming = false; }
    if (e.button === 2) aiming = false;
  });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());

  /* keyboard */
  document.addEventListener("keydown", (e) => {
    if (state.mode === "playing") {
      keys[e.code] = true;
      if (e.code === "KeyR") startReload();
      if (e.code === "KeyF") keyFire = true;
      if (
        e.code === "Space" ||
        e.code === "ArrowUp" || e.code === "ArrowDown" ||
        e.code === "ArrowLeft" || e.code === "ArrowRight"
      ) {
        e.preventDefault();
      }
      // when pointer lock is active, ESC exits lock -> pointerlockchange pauses
      if (e.code === "Escape" && document.pointerLockElement !== canvas) {
        e.preventDefault();
        pauseGame();
        return;
      }
      if (e.code === "KeyP") {
        e.preventDefault();
        pauseGame();
      }
    } else if (state.mode === "paused" && (e.code === "KeyP" || e.code === "Escape")) {
      e.preventDefault();
      if (!e.repeat) resumeGame();
    }
  });
  document.addEventListener("keyup", (e) => {
    keys[e.code] = false;
    if (e.code === "KeyF") keyFire = false;
  });

  /* buttons */
  btnStart.addEventListener("click", startGame);
  btnResume.addEventListener("click", resumeGame);
  btnRestartPause.addEventListener("click", startGame);
  btnRetry.addEventListener("click", startGame);
  if (btnHudMenu) btnHudMenu.addEventListener("click", pauseGame);

  if (btnFallbackFire) {
    const setButtonFire = (on) => {
      buttonFire = !!on && state.mode === "playing";
      btnFallbackFire.classList.toggle("is-firing", buttonFire);
      if (buttonFire) AudioSys.resume();
    };
    btnFallbackFire.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      setButtonFire(true);
    });
    for (const evt of ["pointerup", "pointerleave", "pointercancel"]) {
      btnFallbackFire.addEventListener(evt, () => setButtonFire(false));
    }
    btnFallbackFire.addEventListener("keydown", (e) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        setButtonFire(true);
      }
    });
    btnFallbackFire.addEventListener("keyup", (e) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        setButtonFire(false);
      }
    });
    btnFallbackFire.addEventListener("blur", () => setButtonFire(false));
  }

  /* losing focus never leaves keys or the trigger stuck down */
  window.addEventListener("blur", clearInput);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      clearInput();
      if (state.mode === "playing") pauseGame();
    }
  });

  /* resize */
  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  /* mobile gate */
  const isCoarse = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  if (isCoarse) {
    show(screenMobile);
    hide(screenTitle);
  }
  titleBest.textContent = String(bestScore());

  /* ============================================================ LOOP ====== */
  const clock = new THREE.Clock();
  const titleCam = { angle: 2.4 };

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // world ambience always runs
    waterMat.uniforms.uTime.value = t;
    for (const c of clouds) {
      c.mesh.position.x += c.speed * dt;
      if (c.mesh.position.x > 280) c.mesh.position.x = -280;
    }
    // beacon blink
    const blink = Math.sin(t * 3.2) > 0.35;
    beacon.bulbMat.emissiveIntensity = blink ? 2.4 : 0.15;
    beacon.light.intensity = blink ? 2.2 : 0;

    if (state.mode === "menu") {
      // cinematic orbit behind the title / hardware notice
      if (!reduceMotion) titleCam.angle += dt * 0.055;
      const r = 78;
      const px = Math.cos(titleCam.angle) * r;
      const pz = Math.sin(titleCam.angle) * r;
      camera.position.set(px, 26 + (reduceMotion ? 0 : Math.sin(t * 0.3) * 2), pz);
      camera.lookAt(0, 14, 0);
      if (camera.fov !== 62) {
        camera.fov = 62;
        camera.updateProjectionMatrix();
      }
      weaponRig.visible = false;
      muzzleLight.intensity = 0;
    } else if (state.mode === "playing") {
      weaponRig.visible = true;
      updatePlayer(dt, t);
      updateEnemies(dt, t);
      updateEnemyProjectiles(dt);
      updateWaves(dt);
      updateDrops(dt, t);
      updateTracers(dt);
      updateParticles(dt);
      drawMinimap();

      // sun follows the player for crisp shadows
      sun.position.copy(player.pos).addScaledVector(SUN_DIR, 130);
      sun.target.position.copy(player.pos);
      sun.target.updateMatrixWorld();
    }

    renderer.render(scene, camera);
  }

  /* opt-in inspection handle for automated tests (?debug=1) */
  if (new URLSearchParams(window.location.search).has("debug")) {
    window.__KEN_DEBUG__ = {
      THREE, scene, camera, renderer, player, state, enemies, drops,
      SOLIDS, CYLINDERS, BUNKERS, SPAWN_POS,
      terrainHeight, raySolids, resolvePlayerCollisions,
      spawnDrop, damagePlayer, createDrone,
      startGame, pauseGame, resumeGame, gameOver,
      get mag() { return mag; },
      set mag(v) { mag = v; updateHud(); },
      get reloading() { return reloading; },
      get dragLooking() { return dragLooking; }
    };
  }

  /* boot */
  updateHud();
  animate();
} catch (err) {
  showEngineError(err);
}
