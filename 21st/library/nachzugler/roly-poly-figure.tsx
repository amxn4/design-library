// @ts-nocheck — generated from the checked React wrapper and original JS scene modules.
"use client";
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/lib/stage.js
import * as THREE from "three";
function createStage(canvas) {
  const _v = new THREE.Vector3();
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene();
  const environmentTarget = buildStudioEnv(renderer);
  scene.environment = environmentTarget.texture;
  scene.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 80);
  const hemi = new THREE.HemisphereLight(16767426, 13649962, 0.75);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(16773600, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -4e-4;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 5;
  scene.add(key, key.target);
  const rim = new THREE.DirectionalLight(8828671, 2.2);
  rim.position.set(6, 4, -7);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(16755082, 0.7);
  fill.position.set(5, 1, 8);
  scene.add(fill);
  const floorMats = [PALETTE.floorFront, PALETTE.floorFront, PALETTE.cream, PALETTE.floorFront, PALETTE.floorFront, PALETTE.floorFront].map((c, i) => new THREE.MeshStandardMaterial({ color: c, roughness: i === 2 ? 0.92 : 0.6, metalness: 0, envMapIntensity: i === 2 ? 0.25 : 0.6, emissive: i === 2 ? 16767408 : 0, emissiveIntensity: 0.28 }));
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), floorMats);
  floor.receiveShadow = true;
  scene.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShadowMaterial({ color: 7017988, opacity: 0.2 }));
  wall.receiveShadow = true;
  scene.add(wall);
  const world = { W: 10, H: 6, floorY: -2, ppu: 100, cy: 0, wpx: 1, hpx: 1 };
  const WALL_Z = -1.35, FLOOR_BACK = -1.35, FLOOR_FRONT = 0.9;
  const FRONT_PX = 54;
  function fit(wpx, hpx) {
    const aspect = wpx / hpx;
    const W = Math.max(5.5, 6.5 * aspect);
    const H = W / aspect;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(wpx, hpx, false);
    const fov = 24;
    const D2 = H / 2 / Math.tan(fov / 2 * Math.PI / 180);
    const cy = H * 0.34;
    camera.fov = fov;
    camera.aspect = aspect;
    camera.position.set(0, cy, D2);
    camera.far = D2 + 30;
    camera.setViewOffset(wpx, hpx, 0, cy / H * hpx, wpx, hpx);
    camera.updateProjectionMatrix();
    camera.lookAt(0, cy, 0);
    camera.updateMatrixWorld(true);
    const edgePx = (fy) => {
      _v.set(0, fy, FLOOR_FRONT).project(camera);
      return (-_v.y * 0.5 + 0.5) * hpx;
    };
    const e0 = edgePx(0), e1 = edgePx(1);
    const floorY = (hpx - FRONT_PX - e0) / (e1 - e0);
    Object.assign(world, { W, H, floorY, ppu: hpx / H, cy, wpx, hpx, frontPx: FRONT_PX });
    const fw = W + 12, ft = 4, fd = FLOOR_FRONT - FLOOR_BACK;
    floor.scale.set(fw, ft, fd);
    floor.position.set(0, floorY - ft / 2, (FLOOR_FRONT + FLOOR_BACK) / 2);
    wall.scale.set(W + 12, H + 10, 1);
    wall.position.set(0, 0, WALL_Z);
    const R = Math.max(W, H) / 2 + 3;
    key.position.set(-3.2, 6.2, 9.5);
    key.target.position.set(0, -0.5, 0);
    const sc = key.shadow.camera;
    sc.left = -R;
    sc.right = R;
    sc.top = R;
    sc.bottom = -R;
    sc.near = 1;
    sc.far = 40;
    sc.updateProjectionMatrix();
    return world;
  }
  function project(x, y, z = 0) {
    _v.set(x, y, z).project(camera);
    return { x: (_v.x * 0.5 + 0.5) * world.wpx, y: (-_v.y * 0.5 + 0.5) * world.hpx };
  }
  return { renderer, scene, camera, world, fit, project, key, rim, dispose: () => environmentTarget.dispose() };
}
function buildStudioEnv(renderer) {
  const env = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(30, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader: "varying vec3 vP; void main(){ vec3 top = vec3(1.0,0.62,0.45); vec3 mid = vec3(0.75,0.28,0.2); vec3 bot = vec3(0.22,0.07,0.2); float t = vP.y; vec3 c = t>0.0 ? mix(mid, top, t) : mix(mid, bot, -t); gl_FragColor = vec4(c,1.0); }"
    })
  );
  env.add(dome);
  const box = (w, h, color, x, y, z, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    env.add(m);
  };
  box(14, 9, 16774118, -12, 12, 14, 9);
  box(5, 14, 16765112, 16, 3, 8, 4);
  box(10, 3, 10274047, 6, 8, -16, 6);
  const pm = new THREE.PMREMGenerator(renderer);
  const target = pm.fromScene(env, 0.03);
  pm.dispose();
  env.traverse((object) => {
    object.geometry?.dispose();
    object.material?.dispose();
  });
  return target;
}
var PALETTE;
var init_stage = __esm({
  "src/lib/stage.js"() {
    "use strict";
    PALETTE = {
      ink: 1314874,
      cream: 16771535,
      floorFront: 1709125
    };
  }
});

// src/lib/dims.js
function torsoProfile() {
  const pts = [];
  const R = D.baseR;
  for (let i = 0; i <= 14; i++) {
    const a = -Math.PI / 2 + i / 14 * (Math.PI / 2);
    pts.push([Math.max(R * Math.cos(a), 1e-4), R * Math.sin(a)]);
  }
  pts.push([0.865, 0.2], [0.84, 0.42], [0.78, 0.62], [0.68, 0.82], [0.54, 0.99], [0.4, 1.12], [0.33, 1.22], [0.3, 1.3]);
  return pts;
}
function bucketOuterProfile() {
  return [
    [0, BUCKET.topY],
    [0.2, 0.995],
    [0.38, 0.97],
    [0.48, 0.92],
    [0.55, 0.8],
    [0.6, 0.62],
    [BUCKET.crownBaseR, 0.46],
    [0.7, 0.415],
    [BUCKET.brimR, 0.375],
    [BUCKET.brimR, BUCKET.edgeY],
    [BUCKET.crownBaseR, BUCKET.baseY]
  ];
}
function revolvePoints(profile, segments = 14) {
  const pts = [];
  for (const [r, y] of profile) {
    if (r < 1e-4) {
      pts.push(0, y, 0);
      continue;
    }
    for (let k = 0; k < segments; k++) {
      const a = k / segments * Math.PI * 2;
      pts.push(r * Math.cos(a), y, r * Math.sin(a));
    }
  }
  return pts;
}
function capOuterProfile() {
  const prof = [[0, D.capR]];
  for (const th of [0.3, 0.6, 0.9, D.capCut]) prof.push([D.capR * Math.sin(th), D.capR * Math.cos(th)]);
  prof.push([D.capR * Math.sin(D.capCut) + 0.07, D.capR * Math.cos(D.capCut) - 0.05]);
  return prof;
}
var D, BUCKET, HAT_LOW, HAT_HALF_WIDTH;
var init_dims = __esm({
  "src/lib/dims.js"() {
    "use strict";
    D = {
      baseR: 0.85,
      // radius of the rounded, weighted base (the roly-poly belly)
      weightR: 0.36,
      weightY: -0.46,
      // lead weight sits low inside the base sphere
      neckY: 1.2,
      // neck pivot, in torso space
      headOffset: 0.74,
      // head centre above the neck pivot
      headR: 0.72,
      // head collider radius
      capOff: { x: 0, y: 0.04, z: -0.03 },
      // cap origin relative to head centre
      capR: 0.8,
      capCut: 0.97
      // polar angle (rad) where the dome ends
    };
    BUCKET = { crownBaseR: 0.64, brimR: 0.78, baseY: 0.38, edgeY: 0.345, topY: 1 };
    HAT_LOW = { cap: D.capR * Math.cos(D.capCut) - 0.05, bucket: BUCKET.edgeY };
    HAT_HALF_WIDTH = { cap: D.capR * Math.sin(D.capCut) + 0.07, bucket: BUCKET.brimR };
  }
});

// src/lib/bust.js
import * as THREE2 from "three";
function canvasTexture(w, h, draw, { repeat, srgb = false } = {}) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE2.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE2.RepeatWrapping;
  if (repeat) t.repeat.set(repeat[0], repeat[1]);
  if (srgb) t.colorSpace = THREE2.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function shadowed(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}
