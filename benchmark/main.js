/**
 * 铜雀绮策 · 曹操 60FPS 双正路动画对比样板
 * Route A: Real VRM 3D (AliciaSolid open-license) + MToon + SpringBone + 倚天剑
 * Route B: High-res 2D hierarchical skeletal rig (Spine-style)
 */
import * as THREE from './vendor/three-vrm-bundle.js';
import {
  GLTFLoader,
  OrbitControls,
  VRMLoaderPlugin,
  VRMUtils,
} from './vendor/three-vrm-bundle.js';

const PIVOTS = {"arm_back":{"w":191,"h":961,"px":0.5,"py":0.08},"arm_front":{"w":305,"h":917,"px":0.5,"py":0.08},"cape_back":{"w":691,"h":1046,"px":0.5,"py":0.08},"hair_back":{"w":399,"h":1087,"px":0.5,"py":0.08},"head_blink":{"w":858,"h":1024,"px":0.5,"py":0.88},"head_open":{"w":832,"h":1024,"px":0.5,"py":0.88},"leg_back":{"w":190,"h":951,"px":0.5,"py":0.08},"leg_front":{"w":174,"h":947,"px":0.5,"py":0.08},"sword":{"w":997,"h":999,"px":0.22,"py":0.78},"torso":{"w":678,"h":1021,"px":0.5,"py":0.92}};

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.35;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2a1a24);
scene.fog = new THREE.FogExp2(0x2a1a24, 0.022);

const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.05, 80);
camera.position.set(0, 1.35, 5.2);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 1.05, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.58;
controls.minDistance = 1.2;
controls.maxDistance = 10;
controls.update();

// ---- Lighting / courtyard ----
const hemi = new THREE.HemisphereLight(0xffe0c0, 0x3a2830, 1.15);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffe8c8, 2.4);
key.position.set(3.5, 6.5, 4.5);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.near = 0.5;
key.shadow.camera.far = 30;
key.shadow.camera.left = -8;
key.shadow.camera.right = 8;
key.shadow.camera.top = 8;
key.shadow.camera.bottom = -8;
scene.add(key);
const rim = new THREE.DirectionalLight(0xaaccff, 1.1);
rim.position.set(-4, 3, -3);
scene.add(rim);
const fill = new THREE.PointLight(0xff8866, 1.2, 14);
fill.position.set(-2, 1.5, 2);
scene.add(fill);

function makeLantern(x, z) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.05, 2.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x3a2a18, roughness: 0.85 })
  );
  pole.position.y = 1.1;
  pole.castShadow = true;
  g.add(pole);
  const lamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.36, 0.28),
    new THREE.MeshStandardMaterial({ color: 0xd4a84b, emissive: 0xffaa44, emissiveIntensity: 1.4, roughness: 0.4 })
  );
  lamp.position.y = 2.25;
  g.add(lamp);
  const light = new THREE.PointLight(0xffc070, 1.6, 8, 2);
  light.position.y = 2.25;
  g.add(light);
  g.position.set(x, 0, z);
  scene.add(g);
  return g;
}
makeLantern(-3.6, -1.2);
makeLantern(3.6, -1.2);
makeLantern(-2.2, 2.4);
makeLantern(2.2, 2.4);

// Ground + scrolling cobblestone
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x3a322c, roughness: 0.95, metalness: 0.05,
});
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

// Cobble strip that scrolls for run sync visual
const cobbleCanvas = document.createElement('canvas');
cobbleCanvas.width = 512; cobbleCanvas.height = 128;
const ctx = cobbleCanvas.getContext('2d');
function paintCobble(offset = 0) {
  ctx.fillStyle = '#2c2620';
  ctx.fillRect(0, 0, 512, 128);
  for (let y = 0; y < 4; y++) {
    for (let x = -1; x < 10; x++) {
      const ox = ((x * 56 + (y % 2) * 28 - offset * 56) % 560 + 560) % 560 - 24;
      ctx.fillStyle = y % 2 ? '#4a4036' : '#53483c';
      ctx.strokeStyle = '#1a1612';
      ctx.lineWidth = 2;
      roundRect(ctx, ox, 8 + y * 28, 50, 22, 4);
      ctx.fill(); ctx.stroke();
    }
  }
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
paintCobble(0);
const cobbleTex = new THREE.CanvasTexture(cobbleCanvas);
cobbleTex.wrapS = cobbleTex.wrapT = THREE.RepeatWrapping;
cobbleTex.colorSpace = THREE.SRGBColorSpace;
const cobble = new THREE.Mesh(
  new THREE.PlaneGeometry(14, 2.2),
  new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.9 })
);
cobble.rotation.x = -Math.PI / 2;
cobble.position.set(0, 0.01, 0.6);
cobble.receiveShadow = true;
scene.add(cobble);

