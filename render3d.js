// 穩當路試 — Sculta 動森風 3D 渲染層（只讀物理狀態，不改模擬）
import * as THREE from "three";
import { GLTFLoader } from "./vendor/GLTFLoader.js";

const M = "./assets/models/";
const FILES = { truck: "wl-truck.glb", wheel: "wl-wheel.glb", pot: "wl-pot.glb", crate: "wl-crate.glb",
  tree: "ac-tree.glb", house: "ac-house.glb", props: "ac-props.glb" };

const COL = {
  grass: 0x9fd36b, grassSide: 0x86bf58, dirt: 0xc79a66, dirtDeep: 0xa87c4e,
  road: 0xefdcb0, roadSide: 0xdcc596, ice: 0xd8f0fb, wet: 0xb9a98e,
  sky: 0xbfe3f2, fog: 0xc9e7f3,
  nightSky: 0x3a3a78, nightFog: 0x4a4a86,
  wood: 0xc99a62, woodD: 0xa87a48, hill: 0xa9d98a, hillFar: 0xbfe2aa
};

let renderer, scene, camera, canvas;
let hemi, sun, fill, moonLight;
let assets = {};
let ready = false, failed = false;
let staticGroup = null, staticMeta = null, staticNight = null;
let bodyMeshes = new Map();
let carRig = null;
let skyDay, skyNight, moon, stars;
let vfxPool = [];
let menuTime = 0;
let lastFrameT = performance.now();
const tmpV = new THREE.Vector3();

function mat(color, rough = 0.88, extra) {
  return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: rough, metalness: 0 }, extra || {}));
}
function hash01(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }

function cloneScene(g) {
  const c = g.clone(true);
  c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return c;
}

// group glb nodes by prefix into subgroups (for ac-props)
function splitProps(root) {
  const out = { lamp: new THREE.Group(), bench: new THREE.Group(), mailbox: new THREE.Group() };
  const kids = root.children.slice();
  for (const k of kids) {
    const n = k.name || "";
    if (n.startsWith("lamp")) out.lamp.add(k);
    else if (n.startsWith("mb")) out.mailbox.add(k);
    else out.bench.add(k);
  }
  // mailbox/bench were modelled offset in x: recentre
  recenter(out.bench); recenter(out.mailbox);
  return out;
}
function recenter(g) {
  const b = new THREE.Box3().setFromObject(g);
  const c = b.getCenter(new THREE.Vector3());
  g.children.forEach((ch) => { ch.position.x -= c.x; ch.position.z -= c.z; });
  g.children.forEach((ch) => { ch.position.y -= b.min.y; });
}

function makeSky() {
  const geo = new THREE.SphereGeometry(400, 24, 16);
  const mk = (top, bot) => {
    const m = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(top) }, bot: { value: new THREE.Color(bot) } },
      vertexShader: "varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform vec3 top; uniform vec3 bot; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y*1.4+0.15,0.0,1.0); gl_FragColor = vec4(mix(bot, top, h),1.0);\n#include <colorspace_fragment>\n}"
    });
    const s = new THREE.Mesh(geo, m); s.renderOrder = -10; s.frustumCulled = false; return s;
  };
  skyDay = mk(0x9fd6ef, 0xdff1f6);
  skyNight = mk(0x25265c, 0x5a4f8e);
  scene.add(skyDay); scene.add(skyNight);
  moon = new THREE.Group();
  const mm = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff1c4, fog: false }));
  moon.add(mm);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(2.3, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe6a8, transparent: true, opacity: 0.18, fog: false }));
  moon.add(glow);
  scene.add(moon);
  const sg = new THREE.BufferGeometry();
  const pts = [];
  for (let i = 0; i < 140; i++) {
    const a = hash01(i) * Math.PI * 2, e = 0.12 + hash01(i + 50) * 0.8;
    pts.push(Math.cos(a) * Math.cos(e) * 350, Math.sin(e) * 350, Math.sin(a) * Math.cos(e) * 350 - 50);
  }
  sg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xfff6d8, size: 1.6, sizeAttenuation: false, fog: false }));
  stars.frustumCulled = false;
  scene.add(stars);
}

// puffy cloud
function cloud(scale) {
  const g = new THREE.Group();
  const m = mat(0xfffbf2, 0.95);
  [[0, 0, 0.7], [0.7, -0.1, 0.5], [-0.7, -0.12, 0.48], [0.25, 0.3, 0.5]].forEach(([x, y, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); s.position.set(x, y, 0); s.scale.z = 0.7; g.add(s);
  });
  g.scale.setScalar(scale);
  return g;
}