function limb(a, b, r, mat) {
  const va = new THREE2.Vector3(...a), vb = new THREE2.Vector3(...b);
  const len = va.distanceTo(vb);
  const m = new THREE2.Mesh(new THREE2.CylinderGeometry(r, r, len, 10), mat);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE2.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return m;
}
function buildBust() {
  const fabricBump = canvasTexture(128, 128, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const v = 110 + Math.random() * 90;
      img.data.set([v, v, v, 255], i * 4);
    }
    g.putImageData(img, 0, 0);
  }, { repeat: [5, 4] });
  const ribBump = canvasTexture(32, 16, (g, w, h) => {
    for (let x = 0; x < w; x++) {
      const v = 128 + 120 * Math.sin(x / w * Math.PI * 2);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x, 0, 1, h);
    }
  }, { repeat: [34, 1] });
  const blush = canvasTexture(64, 64, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    r.addColorStop(0, "rgba(255,110,120,0.55)");
    r.addColorStop(1, "rgba(255,110,120,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  }, { srgb: true });
  blush.wrapS = blush.wrapT = THREE2.ClampToEdgeWrapping;
  const skin = new THREE2.MeshPhysicalMaterial({ color: SKIN, roughness: 0.52, sheen: 0.5, sheenColor: new THREE2.Color(16758164), sheenRoughness: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.5 });
  const skinShade = new THREE2.MeshStandardMaterial({ color: SKIN_SHADE, roughness: 0.6 });
  const jacket = new THREE2.MeshPhysicalMaterial({ color: 1711923, roughness: 0.62, sheen: 1, sheenColor: new THREE2.Color(6453184), sheenRoughness: 0.45, bumpMap: fabricBump, bumpScale: 0.35 });
  const jacketLight = new THREE2.MeshPhysicalMaterial({ color: 2896980, roughness: 0.5, sheen: 0.8, sheenColor: new THREE2.Color(8229080) });
  const shirt = new THREE2.MeshStandardMaterial({ color: 16774886, roughness: 0.75 });
  const navy = new THREE2.MeshPhysicalMaterial({ color: 1716078, roughness: 0.85, sheen: 0.6, sheenColor: new THREE2.Color(5929176), sheenRoughness: 0.7, bumpMap: ribBump, bumpScale: 1.4, side: THREE2.DoubleSide });
  const navyCuff = navy.clone();
  navyCuff.color = new THREE2.Color(1452383);
  const frameMat = new THREE2.MeshPhysicalMaterial({ color: 789524, roughness: 0.22, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.1 });
  const lensMat = new THREE2.MeshPhysicalMaterial({ color: 14084351, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.14, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false });
  const white = new THREE2.MeshStandardMaterial({ color: 16777215, roughness: 0.25 });
  const pupilMat = new THREE2.MeshStandardMaterial({ color: 1380378, roughness: 0.15, envMapIntensity: 2 });
  const brow = new THREE2.MeshStandardMaterial({ color: 2759447, roughness: 0.8 });
  const lip = new THREE2.MeshStandardMaterial({ color: 9056053, roughness: 0.5 });
  const mouthIn = new THREE2.MeshStandardMaterial({ color: 3804954, roughness: 0.7 });
  const zip = new THREE2.MeshStandardMaterial({ color: 11187414, roughness: 0.3, metalness: 0.7 });
  const torso = new THREE2.Group();
  torso.userData.pick = "torso";
  const prof = torsoProfile().map(([r, y]) => new THREE2.Vector2(r, y));
  const jacketMesh = shadowed(new THREE2.Mesh(new THREE2.LatheGeometry(prof, 72), jacket));
  jacketMesh.scale.z = 0.92;
  torso.add(jacketMesh);
  const sliceProfile = (y0, y1, grow) => prof.filter((p) => p.y >= y0 && p.y <= y1).map((p) => new THREE2.Vector2(p.x + grow, p.y));
  const slice = (y0, y1, grow, phi0, len, mat) => shadowed(new THREE2.Mesh(new THREE2.LatheGeometry(sliceProfile(y0, y1, grow), 6, phi0, len), mat));
  const shirtWedge = slice(0.8, 1.3, 0.014, -0.4, 0.8, shirt);
  const lapelL = slice(0.1, 1.25, 0.024, 0.4, 0.07, jacketLight);
  const lapelR = slice(0.1, 1.25, 0.024, -0.47, 0.07, jacketLight);
  const zipper = slice(0.08, 0.8, 0.02, -0.02, 0.04, zip);
  for (const m of [shirtWedge, lapelL, lapelR, zipper]) {
    m.scale.z = 0.92;
    torso.add(m);
  }
  const collar = shadowed(new THREE2.Mesh(new THREE2.TorusGeometry(0.335, 0.105, 14, 44), jacket), false, true);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.17;
  collar.scale.set(1, 0.92, 1);
  torso.add(collar);
  const neck = shadowed(new THREE2.Mesh(new THREE2.CylinderGeometry(0.25, 0.28, 0.34, 20), skinShade));
  neck.position.y = 1.32;
  torso.add(neck);
  const hem = shadowed(new THREE2.Mesh(new THREE2.TorusGeometry(0.862, 0.034, 10, 72), jacketLight));
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.16;
  hem.scale.set(1, 0.92, 1);
  torso.add(hem);
  const head = new THREE2.Group();
  head.userData.pick = "head";
  const face = new THREE2.Group();
  head.add(face);
  const skull = shadowed(new THREE2.Mesh(new THREE2.SphereGeometry(0.74, 48, 32), skin));
  skull.scale.set(1, 0.96, 0.95);
  face.add(skull);
  for (const s of [-1, 1]) {
    const ear = shadowed(new THREE2.Mesh(new THREE2.SphereGeometry(0.13, 16, 12), skin));
    ear.scale.set(0.45, 1, 0.8);
    ear.position.set(s * 0.72, -0.04, -0.02);
    face.add(ear);
  }
  const nose = shadowed(new THREE2.Mesh(new THREE2.SphereGeometry(0.088, 16, 12), skinShade));
  nose.scale.set(1, 1.15, 0.95);
  nose.position.set(0, -0.15, 0.665);
  face.add(nose);
  const eyes = [];
  const eyeRoots = new THREE2.Group();
  face.add(eyeRoots);
  const browMeshes = [];
  for (const s of [-1, 1]) {
    const root = new THREE2.Group();
    root.position.set(s * 0.27, -0.02, 0);
    eyeRoots.add(root);
    const white_ = new THREE2.Mesh(new THREE2.SphereGeometry(0.105, 20, 14), white);
    white_.scale.set(1, 1.08, 0.5);
    white_.position.z = 0.625;
    const pupil = new THREE2.Mesh(new THREE2.SphereGeometry(0.058, 16, 12), pupilMat);
    pupil.scale.z = 0.5;
    pupil.position.z = 0.655;
    const glint = new THREE2.Mesh(new THREE2.SphereGeometry(0.014, 8, 6), new THREE2.MeshBasicMaterial({ color: 16777215 }));
    glint.position.set(0.02, 0.025, 0.03);
    pupil.add(glint);
    root.add(white_, pupil);
    eyes.push({ root, white: white_, pupil });
    const rim = shadowed(new THREE2.Mesh(new THREE2.TorusGeometry(0.225, 0.036, 16, 56), frameMat), true, false);
    rim.position.set(s * 0.27, -0.02, 0.735);
    rim.scale.z = 0.7;
    const lens = new THREE2.Mesh(new THREE2.CircleGeometry(0.222, 40), lensMat);
    lens.position.set(s * 0.27, -0.02, 0.735);
    face.add(rim, lens);
    face.add(limb([s * 0.495, 0, 0.72], [s * 0.74, -0.01, 0], 0.019, frameMat));
    const b = shadowed(new THREE2.Mesh(new THREE2.CapsuleGeometry(0.03, 0.17, 4, 10), brow), true, false);
    b.rotation.z = Math.PI / 2 + s * 0.12;
    b.position.set(s * 0.27, 0.315, 0.655);
    face.add(b);
    browMeshes.push(b);
    const cheek = new THREE2.Mesh(new THREE2.PlaneGeometry(0.3, 0.2), new THREE2.MeshBasicMaterial({ map: blush, transparent: true, depthWrite: false }));
    cheek.position.set(s * 0.43, -0.2, 0.52);
    cheek.rotation.y = s * 0.6;
    face.add(cheek);
  }
  const bridge = new THREE2.Mesh(new THREE2.CylinderGeometry(0.017, 0.017, 0.1, 8), frameMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.04, 0.742);
  face.add(bridge);
  const smile = shadowed(new THREE2.Mesh(new THREE2.TorusGeometry(0.2, 0.027, 10, 32, 1.9), lip), true, false);
  smile.rotation.z = -Math.PI / 2 - 0.95;
  smile.position.set(0, -0.15, 0.625);
  smile.scale.z = 0.8;
  face.add(smile);
  const oMouth = shadowed(new THREE2.Mesh(new THREE2.SphereGeometry(0.095, 16, 12), mouthIn), false, false);
  oMouth.scale.set(1, 1.2, 0.35);
  oMouth.position.set(0, -0.35, 0.6);
  oMouth.visible = false;
  face.add(oMouth);
  function hatRoot(id) {
    const root = new THREE2.Group();
    root.userData.pick = "hat";
    root.userData.hatId = id;
    const look = new THREE2.Group();
    root.add(look);
    const tilt = new THREE2.Group();
    look.add(tilt);
    return { id, root, look, tilt, glowMats: [], glowColor: [0.2, 0.35, 0.9] };
  }
  const capHat = hatRoot("cap");
  capHat.tilt.rotation.x = 0.07;
  const dome = shadowed(new THREE2.Mesh(new THREE2.SphereGeometry(D.capR, 56, 28, 0, Math.PI * 2, 0, D.capCut), navy));
  dome.scale.set(1, 1, 0.98);
  capHat.tilt.add(dome);
  const cuffY = D.capR * Math.cos(D.capCut) - 0.02;
  const cuff = shadowed(new THREE2.Mesh(new THREE2.TorusGeometry(D.capR * Math.sin(D.capCut) + 0.025, 0.088, 16, 72), navyCuff));
  cuff.rotation.x = Math.PI / 2;
  cuff.position.y = cuffY;
  cuff.scale.set(1, 0.98, 0.8);
  capHat.tilt.add(cuff);
  const tag = shadowed(new THREE2.Mesh(new THREE2.BoxGeometry(0.2, 0.075, 0.025), new THREE2.MeshStandardMaterial({ color: 16771535, roughness: 0.6 })));
  tag.position.set(-0.28, cuffY - 0.01, D.capR * Math.sin(D.capCut) * 0.98 * 0.93 + 0.085);
  tag.rotation.y = -0.4;
  capHat.tilt.add(tag);
  capHat.glowMats = [navy, navyCuff];
  const bucketHat = hatRoot("bucket");
  bucketHat.tilt.rotation.x = -0.06;
  const limeMat = new THREE2.MeshPhysicalMaterial({ color: 13234493, roughness: 0.82, sheen: 0.7, sheenColor: new THREE2.Color(15400842), sheenRoughness: 0.6, bumpMap: fabricBump, bumpScale: 0.5, side: THREE2.DoubleSide });
  const bandMat = new THREE2.MeshPhysicalMaterial({ color: 2760550, roughness: 0.55, sheen: 0.8, sheenColor: new THREE2.Color(8220384), sheenRoughness: 0.5 });
  const outer = bucketOuterProfile().map(([r, y]) => new THREE2.Vector2(Math.max(r, 1e-4), y));
  const inner = [[0.58, 0.46], [0.56, 0.62], [0.5, 0.78], [0.38, 0.9], [0.2, 0.95], [1e-4, 0.96]].map(([r, y]) => new THREE2.Vector2(r, y));
  const shell = shadowed(new THREE2.Mesh(new THREE2.LatheGeometry([...outer, ...inner], 72), limeMat));
  shell.scale.z = 0.98;
  bucketHat.tilt.add(shell);
  const band = shadowed(new THREE2.Mesh(new THREE2.TorusGeometry(BUCKET.crownBaseR - 0.01, 0.05, 12, 72), bandMat));
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.52;
  band.scale.set(1, 0.98, 1);
  bucketHat.tilt.add(band);
  const stitchMat = new THREE2.MeshStandardMaterial({ color: 10469148, roughness: 0.9 });
  for (const [r, y] of [[0.72, 0.402], [0.76, 0.383]]) {
    const st_ = new THREE2.Mesh(new THREE2.TorusGeometry(r, 6e-3, 6, 72), stitchMat);
    st_.rotation.x = Math.PI / 2;
    st_.position.y = y;
    bucketHat.tilt.add(st_);
  }
  const eyeletMat = new THREE2.MeshStandardMaterial({ color: 1314874, roughness: 0.4, metalness: 0.4 });
  for (const sx of [-1, 1]) {
    const e = new THREE2.Mesh(new THREE2.CylinderGeometry(0.028, 0.028, 0.03, 12), eyeletMat);
    e.position.set(sx * 0.57, 0.68, 0);
    e.rotation.z = Math.PI / 2 - sx * 0.18;
    bucketHat.tilt.add(e);
  }
  bucketHat.glowMats = [limeMat];
  bucketHat.glowColor = [0.3, 0.3, 0.05];
  const hats = { cap: capHat, bucket: bucketHat };
  const cap = capHat.root;
  const st = { hover: 0, sq: 0, sqv: 0, gx: 0, gy: 0, yaw: 0, pitch: 0, surprise: 0, blink: 0, nextBlink: 1.5, glow: 0, bob: 0, bobV: 0, lastVy: 0 };
  function setLook(yaw, pitch, worn) {
    face.rotation.set(pitch, yaw, 0, "YXZ");
    for (const h of Object.values(hats)) h.look.rotation.set(h.id === worn ? pitch : 0, h.id === worn ? yaw : 0, 0, "YXZ");
  }
  function impact(dv) {
    st.sqv += Math.min(dv * 0.3, 2);
  }
  function animate(dt, gx, gy, calm, surprise, vy, worn, glows, hover = 0) {
    const kEye = 1 - Math.exp(-dt * 14), kHead = 1 - Math.exp(-dt * 5);
    const wEye = 0.55 + 0.45 * calm, wHead = 0.25 + 0.75 * calm;
    st.gx += (gx - st.gx) * kEye;
    st.gy += (gy - st.gy) * kEye;
    st.yaw += (gx * 0.34 * wHead - st.yaw) * kHead;
    st.pitch += (-gy * 0.2 * wHead - st.pitch) * kHead;
    setLook(st.yaw, st.pitch, worn);
    st.surprise += (surprise - st.surprise) * (1 - Math.exp(-dt * 10));
    st.hover += (hover - st.hover) * (1 - Math.exp(-dt * 9));
    const sdt = Math.min(dt, 1 / 30);
    st.sqv += (-st.sq * 260 - st.sqv * 11) * sdt;
    st.sq += st.sqv * sdt;
    st.sq = Math.max(-0.05, Math.min(0.12, st.sq));
    torso.scale.set(1 + st.sq * 0.45, 1 - st.sq, 1 + st.sq * 0.45);
    st.nextBlink -= dt;
    if (st.nextBlink < 0) {
      st.blink = 0.13;
      st.nextBlink = 2 + Math.random() * 3.5;
    }
    st.blink = Math.max(0, st.blink - dt);
    const lid = st.blink > 0 ? 0.1 : 1;
    const wide = 1 + st.surprise * 0.16 + st.hover * 0.09;
    for (const e of eyes) {
      e.root.scale.set(1, lid * wide, 1);
      e.pupil.position.x = st.gx * 0.05;
      e.pupil.position.y = st.gy * 0.045;
      e.pupil.scale.setScalar(1 - st.surprise * 0.18);
    }
    const open = st.surprise > 0.45;
    smile.visible = !open;
    oMouth.visible = open;
    smile.scale.x = 1 + st.hover * 0.12;
    browMeshes.forEach((b, i) => {
      b.position.y = 0.315 + st.surprise * 0.055 + st.hover * 0.03;
      b.rotation.z = Math.PI / 2 + (i ? 1 : -1) * (0.12 - st.surprise * 0.1);
    });
    const acc = (vy - st.lastVy) / Math.max(dt, 1e-3);
    st.lastVy = vy;
    st.bobV += (-acc * 16e-4 - st.bob * 260 - st.bobV * 14) * dt;
    st.bob = Math.max(-0.1, Math.min(0.1, st.bob + st.bobV * dt));
    skull.position.y = st.bob * 0.6;
    face.scale.y = 1 - st.bob * 0.5;
    for (const h of Object.values(hats)) {
      const g = glows && glows[h.id] || 0;
      for (const m of h.glowMats) m.emissive.setRGB(h.glowColor[0] * g, h.glowColor[1] * g, h.glowColor[2] * g);
    }
  }
  for (const root of [torso, head, capHat.root, bucketHat.root]) root.traverse((o) => {
    if (o.isMesh) o.userData.root = root;
  });
  return { torso, head, cap, bucket: bucketHat.root, hats, animate, impact, setLook, eyes, look: st };
}
var SKIN, SKIN_SHADE;
var init_bust = __esm({
  "src/lib/bust.js"() {
    "use strict";
    init_dims();
    SKIN = 15777173;
    SKIN_SHADE = 14917754;
  }
});

// src/lib/props.js
import * as THREE3 from "three";
function roundedBox(w, h, d, r, seg = 4) {
  const n = seg * 2 + 1;
  const g = new THREE3.BoxGeometry(1, 1, 1, n, n, n);
  const pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
  const half = 0.5 / n;
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  const v = new THREE3.Vector3(), c = new THREE3.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const sx = Math.sign(v.x) || 1, sy = Math.sign(v.y) || 1, sz = Math.sign(v.z) || 1;
    const fnx = Math.abs(nor.getX(i)), fny = Math.abs(nor.getY(i));
    c.set(v.x - Math.sign(v.x) * half, v.y - Math.sign(v.y) * half, v.z - Math.sign(v.z) * half);
    const nrm = c.clone().normalize();
    pos.setXYZ(i, nrm.x * r + sx * hx, nrm.y * r + sy * hy, nrm.z * r + sz * hz);
    nor.setXYZ(i, nrm.x, nrm.y, nrm.z);
    const p = new THREE3.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i));
    const nx = nor.getX(i), ny = nor.getY(i);
    if (fnx > 0.5) uv.setXY(i, (nx > 0 ? -p.z : p.z) / d + 0.5, p.y / h + 0.5);
    else if (fny > 0.5) uv.setXY(i, p.x / w + 0.5, (ny > 0 ? -p.z : p.z) / d + 0.5);
    else uv.setXY(i, (nor.getZ(i) > 0 ? p.x : -p.x) / w + 0.5, p.y / h + 0.5);
  }
  return g;
}
function labelTexture(text, bg, fg) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = fg;
  g.globalAlpha = 0.22;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(26, 26, S - 52, S - 52, 28);
  g.stroke();
  g.globalAlpha = 1;
  g.fillStyle = fg;
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 74;
  const font = (s) => `800 ${s}px "Avenir Next", "Helvetica Neue", Arial, sans-serif`;
  g.font = font(size);
  while (g.measureText(text).width > S - 80 && size > 30) {
    size -= 4;
    g.font = font(size);
  }
  g.fillText(text, S / 2, S / 2 + 4);
  const t = new THREE3.CanvasTexture(c);
  t.colorSpace = THREE3.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function buildBlock(spec, size) {
  const g = new THREE3.Group();
  g.userData.pick = "prop";
  const mat = new THREE3.MeshPhysicalMaterial({
    map: labelTexture(spec.name, spec.bg, spec.fg),
    roughness: 0.38,
    clearcoat: 0.7,
    clearcoatRoughness: 0.25,
    envMapIntensity: 0.9
  });
  const m = new THREE3.Mesh(roundedBox(size, size, size, size * 0.1, 4), mat);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  g.traverse((o) => {
    if (o.isMesh) o.userData.root = g;
  });
  return g;
}
function coinTexture(bg, fg) {
  const S = 256;
  const c = document.createElement("canvas");
  c.width = c.height = S;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, S, S);
  g.strokeStyle = fg;
  g.globalAlpha = 0.35;
  g.lineWidth = 8;
  g.beginPath();
  g.arc(S / 2, S / 2, 92, 0, Math.PI * 2);
  g.stroke();
  g.globalAlpha = 1;
  g.fillStyle = fg;
  g.beginPath();
  const cx = S / 2, cy = S / 2, R = 58, k = 12;
  g.moveTo(cx, cy - R);
  g.quadraticCurveTo(cx + k, cy - k, cx + R, cy);
  g.quadraticCurveTo(cx + k, cy + k, cx, cy + R);
  g.quadraticCurveTo(cx - k, cy + k, cx - R, cy);
  g.quadraticCurveTo(cx - k, cy - k, cx, cy - R);
  g.fill();
  const t = new THREE3.CanvasTexture(c);
  t.colorSpace = THREE3.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function buildCoin(radius, thick, bg, fg) {
  const g = new THREE3.Group();
  g.userData.pick = "prop";
  const face = new THREE3.MeshPhysicalMaterial({ map: coinTexture(bg, fg), roughness: 0.3, metalness: 0.25, clearcoat: 0.6, envMapIntensity: 1.1 });
  const edge = new THREE3.MeshPhysicalMaterial({ color: new THREE3.Color(bg), roughness: 0.3, metalness: 0.35, envMapIntensity: 1.1 });
  const geo = new THREE3.CylinderGeometry(radius, radius, thick, 48, 1);
  geo.rotateX(Math.PI / 2);
  const m = new THREE3.Mesh(geo, [edge, face, face]);
  m.castShadow = true;
  m.receiveShadow = true;
  g.add(m);
  g.traverse((o) => {
    if (o.isMesh) o.userData.root = g;
  });
  return g;
}
var BLOCKS;
var init_props = __esm({
  "src/lib/props.js"() {
    "use strict";
    BLOCKS = [
      { name: "another", bg: "#2a1f66", fg: "#ffe9cf" },
      { name: "loop", bg: "#c9f13d", fg: "#14103a" },
      { name: "toodo", bg: "#ff9ecb", fg: "#14103a" }
    ];
  }
});