// Backdrop: dark atmospheric gradient + distant moonlit imperial arch silhouette
function makeBackdropTexture() {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1024;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#14101f');
  grad.addColorStop(0.45, '#1c1630');
  grad.addColorStop(0.78, '#261c34');
  grad.addColorStop(1, '#2c2236');
  g.fillStyle = grad;
  g.fillRect(0, 0, 2048, 1024);
  // moon glow high behind the arch
  const moon = g.createRadialGradient(1024, 250, 20, 1024, 250, 520);
  moon.addColorStop(0, 'rgba(214, 206, 236, 0.34)');
  moon.addColorStop(0.35, 'rgba(150, 140, 190, 0.12)');
  moon.addColorStop(1, 'rgba(80, 70, 120, 0)');
  g.fillStyle = moon;
  g.fillRect(0, 0, 2048, 1024);
  g.fillStyle = 'rgba(226, 222, 240, 0.55)';
  g.beginPath(); g.arc(1024, 236, 78, 0, Math.PI * 2); g.fill();
  // distant palace silhouette — soft arch only, no flat rectangular panels
  g.fillStyle = 'rgba(8, 6, 16, 0.28)';
  const cx = 1024;
  // roof tiers
  function roof(y, halfW, h) {
    g.beginPath();
    g.moveTo(cx - halfW - 70, y);
    g.quadraticCurveTo(cx - halfW, y - h * 0.2, cx - halfW + 40, y - h);
    g.lineTo(cx + halfW - 40, y - h);
    g.quadraticCurveTo(cx + halfW, y - h * 0.2, cx + halfW + 70, y);
    g.closePath();
    g.fill();
  }
  roof(566, 360, 70);
  g.fillRect(cx - 230, 440, 460, 70);
  roof(446, 270, 64);
  g.fillRect(cx - 150, 330, 300, 60);
  roof(336, 190, 56);
  // arch opening hinted by slightly lighter rim
  g.fillStyle = 'rgba(40, 30, 52, 0.55)';
  g.beginPath();
  g.moveTo(cx - 90, 760);
  g.lineTo(cx - 90, 650);
  g.arc(cx, 650, 90, Math.PI, 0);
  g.lineTo(cx + 90, 760);
  g.closePath();
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
const wall = new THREE.Mesh(
  new THREE.PlaneGeometry(30, 15),
  new THREE.MeshBasicMaterial({ map: makeBackdropTexture(), fog: false, depthWrite: false })
);
wall.position.set(0, 3.4, -7.5);
scene.add(wall);

// Three Kingdoms bronze-rimmed war target stand
function makeTarget() {
  const g = new THREE.Group();
  const bronze = new THREE.MeshStandardMaterial({ color: 0xb08a45, metalness: 0.85, roughness: 0.32, emissive: 0x3a2608, emissiveIntensity: 0.25 });
  const darkBronze = new THREE.MeshStandardMaterial({ color: 0x5e4526, metalness: 0.7, roughness: 0.45 });
  const lacquer = new THREE.MeshStandardMaterial({ color: 0x1a1418, metalness: 0.25, roughness: 0.55 });
  const crimson = new THREE.MeshStandardMaterial({ color: 0x7a1420, metalness: 0.15, roughness: 0.6 });
  // stepped base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.06, 20), darkBronze);
  base.position.y = 0.03;
  base.castShadow = true;
  g.add(base);
  const baseTop = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.05, 20), bronze);
  baseTop.position.y = 0.085;
  g.add(baseTop);
  // slim lacquered post
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.78, 12), lacquer);
  post.position.y = 0.48;
  post.castShadow = true;
  g.add(post);
  // round war drum target, facing camera
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), crimson);
  drum.rotation.x = Math.PI / 2;
  drum.position.set(0, 1.0, 0.0);
  drum.castShadow = true;
  g.add(drum);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 10, 36), bronze);
  rim.position.set(0, 1.0, 0.0);
  g.add(rim);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.01, 8, 28), bronze);
  inner.position.set(0, 1.0, 0.028);
  g.add(inner);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 12), bronze);
  boss.position.set(0, 1.0, 0.03);
  g.add(boss);
  // small bronze finial
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), bronze);
  finial.position.y = 1.25;
  g.add(finial);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.2, 0.012, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xff6644, transparent: true, opacity: 0 })
  );
  ring.position.y = 0.95;
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  g.userData.ring = ring;
  scene.add(g);
  return g;
}
const targetA = makeTarget();
const targetB = makeTarget();
// Place between the two heroines so they never occlude faces
targetA.position.set(-0.35, 0, 0.55);
targetB.position.set(0.35, 0, 0.55);

// Hit sparks pool
const sparkGeo = new THREE.SphereGeometry(0.03, 6, 6);
const sparkMat = new THREE.MeshBasicMaterial({ color: 0xffdd88 });
const sparks = [];
for (let i = 0; i < 24; i++) {
  const s = new THREE.Mesh(sparkGeo, sparkMat.clone());
  s.visible = false;
  scene.add(s);
  sparks.push({ mesh: s, vel: new THREE.Vector3(), life: 0 });
}
function burstSparks(pos) {
  let n = 0;
  for (const sp of sparks) {
    if (sp.life > 0) continue;
    sp.mesh.visible = true;
    sp.mesh.position.copy(pos);
    sp.vel.set((Math.random() - 0.5) * 3, Math.random() * 2.5 + 0.5, (Math.random() - 0.5) * 2);
    sp.life = 0.35 + Math.random() * 0.25;
    if (++n >= 10) break;
  }
}

// Slash ribbon (3D)
function makeSlashRibbon() {
  const geo = new THREE.PlaneGeometry(1.6, 0.18);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xffd078, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false,
  });
  const m = new THREE.Mesh(geo, mat);
  m.visible = false;
  scene.add(m);
  return m;
}
const slashA = makeSlashRibbon();
const slashB = makeSlashRibbon();

// ---- State ----
const state = {
  view: 'side',      // side | a | b
  action: 'auto',    // auto | idle | run | attack
  cam: 'full',
  speed: 1,
  autoPhase: 'idle', // idle | run | attack
  autoT: 0,
  hitStop: 0,
  cobbleOffset: 0,
  runDistance: 0,
};
const STRIDE_M = 1.15; // meters per full run cycle (both feet) — velocity lock

// ---- Route A: VRM ----
let vrm = null;
let vrmRoot = new THREE.Group();
vrmRoot.position.set(-1.25, 0, 0.35);
scene.add(vrmRoot);
let swordA = null;
const vrmAnim = {
  t: 0,
  phase: 'idle',
  attackT: 0,
  blinkT: 0,
  blinkVal: 0,
};

function bone(name) {
  return vrm?.humanoid?.getNormalizedBoneNode(name) || null;
}

function makeJianSword() {
  const g = new THREE.Group();
  // Blade
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.035, 0.78, 0.012),
    new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.85, roughness: 0.25, emissive: 0x442200, emissiveIntensity: 0.15 })
  );
  blade.position.y = 0.42;
  g.add(blade);
  // Fuller glow
  const fuller = new THREE.Mesh(
    new THREE.BoxGeometry(0.012, 0.7, 0.013),
    new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff2244, emissiveIntensity: 0.9, metalness: 0.2, roughness: 0.4 })
  );
  fuller.position.y = 0.42;
  g.add(fuller);
  // Guard
  const guard = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.03, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xd4a84b, metalness: 0.8, roughness: 0.3 })
  );
  guard.position.y = 0.02;
  g.add(guard);
  // Grip
  const grip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.02, 0.14, 8),
    new THREE.MeshStandardMaterial({ color: 0x2a1520, roughness: 0.7 })
  );
  grip.position.y = -0.07;
  g.add(grip);
  // Pommel
  const pommel = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.035, 0),
    new THREE.MeshStandardMaterial({ color: 0x7b2cff, emissive: 0x4a1080, emissiveIntensity: 0.5, metalness: 0.6, roughness: 0.3 })
  );
  pommel.position.y = -0.16;
  g.add(pommel);
  g.rotation.set(0, 0, -0.2);
  return g;
}