export async function init() {
  canvas = document.createElement("canvas");
  canvas.id = "gl";
  const wrap = document.getElementById("wrap");
  wrap.insertBefore(canvas, wrap.firstChild);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(COL.fog, 40, 120);
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 900);
  hemi = new THREE.HemisphereLight(0xfff6e0, 0x9ccf7a, 1.25);
  sun = new THREE.DirectionalLight(0xfff0cf, 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 12, bottom: -12, near: 1, far: 80 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.03;
  fill = new THREE.DirectionalLight(0xd8ecff, 0.35);
  fill.position.set(6, 4, 10);
  moonLight = new THREE.DirectionalLight(0xc9d2ff, 0);
  scene.add(hemi, sun, sun.target, fill, moonLight, moonLight.target);
  makeSky();
  const loader = new GLTFLoader();
  const keys = Object.keys(FILES);
  const loaded = await Promise.all(keys.map((k) => loader.loadAsync(M + FILES[k])));
  keys.forEach((k, i) => { assets[k] = loaded[i].scene; });
  assets.propParts = splitProps(assets.props);
  ready = true;
  window.__wl3dReady = true;
}

// ---------- terrain ----------
function pathPts(p) { return (p && p.pts) ? p.pts : p; }

function groundAt(meta, x) {
  let best = null;
  for (const path of meta.paths) {
    const pts = pathPts(path);
    if (!pts || pts.length < 2) continue;
    if (x < pts[0].x || x > pts[pts.length - 1].x) continue;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (x < a.x || x > b.x) continue;
      const t = b.x === a.x ? 0 : (x - a.x) / (b.x - a.x);
      const y = a.y + (b.y - a.y) * t;
      if (best == null || y > best) best = y;
      break;
    }
  }
  return best;
}

const DEPTH = 4.2;        // 地形帶厚度（z）
const FRONT = DEPTH / 2;

function buildPathMesh(pts, surface, night) {
  const g = new THREE.Group();
  const n = pts.length;
  let minY = Infinity; pts.forEach((p) => { minY = Math.min(minY, p.y); });
  const bottom = minY - 70;
  const shape = new THREE.Shape();
  shape.moveTo(pts[0].x, bottom);
  for (let i = 0; i < n; i++) shape.lineTo(pts[i].x, pts[i].y);
  shape.lineTo(pts[n - 1].x, bottom);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: DEPTH, bevelEnabled: false, curveSegments: 1 });
  geo.translate(0, 0, -DEPTH / 2);
  // colour by height: top band lighter dirt
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const cTop = new THREE.Color(night ? 0xb08a60 : COL.dirt), cBot = new THREE.Color(night ? 0x7a5c40 : COL.dirtDeep);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) - (minY - 5)) / 5, 0, 1);
    c.copy(cBot).lerp(cTop, t);
    colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const dirt = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 }));
  dirt.receiveShadow = true; dirt.castShadow = true;
  g.add(dirt);

  // 路面帶：沿地面線往下 0.22 的帶子（上緣＝物理地面線），比土層略寬避免 z-fighting
  const band = 0.24;
  const D2 = DEPTH + 0.10;
  const bp = [], bi = [];
  const topC = surface === "ice" ? COL.ice : surface === "wet" ? COL.wet : (night ? 0x8fb86a : COL.grass);
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    bp.push(p.x, p.y + 0.004, D2 / 2, p.x, p.y - band, D2 / 2, p.x, p.y + 0.004, -D2 / 2);
  }
  for (let i = 0; i < n - 1; i++) {
    const a = i * 3, b = (i + 1) * 3;
    bi.push(a, b, a + 1, b, b + 1, a + 1);          // front
    bi.push(a, a + 2, b, b, a + 2, b + 2);          // top
  }
  const bg = new THREE.BufferGeometry();
  bg.setAttribute("position", new THREE.Float32BufferAttribute(bp, 3));
  bg.setIndex(bi); bg.computeVertexNormals();
  const bm = new THREE.Mesh(bg, mat(topC, surface === "ice" ? 0.35 : 0.9, { side: THREE.DoubleSide }));
  bm.receiveShadow = true;
  g.add(bm);
  // end caps of cliff faces: dirt already has them
  // 草地小花點綴（只在平緩處）
  return g;
}