// src/lib/params.js
var DEFAULTS;
var init_params = __esm({
  "src/lib/params.js"() {
    "use strict";
    DEFAULTS = {
      // world
      gravity: -24,
      // carrying: damped spring from the pointer to the grabbed point (mass-normalised, so a block and the bust follow alike)
      grabFreq: 30,
      // spring stiffness as natural frequency, rad/s
      grabDamp: 0.85,
      // damping ratio (1 = critical; a little under keeps some weight and overshoot)
      grabMaxAccel: 220,
      // cap on the pull at the grabbed point, units/s^2 (limits how violently a fast pointer yanks)
      grabSwing: 2,
      // angular damping while held: lower = the figure swings more freely from the point it hangs
      grabGrip: 0.5,
      // share of the pull applied at the grabbed point (1 = pure pendulum, 0 = pulled by the centre)
      grabCarry: 1,
      // share of the figure's weight the hand carries (1 = hangs level, 0 = sags like a rubber band)
      // throwing
      throwWindow: 90,
      // ms of pointer history used for the release velocity
      throwScale: 1,
      // multiplier on that velocity
      throwCap: 26,
      // max release speed, units/s
      // the roly-poly itself
      baseMass: 16,
      // lead weight in the belly
      comHeight: 0.48,
      // how far below the belly centre the weight sits (lower = rights itself harder)
      rockDamp: 12,
      // extra rocking damping while the base is on the floor, 1/s (wobble count and settle time)
      headSpring: 60,
      // torsional neck spring, N*m/rad
      headDamp: 1,
      // torsional neck damping
      neckStiff: 420,
      // neck spring joint: how firmly the head is held to the neck
      neckDamp: 6,
      // materials
      restitution: 0.22,
      // bounce of the belly
      ballFriction: 0.02,
      // belly on floor: near-ice, so it rocks in place instead of rolling into obstacles
      propRestitution: 0.3,
      propFriction: 0.65,
      blockMass: 3,
      coinMass: 1.2,
      rescue: 1,
      // 1 = the one rescue helper on (wobble kick when resting tilted on an obstacle); 0 = pure physics
      // hover reaction
      hoverPerk: 1,
      // coming to rest over the hero text: after this pause it rocks and scoots back towards its own side
      returnPause: 1.4,
      // seconds at rest over the text before it starts back
      returnSpeed: 4.5,
      // maximum homeward speed during the self-powered return, units/s
      returnRock: 1.2,
      // how far each scoot rocks it, rad/s of tilt
      returnPeriod: 0.65,
      // minimum seconds between hops (the next one waits for a landing)
      returnHop: 8.5,
      // hop take-off speed: clears loose toys instead of pushing a pile
      returnBalance: 100,
      // active balance during return/recovery only, never while dragging
      // sitting tilted or lifted on something loose that the wobble kicks could not shift
      perchTime: 1.8,
      // seconds before the loose thing is squeezed out from under it
      perchClearance: 0.02,
      // even a nearly flattened hat must not become a permanent support
      squeezeSpeed: 5
      // how fast it is squeezed out, units/s
    };
  }
});