function recolorWearTexture(tex) {
  const img = tex.image;
  if (!img || !img.width) return tex;
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, c.width, c.height);
  const d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255;
    const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
    const lum = 0.3 * r + 0.59 * gg + 0.11 * b;
    const sat = mx - mn;
    // whiteness: bright and low saturation -> lace / trim
    const white = Math.min(1, Math.max(0, (lum - 0.72) / 0.18)) * Math.min(1, Math.max(0, (0.22 - sat) / 0.14));
    // obsidian charcoal base, keeps painted shading via luminance
    const shade = Math.min(1.25, lum / 0.78);
    let cr = 0.075 * shade + 0.012;
    let cg = 0.070 * shade + 0.012;
    let cb = 0.095 * shade + 0.018;
    // warm gold accents on the pale trim
    const gr = 0.86 * shade, ggc = 0.66 * shade, gb = 0.30 * shade;
    cr = cr * (1 - white) + gr * white;
    cg = cg * (1 - white) + ggc * white;
    cb = cb * (1 - white) + gb * white;
    d[i] = Math.round(Math.min(1, cr) * 255);
    d[i + 1] = Math.round(Math.min(1, cg) * 255);
    d[i + 2] = Math.round(Math.min(1, cb) * 255);
  }
  g.putImageData(data, 0, 0);
  const out = new THREE.CanvasTexture(c);
  out.colorSpace = THREE.SRGBColorSpace;
  out.flipY = tex.flipY;
  out.wrapS = tex.wrapS; out.wrapT = tex.wrapT;
  out.needsUpdate = true;
  return out;
}

let imperialWearTex = null;
let imperialBodyTex = null;
function tintVrmForCaocao(vrmObj) {
  let i = 0;
  const recolored = new Map();
  vrmObj.scene.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      const mname = (m.name || '').toLowerCase();
      const setCol = (col, r, g, b) => { if (col) { if (col.isColor) col.setRGB(r, g, b); else { col.r = r; col.g = g; col.b = b; } } };
      // keep anime face / skin / eyes untouched and bright
      if (/face|skin|eye|blink|mouth|lip|tooth|mastuge/.test(mname)) continue;
      if (mname === 'alicia_other_zwrite' || mname.startsWith('alicia_other_zwrite')) continue;
      if (mname === 'alicia_body' || mname.startsWith('alicia_body ') || mname === 'alicia_body_wear' || mname.startsWith('alicia_body_wear')) {
        if (imperialBodyTex) {
          m.map = imperialBodyTex;
          if (m.uniforms?.map) m.uniforms.map.value = imperialBodyTex;
        }
        setCol(m.color, 1, 1, 1);
        m.needsUpdate = true;
        i++;
        continue;
      }
      if (/hair/.test(mname)) {
        setCol(m.color, 0.20, 0.08, 0.27);
        setCol(m.shadeColorFactor, 0.09, 0.03, 0.13);
        setCol(m.shadeColor, 0.09, 0.03, 0.13);
        continue;
      }
      if (mname === 'alicia_wear' || mname.startsWith('alicia_wear')) {
        if (imperialWearTex) {
          m.map = imperialWearTex;
          if (m.uniforms?.map) m.uniforms.map.value = imperialWearTex;
        }
        // texture already carries charcoal + gold; keep multiplier neutral
        setCol(m.color, 1, 1, 1);
        setCol(m.shadeColorFactor, 0.42, 0.40, 0.50);
        setCol(m.shadeColor, 0.42, 0.40, 0.50);
        if (m.emissive) { m.emissive.setRGB(0, 0, 0); m.emissiveIntensity = 0; }
        m.needsUpdate = true;
        i++;
        continue;
      }
      i++;
    }
  });
  console.log('[VRM] tinted materials', i);
}