function addScenery(group, meta, night, levelId) {
  const x0 = -6, x1 = meta.endX + 10;
  // 遠景圓丘
  const hillMat = mat(night ? 0x6b72a8 : 0xc4e6b0, 0.95);
  const hillMat2 = mat(night ? 0x767cb2 : COL.hill, 0.95);
  for (let x = x0 - 20, i = 0; x < x1 + 20; x += 9 + hash01(i) * 6, i++) {
    const r = 4 + hash01(i + 3) * 3.5;
    const h = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), i % 2 ? hillMat : hillMat2);
    h.scale.set(1.3, 0.55 + hash01(i + 7) * 0.3, 0.8);
    const gy = groundAt(meta, Math.max(0, Math.min(meta.endX, x))) || 0;
    h.position.set(x, gy - 1.6, -24 - hash01(i + 9) * 8);
    group.add(h);
  }
  // 中景：樹、小屋、長椅、信箱（放在後方 z<0，不擋車）
  let k = 0;
  const trees = [], houses = [];
  for (let x = x0; x < x1; x += 3.2, k++) {
    const gy = groundAt(meta, x);
    if (gy == null) continue;
    // 跳過坡度大的地方附近？照放，後方不影響
    const r = hash01(k * 3.7 + levelId * 11);
    const zBack = -1.45 - hash01(k + 21) * 0.5;
    if (r < 0.42) {
      const t = cloneScene(assets.tree);
      const s = 0.75 + hash01(k + 5) * 0.45;
      t.scale.setScalar(s); t.position.set(x + hash01(k + 2) * 1.5, gy - 0.05, zBack);
      t.rotation.y = hash01(k + 8) * 6.28;
      trees.push(t);
    } else if (r < 0.50) {
      const h = cloneScene(assets.house);
      const gyL = groundAt(meta, x - 0.9), gyR = groundAt(meta, x + 0.9);
      const baseY = Math.min(gy, gyL ?? gy, gyR ?? gy);
      h.scale.setScalar(0.82); h.position.set(x, baseY - 0.04, -1.72);
      houses.push(h);
      x += 3.6;
    } else if (r < 0.58) {
      const b = cloneScene(assets.propParts.bench);
      b.position.set(x, gy - 0.02, -1.55); trees.push(b);
    } else if (r < 0.63) {
      const m = cloneScene(assets.propParts.mailbox);
      m.position.set(x, gy - 0.02, -1.6); trees.push(m);
    }
  }
  trees.forEach((t) => group.add(t)); houses.forEach((t) => group.add(t));
  // 前景草叢：在地形帶前緣下方，不遮車
  const bushMat = mat(night ? 0x5f8a55 : 0x7cc257, 0.9);
  for (let x = x0, i = 0; x < x1; x += 1.6, i++) {
    if (hash01(i * 1.9 + 4) < 0.45) continue;
    const gy = groundAt(meta, x);
    if (gy == null) continue;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.32 + hash01(i) * 0.2, 12, 8), bushMat);
    b.scale.y = 0.7; b.position.set(x, gy - 0.75 - hash01(i + 1) * 0.5, FRONT + 0.15);
    b.castShadow = false; group.add(b);
  }
  // 雲
  for (let x = x0 - 10, i = 0; x < x1 + 10; x += 12 + hash01(i + 40) * 8, i++) {
    const c = cloud(0.9 + hash01(i + 2) * 0.8);
    const gy = groundAt(meta, Math.max(0, Math.min(meta.endX, x))) || 0;
    c.position.set(x, gy + 6.5 + hash01(i + 6) * 3, -12 - hash01(i) * 5);
    if (night) c.traverse((o) => { if (o.isMesh) o.material = mat(0x8d8ab8, 0.95); });
    group.add(c);
  }
  // 路燈：夜間發光，白天也擺著增添小鎮感
  for (let x = x0 + 4, i = 0; x < x1; x += 11, i++) {
    const gy = groundAt(meta, x);
    if (gy == null) continue;
    const l = cloneScene(assets.propParts.lamp);
    l.position.set(x, gy - 0.02, -1.7);
    if (night) l.traverse((o) => { if (o.isMesh && o.material && o.material.name === "lamp_glow") { o.material = o.material.clone(); o.material.emissive = new THREE.Color(0xffc870); o.material.emissiveIntensity = 2.2; } });
    group.add(l);
    if (night) {
      const pl = new THREE.PointLight(0xffc27a, 14, 11, 1.6);
      pl.position.set(x, gy + 2.8, -2.2);
      group.add(pl);
      const pool = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), new THREE.MeshBasicMaterial({ color: 0xffd79a, transparent: true, opacity: 0.22, depthWrite: false }));
      pool.rotation.x = -Math.PI / 2; pool.position.set(x, gy + 0.012, -0.6);
      group.add(pool);
    }
  }
}

function flagTexture(text, bg) {
  const c = document.createElement("canvas"); c.width = 128; c.height = 80;
  const g = c.getContext("2d");
  g.fillStyle = bg; g.fillRect(0, 0, 128, 80);
  g.fillStyle = "#fff8e6"; g.font = "bold 44px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 64, 42);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function addGoal(group, meta) {
  const goal = meta.goal;
  const gy = goal.y;
  // 旗門區地面標記
  const zone = new THREE.Mesh(new THREE.PlaneGeometry(goal.w, DEPTH - 0.4), new THREE.MeshBasicMaterial({ color: goal.dock ? 0xf2b85a : 0x7fc7a8, transparent: true, opacity: 0.55, depthWrite: false }));
  zone.rotation.x = -Math.PI / 2; zone.position.set(goal.x + goal.w / 2, gy + 0.012, 0);
  group.add(zone);
  [goal.x, goal.x + goal.w].forEach((x, i) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.6, 12), mat(0xfff6e0, 0.7));
    post.position.set(x, gy + 1.3, -1.7); post.castShadow = true; group.add(post);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), mat(0xf2b85a, 0.6));
    ball.position.set(x, gy + 2.65, -1.7); group.add(ball);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), new THREE.MeshStandardMaterial({ map: flagTexture(i ? "" : "終", goal.dock ? "#e39a3c" : "#f08a7a"), side: THREE.DoubleSide, roughness: 0.8 }));
    fl.position.set(x + 0.47, gy + 2.25, -1.7); group.add(fl);
  });
  // 終點後斷崖：加一道小圍籬提示
}