// src/lib/physics.js
var physics_exports = {};
__export(physics_exports, {
  DT: () => DT,
  Physics: () => Physics
});
import RAPIER from "@dimforge/rapier3d-compat";
var initialization, DT, MAX_SPEED, MAX_SPIN, HAT_PROFILE, WORN_MASS, LOOSE_MASS, MASS_K, ALL, G, LOOSE_FILTER, WORN_FILTER, grp, QI, angleOf, wrap, quatZ, Physics;
var init_physics = __esm({
  "src/lib/physics.js"() {
    "use strict";
    init_dims();
    init_params();
    DT = 1 / 120;
    MAX_SPEED = 40;
    MAX_SPIN = 28;
    HAT_PROFILE = { cap: capOuterProfile, bucket: bucketOuterProfile };
    WORN_MASS = 0.08;
    LOOSE_MASS = 0.3;
    MASS_K = LOOSE_MASS / WORN_MASS;
    ALL = 65535;
    G = { WORLD: 1, BODY: 2, HEAD: 4, CAP: 8, PROP: 16 };
    LOOSE_FILTER = ALL;
    WORN_FILTER = ALL & ~G.HEAD & ~G.BODY;
    grp = (mem, filter) => (mem << 16 | filter) >>> 0;
    QI = { x: 0, y: 0, z: 0, w: 1 };
    angleOf = (body) => {
      const q = body.rotation();
      return 2 * Math.atan2(q.z, q.w);
    };
    wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    quatZ = (a) => ({ x: 0, y: 0, z: Math.sin(a / 2), w: Math.cos(a / 2) });
    Physics = class _Physics {
      static async create(params) {
        initialization ??= RAPIER.init();
        await initialization;
        return new _Physics(params);
      }
      constructor(params = {}) {
        this.R = RAPIER;
        this.p = { ...DEFAULTS, ...params };
        this.world = new RAPIER.World({ x: 0, y: this.p.gravity, z: 0 });
        this.world.timestep = DT;
        try {
          this.world.numSolverIterations = 8;
        } catch (e) {
        }
        this.queue = new RAPIER.EventQueue(true);
        this.steps = 0;
        this.entities = [];
        this.byCollider = /* @__PURE__ */ new Map();
        this.boundsBody = this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
        this.boundsColliders = [];
        this.bounds = { W: 10, H: 6, floorY: -2 };
        this.grab = null;
        this.figure = null;
        this.lean = 0;
        this.leanTries = 0;
        this.squeezeStreak = 0;
        this.lastSqueeze = -1e9;
        this.perch = 0;
        this.keepOut = [];
        this.homeX = 0;
        this.cover = 0;
        this.returning = false;
        this.returnClock = 0;
        this.returnStable = 0;
        this.recovering = 0;
        this.recoveryDir = 0;
        this.obstructed = 0;
        this.balanceRecovery = 0;
        this.stats = { lean: 0, respawn: 0, respawned: {}, squeeze: 0, returns: 0 };
        this.lastImpact = null;
        this.clock = () => this.steps * DT * 1e3;
        this.onCapKnock = null;
        this.onCapAttach = null;
      }
      // ---- world bounds: floor + walls + ceiling follow the visible viewport -------------------------
      setBounds(W, H, floorY) {
        const { world, R } = this;
        for (const c of this.boundsColliders) world.removeCollider(c, false);
        this.boundsColliders = [];
        W = W - 0.36;
        this.bounds = { W, H, floorY };
        const add = (hx, hy, cx, cy, vertical = true) => {
          const desc = R.ColliderDesc.cuboid(hx, hy, 2).setTranslation(cx, cy, 0).setFriction(vertical ? 0 : 0.9).setFrictionCombineRule(vertical ? R.CoefficientCombineRule.Min : R.CoefficientCombineRule.Average).setRestitution(0.2).setCollisionGroups(grp(G.WORLD, ALL));
          this.boundsColliders.push(world.createCollider(desc, this.boundsBody));
        };
        add(W / 2 + 4, 1.5, 0, floorY - 1.5, false);
        add(1.5, H + 8, -W / 2 - 1.5, 0);
        add(1.5, H + 8, W / 2 + 1.5, 0);
        add(W / 2 + 4, 1.5, 0, H / 2 + 1.5);
      }
      // ---- body helpers ---------------------------------------------------------------------------
      _dyn(x, y, rot = 0, { lin = 0.05, ang = 0.2, sleep = true } = {}) {
        const desc = this.R.RigidBodyDesc.dynamic().setTranslation(x, y, 0).setRotation(quatZ(rot)).enabledTranslations(true, true, false).enabledRotations(false, false, true).setLinearDamping(lin).setAngularDamping(ang).setCanSleep(sleep).setCcdEnabled(true);
        return this.world.createRigidBody(desc);
      }
      _entity(kind, body, extra = {}) {
        const e = { kind, body, radius: 1, speed: 0, ...extra };
        this.entities.push(e);
        return e;
      }
      _collider(entity, desc) {
        const c = this.world.createCollider(desc, entity.body);
        this.byCollider.set(c.handle, entity);
        return c;
      }
      // ---- the figure: torso(base) + head + cap ---------------------------------------------------
      spawnFigure(x, y, visuals) {
        const { R } = this;
        const torsoBody = this._dyn(
          x,
          y,
          0,
          { lin: 0.06, ang: 0.5, sleep: false }
          /* sleeping would freeze a slow, still-tilted wobble */
        );
        const torso = this._entity("torso", torsoBody, { radius: 1.5, visual: visuals.torso });
        const p = this.p;
        torso.cols = [];
        torso.ball = this._collider(torso, R.ColliderDesc.ball(D.baseR).setMass(0.15).setFriction(p.ballFriction).setFrictionCombineRule(R.CoefficientCombineRule.Min).setRestitution(p.restitution).setCollisionGroups(grp(G.BODY, ALL & ~G.HEAD)));
        torso.cols.push(torso.ball);
        const pts = [];
        for (const [r, h] of torsoProfile()) {
          if (h < 0.1) continue;
          for (let k = 0; k < 12; k++) {
            const a = k / 12 * Math.PI * 2;
            pts.push(r * Math.cos(a) * 0.94, h, r * Math.sin(a) * 0.9);
          }
        }
        torso.cols.push(this._collider(torso, R.ColliderDesc.convexHull(new Float32Array(pts)).setMass(0.3).setFriction(0.5).setRestitution(0.2).setCollisionGroups(grp(G.BODY, ALL & ~G.HEAD))));
        torso.weight = this._collider(torso, R.ColliderDesc.ball(D.weightR).setTranslation(0, -p.comHeight, 0).setMass(p.baseMass).setCollisionGroups(grp(G.BODY, ALL & ~G.HEAD)));
        const hx = x, hy = y + D.neckY + D.headOffset;
        const headBody = this._dyn(hx, hy, 0, { lin: 0.05, ang: 0.15, sleep: false });
        const head = this._entity("head", headBody, { radius: 0.8, visual: visuals.head });
        this._collider(head, R.ColliderDesc.ball(D.headR).setMass(0.35).setFriction(0.5).setRestitution(0.3).setCollisionGroups(grp(G.HEAD, ALL & ~G.BODY)));
        const cap = this._makeHat("cap", hx + D.capOff.x, hy + D.capOff.y, visuals.cap);
        const fig = { torso, head, cap, hats: [cap], worn: null, hatJoint: null, neck: null };
        this.figure = fig;
        this._makeNeck();
        this._attachHat(cap, { initial: true });
        return fig;
      }
      _makeNeck() {
        const { R } = this;
        const { torso, head } = this.figure;
        if (this.figure.neck) this.world.removeImpulseJoint(this.figure.neck, true);
        const neck = this.world.createImpulseJoint(
          R.JointData.spring(0, this.p.neckStiff, this.p.neckDamp, { x: 0, y: D.neckY, z: 0 }, { x: 0, y: -D.headOffset, z: 0 }),
          torso.body,
          head.body,
          true
        );
        neck.setContactsEnabled(false);
        this.figure.neck = neck;
      }
      // A hat is a light body with a convex-hull collider revolved from its profile. Worn: fixed to the head (joint).
      // Loose: an ordinary prop. Exactly one hat is worn at a time.
      _makeHat(id, x, y, visual) {
        const { R } = this;
        const body = this._dyn(x, y, 0, { lin: 0.05, ang: 0.3, sleep: false });
        const hat = this._entity("hat", body, { id, radius: HAT_HALF_WIDTH[id] + 0.1, visual, attached: false, autoSeat: true, handback: false, ghost: 0, ghostBody: 0, noSnap: 0, filter: LOOSE_FILTER });
        hat.collider = this._collider(hat, R.ColliderDesc.convexHull(new Float32Array(revolvePoints(HAT_PROFILE[id]()))).setMass(LOOSE_MASS).setFriction(0.45).setRestitution(0.3).setActiveEvents(R.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(500).setCollisionGroups(grp(G.CAP, LOOSE_FILTER)));
        hat.filter = LOOSE_FILTER;
        return hat;
      }
      // The second hat, lying loose (e.g. on the floor among the props).
      spawnHat(id, x, y, rot, visual) {
        const hat = this._makeHat(id, x, y, visual);
        hat.body.setRotation(quatZ(rot), true);
        this.figure.hats.push(hat);
        this.figure[id] = hat;
        return hat;
      }
      _seatOf(hat) {
        const { head } = this.figure;
        const ha = angleOf(head.body), hp = head.body.translation();
        const c = Math.cos(ha), s = Math.sin(ha);
        return { x: hp.x + c * D.capOff.x - s * D.capOff.y, y: hp.y + s * D.capOff.x + c * D.capOff.y, a: ha };
      }
      // Put `hat` on the head. If another hat is worn it comes off and drops (a swap).
      _attachHat(hat, { initial = false } = {}) {
        const { R, world } = this;
        const fig = this.figure;
        if (hat.attached) return;
        if (this.grab && this.grab.entity === hat) this.cancelGrab();
        if (fig.worn && fig.worn !== hat) {
          const seatX = this._seatOf(hat).x, from = hat.body.translation().x;
          this.detachHat(fig.worn, { pop: false, swap: true, dir: Math.sign(from - seatX) || (seatX > 0 ? -1 : 1) });
        }
        const t = this._seatOf(hat);
        hat.body.setTranslation({ x: t.x, y: t.y, z: 0 }, true);
        hat.body.setRotation(quatZ(t.a), true);
        hat.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        hat.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
        const joint = world.createImpulseJoint(
          R.JointData.fixed({ x: D.capOff.x, y: D.capOff.y, z: 0 }, QI, { x: 0, y: 0, z: 0 }, QI),
          fig.head.body,
          hat.body,
          true
        );
        joint.setContactsEnabled(false);
        fig.hatJoint = joint;
        fig.worn = hat;
        hat.attached = true;
        hat.autoSeat = true;
        hat.handback = false;
        hat.ghost = 0;
        hat.ghostBody = 0;
        hat.noSnap = 0;
        hat.dwell = 0;
        hat.collider.setMass(WORN_MASS);
        this._hatFilter(hat);
        if (!initial && this.onHatSeat) this.onHatSeat(hat);
      }
      // Take the worn hat off: knocked off / popped (pop), or handed back in a swap.
      detachHat(hat = this.figure.worn, { pop = true, swap = false, dir = 1 } = {}) {
        const fig = this.figure;
        if (!hat || !hat.attached) return;
        this.world.removeImpulseJoint(fig.hatJoint, true);
        fig.hatJoint = null;
        fig.worn = null;
        hat.attached = false;
        hat.autoSeat = !swap;
        hat.handback = swap;
        hat.ghost = swap ? 0.7 : 0.45;
        hat.ghostBody = swap ? 0.8 : 0.6;
        hat.noSnap = swap ? 1.6 : 0.45;
        hat.collider.setMass(LOOSE_MASS);
        this._hatFilter(hat);
        if (swap) {
          hat.body.applyImpulse({ x: dir * 0.32 * MASS_K, y: 0.3 * MASS_K, z: 0 }, true);
          hat.body.applyTorqueImpulse({ x: 0, y: 0, z: -dir * 0.03 * MASS_K }, true);
        } else if (pop) {
          hat.body.applyImpulse({ x: dir * 0.22 * MASS_K, y: 0.55 * MASS_K, z: 0 }, true);
          hat.body.applyTorqueImpulse({ x: 0, y: 0, z: -dir * 0.06 * MASS_K }, true);
        }
        if (!swap && this.onCapKnock) this.onCapKnock(hat);
      }
      // A loose hat ignores the head while it is in the hand (so a hat jammed between head and shoulder can be pulled out) or has just
      // come off, and ignores the torso just after coming off; otherwise it collides with everything.
      _hatFilter(hat) {
        let f = LOOSE_FILTER;
        if (hat.attached) f = WORN_FILTER;
        else {
          if (hat.ghost > 0 || hat.held) f &= ~G.HEAD;
          if (hat.ghostBody > 0) f &= ~G.BODY;
          if (hat.held || hat.ghost > 0 || hat.ghostBody > 0 || hat.handback) f &= ~G.CAP;
        }
        if (f !== hat.filter) {
          hat.filter = f;
          hat.collider.setCollisionGroups(grp(G.CAP, f));
        }
      }
      // Is a loose hat close enough to the head to seat? It cannot overlap the head (they collide), so a hat dropped
      // on top rests on the skull, a fraction above the seat: that counts. `tight` (hat still in the hand) is a bit stricter.
      _hatNearSeat(hat, tight = false) {
        const { head } = this.figure;
        const ha = angleOf(head.body), hp = head.body.translation();
        const c = Math.cos(ha), s = Math.sin(ha);
        const cp = hat.body.translation();
        const dx = cp.x - hp.x, dy = cp.y - hp.y;
        const lx = dx * c + dy * s, ly = -dx * s + dy * c;
        return tight ? Math.abs(lx) < 0.75 && ly > -0.3 && ly < 1.5 : Math.abs(lx) < 0.95 && ly > -0.4 && ly < 2.3;
      }
      // where a hat is in head space and what is stopping it from seating (debug / tests)
      hatInfo(hat) {
        const { head } = this.figure;
        const ha = angleOf(head.body), hp = head.body.translation(), cp = hat.body.translation();
        const dx = cp.x - hp.x, dy = cp.y - hp.y, c = Math.cos(ha), s = Math.sin(ha);
        return { lx: +(dx * c + dy * s).toFixed(2), ly: +(-dx * s + dy * c).toFixed(2), near: this._hatNearSeat(hat), tight: this._hatNearSeat(hat, true), ghost: +hat.ghost.toFixed(2), noSnap: +hat.noSnap.toFixed(2), held: !!hat.held, speed: +hat.speed.toFixed(2) };
      }
      hatSnapReady(hat) {
        return !!hat && !hat.attached && this._hatNearSeat(hat, true);
      }
      // let go without a throw (used when a held hat seats itself)
      cancelGrab() {
        const g = this.grab;
        if (!g) return;
        g.body.setAngularDamping(g.angDamp);
        g.entity.held = false;
        this.grab = null;
      }
      // ---- props ----------------------------------------------------------------------------------
      spawnBlock(x, y, size, rot, visual) {
        const { R } = this;
        const body = this._dyn(x, y, rot, { lin: 0.04, ang: 0.25 });
        const e = this._entity("block", body, { radius: size * 0.75, visual, size, ghostBody: 0 });
        const br = size * 0.1, h = size / 2;
        e.collider = this._collider(e, R.ColliderDesc.roundCuboid(h - br, h - br, h - br, br).setMass(this.p.blockMass).setFriction(this.p.propFriction).setRestitution(this.p.propRestitution).setCollisionGroups(grp(G.PROP, ALL)));
        return e;
      }
      spawnCoin(x, y, radius, thick, rot, visual) {
        const { R } = this;
        const body = this._dyn(x, y, rot, { lin: 0.03, ang: 0.08 });
        const e = this._entity("coin", body, { radius: radius * 1.05, visual, ghostBody: 0 });
        const br = thick * 0.28;
        e.collider = this._collider(e, R.ColliderDesc.roundCylinder(thick / 2 - br, radius - br, br).setRotation({ x: Math.SQRT1_2, y: 0, z: 0, w: Math.SQRT1_2 }).setMass(this.p.coinMass).setFriction(this.p.propFriction * 0.7).setRestitution(this.p.propRestitution + 0.15).setCollisionGroups(grp(G.PROP, ALL)));
        return e;
      }
      // ---- dragging: a damped spring from the pointer to the exact point that was grabbed ---------------
      // The pull acts on that point (not the centre of mass), so the body hangs and swings from it. The spring is
      // mass-normalised with the effective mass at the grabbed point, tracks the pointer velocity (no steady lag), and
      // the hand carries `grabCarry` of the weight, so the figure hangs level instead of sagging like a rubber band.
      pick(entity) {
        if (entity.kind === "head" || entity.kind === "hat" && entity.attached) return this.figure.torso;
        return entity;
      }
      // Clock for pointer timestamps. Defaults to simulation time (deterministic in tests); the page swaps in performance.now().
      now() {
        return this.clock();
      }
      beginGrab(entity, wx, wy, t = this.now()) {
        const e = this.pick(entity);
        if (e.kind === "hat" && !e.attached) {
          e.autoSeat = true;
          e.handback = false;
        }
        const b = e.body;
        const p = b.translation();
        const a = angleOf(b);
        const dx = wx - p.x, dy = wy - p.y;
        const c = Math.cos(-a), s = Math.sin(-a);
        this.grab = {
          entity: e,
          body: b,
          tx: wx,
          ty: wy,
          lx: dx * c - dy * s,
          ly: dx * s + dy * c,
          angDamp: b.angularDamping(),
          samples: [{ t, x: wx, y: wy }],
          vx: 0,
          vy: 0
        };
        b.setAngularDamping(this.p.grabSwing);
        b.wakeUp();
        e.held = true;
        return e;
      }
      moveGrab(wx, wy, t = this.now()) {
        const g = this.grab;
        if (!g) return;
        const { W, H, floorY } = this.bounds;
        g.tx = Math.max(-W / 2 + 0.2, Math.min(W / 2 - 0.2, wx));
        g.ty = Math.max(floorY + 0.2, Math.min(H / 2 - 0.2, wy));
        g.samples.push({ t, x: g.tx, y: g.ty });
        while (g.samples.length > 2 && t - g.samples[0].t > 260) g.samples.shift();
      }
      // Pointer velocity (units/s) over the last `windowMs` ms. A pointer that stopped before `now` counts as stopped.
      _pointerVelocity(g, now, windowMs) {
        const s = g.samples, last = s[s.length - 1];
        if (s.length < 2 || now - last.t > windowMs) return { x: 0, y: 0 };
        let first = s[0];
        for (let i = s.length - 1; i >= 0; i--) {
          if (last.t - s[i].t >= windowMs) {
            first = s[i];
            break;
          }
          first = s[i];
        }
        const dt = Math.max(last.t - first.t, 24) / 1e3;
        let vx = (last.x - first.x) / dt, vy = (last.y - first.y) / dt;
        const fade = Math.max(0, 1 - Math.max(0, now - last.t - windowMs * 0.4) / (windowMs * 0.6));
        return { x: vx * fade, y: vy * fade };
      }
      endGrab(t = this.now()) {
        const g = this.grab;
        if (!g) return;
        const b = g.body;
        b.setAngularDamping(g.angDamp);
        g.entity.held = false;
        const pv = this._pointerVelocity(g, t, this.p.throwWindow);
        if (g.entity.kind === "hat" && !g.entity.attached && g.entity.noSnap <= 0 && Math.hypot(pv.x, pv.y) < 4 && this._hatNearSeat(g.entity)) {
          this._attachHat(g.entity);
          this.lastRelease = { pointer: pv, speed: 0, samples: g.samples.length, seated: true };
          return;
        }
        let tx = pv.x * this.p.throwScale, ty = pv.y * this.p.throwScale;
        const tsp = Math.hypot(tx, ty);
        if (tsp > this.p.throwCap) {
          tx *= this.p.throwCap / tsp;
          ty *= this.p.throwCap / tsp;
        }
        const pos = b.translation(), a = angleOf(b), c = Math.cos(a), s = Math.sin(a);
        const com = b.worldCom();
        const ax = pos.x + g.lx * c - g.ly * s, ay = pos.y + g.lx * s + g.ly * c;
        const w = Math.max(-14, Math.min(14, b.angvel().z));
        const vx = tx + w * (ay - com.y), vy = ty - w * (ax - com.x);
        const sp = Math.hypot(vx, vy), MAX = this.p.throwCap + 6;
        const k = sp > MAX ? MAX / sp : 1;
        b.setLinvel({ x: vx * k, y: vy * k, z: 0 }, true);
        b.setAngvel({ x: 0, y: 0, z: w }, true);
        this.lastRelease = { pointer: pv, speed: Math.hypot(vx * k, vy * k), samples: g.samples.length };
        this.grab = null;
      }
      _applyGrab() {
        const g = this.grab, P = this.p;
        const b = g.body;
        const pos = b.translation();
        const a = angleOf(b);
        const c = Math.cos(a), s = Math.sin(a);
        const ax = pos.x + g.lx * c - g.ly * s;
        const ay = pos.y + g.lx * s + g.ly * c;
        const com = b.worldCom();
        const rx = ax - com.x, ry = ay - com.y;
        const lv = b.linvel();
        const w = b.angvel().z;
        const vx = lv.x - w * ry, vy = lv.y + w * rx;
        const pv = this._pointerVelocity(g, this.now(), 60);
        g.vx += (pv.x - g.vx) * 0.25;
        g.vy += (pv.y - g.vy) * 0.25;
        const fs = Math.hypot(g.vx, g.vy), FMAX = 30;
        const fx = fs > FMAX ? g.vx * FMAX / fs : g.vx, fy = fs > FMAX ? g.vy * FMAX / fs : g.vy;
        let ex = g.tx - ax, ey = g.ty - ay;
        const el = Math.hypot(ex, ey), EMAX = 2.4;
        if (el > EMAX) {
          ex *= EMAX / el;
          ey *= EMAX / el;
        }
        b.setAngvel({ x: 0, y: 0, z: w * Math.exp(-DT * P.grabSwing * 2.5) }, true);
        const W0 = P.grabFreq, Z = P.grabDamp;
        let axl = W0 * W0 * ex + 2 * Z * W0 * (fx - vx);
        let ayl = W0 * W0 * ey + 2 * Z * W0 * (fy - vy);
        const am = Math.hypot(axl, ayl);
        if (am > P.grabMaxAccel) {
          axl *= P.grabMaxAccel / am;
          ayl *= P.grabMaxAccel / am;
        }
        const m = b.mass();
        const I = b.principalInertia().z || 1;
        const al = Math.hypot(axl, ayl) || 1;
        const cross = (rx * ayl - ry * axl) / al;
        const meff = 1 / (1 / m + cross * cross / I);
        const gy = -this.world.gravity.y * m * P.grabCarry;
        const gr = P.grabGrip;
        b.applyImpulseAtPoint({ x: axl * meff * gr * DT, y: (ayl * meff * gr + gy) * DT, z: 0 }, { x: ax, y: ay, z: 0 }, true);
        if (gr < 1) b.applyImpulse({ x: axl * m * (1 - gr) * DT, y: ayl * m * (1 - gr) * DT, z: 0 }, true);
      }
      // ---- stepping -------------------------------------------------------------------------------
      step() {
        if (this.grab) this._applyGrab();
        if (this.figure) this._neckSpring();
        const vy0 = this.figure ? this.figure.torso.body.linvel().y : 0;
        this.world.step(this.queue);
        this.steps++;
        this.queue.drainContactForceEvents((ev) => {
          for (const h of [ev.collider1(), ev.collider2()]) {
            const e = this.byCollider.get(h);
            if (e && e.kind === "hat" && e.attached) {
              const lv = this.figure.head.body.linvel();
              this.detachHat(e, { pop: true, dir: lv.x >= 0 ? -1 : 1 });
            }
          }
        });
        for (const e of this.entities) {
          const v = e.body.linvel();
          let sp = Math.hypot(v.x, v.y);
          if (sp > MAX_SPEED) {
            e.body.setLinvel({ x: v.x / sp * MAX_SPEED, y: v.y / sp * MAX_SPEED, z: 0 }, true);
            sp = MAX_SPEED;
          }
          const w = e.body.angvel().z;
          if (Math.abs(w) > MAX_SPIN) e.body.setAngvel({ x: 0, y: 0, z: Math.sign(w) * MAX_SPIN }, true);
          e.speed = sp;
        }
        if (this.figure) {
          this._figureRules();
          const vy1 = this.figure.torso.body.linvel().y;
          if (vy0 < -2.5 && vy1 > vy0 + 1.2 && !this.figure.torso.held) this.lastImpact = { dv: vy1 - vy0, step: this.steps };
        }
      }
      // Torsional spring-damper between torso and head (bobble-head neck) with progressive end stops.
      _neckSpring() {
        const { torso, head } = this.figure;
        const rel = wrap(angleOf(head.body) - angleOf(torso.body));
        const w = head.body.angvel().z - torso.body.angvel().z;
        const K = this.p.headSpring, C = this.p.headDamp, LIM = 0.85, KSTOP = 120, CSTOP = 2.2;
        let tau = -K * rel - C * w;
        if (rel > LIM) tau -= KSTOP * (rel - LIM) + (w > 0 ? CSTOP * w : 0);
        else if (rel < -LIM) tau -= KSTOP * (rel + LIM) + (w < 0 ? CSTOP * w : 0);
        const J = tau * DT;
        head.body.applyTorqueImpulse({ x: 0, y: 0, z: J }, true);
        torso.body.applyTorqueImpulse({ x: 0, y: 0, z: -J }, true);
      }
      // ---- live parameter changes (the ?tune panel) ------------------------------------------------
      setParams(patch) {
        const old = { ...this.p };
        const P = Object.assign(this.p, patch);
        P.comHeight = Math.min(P.comHeight, D.baseR - D.weightR - 0.01);
        this.world.gravity = { x: 0, y: P.gravity, z: 0 };
        const f = this.figure;
        if (f) {
          f.torso.weight.setMass(P.baseMass);
          f.torso.weight.setTranslationWrtParent({ x: 0, y: -P.comHeight, z: 0 });
          f.torso.ball.setRestitution(P.restitution);
          f.torso.ball.setFriction(P.ballFriction);
          if (P.neckStiff !== old.neckStiff || P.neckDamp !== old.neckDamp) this._makeNeck();
        }
        for (const e of this.entities) {
          if (e.kind === "block") {
            e.collider.setMass(P.blockMass);
            e.collider.setFriction(P.propFriction);
            e.collider.setRestitution(P.propRestitution);
          }
          if (e.kind === "coin") {
            e.collider.setMass(P.coinMass);
            e.collider.setFriction(P.propFriction * 0.7);
            e.collider.setRestitution(P.propRestitution + 0.15);
          }
        }
      }
      // Hover reaction: a small, real nudge to the head so it perks up and bobs on its spring.
      perk(dir = 1) {
        if (!this.figure) return;
        const s = this.p.hoverPerk;
        this.figure.head.body.applyImpulse({ x: dir * 0.05 * s, y: 0.16 * s, z: 0 }, true);
        this.figure.head.body.applyTorqueImpulse({ x: 0, y: 0, z: -dir * 0.035 * s }, true);
      }
      _figureRules() {
        const { torso } = this.figure;
        const grounded = torso.body.translation().y - D.baseR - this.bounds.floorY < 0.06;
        if (!torso.held && grounded) {
          const w = torso.body.angvel().z;
          torso.body.setAngvel({ x: 0, y: 0, z: w * Math.exp(-DT * this.p.rockDamp) }, true);
          if (Math.abs(wrap(angleOf(torso.body))) < 0.6) {
            const v = torso.body.linvel();
            const k = Math.exp(-DT * this.p.rockDamp * 0.5);
            torso.body.setLinvel({ x: v.x * k, y: v.y, z: 0 }, true);
          }
        }
        const tilt = Math.abs(wrap(angleOf(torso.body)));
        const still = !torso.held && tilt > 0.045 && torso.speed < 0.12 && Math.abs(torso.body.angvel().z) < 0.35;
        this.lean = still && this.p.rescue ? this.lean + DT : Math.max(0, this.lean - 2 * DT);
        if (tilt < 0.03) this.leanTries = 0;
        if (this.lean > 1) {
          this.lean = 0;
          this.stats.lean++;
          this.leanTries++;
          const I = torso.body.principalInertia().z, sgn = -Math.sign(wrap(angleOf(torso.body)));
          torso.body.applyTorqueImpulse({ x: 0, y: 0, z: sgn * I * 3 * this.leanTries }, true);
          if (this.leanTries >= 3) {
            const m = torso.body.mass(), dir = -Math.sign(torso.body.translation().x) || 1;
            const f = Math.min(this.leanTries - 2, 4);
            torso.body.applyImpulse({ x: dir * m * 0.5 * f, y: m * (2 + f), z: 0 }, true);
          }
        }
        const lifted = torso.body.translation().y - D.baseR - this.bounds.floorY > this.p.perchClearance;
        const calm = !torso.held && torso.speed < 0.12 && Math.abs(torso.body.angvel().z) < 0.35;
        const obstructed = !torso.held && this.p.rescue && (lifted || tilt > 0.052) && torso.speed < 0.35 && Math.abs(torso.body.angvel().z) < 0.8;
        this.obstructed = obstructed ? this.obstructed + DT : Math.max(0, this.obstructed - DT);
        if (this.obstructed > this.p.perchTime * 0.45) {
          if (this._squeezeOut()) this.obstructed = 0;
        }
        let wallDir = 0;
        for (const part of [torso, this.figure.head]) {
          for (let i = 0; i < part.body.numColliders(); i++) this.world.contactPairsWith(part.body.collider(i), (c) => {
            if (c.handle === this.boundsColliders[1]?.handle) wallDir = 1;
            if (c.handle === this.boundsColliders[2]?.handle) wallDir = -1;
          });
        }
        if (this.p.rescue && !torso.held && wallDir && tilt > 0.08 && this.lean > 0.5) {
          this.recovering = 1.2;
          this.recoveryDir = wallDir;
        }
        if (this.recovering > 0 && !torso.held) {
          this.recovering -= DT;
          const b = torso.body, m = b.mass(), v = b.linvel();
          b.applyImpulse({ x: (this.recoveryDir * 2 - v.x) * m * DT * 8, y: 0, z: 0 }, true);
          this._balance(0);
        }
        if (this.balanceRecovery > 0 && !torso.held) {
          this.balanceRecovery -= DT;
          this._balance(0);
        }
        this.perch = calm && lifted && this.p.rescue ? this.perch + DT : Math.max(0, this.perch - 2 * DT);
        if (this.leanTries >= 1 && calm && this.lean > 0.5 || this.perch > this.p.perchTime * (this.steps - this.lastSqueeze < 120 * 8 ? 0.6 : 1)) {
          this.perch = 0;
          if (this._squeezeOut()) {
            this.leanTries = 0;
            this.lean = 0;
          }
        }
        for (const e of this.entities) {
          if (e.kind !== "block" && e.kind !== "coin") continue;
          if (e.ghostBody > 0) {
            e.ghostBody -= DT;
            if (e.ghostBody <= 0 && this._stillInsideFigure(e)) e.ghostBody = 0.1;
            if (e.ghostBody <= 0) e.collider.setCollisionGroups(grp(G.PROP, ALL));
          }
        }
        this._returnRule(grounded);
        for (const hat of this.figure.hats) {
          if (hat.attached) continue;
          if (hat.ghost > 0) hat.ghost -= DT;
          if (hat.noSnap > 0) hat.noSnap -= DT;
          if (hat.ghostBody > 0) {
            hat.ghostBody -= DT;
            if (hat.ghostBody <= 0 && this._stillInsideFigure(hat)) {
              hat.ghostBody = 0.1;
              hat.ghost = Math.max(hat.ghost, 0.1);
            }
          }
          if (hat.handback && !hat.held && hat.speed < 0.15 && Math.abs(hat.body.angvel().z) < 0.35) {
            let onFloor = false;
            this.world.contactPairsWith(hat.collider, (c) => {
              if (c.handle === this.boundsColliders[0]?.handle) onFloor = true;
            });
            const contact = this.figure.worn?.collider.contactCollider(hat.collider, 0.02);
            if (onFloor && (!contact || contact.distance >= 0.02)) hat.handback = false;
          }
          this._hatFilter(hat);
          if (hat.held) {
            if (hat.noSnap <= 0 && this._hatNearSeat(hat, true)) {
              this.grab.dwell = (this.grab.dwell || 0) + DT;
              if (this.grab.dwell > 0.12) {
                this._attachHat(hat);
                break;
              }
            } else if (this.grab) this.grab.dwell = 0;
          } else if (hat.autoSeat && hat.ghost <= 0 && hat.noSnap <= 0 && hat.speed < 4 && this._hatNearSeat(hat)) {
            this._attachHat(hat);
            break;
          }
        }
      }
      // Push everything loose that touches the figure out from under it (sideways, a little up), ignoring the figure for a moment.
      _squeezeOut() {
        const { torso } = this.figure;
        const tx = torso.body.translation().x;
        const seen = /* @__PURE__ */ new Set();
        const head = this.figure.head.body;
        const cols = [...torso.cols, ...Array.from({ length: head.numColliders() }, (_, i) => head.collider(i))];
        for (const col of cols) {
          this.world.contactPairsWith(col, (other) => {
            const e = this.byCollider.get(other.handle);
            if (!e || seen.has(e) || e.held) return;
            if (e.kind === "hat" ? e.attached : e.kind !== "block" && e.kind !== "coin") return;
            seen.add(e);
          });
        }
        const streak = this.steps - this.lastSqueeze < 120 * 8 ? Math.min(this.squeezeStreak + 1, 3) : 0;
        if (seen.size) {
          this.squeezeStreak = streak;
          this.lastSqueeze = this.steps;
        }
        for (const e of seen) {
          const dx = e.body.translation().x - tx;
          const dir = Math.abs(dx) > 0.25 ? Math.sign(dx) : tx > 0 ? -1 : 1;
          const gh = 0.7 + 0.2 * streak;
          if (e.kind === "hat") {
            e.ghostBody = gh + 0.1;
            e.ghost = gh + 0.1;
            e.noSnap = Math.max(e.noSnap, 1.2);
            this._hatFilter(e);
          } else {
            e.ghostBody = gh;
            e.collider.setCollisionGroups(grp(G.PROP, ALL & ~G.BODY & ~G.HEAD));
          }
          const v = e.body.linvel();
          e.body.setLinvel({ x: dir * this.p.squeezeSpeed * (1 + 0.35 * streak), y: Math.max(v.y, 0) + 1.5 + streak * 0.8, z: 0 }, true);
          e.body.setAngvel({ x: 0, y: 0, z: -dir * 3 }, true);
        }
        if (seen.size) {
          this.stats.squeeze++;
          this.balanceRecovery = 1;
        }
        return seen.size > 0;
      }
      // Never switch a squeezed object solid while it is still penetrating the figure. Doing so
      // injects a fresh solver kick and can create an endless hat/shoulder/wall cycle in a narrow room.
      // This geometric query ignores collision filters; ordinary collisions resume as soon as it is clear.
      _stillInsideFigure(e) {
        const parts = [this.figure.torso, this.figure.head];
        if (e.kind === "hat" && this.figure.worn && this.figure.worn !== e) parts.push(this.figure.worn);
        for (const part of parts) {
          for (let i = 0; i < part.body.numColliders(); i++) {
            const c = part.body.collider(i).contactCollider(e.collider, 0.02);
            if (c && c.distance < 0.02) {
              if (!e.held) {
                const tx = this.figure.torso.body.translation().x;
                const dir = Math.abs(tx) > this.bounds.W / 2 - 1.8 ? -Math.sign(tx) : Math.sign(e.body.translation().x - tx) || 1;
                const vx = e.body.linvel().x;
                e.body.applyImpulse({ x: (dir * this.p.squeezeSpeed * 0.6 - vx) * e.body.mass(), y: 0, z: 0 }, true);
              }
              return true;
            }
          }
        }
        return false;
      }
      // The hero text is printed on the wall, the figure stands in front of it. It may cover the text while carried or thrown, but
      // if it comes to rest over it, it rocks and scoots back towards its own side by itself.
      setKeepOut(rects, homeX) {
        this.keepOut = rects;
        this.homeX = homeX;
      }
      overlapsKeepOut(margin = 0) {
        if (!this.keepOut.length) return false;
        const { torso, head } = this.figure;
        const t = torso.body.translation(), h = head.body.translation(), a = angleOf(torso.body);
        const sh = { x: t.x - Math.sin(a) * 0.95, y: t.y + Math.cos(a) * 0.95 };
        const circles = [[t.x, t.y, D.baseR], [sh.x, sh.y, 0.7], [h.x, h.y, D.headR + 0.12]];
        for (const r of this.keepOut) {
          for (const [cx, cy, cr] of circles) {
            const dx = Math.max(r.x0 - cx, 0, cx - r.x1), dy = Math.max(r.y0 - cy, 0, cy - r.y1);
            if (dx * dx + dy * dy < (cr + margin) * (cr + margin)) return true;
          }
        }
        return false;
      }
      _returnRule(grounded) {
        const { torso } = this.figure;
        const P = this.p;
        if (!this.keepOut.length || torso.held || this.grab) {
          this.cover = 0;
          this.returning = false;
          this.returnStable = 0;
          return;
        }
        const x = torso.body.translation().x;
        const off = Math.abs(x - this.homeX) > 0.12;
        if (!this.returning) {
          const rest = torso.speed < 0.15 && Math.abs(torso.body.angvel().z) < 0.5;
          this.cover = off && rest && grounded && this.overlapsKeepOut(0.05) ? this.cover + DT : 0;
          if (this.cover > P.returnPause) {
            this.returning = true;
            this.returnClock = P.returnPeriod;
            this.returnStable = 0;
            this.stats.returns++;
          }
          return;
        }
        const b = torso.body, pos = b.translation(), v = b.linvel();
        this._balance(0);
        const dx = this.homeX - x;
        const onFloor = pos.y - D.baseR - this.bounds.floorY <= P.perchClearance;
        const desired = Math.sign(dx) * Math.min(P.returnSpeed, Math.abs(dx) * 5);
        b.applyImpulse({ x: (desired - v.x) * b.mass() * Math.min(1, DT * 16), y: 0, z: 0 }, true);
        const arrived = Math.abs(dx) < 0.12 && onFloor && torso.speed < 0.15 && Math.abs(wrap(angleOf(b))) < 0.04 && !this.overlapsKeepOut(0.05);
        this.returnStable = arrived ? this.returnStable + DT : 0;
        if (this.returnStable > 0.75) {
          this.returning = false;
          this.cover = 0;
          return;
        }
        this.returnClock += DT;
        if (this.returnClock < P.returnPeriod || Math.abs(wrap(angleOf(b))) > 0.3) return;
        if (!grounded && (Math.abs(v.y) > 0.2 || pos.y - D.baseR - this.bounds.floorY > 1.5)) return;
        if (Math.abs(dx) < 0.2) {
          if (!onFloor) this._squeezeOut();
          return;
        }
        this.returnClock = 0;
        const dir = Math.sign(dx) || 1, m = b.mass(), I = b.principalInertia().z;
        b.applyImpulse({ x: 0, y: m * P.returnHop, z: 0 }, true);
        b.applyTorqueImpulse({ x: 0, y: 0, z: -dir * I * P.returnRock }, true);
      }
      _balance(target) {
        const b = this.figure.torso.body, a = wrap(angleOf(b)), w = b.angvel().z;
        b.applyTorqueImpulse({ x: 0, y: 0, z: b.principalInertia().z * (this.p.returnBalance * (target - a) - 18 * w) * DT }, true);
      }
      // ---- safety net: nothing may be lost ---------------------------------------------------------
      // Returns the entities that were respawned.
      enforceBounds(dropX) {
        const { W, H, floorY } = this.bounds;
        const out = [];
        for (const e of this.entities) {
          if (e.kind === "head" || e.kind === "hat" && e.attached) continue;
          const p = e.body.translation();
          const bad = !Number.isFinite(p.x) || !Number.isFinite(p.y) || p.x < -W / 2 - 0.3 || p.x > W / 2 + 0.3 || p.y < floorY - (e.kind === "hat" ? 0.7 : 0.3) || p.y > H / 2 + (e.kind === "hat" ? 1.3 : 0.3);
          if (bad) {
            this.stats.respawn++;
            this.stats.respawned[e.kind] = (this.stats.respawned[e.kind] || 0) + 1;
            console.info("[figure] respawn", e.id || e.kind, p.x, p.y, "bounds", W, H, floorY);
            this.respawn(e, dropX);
            out.push(e);
          }
        }
        return out;
      }
      respawn(e, dropX) {
        const { W, H } = this.bounds;
        if (e.held) this.endGrab();
        const x = Math.max(-W / 2 + 1.2, Math.min(W / 2 - 1.2, dropX));
        const y = H / 2 - 1.3;
        if (e.kind === "torso") {
          this.placeFigure(x, y);
          return;
        }
        if (e.kind === "hat") {
          if (e.attached) return;
          e.noSnap = 1;
        }
        e.body.setTranslation({ x, y, z: 0 }, true);
        e.body.setRotation(quatZ(0), true);
        e.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        e.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      }
      placeFigure(x, y, angle = 0) {
        const { torso, head } = this.figure;
        const zero = { x: 0, y: 0, z: 0 };
        const wasWorn = this.figure.worn;
        if (wasWorn) {
          this.world.removeImpulseJoint(this.figure.hatJoint, true);
          this.figure.hatJoint = null;
          this.figure.worn = null;
          wasWorn.attached = false;
        }
        torso.body.setTranslation({ x, y, z: 0 }, true);
        torso.body.setRotation(quatZ(angle), true);
        torso.body.setLinvel(zero, true);
        torso.body.setAngvel(zero, true);
        const hl = D.neckY + D.headOffset;
        head.body.setTranslation({ x: x - Math.sin(angle) * hl, y: y + Math.cos(angle) * hl, z: 0 }, true);
        head.body.setRotation(quatZ(angle), true);
        head.body.setLinvel(zero, true);
        head.body.setAngvel(zero, true);
        if (wasWorn) this._attachHat(wasWorn, { initial: true });
      }
      // After a resize: keep everything inside the new box without teleporting what is already fine.
      fitToBounds() {
        const { W, floorY } = this.bounds;
        for (const e of this.entities) {
          if (e.kind === "head" || e.kind === "hat" && e.attached) continue;
          const p = e.body.translation();
          const r = e.kind === "torso" ? D.baseR : e.radius;
          const x = Math.max(-W / 2 + r, Math.min(W / 2 - r, p.x));
          const y = Math.max(floorY + r * 0.9, p.y);
          if (x !== p.x || y !== p.y) {
            if (e.kind === "torso") {
              const dx = x - p.x, dy = y - p.y;
              for (const part of [this.figure.head, this.figure.worn]) {
                if (!part) continue;
                const q = part.body.translation();
                part.body.setTranslation({ x: q.x + dx, y: q.y + dy, z: 0 }, true);
              }
            }
            e.body.setTranslation({ x, y, z: 0 }, true);
            e.body.wakeUp();
          }
        }
      }
      // ---- reading state --------------------------------------------------------------------------
      transform(e) {
        const p = e.body.translation();
        return { x: p.x, y: p.y, angle: angleOf(e.body) };
      }
      allResting() {
        return this.entities.every((e) => e.body.isSleeping() || e.speed < 0.15);
      }
      removeAll() {
        if (this.grab) this.endGrab();
        for (const e of this.entities) this.world.removeRigidBody(e.body);
        this.entities = [];
        this.byCollider.clear();
        this.figure = null;
        this.cover = 0;
        this.returning = false;
        this.returnClock = 0;
        this.returnStable = 0;
        this.lean = 0;
        this.leanTries = 0;
        this.perch = 0;
        this.recovering = 0;
        this.recoveryDir = 0;
        this.obstructed = 0;
        this.balanceRecovery = 0;
      }
      dispose() {
        this.removeAll();
        this.queue.free();
        this.world.free();
      }
    };
  }
});

// src/lib/mount.js
var mount_exports = {};
__export(mount_exports, {
  mountFigure: () => mountFigure
});
import * as THREE4 from "three";
function mountFigure({ host, resetBtn, hintEl, reduced, canvasClass, debug = false, settled = false }) {
  const cleanups = [];
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };
  let destroyed = false;
  const hero = host;
  const root = host;
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  canvas.className = canvasClass || "";
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.pointerEvents = "none";
  host.prepend(canvas);
  const stage = createStage(canvas);
  const { scene, camera, renderer } = stage;
  let world = stage.fit(hero.clientWidth, hero.clientHeight);
  const bust = buildBust();
  const BLOCK = 0.78, COIN_R = 0.3, COIN_T = 0.17;
  const blockViz = BLOCKS.map((b) => buildBlock(b, BLOCK));
  const coinViz = [buildCoin(COIN_R, COIN_T, "#ffc83d", "#14103a"), buildCoin(COIN_R, COIN_T, "#ffe9cf", "#2a1f66")];
  scene.add(bust.torso, bust.head, bust.cap, bust.bucket, ...blockViz, ...coinViz);
  const landscape = () => world.W / world.H > 1;
  const ps = () => landscape() ? 1 : 0.8;
  const clampX = (x) => Math.max(-world.W / 2 + 0.6, Math.min(world.W / 2 - 0.6, x));
  let keepOut = [];
  function computeKeepOut() {
    keepOut = [];
  }
  function standingCovers(x, margin) {
    const f = world.floorY, y0 = f + D.baseR;
    const circles = [[x, y0, D.baseR], [x, y0 + 0.95, 0.7], [x, y0 + D.neckY + D.headOffset, D.headR + 0.12]];
    return keepOut.some((r) => circles.some(([cx, cy, cr]) => {
      const dx = Math.max(r.x0 - cx, 0, cx - r.x1), dy = Math.max(r.y0 - cy, 0, cy - r.y1);
      return dx * dx + dy * dy < (cr + margin) * (cr + margin);
    }));
  }
  function figureX() {
    return 0;
  }
  function dropLayout() {
    const f = world.floorY, fx = figureX();
    if (landscape()) {
      return {
        fig: { x: fx, y: f + D.baseR + 0.45 },
        blocks: [{ x: clampX(fx + 2.3), y: f + 1.4 }, { x: clampX(fx - 3.4), y: f + 2.4 }, { x: clampX(fx + 3), y: f + 3.6 }],
        coins: [{ x: clampX(fx + 3), y: f + 5.2 }, { x: clampX(fx - 4.2), y: f + 5.8 }],
        hat: { x: fx - 1.75, y: f + 1.6, rot: 0.12 }
        // the second hat, on the floor beside the bust
      };
    }
    const wallX = (world.W - 0.36) / 2, s = BLOCK * ps(), e = wallX - 0.45;
    return {
      fig: { x: 0, y: f + D.baseR + 0.45 },
      blocks: [{ x: -e, y: f + 1.4 }, { x: -e + s + 0.03, y: f + 2.4 }, { x: -e + (s + 0.03) / 2, y: f + 4 }],
      coins: [],
      hat: { x: wallX - 0.84, y: f + 1.6, rot: 0.1 }
    };
  }
  function settledLayout() {
    const L = staticLayout(), f = world.floorY, k = ps();
    return { fig: { x: L.fig.x, y: f + D.baseR + 0.02 }, blocks: L.blocks, coins: L.coins, hat: L.hat, k };
  }
  function staticLayout() {
    const f = world.floorY, fx = figureX(), s = BLOCK * ps(), r = COIN_R * ps();
    const by = f + s / 2;
    const hatY = f - HAT_LOW.bucket;
    if (landscape()) {
      return {
        fig: { x: fx, tilt: -0.04 },
        blocks: [{ x: fx - 3.4, y: by, rot: 0.03 }, { x: fx + 2.15, y: by, rot: -0.02 }, { x: fx + 2.1, y: by + s, rot: 0.09 }],
        coins: [{ x: fx + 1.3, y: f + r, rot: 0.2 }, { x: fx - 4.3, y: f + r, rot: -0.3 }],
        hat: { x: fx - 1.75, y: hatY, rot: 0.02 }
      };
    }
    const wallX = (world.W - 0.36) / 2, e = wallX - 0.45;
    return {
      fig: { x: 0, tilt: -0.04 },
      blocks: [{ x: -e, y: by, rot: 0.03 }, { x: -e + s + 0.03, y: by, rot: -0.04 }, { x: -e + (s + 0.03) / 2, y: by + s, rot: 0.05 }],
      coins: [],
      hat: { x: wallX - 0.84, y: hatY, rot: 0.02 }
    };
  }
  let physics = null;
  let fig = null;
  let propEntities = [];
  let hoverCursor = "";
  const frameStats = { frames: 0, lastMs: 0, physMs: 0 };
  const pointer = { x: 0, y: 0, seen: false, t: 0 };
  let surpriseUntil = 0;
  let seenImpact = -1;
  const hatGlow = { cap: 0, bucket: 0 };
  let running = false, rafId = 0, lastT = 0, acc = 0;
  let visible = !document.hidden, inView = true;
  function applyZ(group, x, y, angle) {
    group.position.set(x, y, 0);
    group.rotation.set(0, 0, angle);
  }
  function buildPhysicsWorld(fromPose = false) {
    if (fig) physics.removeAll();
    const L = fromPose ? settledLayout() : dropLayout();
    fig = physics.spawnFigure(L.fig.x, L.fig.y, { torso: bust.torso, head: bust.head, cap: bust.cap });
    physics.spawnHat("bucket", L.hat.x, L.hat.y, L.hat.rot, bust.bucket);
    propEntities = [];
    const k = ps();
    [...blockViz, ...coinViz].forEach((v) => v.scale.setScalar(k));
    coinViz.forEach((v, i) => {
      v.visible = i < L.coins.length;
    });
    L.blocks.forEach((p, i) => propEntities.push(physics.spawnBlock(p.x, p.y, BLOCK * k, fromPose ? p.rot : (i - 1) * 0.15, blockViz[i])));
    L.coins.forEach((p, i) => propEntities.push(physics.spawnCoin(p.x, p.y, COIN_R * k, COIN_T * k, fromPose ? p.rot : i * 0.8, coinViz[i])));
    physics.setKeepOut(keepOut, figureX());
    pickMap.clear();
    pickMap.set(bust.torso, fig.torso);
    pickMap.set(bust.head, fig.head);
    pickMap.set(bust.cap, fig.cap);
    pickMap.set(bust.bucket, fig.bucket);
    propEntities.forEach((e) => pickMap.set(e.visual, e));
    hintEl.textContent = HINT_DEFAULT;
  }
  const pickMap = /* @__PURE__ */ new Map();
  const HINT_DEFAULT = "Grab me. Throw things. Swap my hat.";
  const HINT_NOHAT = "No hat on. Drop one on my head.";
  function placeStatic() {
    const L = staticLayout();
    const tilt = L.fig.tilt;
    const ty = world.floorY + D.baseR;
    applyZ(bust.torso, L.fig.x, ty, 0);
    const px = L.fig.x, py = ty + D.neckY;
    const hc = { x: px - Math.sin(tilt) * D.headOffset, y: py + Math.cos(tilt) * D.headOffset };
    applyZ(bust.head, hc.x, hc.y, tilt);
    const cc = Math.cos(tilt), ss = Math.sin(tilt);
    applyZ(bust.cap, hc.x + cc * D.capOff.x - ss * D.capOff.y, hc.y + ss * D.capOff.x + cc * D.capOff.y, tilt);
    [...blockViz, ...coinViz].forEach((v) => v.scale.setScalar(ps()));
    coinViz.forEach((v, i) => {
      v.visible = i < L.coins.length;
    });
    L.blocks.forEach((b, i) => applyZ(blockViz[i], b.x, b.y, b.rot));
    L.coins.forEach((c, i) => applyZ(coinViz[i], c.x, c.y, c.rot));
    applyZ(bust.bucket, L.hat.x, L.hat.y, L.hat.rot);
    const wide = landscape();
    bust.animate(1, wide ? -0.75 : -0.2, wide ? 0 : 0.35, 1, 0, 0, "cap", null);
    bust.animate(1, wide ? -0.75 : -0.2, wide ? 0 : 0.35, 1, 0, 0, "cap", null);
    renderer.render(scene, camera);
    frameStats.frames++;
  }
  const ray = new THREE4.Raycaster();
  const ndc = new THREE4.Vector2();
  const plane = new THREE4.Plane(new THREE4.Vector3(0, 0, 1), 0);
  const hitPoint = new THREE4.Vector3();
  function setNdc(cx, cy) {
    const r = canvas.getBoundingClientRect();
    ndc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
  }
  function toWorld(cx, cy) {
    setNdc(cx, cy);
    return ray.ray.intersectPlane(plane, hitPoint) ? { x: hitPoint.x, y: hitPoint.y } : null;
  }
  function pickAt(cx, cy) {
    setNdc(cx, cy);
    const roots = [...pickMap.keys()];
    const hits = ray.intersectObjects(roots, true);
    for (const h of hits) {
      const owner = h.object.userData.root;
      if (owner && pickMap.has(owner) && h.object.visible) return pickMap.get(owner);
    }
    return null;
  }
  let activeGrab = null;
  let lastCapTap = 0;
  let simClock = false;
  const stampOf = (e) => simClock ? physics.steps * (1e3 / 120) : e.timeStamp;
  const CONTROLS = 'a, button, input, select, textarea, summary, [role="button"]';
  const isControl = (t) => !!(t && t.closest && t.closest(CONTROLS));
  let hoverFig = false, lastPerk = -1e9;
  function setHover(v, e) {
    if (v === hoverFig) return;
    hoverFig = v;
    const now = performance.now();
    if (v && physics && !activeGrab && now - lastPerk > 1400) {
      lastPerk = now;
      const hx = viewportPoint(stage.project(physics.transform(fig.head).x, physics.transform(fig.head).y)).x;
      physics.perk(e && e.clientX < hx ? -1 : 1);
      perkCount++;
    }
  }
  let perkCount = 0;
  function setCursor(c) {
    if (c !== hoverCursor) {
      hoverCursor = c;
      root.style.cursor = c;
    }
  }
  function onDown(e) {
    if (!physics || reduced || activeGrab) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (isControl(e.target)) return;
    const hit = pickAt(e.clientX, e.clientY);
    if (!hit) return;
    const w = toWorld(e.clientX, e.clientY);
    if (!w) return;
    if (hit.kind === "hat" && hit.attached) {
      const now = performance.now();
      if (now - lastCapTap < 380) {
        lastCapTap = 0;
        physics.detachHat(hit, { pop: true, dir: w.x >= physics.transform(fig.head).x ? 1 : -1 });
        e.preventDefault();
        return;
      }
      lastCapTap = now;
    }
    canvas.style.pointerEvents = "auto";
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {
    }
    activeGrab = { pointerId: e.pointerId, entity: physics.beginGrab(hit, w.x, w.y, stampOf(e)), type: e.pointerType };
    window.getSelection && window.getSelection().removeAllRanges();
    root.style.cursor = "grabbing";
    e.preventDefault();
    wake();
  }
  function onHover(e) {
    if (activeGrab || !physics || reduced || e.pointerType !== "mouse") return;
    if (isControl(e.target)) {
      setCursor("");
      setHover(false);
      return;
    }
    const hit = pickAt(e.clientX, e.clientY);
    setCursor(hit ? "grab" : "");
    setHover(!!hit && (hit.kind === "torso" || hit.kind === "head" || hit.kind === "hat" && hit.attached), e);
  }
  const release = (e) => {
    if (activeGrab && (!e || e.pointerId === activeGrab.pointerId)) {
      physics.endGrab(e ? stampOf(e) : void 0);
      activeGrab = null;
      canvas.style.pointerEvents = "none";
      root.style.cursor = hoverCursor;
    }
  };
  function onGrabMove(e) {
    if (!activeGrab || e.pointerId !== activeGrab.pointerId) return;
    if (e.pointerType === "mouse" && e.buttons === 0) {
      release(e);
      return;
    }
    const evs = !simClock && e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    for (const ce of evs.length ? evs : [e]) {
      const w = toWorld(ce.clientX, ce.clientY);
      if (w) physics.moveGrab(w.x, w.y, stampOf(ce));
    }
  }
  on(root, "pointerdown", onDown);
  on(root, "pointermove", onHover);
  on(root, "pointerleave", () => {
    if (!activeGrab) {
      setHover(false);
      setCursor("");
    }
  });
  on(canvas, "pointermove", onGrabMove);
  on(root, "pointermove", (e) => {
    if (e.target !== canvas) onGrabMove(e);
  });
  on(canvas, "pointerup", release);
  on(canvas, "pointercancel", release);
  on(canvas, "lostpointercapture", release);
  on(root, "pointerup", (e) => {
    if (e.target !== canvas) release(e);
  });
  on(window, "blur", () => release());
  on(root, "contextmenu", (e) => {
    if (activeGrab) e.preventDefault();
  });
  on(root, "selectstart", (e) => {
    if (activeGrab) e.preventDefault();
  });
  on(root, "dragstart", (e) => {
    if (activeGrab) e.preventDefault();
  });
  on(root, "touchstart", (e) => {
    if (activeGrab && activeGrab.type === "touch") e.preventDefault();
  }, { passive: false });
  on(root, "touchmove", (e) => {
    if (activeGrab && activeGrab.type === "touch") e.preventDefault();
  }, { passive: false });
  on(window, "pointermove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.seen = true;
    pointer.t = performance.now();
  }, { passive: true });
  on(resetBtn, "click", () => {
    if (physics) {
      buildPhysicsWorld();
      acc = 0;
      wake();
    }
  });
  function updateVisuals(dt, now) {
    const torsoT = physics.transform(fig.torso), headT = physics.transform(fig.head);
    applyZ(bust.torso, torsoT.x, torsoT.y - D.baseR * bust.look.sq, torsoT.angle);
    applyZ(bust.head, headT.x, headT.y, headT.angle);
    for (const h of fig.hats) {
      const t = physics.transform(h);
      applyZ(h.visual, t.x, t.y, t.angle);
    }
    for (const e of propEntities) {
      const t = physics.transform(e);
      applyZ(e.visual, t.x, t.y, t.angle);
    }
    let gx, gy;
    const hp = viewportPoint(stage.project(headT.x, headT.y));
    if (!pointer.seen) {
      gx = Math.sin(now * 5e-4) * 0.6;
      gy = Math.sin(now * 7e-4 + 1) * 0.25 + 0.1;
    } else {
      const R = Math.max(220, world.wpx * 0.22);
      gx = Math.max(-1, Math.min(1, (pointer.x - hp.x) / R));
      gy = Math.max(-1, Math.min(1, -(pointer.y - hp.y) / R));
    }
    const held = fig.torso.held;
    const calm = held ? 0 : Math.max(0, Math.min(1, 1.15 - fig.torso.speed / 1.4));
    if (!fig.worn && !hintEl.dataset.nohat) {
      hintEl.dataset.nohat = "1";
      hintEl.textContent = HINT_NOHAT;
    }
    if (fig.worn && hintEl.dataset.nohat) {
      delete hintEl.dataset.nohat;
      hintEl.textContent = HINT_DEFAULT;
    }
    const surprise = held || fig.torso.speed > 5.5 || now < surpriseUntil ? 1 : 0;
    for (const h of fig.hats) {
      const target = h.held && physics.hatSnapReady(h) ? 1 : 0;
      hatGlow[h.id] += (target - hatGlow[h.id]) * (1 - Math.exp(-dt * 14));
    }
    const li = physics.lastImpact;
    if (li && li.step !== seenImpact) {
      seenImpact = li.step;
      bust.impact(li.dv);
    }
    bust.animate(dt, gx, gy, calm, surprise, physics.transform(fig.head).y, fig.worn ? fig.worn.id : null, hatGlow, hoverFig && !held ? 1 : 0);
  }
  function frame(t) {
    rafId = 0;
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    const dt = Math.max(0, Math.min((t - lastT) / 1e3, 1 / 20));
    lastT = t;
    acc += dt;
    let n = 0;
    const p0 = performance.now();
    while (acc >= 1 / 120 && n < 6) {
      physics.step();
      acc -= 1 / 120;
      n++;
    }
    frameStats.physMs += (performance.now() - p0 - frameStats.physMs) * 0.05;
    if (n === 6) acc = 0;
    physics.enforceBounds(figureX() + (Math.random() - 0.5) * 2);
    updateVisuals(dt, t);
    renderer.render(scene, camera);
    frameStats.frames++;
    frameStats.lastMs = dt * 1e3;
  }
  function wake() {
    const should = !destroyed && !!physics && !reduced && visible && inView && !simClock;
    if (should && !running) {
      running = true;
      lastT = performance.now();
      acc = 0;
      rafId = requestAnimationFrame(frame);
    } else if (!should && running) {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }
  on(document, "visibilitychange", () => {
    visible = !document.hidden;
    if (!visible) release();
    wake();
  });
  const io = new IntersectionObserver((entries) => {
    const en = entries[entries.length - 1];
    inView = en.isIntersecting && en.intersectionRatio > 0;
    wake();
  }, { threshold: [0, 0.01] });
  io.observe(hero);
  cleanups.push(() => io.disconnect());
  function onResize() {
    world = stage.fit(hero.clientWidth, hero.clientHeight);
    computeKeepOut();
    if (reduced) {
      placeStatic();
      return;
    }
    if (physics) {
      physics.setBounds(world.W, world.H, world.floorY);
      physics.setKeepOut(keepOut, figureX());
      physics.fitToBounds();
      if (!running) {
        updateVisuals(0.016, performance.now());
        renderer.render(scene, camera);
      }
    }
  }
  const ro = new ResizeObserver(() => onResize());
  ro.observe(hero);
  cleanups.push(() => ro.disconnect());
  async function boot() {
    computeKeepOut();
    if (reduced) {
      hero.dataset.mode = "static";
      placeStatic();
    } else {
      const { Physics: Physics2 } = await Promise.resolve().then(() => (init_physics(), physics_exports));
      if (destroyed) return;
      const p = await Physics2.create({ ...DEFAULTS });
      if (destroyed) {
        p.dispose();
        return;
      }
      physics = p;
      physics.clock = () => simClock ? physics.steps * (1e3 / 120) : performance.now();
      physics.onCapKnock = (hat) => {
        surpriseUntil = performance.now() + 900;
      };
      physics.setBounds(world.W, world.H, world.floorY);
      buildPhysicsWorld(settled);
      updateVisuals(0.016, performance.now());
      renderer.render(scene, camera);
      hero.dataset.mode = "sim";
      updateVisuals(0.016, performance.now());
      wake();
    }
    if (debug) window.__figure = makeHook();
  }
  const _box = new THREE4.Box3(), _c = new THREE4.Vector3();
  function hatPoint(id) {
    bust.hats[id].root.updateMatrixWorld(true);
    _box.setFromObject(bust.hats[id].root).getCenter(_c);
    const centre = viewportPoint(stage.project(_c.x, _c.y, _c.z));
    if (!physics || fig[id].attached) return centre;
    const exposed = (p) => !isControl(document.elementFromPoint(p.x, p.y)) && pickAt(p.x, p.y) === fig[id];
    if (exposed(centre)) return centre;
    const dx = (_box.max.x - _box.min.x) * world.ppu / 2;
    const dy = (_box.max.y - _box.min.y) * world.ppu / 2;
    for (const [sx, sy] of [[0.7, 0], [-0.7, 0], [0, -0.6], [0, 0.6], [0.7, -0.6], [-0.7, -0.6], [0.7, 0.6], [-0.7, 0.6]]) {
      const p = { x: centre.x + dx * sx, y: centre.y + dy * sy };
      if (exposed(p)) return p;
    }
    return centre;
  }
  function viewportPoint(q) {
    const r = canvas.getBoundingClientRect();
    return { x: q.x + r.left, y: q.y + r.top };
  }
  function makeHook() {
    const deg = (r) => r * 180 / Math.PI;
    const norm = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    return {
      get mode() {
        return reduced ? "static" : "sim";
      },
      get running() {
        return running;
      },
      get simSteps() {
        return physics ? physics.steps : 0;
      },
      get frames() {
        return frameStats.frames;
      },
      get physMs() {
        return frameStats.physMs;
      },
      get params() {
        return physics ? { ...physics.p } : null;
      },
      get helperStats() {
        return physics ? { ...physics.stats } : null;
      },
      get perks() {
        return perkCount;
      },
      get hover() {
        return hoverFig;
      },
      setParams(patch) {
        if (physics) physics.setParams(patch);
      },
      hatInfo(id) {
        return physics ? physics.hatInfo(fig[id]) : null;
      },
      get lastRelease() {
        return physics ? physics.lastRelease : null;
      },
      useSimClock(on2 = true) {
        simClock = on2;
        wake();
      },
      reseatCap() {
        if (physics && !fig.worn) physics._attachHat(fig.cap, { initial: true });
      },
      // test aid: put the navy cap back on if bare
      wear(id) {
        if (physics) physics._attachHat(fig[id], { initial: true });
      },
      // test aid
      debugRemoveProps() {
        for (const e of propEntities) {
          physics.world.removeRigidBody(e.body);
          physics.entities.splice(physics.entities.indexOf(e), 1);
          e.visual.visible = false;
        }
        propEntities = [];
      },
      debugTilt(deg2, lift = 1.5) {
        if (!physics) return;
        physics.placeFigure(world.W * 0 - 2.4 + (landscape() ? 0 : 2.4), world.floorY + D.baseR + lift, deg2 * Math.PI / 180);
      },
      debugVel() {
        const f = physics.figure;
        const v = (e) => {
          const l = e.body.linvel();
          return [+l.x.toFixed(2), +l.y.toFixed(2), +e.body.angvel().z.toFixed(2)];
        };
        const p = (e) => {
          const t = e.body.translation();
          return [+t.x.toFixed(2), +t.y.toFixed(2)];
        };
        return { torso: v(f.torso), head: v(f.head), cap: v(f.cap), pos: { torso: p(f.torso), head: p(f.head), cap: p(f.cap) }, capAttached: f.cap.attached };
      },
      debugMass() {
        if (!physics) return null;
        const f = physics.figure;
        const info = (e) => {
          const lc = e.body.localCom();
          return { m: +e.body.mass().toFixed(3), com: [+lc.x.toFixed(3), +lc.y.toFixed(3)], I: +e.body.principalInertia().z.toFixed(3) };
        };
        return { torso: info(f.torso), head: info(f.head), cap: info(f.cap) };
      },
      get keepOut() {
        return keepOut.map((r) => ({ ...r }));
      },
      get returning() {
        return physics ? physics.returning : false;
      },
      get homeX() {
        return figureX();
      },
      homeCovers(margin = 0) {
        return standingCovers(figureX(), margin);
      },
      // would the figure standing at home cover the text?
      overlaps(margin = 0) {
        return physics ? physics.overlapsKeepOut(margin) : false;
      },
      placeAtScreen(cx, cy, tiltDeg = 0) {
        const w = toWorld(cx, cy);
        if (physics && w) physics.placeFigure(w.x, w.y, tiltDeg * Math.PI / 180);
      },
      snapshot() {
        renderer.render(scene, camera);
        return canvas.toDataURL("image/png");
      },
      // test aid: the canvas alone, no page behind it
      get look() {
        return { yaw: bust.look.yaw, pitch: bust.look.pitch, gx: bust.look.gx, gy: bust.look.gy };
      },
      get world() {
        return { W: world.W, H: world.H, floorY: world.floorY };
      },
      reset() {
        if (physics) {
          buildPhysicsWorld();
          acc = 0;
          wake();
        }
      },
      state() {
        if (!physics) {
          return { mode: "static", worn: "cap", torso: { x: bust.torso.position.x, y: bust.torso.position.y, tiltDeg: 0 }, bucket: { x: bust.bucket.position.x, y: bust.bucket.position.y }, world: this.world };
        }
        const t = physics.transform(fig.torso), h = physics.transform(fig.head), c = physics.transform(fig.cap), b = physics.transform(fig.bucket);
        return {
          mode: "sim",
          torso: { x: t.x, y: t.y, tiltDeg: deg(norm(t.angle)), speed: fig.torso.speed, asleep: fig.torso.body.isSleeping() },
          head: { x: h.x, y: h.y, tiltDeg: deg(norm(h.angle)) },
          cap: { x: c.x, y: c.y, attached: fig.cap.attached },
          hats: { cap: { x: c.x, y: c.y, attached: fig.cap.attached, speed: fig.cap.speed }, bucket: { x: b.x, y: b.y, attached: fig.bucket.attached, speed: fig.bucket.speed } },
          worn: fig.worn ? fig.worn.id : null,
          wornCount: fig.hats.filter((h2) => h2.attached).length,
          props: propEntities.map((e) => ({ kind: e.kind, ...physics.transform(e), speed: e.speed })),
          bounds: { ...physics.bounds },
          extents: { torsoRadius: D.baseR },
          held: !!physics.grab,
          heldKind: physics.grab ? physics.grab.entity.kind : null,
          stats: { ...physics.stats }
        };
      },
      screen() {
        const p = (o) => viewportPoint(stage.project(o.x, o.y));
        if (!physics) return { torso: viewportPoint(stage.project(bust.torso.position.x, bust.torso.position.y)), head: viewportPoint(stage.project(bust.head.position.x, bust.head.position.y)), hats: { cap: hatPoint("cap"), bucket: hatPoint("bucket") } };
        const t = physics.transform(fig.torso), h = physics.transform(fig.head), c = physics.transform(fig.cap);
        return { torso: p(t), head: p(h), cap: p(c), hats: { cap: hatPoint("cap"), bucket: hatPoint("bucket") }, props: propEntities.map((e) => p(physics.transform(e))) };
      },
      // test aid: advance the simulation without waiting for wall-clock frames (software GL runs far below 60 fps)
      advance(seconds, noBounds = false, render = true) {
        if (!physics) return;
        for (let i = 0; i < Math.round(seconds * 120); i++) physics.step();
        if (!noBounds) physics.enforceBounds(figureX());
        updateVisuals(0.016, performance.now());
        if (render) renderer.render(scene, camera);
        else scene.updateMatrixWorld(true);
      },
      knockCap() {
        if (physics) physics.detachHat(fig.worn, { pop: true, dir: 1 });
      }
    };
  }
  boot().catch((err) => {
    console.error("figure boot failed", err);
    hero.dataset.mode = "static";
  });
  function destroy() {
    if (destroyed) return;
    destroyed = true;
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    for (const fn of cleanups.splice(0)) fn();
    if (debug && window.__figure) delete window.__figure;
    release();
    physics?.dispose();
    physics = null;
    root.style.cursor = "";
    const geometries = /* @__PURE__ */ new Set(), materials = /* @__PURE__ */ new Set(), textures = /* @__PURE__ */ new Set();
    scene.traverse((object) => {
      if (object.geometry) geometries.add(object.geometry);
      for (const material of object.material ? Array.isArray(object.material) ? object.material : [object.material] : []) {
        materials.add(material);
        for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
      }
      object.shadow?.map?.dispose();
    });
    for (const geometry of geometries) geometry.dispose();
    for (const texture of textures) texture.dispose();
    for (const material of materials) material.dispose();
    stage.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    hero.dataset.mode = "loading";
  }
  return { destroy };
}
var init_mount = __esm({
  "src/lib/mount.js"() {
    "use strict";
    init_stage();
    init_bust();
    init_props();
    init_dims();
    init_params();
  }
});