async function loadVRM() {
  const loader = new GLTFLoader();
  loader.register((parser) => new VRMLoaderPlugin(parser));
  const gltf = await loader.loadAsync('./models/caocao_base.vrm');
  const v = gltf.userData.vrm;
  VRMUtils.removeUnnecessaryVertices?.(gltf.scene);
  VRMUtils.combineSkeletons?.(gltf.scene);
  // Face toward +X (toward training target / camera-right in side view)
  v.scene.rotation.y = Math.PI; // face +Z toward camera for clear showcase
  vrmRoot.add(v.scene);
  // Force readable adult scale: measure after attach, then normalize to 1.62m
  v.scene.updateMatrixWorld(true);
  let box = new THREE.Box3().setFromObject(v.scene);
  let h = Math.max(0.01, box.max.y - box.min.y);
  console.log('[VRM] raw height', h.toFixed(3), 'bounds', box.min.toArray(), box.max.toArray());
  // AliciaSolid is often ~1.0 unit; push to 1.62m matching Route B
  const targetH = 1.62;
  const sc = targetH / h;
  v.scene.scale.setScalar(sc);
  v.scene.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(v.scene);
  v.scene.position.y -= box.min.y; // feet on ground
  v.scene.updateMatrixWorld(true);
  box = new THREE.Box3().setFromObject(v.scene);
  console.log('[VRM] final height', (box.max.y - box.min.y).toFixed(3), 'y', box.min.y.toFixed(3), '->', box.max.y.toFixed(3));
  imperialBodyTex = await new THREE.TextureLoader().loadAsync('./models/caocao_body_imperial.png');
  imperialBodyTex.colorSpace = THREE.SRGBColorSpace;
  imperialBodyTex.flipY = false;
  imperialBodyTex.needsUpdate = true;
  imperialWearTex = await new THREE.TextureLoader().loadAsync('./models/caocao_wear_imperial.png');
  imperialWearTex.colorSpace = THREE.SRGBColorSpace;
  imperialWearTex.flipY = false;
  imperialWearTex.needsUpdate = true;
  tintVrmForCaocao(v);
  v.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  swordA = makeJianSword();
  swordA.scale.setScalar(1.05);
  const hand = v.humanoid.getNormalizedBoneNode('rightHand');
  if (hand) {
    hand.add(swordA);
    // Grip sits in the palm; blade angles forward and slightly up (heroic guard), not straight up.
    swordA.position.set(0.0, -0.02, 0.02);
    swordA.rotation.set(0, 0, 0);
  }
  // Imperial gold crown accent for Cao Cao identity
  const headBone = v.humanoid.getNormalizedBoneNode('head');
  if (headBone) {
    const crown = new THREE.Group();
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.012, 8, 24),
      new THREE.MeshStandardMaterial({ color: 0xd4a84b, metalness: 0.85, roughness: 0.25, emissive: 0x553300, emissiveIntensity: 0.35 })
    );
    band.rotation.x = Math.PI / 2;
    crown.add(band);
    for (let i = 0; i < 5; i++) {
      const spike = new THREE.Mesh(
        new THREE.ConeGeometry(0.015, 0.07, 6),
        new THREE.MeshStandardMaterial({ color: 0xffd278, metalness: 0.8, roughness: 0.25, emissive: 0x664400, emissiveIntensity: 0.25 })
      );
      const a = (i / 5) * Math.PI * 2;
      spike.position.set(Math.cos(a) * 0.08, 0.04, Math.sin(a) * 0.08);
      crown.add(spike);
    }
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.025, 0),
      new THREE.MeshStandardMaterial({ color: 0x7b2cff, emissive: 0x4a1080, emissiveIntensity: 0.7, metalness: 0.5, roughness: 0.25 })
    );
    gem.position.set(0, 0.05, 0.08);
    crown.add(gem);
    crown.position.set(0, 0.12, 0);
    headBone.add(crown);
  }
  vrm = v;
  window.__vrmHeadY = box.max.y * 0.92;
  return v;
}

function setBoneEuler(node, x, y, z) {
  if (!node) return;
  node.rotation.set(x, y, z);
}