function addBridgePiers(group, meta, night) {
  const groups = [];
  let cur = null;
  for (const pr of meta.props || []) {
    if (pr.kind === "bridge" || pr.kind === "plank") {
      if (!cur || cur.kind !== pr.kind) { cur = { kind: pr.kind, items: [] }; groups.push(cur); }
      cur.items.push(pr);
    } else cur = null;
  }
  const woodM = mat(night ? 0x8a6644 : 0x9c7048, 0.88);
  for (const gp of groups) {
    const bs = gp.items.map((p) => p.body);
    const first = bs[0], last = bs[bs.length - 1];
    const xs = [first.getPosition().x - 0.3, last.getPosition().x + 0.3];
    if (bs.length >= 8) xs.push((first.getPosition().x + last.getPosition().x) / 2);
    const top = first.getPosition().y - 0.12;
    for (const x of xs) for (const z of [-1.25, 1.25]) {
      const pier = new THREE.Mesh(roundedBox(0.34, 7, 0.34, 0.08), woodM);
      pier.position.set(x, top - 3.5, z);
      pier.castShadow = true; pier.receiveShadow = true;
      group.add(pier);
    }
    if (gp.kind === "bridge") {
      // 橋下橫樑
      const x0 = xs[0], x1 = xs[1];
      for (const z of [-1.25, 1.25]) {
        const beam = new THREE.Mesh(roundedBox(x1 - x0 + 0.3, 0.22, 0.22, 0.05), woodM);
        beam.position.set((x0 + x1) / 2, top - 0.45, z);
        group.add(beam);
      }
    }
  }
}

function buildStatic(S) {
  if (staticGroup) { scene.remove(staticGroup); staticGroup.traverse((o) => { if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose(); }); }
  staticGroup = new THREE.Group();
  const meta = S.meta, night = S.night;
  if (meta && meta.paths) {
    const paths = meta.paths.filter((p) => { const q = pathPts(p); return q && q.length >= 2; });
    paths.forEach((path, pi) => {
      let pts = pathPts(path).map((p) => ({ x: p.x, y: p.y }));
      // 畫面外延伸：第一段往左、最後一段往右，避免看到地形盡頭
      if (pi === 0) pts.unshift({ x: pts[0].x - 40, y: pts[0].y });
      if (pi === paths.length - 1) pts.push({ x: pts[pts.length - 1].x + 40, y: pts[pts.length - 1].y });
      staticGroup.add(buildPathMesh(pts, (path && path.surface) || "ground", night));
    });
    addScenery(staticGroup, meta, night, (S.level && S.level.id) || 1);
    addGoal(staticGroup, meta);
    addBridgePiers(staticGroup, meta, night);
  } else {
    buildMenuScene(staticGroup);
  }
  scene.add(staticGroup);
  staticMeta = meta; staticNight = night;
  bodyMeshes = new Map();
}

function buildMenuScene(group) {
  // 首頁背後：起伏的草地與小鎮
  const pts = [];
  for (let i = 0; i <= 60; i++) { const x = -30 + i * 1.5; pts.push({ x, y: 0 }); }
  group.add(buildPathMesh(pts, "ground", false));
  const meta = { paths: [{ pts }], endX: 60, spawn: { x: 0, y: 0 } };
  addScenery(group, meta, false, 3);
  if (!menuCar) {
    menuCar = makeCarRig(true);
  }
  const gy = 0; // approx
}

// ---------- car ----------
let menuCar = null;
function makeCarRig(withBed) {
  const rig = new THREE.Group();
  const body = new THREE.Group(); // chassis-local, y up
  const truck = cloneScene(assets.truck);
  // 模型原點在地面、輪底 z=0；物理底盤原點在輪底上方 0.58
  truck.position.y = -0.58;
  const parts = {};
  truck.traverse((o) => { if (o.isMesh) parts[o.name] = o; });
  if (!withBed) { ["bed_floor", "bed_walls"].forEach((n) => { if (parts[n]) parts[n].visible = false; }); }
  body.add(truck);
  rig.add(body);
  rig.userData = { body, truck, parts, wheels: [], roofClone: null, dents: [], smoke: null, withBed };
  // dent patches
  const dentMat = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.9, transparent: true, opacity: 0.0 });
  const spots = { front: [1.13, 0.1, 0.62], rear: [-1.13, 0.12, 0.62], side: [0.2, 0.05, 0.685], roof: [-0.48, 1.12, 0.3] };
  for (const k of Object.keys(spots)) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), dentMat.clone());
    d.position.set(spots[k][0], spots[k][1], spots[k][2]);
    d.scale.set(1, 0.7, 0.25);
    body.add(d);
    rig.userData.dents.push({ k, mesh: d });
  }
  scene.add(rig);
  return rig;
}