// src/components/ui/roly-poly-figure.tsx
import { useEffect, useRef } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function RolyPolyFigure({
  size = 580,
  className,
  style,
  debug = false
}: RolyPolyFigureProps) {
  const hostRef = useRef(null);
  const resetRef = useRef(null);
  const hintRef = useRef(null);
  useEffect(() => {
    const host = hostRef.current;
    const resetBtn = resetRef.current;
    const hintEl = hintRef.current;
    if (!host || !resetBtn || !hintEl) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let disposed = false;
    let revision = 0;
    let mounted;
    const start = async () => {
      const current = ++revision;
      mounted?.destroy();
      mounted = void 0;
      const { mountFigure: mountFigure2 } = await Promise.resolve().then(() => (init_mount(), mount_exports));
      if (disposed || current !== revision) return;
      mounted = mountFigure2({
        host,
        resetBtn,
        hintEl,
        reduced: preference.matches,
        debug,
        settled: false,
        canvasClass: ""
      });
    };
    const restart = () => {
      void start();
    };
    restart();
    preference.addEventListener("change", restart);
    return () => {
      disposed = true;
      revision++;
      preference.removeEventListener("change", restart);
      mounted?.destroy();
    };
  }, [debug]);
  return /* @__PURE__ */ jsx(
    "div",
    {
      ref: hostRef,
      className,
      role: "group",
      "aria-label": "Interactive roly-poly toy. Drag the figure or props; swap its hats.",
      style: {
        position: "relative",
        width: "100%",
        height: size,
        minHeight: 300,
        overflow: "hidden",
        background: "#f5efe6",
        borderRadius: 20,
        ...style
      },
      children: /* @__PURE__ */ jsxs("div", { style: {
        position: "absolute",
        bottom: 15,
        left: 18,
        right: 18,
        zIndex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        color: "#ffe9cf",
        font: "12px/1.4 system-ui",
        pointerEvents: "none"
      }, children: [
        /* @__PURE__ */ jsx("span", { ref: hintRef, children: "Grab me. Throw things. Swap my hat." }),
        /* @__PURE__ */ jsx("button", { ref: resetRef, type: "button", style: {
          pointerEvents: "auto",
          color: "inherit",
          background: "transparent",
          border: "1px solid currentColor",
          borderRadius: 20,
          padding: "5px 12px",
          cursor: "pointer"
        }, children: "Reset" })
      ] })
    }
  );
}
export default RolyPolyFigure;


export interface RolyPolyFigureProps {
  /** CSS height; width always follows the containing block. */
  size?: import("react").CSSProperties["height"];
  className?: string;
  style?: import("react").CSSProperties;
  /** Diagnostic hook for the local test harness; leave false in production. */
  debug?: boolean;
}