function animateVRM(dt, phase, speed) {
  if (!vrm) return;
  vrmAnim.t += dt;
  const t = vrmAnim.t;

  // Reset normalized bones toward identity each frame (VRM normalized rest ~= identity)
  const boneNames = [
    'hips','spine','chest','neck','head',
    'leftUpperArm','leftLowerArm','rightUpperArm','rightLowerArm',
    'leftUpperLeg','leftLowerLeg','rightUpperLeg','rightLowerLeg',
    'leftFoot','rightFoot','leftHand','rightHand',
  ];
  for (const n of boneNames) {
    const b = bone(n);
    if (b) b.rotation.set(0, 0, 0); // keep bind positions — never zero them
  }

  const hips = bone('hips');
  const spine = bone('spine');
  const chest = bone('chest');
  const neck = bone('neck');
  const head = bone('head');
  const lua = bone('leftUpperArm');
  const lla = bone('leftLowerArm');
  const rua = bone('rightUpperArm');
  const rla = bone('rightLowerArm');
  const lul = bone('leftUpperLeg');
  const lll = bone('leftLowerLeg');
  const rul = bone('rightUpperLeg');
  const rll = bone('rightLowerLeg');

  // Blink / expression
  vrmAnim.blinkT -= dt;
  if (vrmAnim.blinkT <= 0) {
    vrmAnim.blinkT = 2.2 + Math.random() * 2.5;
    vrmAnim.blinkVal = 1;
  }
  if (vrmAnim.blinkVal > 0) vrmAnim.blinkVal = Math.max(0, vrmAnim.blinkVal - dt * 8);
  const blink = vrmAnim.blinkVal > 0.5 ? (1 - vrmAnim.blinkVal) * 2 : vrmAnim.blinkVal * 2;
  vrm.expressionManager?.setValue('blink', Math.min(1, Math.max(0, blink)));
  vrm.expressionManager?.setValue('happy', phase === 'attack' ? 0 : 0.3);
  vrm.expressionManager?.setValue('angry', phase === 'attack' ? 0.5 : 0);

  // Keep root planted
  vrmRoot.position.set(-1.25, 0, 0.35);
  vrmRoot.rotation.y = 0; // model faces camera

  if (phase === 'idle') {
    const breath = Math.sin(t * 2.0) * 0.015;
    const sway = Math.sin(t * 0.9) * 0.02;
    // breath via spine only
    setBoneEuler(spine, breath * 1.2, 0, sway);
    setBoneEuler(chest, breath * 1.5, 0, sway * 0.5);
    setBoneEuler(neck, -0.04, 0.08, 0);
    setBoneEuler(head, 0.06, 0.12, 0);
    // A-pose-ish battle ready (VRM: upperArm z spreads arms)
    setBoneEuler(lua, 0.25, 0.05, 1.15);
    setBoneEuler(lla, 0.35, 0, 0.05);
    setBoneEuler(rua, 0.15, -0.05, -1.0);
    setBoneEuler(rla, 0.5, 0.15, -0.05);
    setBoneEuler(lul, 0.02, 0, 0.03);
    setBoneEuler(rul, -0.02, 0, -0.03);
    setBoneEuler(lll, 0.04, 0, 0);
    setBoneEuler(rll, 0.06, 0, 0);
  } else if (phase === 'run') {
    const baseSpeed = 2.2 * speed;
    const cycleHz = baseSpeed / STRIDE_M;
    const ang = t * cycleHz * Math.PI * 2;
    const swing = Math.sin(ang);
    const swing2 = Math.sin(ang + Math.PI);
    const knee = Math.max(0, -Math.cos(ang)) * 0.85;
    const knee2 = Math.max(0, -Math.cos(ang + Math.PI)) * 0.85;
    // hop via spine only
    setBoneEuler(spine, 0.12, 0, 0);
    setBoneEuler(chest, 0.08, swing * 0.04, 0);
    setBoneEuler(neck, -0.08, 0, 0);
    setBoneEuler(head, 0.05, 0, 0);
    setBoneEuler(lua, -swing * 0.55 + 0.1, 0, 1.05);
    setBoneEuler(lla, 0.45 + Math.max(0, swing) * 0.35, 0, 0);
    setBoneEuler(rua, -swing2 * 0.25 + 0.05, 0, -0.95);
    setBoneEuler(rla, 0.55, 0.1, 0);
    // Legs: modest swing so she does NOT collapse into kneel
    setBoneEuler(lul, swing * 0.45, 0, 0.02);
    setBoneEuler(lll, knee, 0, 0);
    setBoneEuler(rul, swing2 * 0.45, 0, -0.02);
    setBoneEuler(rll, knee2, 0, 0);
    state.cobbleOffset += baseSpeed * dt;
  } else if (phase === 'attack') {
    vrmAnim.attackT += dt;
    const at = vrmAnim.attackT;
    setBoneEuler(lul, 0.05, 0, 0.04);
    setBoneEuler(rul, -0.04, 0, -0.04);
    setBoneEuler(lll, 0.1, 0, 0);
    setBoneEuler(rll, 0.12, 0, 0);
    setBoneEuler(lua, 0.3, 0, 1.0);
    setBoneEuler(lla, 0.3, 0, 0);
    let pose = 'coil';
    if (at < 0.18) pose = 'coil';
    else if (at < 0.38) pose = 'slash1';
    else if (at < 0.55) pose = 'rec1';
    else if (at < 0.78) pose = 'slash2';
    else if (at < 0.95) pose = 'rec2';
    else if (at < 1.25) pose = 'slash3';
    else pose = 'recover';

    if (pose === 'coil') {
      const k = at / 0.18;
      setBoneEuler(rua, -0.5 - k * 0.5, 0.25, -1.25);
      setBoneEuler(rla, 1.0, 0.3, 0);
      setBoneEuler(spine, 0.1, -0.15 * k, 0);
      slashA.visible = false;
    } else if (pose === 'slash1') {
      const k = (at - 0.18) / 0.2;
      setBoneEuler(rua, 0.4 + k * 0.7, -0.4, -0.4);
      setBoneEuler(rla, 0.25, 0, 0);
      setBoneEuler(spine, 0.08, 0.3 * k, 0);
      showSlash(slashA, vrmRoot.position.clone().add(new THREE.Vector3(0.5, 0, 0)), k, 0.5);
      if (k > 0.45 && k < 0.55 && state.hitStop <= 0) {
        state.hitStop = 0.05;
        burstSparks(new THREE.Vector3(targetA.position.x, 1.05, targetA.position.z + 0.15));
        flashTarget(targetA);
      }
    } else if (pose === 'rec1') {
      setBoneEuler(rua, 0.2, 0, -0.9);
      setBoneEuler(rla, 0.7, 0, 0);
      slashA.visible = false;
    } else if (pose === 'slash2') {
      const k = (at - 0.55) / 0.23;
      setBoneEuler(rua, -0.7 + k * 1.4, 0.15, -0.55);
      setBoneEuler(rla, 0.35, 0, 0);
      showSlash(slashA, vrmRoot.position.clone().add(new THREE.Vector3(0.5, 0, 0)), k, -0.35);
      if (k > 0.45 && k < 0.55 && state.hitStop <= 0) {
        state.hitStop = 0.05;
        burstSparks(new THREE.Vector3(targetA.position.x, 1.2, targetA.position.z + 0.15));
        flashTarget(targetA);
      }
    } else if (pose === 'rec2') {
      setBoneEuler(rua, 0.7, 0, -0.7);
      setBoneEuler(rla, 0.35, 0, 0);
      slashA.visible = false;
    } else if (pose === 'slash3') {
      const k = (at - 0.95) / 0.3;
      setBoneEuler(rua, -1.2 + k * 2.0, 0, -0.35);
      setBoneEuler(rla, 0.15, 0, 0);
      showSlash(slashA, vrmRoot.position.clone().add(new THREE.Vector3(0.55, 0, 0)), k, 1.0);
      if (k > 0.5 && k < 0.6 && state.hitStop <= 0) {
        state.hitStop = 0.06;
        burstSparks(new THREE.Vector3(targetA.position.x, 1.0, targetA.position.z + 0.15));
        flashTarget(targetA);
      }
    } else {
      setBoneEuler(rua, 0.15, -0.05, -1.0);
      setBoneEuler(rla, 0.5, 0.15, -0.05);
      slashA.visible = false;
      if (at > 1.55) vrmAnim.attackT = 0;
    }
  }

  // Track head world Y for camera
  if (head) {
    const wp = new THREE.Vector3();
    head.getWorldPosition(wp);
    window.__vrmHeadY = wp.y;
    window.__vrmHeadX = wp.x;
    window.__vrmHeadZ = wp.z;
  }
  curlSwordGrip();
  vrm.update(dt);
}

// Close the right hand into a fist around the 倚天剑 hilt.
function curlSwordGrip() {
  const fingers = ['rightIndex', 'rightMiddle', 'rightRing', 'rightLittle'];
  for (const f of fingers) {
    const prox = bone(f + 'Proximal');
    const inter = bone(f + 'Intermediate');
    const dist = bone(f + 'Distal');
    if (prox) prox.rotation.set(0, 0, 1.25);
    if (inter) inter.rotation.set(0, 0, 1.35);
    if (dist) dist.rotation.set(0, 0, 0.9);
  }
  const tp = bone('rightThumbProximal');
  const ti = bone('rightThumbIntermediate');
  const td = bone('rightThumbDistal');
  if (tp) tp.rotation.set(0.2, 0.5, 0.6);
  if (ti) ti.rotation.set(0, 0.3, 0.5);
  if (td) td.rotation.set(0, 0.2, 0.4);
  if (swordA && swordA.parent) {
    // Aim the blade forward (+Z, toward camera) and upward, angled out to her right,
    // independent of the hand bone's rest orientation.
    const desired = new THREE.Vector3(-0.62, 0.42, 0.66).normalize();
    const pq = new THREE.Quaternion();
    swordA.parent.getWorldQuaternion(pq);
    const localDir = desired.applyQuaternion(pq.invert());
    swordA.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), localDir);
  }
}