function syncWheel(rig, idx, wb, broken) {
  let w = rig.userData.wheels[idx];
  if (!w) {
    w = cloneScene(assets.wheel);
    scene.add(w);
    rig.userData.wheels[idx] = w;
  }
  if (!wb) { w.visible = false; return; }
  w.visible = true;
  const p = wb.getPosition();
  w.position.set(p.x, p.y, 0.0);
  w.rotation.set(0, 0, wb.getAngle());
}

const baseColors = new WeakMap();
function tintDamage(rig, overall, wrecked) {
  const t = Math.min(1, overall * 1.1);
  rig.userData.truck.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    if (!baseColors.has(o.material)) { o.material = o.material.clone(); baseColors.set(o.material, o.material.color.clone()); }
    const base = baseColors.get(o.material);
    const dirty = new THREE.Color(wrecked ? 0x4a4038 : 0x7d7568);
    o.material.color.copy(base).lerp(dirty, t * (wrecked ? 0.7 : 0.45));
  });
}

function updateCar(S, rig) {
  const car = S.car;
  const ch = car.chassis;
  const p = ch.getPosition();
  rig.visible = true;
  rig.position.set(p.x, p.y, 0);
  rig.rotation.set(0, 0, ch.getAngle());
  const ud = rig.userData;
  const wantBed = !!car.bed;
  if (ud.withBed !== wantBed) { ["bed_floor", "bed_walls"].forEach((n) => { if (ud.parts[n]) ud.parts[n].visible = wantBed; }); ud.withBed = wantBed; }
  const d = car.dmg || {};
  const roofBroken = (car.breakables || []).some((b) => b.kind === "roof" && b.broken);
  if (ud.parts.roof) ud.parts.roof.visible = !roofBroken;
  if (roofBroken && car.roof) {
    if (!ud.roofClone) { ud.roofClone = ud.parts.roof.clone(); ud.roofClone.visible = true; scene.add(ud.roofClone); }
    const rp = car.roof.getPosition();
    ud.roofClone.visible = true;
    ud.roofClone.position.set(rp.x - (-0.48) * Math.cos(car.roof.getAngle()) , rp.y, 0);
    // roof mesh has geometry in model coords; align by putting model origin at roof body minus its local offset
    const a = car.roof.getAngle();
    const ox = -0.272, oy = 0.6007; // roof body centre relative to chassis
    ud.roofClone.position.set(rp.x - (ox * Math.cos(a) - oy * Math.sin(a)), rp.y - (ox * Math.sin(a) + oy * Math.cos(a)) - 0.58 * 0 , 0);
    ud.roofClone.rotation.set(0, 0, a);
    ud.roofClone.position.x += 0.58 * Math.sin(a) * 0; 
    // model offset: truck positioned at y=-0.58 in chassis frame
    ud.roofClone.position.x += Math.sin(a) * 0.58 * 0;
    const lx = 0, ly = -0.58;
    ud.roofClone.position.x += lx * Math.cos(a) - ly * Math.sin(a);
    ud.roofClone.position.y += lx * Math.sin(a) + ly * Math.cos(a);
  } else if (ud.roofClone) ud.roofClone.visible = false;
  if (ud.parts.bumper) ud.parts.bumper.visible = !d.bumperOff;
  // dents
  ud.dents.forEach(({ k, mesh }) => {
    const v = d[k] || 0;
    mesh.material.opacity = v > 0.2 ? Math.min(0.85, v) : 0;
    mesh.visible = v > 0.2;
    const s = 0.6 + v * 0.9;
    mesh.scale.set(s, s * 0.7, 0.25);
  });
  const overall = S.dmgOverall || 0;
  tintDamage(rig, overall, !!d.wrecked);
  // 懸吊受損：車身微微下沉傾斜（只影響外觀）
  const tilt = ((d.suspF || 0) - (d.suspR || 0)) * 0.06;
  ud.body.rotation.z = -tilt;
  ud.body.position.y = -((d.suspF || 0) + (d.suspR || 0)) * 0.03;
  syncWheel(rig, 0, car.rear && car.rear.body, false);
  syncWheel(rig, 1, car.front && car.front.body, false);
}