function showSlash(mesh, rootPos, k, tilt) {
  mesh.visible = true;
  mesh.position.set(rootPos.x + 0.55, 1.15 + Math.sin(tilt) * 0.2, rootPos.z + 0.35);
  mesh.rotation.z = tilt + k * 1.2;
  mesh.material.opacity = Math.sin(k * Math.PI) * 0.85;
  mesh.scale.set(0.6 + k * 1.2, 1, 1);
}
function flashTarget(t) {
  const ring = t.userData.ring;
  ring.material.opacity = 1;
}

// ---- Route B: 2D skeletal ----
const rigB = new THREE.Group();
rigB.position.set(1.25, 0, 0.35);
scene.add(rigB);
const bAnim = { t: 0, attackT: 0, blinkT: 0, blinkOn: 0, springs: { hair: 0, cape: 0, hairV: 0, capeV: 0 } };
const bBones = {};

function makePartPlane(tex, pivot, displayH) {
  const aspect = pivot.w / pivot.h;
  const h = displayH;
  const w = h * aspect;
  const geo = new THREE.PlaneGeometry(w, h);
  // Shift geometry so pivot is at local origin
  const px = (pivot.px - 0.5) * w;
  const py = (0.5 - pivot.py) * h;
  geo.translate(-px, -py, 0);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  const mesh = new THREE.Mesh(geo, mat);
  return mesh;
}
function setOrder(mesh, order) { mesh.renderOrder = order; return mesh; }

async function loadRigB() {
  const loader = new THREE.TextureLoader();
  const names = Object.keys(PIVOTS);
  const texs = {};
  await Promise.all(names.map(async (n) => {
    texs[n] = await loader.loadAsync('./parts/' + n + '.png');
  }));

  // Hierarchy sizes (world meters)
  const root = new THREE.Group(); // hip bob
  const pelvis = new THREE.Group();
  pelvis.position.y = 0.72;
  root.add(pelvis);

  const legBack = new THREE.Group();
  const legFront = new THREE.Group();
  const cape = new THREE.Group();
  const torso = new THREE.Group();
  pelvis.add(legBack);
  pelvis.add(cape);
  pelvis.add(legFront);
  pelvis.add(torso);

  legBack.add(setOrder(makePartPlane(texs.leg_back, PIVOTS.leg_back, 0.72), 3));
  legFront.add(setOrder(makePartPlane(texs.leg_front, PIVOTS.leg_front, 0.72), 4));
  cape.add(setOrder(makePartPlane(texs.cape_back, PIVOTS.cape_back, 0.95), 0));
  cape.position.set(-0.01, 0.60, -0.06);

  const torsoMesh = setOrder(makePartPlane(texs.torso, PIVOTS.torso, 0.85), 5);
  torso.add(torsoMesh);

  const hair = new THREE.Group();
  const armBack = new THREE.Group();
  const head = new THREE.Group();
  const armFront = new THREE.Group();
  torso.add(hair);
  torso.add(armBack);
  torso.add(head);
  torso.add(armFront);
  // Torso pivot is at hip (bottom); place child anchors
  // Torso visual top ~0.78 local units above hip pivot; seat head/arms on neck/shoulders
  hair.position.set(0.03, 0.70, -0.035);
  hair.add(setOrder(makePartPlane(texs.hair_back, PIVOTS.hair_back, 0.62), 1));
  armBack.position.set(-0.14, 0.62, -0.025);
  armBack.add(setOrder(makePartPlane(texs.arm_back, PIVOTS.arm_back, 0.52), 2));
  head.position.set(0.01, 0.74, 0.03);
  const headOpen = setOrder(makePartPlane(texs.head_open, PIVOTS.head_open, 0.40), 7);
  const headBlink = setOrder(makePartPlane(texs.head_blink, PIVOTS.head_blink, 0.40), 7);
  headBlink.visible = false;
  head.add(headOpen);
  head.add(headBlink);
  armFront.position.set(0.16, 0.60, 0.045);
  armFront.add(setOrder(makePartPlane(texs.arm_front, PIVOTS.arm_front, 0.55), 6));

  const sword = new THREE.Group();
  armFront.add(sword);
  sword.position.set(0.01, -0.46, 0.04);
  sword.add(setOrder(makePartPlane(texs.sword, PIVOTS.sword, 0.70), 8));

  root.scale.set(0.92, 0.92, 0.92);
  rigB.add(root);

  bBones.root = root;
  bBones.pelvis = pelvis;
  bBones.legBack = legBack;
  bBones.legFront = legFront;
  bBones.cape = cape;
  bBones.torso = torso;
  bBones.hair = hair;
  bBones.armBack = armBack;
  bBones.head = head;
  bBones.headOpen = headOpen;
  bBones.headBlink = headBlink;
  bBones.armFront = armFront;
  bBones.sword = sword;
}

function spring(cur, target, vel, dt, stiffness, damping) {
  const force = (target - cur) * stiffness;
  vel = vel + force * dt;
  vel *= Math.exp(-damping * dt);
  cur = cur + vel * dt;
  return [cur, vel];
}