// ---------- dynamic bodies ----------
const boxGeoCache = new Map();
function roundedBox(w, h, d, r) {
  const key = [w.toFixed(3), h.toFixed(3), d.toFixed(3), r].join(",");
  if (boxGeoCache.has(key)) return boxGeoCache.get(key);
  r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const bev = Math.min(0.04, d / 4);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 4 });
  g.translate(0, 0, -(d - bev * 2) / 2);
  g.userData.shared = true;
  boxGeoCache.set(key, g);
  return g;
}

function fixtureKind(f) { const ud = f.getUserData(); return (ud && ud.kind) || ""; }

function makeBodyMesh(body, S) {
  const g = new THREE.Group();
  let any = false;
  for (let f = body.getFixtureList(); f; f = f.getNext()) {
    const kind = fixtureKind(f);
    const shape = f.getShape();
    const type = shape.getType();
    if (["chassis", "ballast", "wheel", "roof", "pot", "bed"].includes(kind)) continue;
    if (type === "chain" || type === "edge") continue;
    if (kind === "crate") {
      const c = cloneScene(assets.crate); g.add(c); any = true; continue;
    }
    if (type === "polygon") {
      const vs = shape.m_vertices;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const v of vs) { minX = Math.min(minX, v.x); maxX = Math.max(maxX, v.x); minY = Math.min(minY, v.y); maxY = Math.max(maxY, v.y); }
      const w = maxX - minX, h = maxY - minY;
      let mesh;
      if (kind === "seesaw" || kind === "bridge" || kind === "plank" || kind === "crossing") {
        mesh = new THREE.Mesh(roundedBox(w, Math.max(h, 0.2), kind === "bridge" ? DEPTH - 0.6 : DEPTH - 0.3, 0.05), mat(kind === "crossing" ? 0xd9a86a : COL.wood, 0.85));
        // 木紋條
        mesh.position.set((minX + maxX) / 2, (minY + maxY) / 2, 0);
      } else if (kind === "gate" || kind === "mover") {
        mesh = new THREE.Mesh(roundedBox(Math.max(w, 0.3), h, 2.2, 0.08), mat(kind === "gate" ? 0xf2a7a0 : 0xf2c879, 0.8));
        mesh.position.set((minX + maxX) / 2, (minY + maxY) / 2, 0);
        if (kind === "gate") {
          const stripe = new THREE.Mesh(roundedBox(Math.max(w, 0.3) + 0.02, h * 0.18, 2.24, 0.02), mat(0xfff6e0, 0.8));
          stripe.position.copy(mesh.position); mesh.add(stripe); stripe.position.set(0, 0, 0);
        }
      } else if (kind === "bumper") {
        mesh = new THREE.Mesh(roundedBox(0.18, 0.2, 1.08, 0.08), mat(0xf9e6c0, 0.8));
      } else if (kind === "wall" || kind === "endwall") {
        mesh = new THREE.Mesh(roundedBox(w, h, DEPTH - 0.2, 0.1), mat(0xd8c39a, 0.9));
        mesh.position.set((minX + maxX) / 2, (minY + maxY) / 2, 0);
      } else {
        mesh = new THREE.Mesh(roundedBox(w, h, 1.2, 0.06), mat(0xc99a62, 0.85));
        mesh.position.set((minX + maxX) / 2, (minY + maxY) / 2, 0);
      }
      mesh.castShadow = true; mesh.receiveShadow = true;
      g.add(mesh); any = true;
    }
  }
  if (!any) return null;
  scene.add(g);
  return g;
}

function syncBodies(S) {
  const seen = new Set();
  const car = S.car;
  const skip = new Set();
  if (car) {
    skip.add(car.chassis); if (car.roof) skip.add(car.roof);
    if (car.rear && car.rear.body) skip.add(car.rear.body);
    if (car.front && car.front.body) skip.add(car.front.body);
  }
  const cargoMeshes = [];
  for (let b = S.world.getBodyList(); b; b = b.getNext()) {
    if (skip.has(b)) continue;
    // cargo pot?
    let isPot = false, potItem = null;
    if (car && car.cargo) for (const c of car.cargo) if (c.body === b) { isPot = true; potItem = c; }
    let m = bodyMeshes.get(b);
    if (m === undefined) {
      if (isPot) {
        m = new THREE.Group();
        const pot = cloneScene(assets.pot);
        pot.position.y = -0.195;
        m.add(pot);
        m.userData.pot = pot;
        scene.add(m);
      } else m = makeBodyMesh(b, S);
      bodyMeshes.set(b, m);
    }
    if (!m) continue;
    seen.add(b);
    const p = b.getPosition();
    m.position.set(p.x, p.y, 0);
    m.rotation.set(0, 0, b.getAngle());
    if (isPot && potItem && potItem.broken && !m.userData.broken) {
      m.userData.broken = true;
      m.userData.pot.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.multiplyScalar(0.6); } });
      m.scale.set(1.15, 0.55, 1.15);
    }
  }
  for (const [b, m] of bodyMeshes) if (!seen.has(b)) { if (m) scene.remove(m); bodyMeshes.delete(b); }
}

// ---------- vfx ----------
const puffGeo = new THREE.SphereGeometry(1, 10, 8);
function syncVfx(S) {
  const list = S.vfx || [];
  while (vfxPool.length < list.length) {
    const m = new THREE.Mesh(puffGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, transparent: true, opacity: 0.8, depthWrite: false }));
    scene.add(m); vfxPool.push(m);
  }
  for (let i = 0; i < vfxPool.length; i++) {
    const m = vfxPool[i];
    if (i >= list.length) { m.visible = false; continue; }
    const v = list[i];
    const t = Math.min(1, (v.age || 0) / (v.life || 1));
    m.visible = true;
    m.position.set(v.x, v.y, 0.75);
    let r = v.r || 0.1, op = 1 - t, col = 0xffffff;
    if (v.kind === "smoke") { r = (v.r || 0.16) * (1 + t * 1.4); col = 0x9a948c; op = 0.75 * (1 - t); }
    else if (v.kind === "dust" || v.kind === "puff" || v.kind === "exhaust") { col = 0xf3e6cc; op = 0.6 * (1 - t); r *= 1 + t; }
    else if (v.kind === "spark") { col = 0xffd36a; r = 0.05; }
    else if (v.kind === "flame") { col = 0xff9a4a; }
    else if (v.kind === "confetti") { col = 0xf5a3b5; r = 0.07; }
    else if (v.kind === "debris") { col = 0xb08a60; r = 0.06; }
    else if (v.kind === "shock") { op = 0.3 * (1 - t); r = (v.r || 0.3) * (1 + t * 2); }
    m.material.color.set(col); m.material.opacity = op;
    m.scale.setScalar(Math.max(0.01, r));
  }
}

// ---------- camera & lights ----------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  const size = renderer.getSize(new THREE.Vector2());
  if (size.x !== w || size.y !== h) { renderer.setSize(w, h, false); }
  camera.aspect = w / h;
}
const FOV = 30;
function placeCamera(cx, cy, ax, ay, ppm, vw, vh, shakeX, shakeY) {
  const aspect = vw / vh;
  const visH = vh / ppm;
  const dist = (visH / 2) / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  // 讓世界點 (cx, cy) 落在畫面 (ax, ay)
  const halfH = visH / 2, halfW = halfH * aspect;
  const offX = (0.5 - ax) * 2 * halfW + (shakeX || 0) / ppm;
  const offY = -(0.5 - ay) * 2 * halfH - (shakeY || 0) / ppm;
  const tx = cx + offX, ty = cy + offY;
  const pitch = THREE.MathUtils.degToRad(17), yaw = THREE.MathUtils.degToRad(-9);
  camera.fov = FOV;
  camera.position.set(tx + Math.sin(yaw) * dist * Math.cos(pitch), ty + Math.sin(pitch) * dist, Math.cos(yaw) * dist * Math.cos(pitch));
  camera.up.set(0, 1, 0);
  camera.lookAt(tx, ty, 0);
  camera.near = 0.5; camera.far = dist + 500;
  camera.updateProjectionMatrix();
  return { tx, ty, dist };
}

function setNight(night, focus) {
  skyDay.visible = !night; skyNight.visible = night;
  moon.visible = night; stars.visible = night;
  if (night) {
    scene.fog.color.set(COL.nightFog);
    renderer.setClearColor(COL.nightSky);
    hemi.color.set(0x9fa8e8); hemi.groundColor.set(0x5a5a80); hemi.intensity = 1.35;
    sun.color.set(0xbcc6ff); sun.intensity = 0.95;
    fill.color.set(0xffd9a0); fill.intensity = 0.55;
    moonLight.intensity = 0.35; moonLight.color.set(0xffe2b0);
  } else {
    scene.fog.color.set(COL.fog);
    renderer.setClearColor(COL.sky);
    hemi.color.set(0xfff6e0); hemi.groundColor.set(0x9ccf7a); hemi.intensity = 1.25;
    sun.color.set(0xfff0cf); sun.intensity = 2.3;
    fill.color.set(0xd8ecff); fill.intensity = 0.35;
    moonLight.intensity = 0;
  }
}

let headL = null, tailGlow = null;
function ensureHeadlights() {
  if (headL) return;
  headL = new THREE.SpotLight(0xffe2a8, 0, 16, 0.55, 0.6, 1.2);
  scene.add(headL, headL.target);
  tailGlow = new THREE.PointLight(0xffc27a, 0, 6, 1.5);
  scene.add(tailGlow);
}