function animateRigB(dt, phase, speed) {
  if (!bBones.root) return;
  bAnim.t += dt;
  const t = bAnim.t;
  const B = bBones;

  // Blink
  bAnim.blinkT -= dt;
  if (bAnim.blinkOn) {
    bAnim.blinkOn -= dt;
    if (bAnim.blinkOn <= 0) bAnim.blinkOn = 0;
  } else if (bAnim.blinkT <= 0) {
    bAnim.blinkT = 2.0 + Math.random() * 2.8;
    bAnim.blinkOn = 0.09;
  }
  const blinking = bAnim.blinkOn > 0;
  B.headOpen.visible = !blinking;
  B.headBlink.visible = blinking;

  // Spring targets
  let hairTarget = 0, capeTarget = 0;

  if (phase === 'idle') {
    const breath = Math.sin(t * 2.0) * 0.012;
    const sway = Math.sin(t * 1.05) * 0.025;
    B.root.position.y = breath;
    B.pelvis.rotation.z = sway * 0.3;
    B.torso.rotation.z = sway;
    B.head.rotation.z = -sway * 0.5;
    B.legBack.rotation.z = 0.06;
    B.legFront.rotation.z = -0.05;
    B.armBack.rotation.z = 0.22;
    B.armFront.rotation.z = 0.10;
    B.sword.rotation.z = -2.75;
    hairTarget = sway * 0.4;
    capeTarget = -sway * 0.6;
    rigB.position.x = 1.25;
  } else if (phase === 'run') {
    const baseSpeed = 2.2 * speed;
    const cycleHz = baseSpeed / STRIDE_M;
    const ang = t * cycleHz * Math.PI * 2;
    const leg = Math.sin(ang);
    const leg2 = Math.sin(ang + Math.PI);
    B.root.position.y = Math.abs(Math.sin(ang * 2)) * 0.035;
    B.pelvis.rotation.z = Math.sin(ang) * 0.04;
    B.torso.rotation.z = Math.sin(ang) * 0.06;
    B.torso.rotation.x = 0; // lean via z in 2D plane — use slight scale fake
    B.head.rotation.z = -Math.sin(ang) * 0.05;
    B.legBack.rotation.z = leg * 0.55;
    B.legFront.rotation.z = leg2 * 0.55;
    B.armBack.rotation.z = -leg * 0.5 + 0.2;
    B.armFront.rotation.z = -leg2 * 0.22 + 0.06;
    B.sword.rotation.z = -2.65;
    hairTarget = -leg * 0.25 - 0.15;
    capeTarget = leg * 0.35 - 0.2;
    state.cobbleOffset += baseSpeed * dt;
    rigB.position.x = 1.25;
  } else if (phase === 'attack') {
    bAnim.attackT += dt;
    const at = bAnim.attackT;
    let pose = 'coil';
    if (at < 0.18) pose = 'coil';
    else if (at < 0.38) pose = 'slash1';
    else if (at < 0.55) pose = 'rec1';
    else if (at < 0.78) pose = 'slash2';
    else if (at < 0.95) pose = 'rec2';
    else if (at < 1.25) pose = 'slash3';
    else pose = 'recover';

    B.legBack.rotation.z = 0.12;
    B.legFront.rotation.z = -0.15;
    B.root.position.y = 0;

    if (pose === 'coil') {
      const k = at / 0.18;
      B.armFront.rotation.z = -0.45 - k * 1.1;
      B.sword.rotation.z = -0.3 - k * 0.5;
      B.torso.rotation.z = -0.15 * k;
      B.armBack.rotation.z = 0.4;
      slashB.visible = false;
    } else if (pose === 'slash1') {
      const k = (at - 0.18) / 0.2;
      B.armFront.rotation.z = -1.55 + k * 2.4;
      B.sword.rotation.z = -0.8 + k * 1.5;
      B.torso.rotation.z = -0.15 + k * 0.4;
      showSlash(slashB, rigB.position, k, 0.5);
      if (k > 0.45 && k < 0.55 && state.hitStop <= 0) {
        state.hitStop = 0.05;
        burstSparks(new THREE.Vector3(targetB.position.x, 1.1, targetB.position.z + 0.2));
        flashTarget(targetB);
      }
    } else if (pose === 'rec1') {
      B.armFront.rotation.z = 0.6;
      B.sword.rotation.z = 0.3;
      slashB.visible = false;
    } else if (pose === 'slash2') {
      const k = (at - 0.55) / 0.23;
      B.armFront.rotation.z = 0.8 - k * 2.0;
      B.sword.rotation.z = 0.4 - k * 1.2;
      showSlash(slashB, rigB.position, k, -0.5);
      if (k > 0.45 && k < 0.55 && state.hitStop <= 0) {
        state.hitStop = 0.05;
        burstSparks(new THREE.Vector3(targetB.position.x, 1.3, targetB.position.z + 0.2));
        flashTarget(targetB);
      }
    } else if (pose === 'rec2') {
      B.armFront.rotation.z = -1.0;
      B.sword.rotation.z = -0.6;
      slashB.visible = false;
    } else if (pose === 'slash3') {
      const k = (at - 0.95) / 0.3;
      B.armFront.rotation.z = -1.4 + k * 2.6;
      B.sword.rotation.z = -0.9 + k * 1.8;
      B.torso.rotation.z = 0.1 + k * 0.2;
      showSlash(slashB, rigB.position, k, 1.0);
      if (k > 0.5 && k < 0.6 && state.hitStop <= 0) {
        state.hitStop = 0.06;
        burstSparks(new THREE.Vector3(targetB.position.x, 1.0, targetB.position.z + 0.2));
        flashTarget(targetB);
      }
    } else {
      const k = Math.min(1, (at - 1.25) / 0.3);
      B.armFront.rotation.z = 0.9 * (1 - k) - 0.45 * k;
      B.sword.rotation.z = -0.2;
      B.torso.rotation.z = 0;
      slashB.visible = false;
      if (at > 1.55) bAnim.attackT = 0;
    }
    hairTarget = B.armFront.rotation.z * 0.08;
    capeTarget = -B.torso.rotation.z * 0.8;
  }

  // Springs
  [bAnim.springs.hair, bAnim.springs.hairV] = spring(bAnim.springs.hair, hairTarget, bAnim.springs.hairV, dt, 40, 8);
  [bAnim.springs.cape, bAnim.springs.capeV] = spring(bAnim.springs.cape, capeTarget, bAnim.springs.capeV, dt, 28, 6);
  B.hair.rotation.z = bAnim.springs.hair;
  B.cape.rotation.z = bAnim.springs.cape;
}

// ---- UI / camera / loop ----
function currentPhase() {
  if (state.action === 'auto') return state.autoPhase;
  return state.action;
}