let frames = 0;
export function frame(S) {
  if (!ready) return;
  const now = performance.now();
  const dt = Math.min(0.1, (now - lastFrameT) / 1000); lastFrameT = now;
  resize();
  const night = !!S.night;
  if (staticMeta !== S.meta || staticNight !== night || !staticGroup) {
    buildStatic(S);
    if (carRig) { scene.remove(carRig); carRig.userData.wheels.forEach((w) => scene.remove(w)); if (carRig.userData.roofClone) scene.remove(carRig.userData.roofClone); carRig = null; }
    setNight(night);
  }
  ensureHeadlights();
  let focus;
  if (S.world && S.car && S.meta) {
    if (menuCar) { menuCar.visible = false; menuCar.userData.wheels.forEach((w) => (w.visible = false)); }
    if (!carRig) carRig = makeCarRig(!!S.car.bed);
    updateCar(S, carRig);
    syncBodies(S);
    syncVfx(S);
    placeCamera(S.camX, S.camY, S.camAx, S.camAy, S.ppm, S.viewW, S.viewH, S.shakeX, S.shakeY);
    const p = S.car.chassis.getPosition();
    focus = { x: p.x, y: p.y };
  } else {
    // 首頁：展示小車停在草地上
    if (carRig) { carRig.visible = false; carRig.userData.wheels.forEach((w) => (w.visible = false)); if (carRig.userData.roofClone) carRig.userData.roofClone.visible = false; }
    bodyMeshes.forEach((m) => { if (m) m.visible = false; });
    vfxPool.forEach((m) => (m.visible = false));
    if (!menuCar) menuCar = makeCarRig(true);
    menuCar.visible = true;
    menuTime += dt;
    const portrait = S.viewH > S.viewW * 1.15;
    const ppm = portrait ? S.viewW / 7.5 : Math.min(S.viewW / 14, S.viewH / 8);
    // 地面在畫面偏下
    const gy = Math.sin(0) * 0.5;
    menuCar.position.set(0, gy + 0.58 + 0.0, 0);
    menuCar.rotation.set(0, 0, 0);
    ["bed_floor", "bed_walls"].forEach((n) => { if (menuCar.userData.parts[n]) menuCar.userData.parts[n].visible = true; });
    if (menuCar.userData.parts.roof) menuCar.userData.parts.roof.visible = true;
    if (menuCar.userData.parts.bumper) menuCar.userData.parts.bumper.visible = true;
    tintDamage(menuCar, 0, false);
    [-0.805, 0.865].forEach((wx, i) => {
      let w = menuCar.userData.wheels[i];
      if (!w) { w = cloneScene(assets.wheel); scene.add(w); menuCar.userData.wheels[i] = w; }
      w.visible = true; w.position.set(wx, gy + 0.28, 0); w.rotation.set(0, 0, 0);
    });
    // 陶罐放在貨斗
    if (!menuCar.userData.pot) { const pot = cloneScene(assets.pot); scene.add(pot); menuCar.userData.pot = pot; }
    menuCar.userData.pot.visible = true;
    menuCar.userData.pot.position.set(0.5, gy + 0.58 + 0.445, 0);
    const camY = gy + (portrait ? 1.3 : 1.6);
    placeCamera(portrait ? 0.2 : 0, camY, 0.5, portrait ? 0.27 : 0.55, ppm, S.viewW, S.viewH, 0, 0);
    focus = { x: 0, y: gy };
  }
  // 首頁陶罐只在首頁顯示
  if (menuCar && menuCar.userData.pot && S.world) menuCar.userData.pot.visible = false;
  // lights follow car
  sun.position.set(focus.x - 7, focus.y + 14, 9);
  sun.target.position.set(focus.x, focus.y, 0);
  moonLight.position.set(focus.x + 6, focus.y + 12, 8);
  moonLight.target.position.set(focus.x, focus.y, 0);
  if (night && S.car) {
    const cp = S.car.chassis.getPosition(), a = S.car.chassis.getAngle();
    headL.intensity = 40;
    headL.position.set(cp.x + Math.cos(a) * 1.2, cp.y + 0.25, 0.3);
    headL.target.position.set(cp.x + Math.cos(a) * 8, cp.y - 1.2 + Math.sin(a) * 8, 0);
    tailGlow.intensity = 3; tailGlow.position.set(cp.x, cp.y + 0.6, 1.6);
  } else { headL.intensity = 0; tailGlow.intensity = 0; }
  skyDay.position.copy(camera.position); skyNight.position.copy(camera.position);
  stars.position.copy(camera.position);
  camera.updateMatrixWorld();
  {
    const dist = camera.position.distanceTo(new THREE.Vector3(0, 0, 0)) ;
    const d = 120;
    const hh = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * d;
    const hw = hh * camera.aspect;
    moon.position.set((camera.aspect < 0.7 ? -0.5 : 0.62) * hw, 0.66 * hh, -d).applyMatrix4(camera.matrixWorld);
  }
  scene.fog.near = camera.position.z + 14;
  scene.fog.far = camera.position.z + 70;
  renderer.render(scene, camera);
  frames++;
  if (frames > 1 && !window.__ready) window.__ready = true;
}

export function isReady() { return ready; }