function updateAuto(dt) {
  if (state.action !== 'auto') return;
  state.autoT += dt;
  const phase = state.autoPhase;
  if (phase === 'idle' && state.autoT > 2.5) {
    state.autoPhase = 'run'; state.autoT = 0; vrmAnim.t = 0; bAnim.t = 0;
  } else if (phase === 'run' && state.autoT > 3.2) {
    state.autoPhase = 'attack'; state.autoT = 0; vrmAnim.attackT = 0; bAnim.attackT = 0;
  } else if (phase === 'attack' && state.autoT > 2.0) {
    state.autoPhase = 'idle'; state.autoT = 0;
  }
}

function applyView() {
  const showA = state.view === 'side' || state.view === 'a';
  const showB = state.view === 'side' || state.view === 'b';
  vrmRoot.visible = showA;
  rigB.visible = showB;
  const attacking = currentPhase() === 'attack' && state.cam !== 'face';
  targetA.visible = showA && attacking;
  targetB.visible = showB && attacking;
  document.getElementById('labelA').style.opacity = showA ? '1' : '0.25';
  document.getElementById('labelB').style.opacity = showB ? '1' : '0.25';
  const headAY = window.__vrmHeadY || 1.45;
  const headAX = window.__vrmHeadX || -1.25;
  const headAZ = window.__vrmHeadZ || 0.55;
  // Route B head approx from pelvis+offsets
  const headBY = 0.72 + 0.74 * 0.92;
  if (state.view === 'a') {
    if (state.cam === 'face') {
      controls.target.set(headAX, headAY, headAZ);
      camera.position.set(headAX + 0.35, headAY + 0.02, headAZ + 1.05);
    } else {
      controls.target.set(-1.25, 0.9, 0.35);
      camera.position.set(-1.25, 1.15, 3.6);
    }
  } else if (state.view === 'b') {
    if (state.cam === 'face') {
      controls.target.set(1.25, headBY + 0.18, 0.35);
      camera.position.set(1.25, headBY + 0.18, 1.25);
    } else {
      controls.target.set(1.25, 0.9, 0.35);
      camera.position.set(1.25, 1.15, 3.6);
    }
  } else {
    if (state.cam === 'face') {
      controls.target.set(0, 1.25, 0.5);
      camera.position.set(0, 1.3, 2.8);
    } else {
      controls.target.set(0, 0.9, 0.45);
      camera.position.set(0, 1.35, 5.4);
    }
  }
  controls.update();
}

function bindUI() {
  document.getElementById('viewPills').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-view]');
    if (!btn) return;
    state.view = btn.dataset.view;
    [...e.currentTarget.querySelectorAll('.pill')].forEach((b) => b.classList.toggle('active', b === btn));
    applyView();
  });
  document.getElementById('actionPills').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    state.action = btn.dataset.action;
    state.autoT = 0;
    state.autoPhase = 'idle';
    vrmAnim.attackT = 0; bAnim.attackT = 0; vrmAnim.t = 0; bAnim.t = 0;
    [...e.currentTarget.querySelectorAll('.pill')].forEach((b) => b.classList.toggle('active', b === btn));
    document.getElementById('status').textContent = '动作：' + btn.textContent;
  });
  document.getElementById('camPills').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-cam]');
    if (!btn) return;
    state.cam = btn.dataset.cam;
    [...e.currentTarget.querySelectorAll('.pill')].forEach((b) => b.classList.toggle('active', b === btn));
    applyView();
  });
  const speed = document.getElementById('speed');
  speed.addEventListener('input', () => {
    state.speed = parseFloat(speed.value);
    document.getElementById('speedVal').textContent = state.speed.toFixed(2) + 'x';
  });
}

let frames = 0;
let fps = 0;
let lastFps = performance.now();
function frame2() {
  requestAnimationFrame(frame2);
  const now = performance.now();
  let dt = Math.min(0.05, (now - (frame2._prev || now)) / 1000);
  frame2._prev = now;

  if (state.hitStop > 0) {
    state.hitStop -= dt;
    dt *= 0.15;
  }
  updateAuto(dt);
  const phase = currentPhase();
  {
    const attacking = phase === 'attack' && state.cam !== 'face';
    targetA.visible = (state.view === 'side' || state.view === 'a') && attacking;
    targetB.visible = (state.view === 'side' || state.view === 'b') && attacking;
  }
  if (phase !== 'attack') { slashA.visible = false; slashB.visible = false; slashA.material.opacity = 0; slashB.material.opacity = 0; }
  animateVRM(dt, phase, state.speed);
  animateRigB(dt, phase, state.speed);
  paintCobble(state.cobbleOffset * 0.55);
  cobbleTex.needsUpdate = true;
  for (const sp of sparks) {
    if (sp.life <= 0) continue;
    sp.life -= dt;
    sp.vel.y -= 6 * dt;
    sp.mesh.position.addScaledVector(sp.vel, dt);
    if (sp.life <= 0) sp.mesh.visible = false;
  }
  for (const t of [targetA, targetB]) {
    const ring = t.userData.ring;
    if (ring.material.opacity > 0) {
      ring.material.opacity = Math.max(0, ring.material.opacity - dt * 3);
      ring.scale.setScalar(1 + (1 - ring.material.opacity) * 0.5);
    }
  }
  controls.update();
  renderer.render(scene, camera);
  frames++;
  if (now - lastFps >= 500) {
    fps = Math.round((frames * 1000) / (now - lastFps));
    frames = 0; lastFps = now;
    document.getElementById('fps').textContent = fps + ' FPS';
  }
}

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

bindUI();
document.getElementById('status').textContent = '加载 VRM…';

Promise.all([loadVRM(), loadRigB()])
  .then(() => {
    document.getElementById('loading').classList.add('hidden');
    document.getElementById('hud').classList.remove('hidden');
    document.getElementById('status').textContent = '双正路已就绪';
    applyView();
    frame2();
  })
  .catch((err) => {
    console.error(err);
    document.getElementById('loading').innerHTML = '<div style="color:#ff8899;max-width:520px;padding:20px;text-align:center">加载失败：' + (err?.message || err) + '</div>';
  });


window.__dbgScene = scene;
