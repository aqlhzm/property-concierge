/**
 * The drive in, as a real 3D scene (Three.js). Loaded only when the journey section comes near.
 *
 * Layout in metres, seen from above: x runs east, -z runs north. The camera starts south of the Wellington
 * Garden gate, drives through its left arch, takes the roundabout clockwise (Malaysia keeps left), leaves
 * by the east exit (the "right turn") and stops in front of a semi-D on the north side of that street.
 *
 * Everything repeated (houses, trees, lamps, lane marks) is instanced, there are no realtime shadows and
 * the frame is only redrawn when the scroll moves, so mid-range phones keep up.
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type DriveScene = {
  /** 0..1 along the drive */
  setProgress: (f: number) => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
};

const RB = new THREE.Vector3(0, 0, -46); // roundabout centre
const RB_R = 11.6; // driving line around the roundabout
const EAST_LANE_Z = -48.6; // eastbound lane (keep left = north side)
/** The home you arrive at: a semi-D on the north side of the east street */
const HOME_X = 72;
const HOME_Z = -61;

// ── Materials ────────────────────────────────────────────────────────────────
function materials() {
  const std = (color: string, rough = 0.9, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, ...extra });
  return {
    wall: std("#f1ede4", 0.85),
    trim: std("#1d201f", 0.6),
    roof: std("#3b3632", 0.8),
    door: std("#9aa0a2", 0.6),
    glass: new THREE.MeshStandardMaterial({ color: "#2a1c10", emissive: "#ffc477", emissiveIntensity: 2.2, roughness: 0.3 }),
    lamp: new THREE.MeshStandardMaterial({ color: "#2a1c10", emissive: "#ffd59a", emissiveIntensity: 4 }),
    asphalt: std("#2f2f33", 0.95),
    curb: std("#b9b5ad", 0.9),
    paving: std("#8d8780", 0.9),
    grass: std("#46613a", 1),
    hedge: std("#2f4a26", 1),
    foliage: std("#3c5a2e", 1),
    trunk: std("#4a3a2c", 1),
    marking: std("#e9e6df", 0.7),
    pole: std("#2a2c2c", 0.5),
  };
}
type Mats = ReturnType<typeof materials>;

/** A box placed by its centre */
function box(w: number, h: number, d: number, x: number, y: number, z: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
}

// ── Semi-D pair (local origin: front centre at ground, facing +z) ─────────────
function semiD() {
  const wall: THREE.BufferGeometry[] = [];
  const trim: THREE.BufferGeometry[] = [];
  const roof: THREE.BufferGeometry[] = [];
  const glass: THREE.BufferGeometry[] = [];
  const door: THREE.BufferGeometry[] = [];

  wall.push(box(13, 3.3, 9, 0, 1.65, -5.6)); // ground floor, set back under the porch
  wall.push(box(13.2, 3.1, 9.6, 0, 5.05, -4.8)); // first floor, over the porch
  wall.push(box(0.5, 3.3, 0.5, -6.3, 1.65, -0.6), box(0.5, 3.3, 0.5, 6.3, 1.65, -0.6)); // porch columns
  wall.push(box(0.6, 3.3, 0.6, 0, 1.65, -1.2)); // party wall column
  trim.push(box(13.4, 0.3, 9.8, 0, 3.45, -4.8)); // black band between floors
  trim.push(box(13.4, 0.18, 9.8, 0, 6.65, -4.8)); // eaves line
  for (const x of [-5.3, 5.3]) trim.push(box(0.75, 3.0, 0.12, x, 5.05, 0.02)); // black pilasters
  for (const x of [-1.6, 1.6]) trim.push(box(2.4, 0.12, 0.12, x * 2.1, 5.35, 0.04)); // window bars
  // Hip roof: a four sided cone turned 45°, stretched to the plan
  const r = new THREE.ConeGeometry(1, 1, 4, 1);
  r.rotateY(Math.PI / 4);
  r.scale(14.2 / Math.SQRT2, 2.3, 10.6 / Math.SQRT2);
  r.translate(0, 6.74 + 1.15, -4.8);
  roof.push(r);
  // Windows: one large window upstairs per home, a tall narrow one downstairs, doors
  for (const s of [-1, 1]) {
    glass.push(box(2.1, 1.8, 0.06, s * 3.2, 5.0, 0.03));
    glass.push(box(0.7, 2.0, 0.06, s * 3.6, 1.45, -1.06));
    door.push(box(1.1, 2.3, 0.06, s * 1.4, 1.15, -1.06));
    glass.push(box(0.22, 0.32, 0.2, s * 6.0, 5.4, 0.1)); // wall lamps
  }
  return {
    wall: mergeGeometries(wall),
    trim: mergeGeometries(trim),
    roof: mergeGeometries(roof),
    glass: mergeGeometries(glass),
    door: mergeGeometries(door),
  };
}

/** Instanced copies of each part of a model at the given transforms */
function instance(scene: THREE.Scene, parts: Record<string, THREE.BufferGeometry>, mats: Record<string, THREE.Material>, at: THREE.Matrix4[]) {
  for (const [k, g] of Object.entries(parts)) {
    const m = new THREE.InstancedMesh(g, mats[k], at.length);
    at.forEach((mx, i) => m.setMatrixAt(i, mx));
    m.instanceMatrix.needsUpdate = true;
    scene.add(m);
  }
}

function placeAt(x: number, z: number, rotY: number, s = 1) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY), new THREE.Vector3(s, s, s));
}

// ── Canvas textures ─────────────────────────────────────────────────────────
function signTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#141413";
  x.fillRect(0, 0, 512, 256);
  x.strokeStyle = "#8a7448";
  x.lineWidth = 6;
  x.strokeRect(14, 14, 484, 228);
  x.fillStyle = "#e9cf94";
  x.textAlign = "center";
  x.font = "600 68px Georgia, 'Times New Roman', serif";
  x.fillText("WELLINGTON", 256, 128);
  x.font = "500 38px Georgia, 'Times New Roman', serif";
  x.fillText("GARDEN", 256, 186);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

function latticeTexture() {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const x = c.getContext("2d")!;
  x.fillStyle = "#1a1b1a";
  x.fillRect(0, 0, 128, 256);
  x.strokeStyle = "#3a3a36";
  x.lineWidth = 5;
  for (let i = 0; i <= 128; i += 32) {
    x.beginPath();
    x.moveTo(i, 0);
    x.lineTo(i, 256);
    x.stroke();
  }
  for (let j = 0; j <= 256; j += 32) {
    x.beginPath();
    x.moveTo(0, j);
    x.lineTo(128, j);
    x.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,226,170,1)");
  g.addColorStop(0.25, "rgba(255,200,130,0.55)");
  g.addColorStop(1, "rgba(255,180,100,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// ── Scene pieces ─────────────────────────────────────────────────────────────
function sky(scene: THREE.Scene) {
  const g = new THREE.SphereGeometry(900, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: { sun: { value: new THREE.Vector3(-0.25, 0.05, -1).normalize() } },
    vertexShader: "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      uniform vec3 sun; varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 horizon = vec3(1.0, 0.62, 0.38);
        vec3 mid = vec3(0.78, 0.52, 0.66);
        vec3 top = vec3(0.22, 0.27, 0.5);
        vec3 col = mix(horizon, mid, smoothstep(0.0, 0.16, h));
        col = mix(col, top, smoothstep(0.14, 0.6, h));
        float s = max(dot(vDir, sun), 0.0);
        col += vec3(1.0, 0.55, 0.25) * pow(s, 18.0) * 0.6 + vec3(1.0, 0.8, 0.5) * pow(s, 300.0);
        if (h < 0.0) col = mix(horizon, vec3(0.25, 0.22, 0.24), smoothstep(0.0, -0.2, h));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  scene.add(new THREE.Mesh(g, m));
}

function ground(scene: THREE.Scene, M: Mats) {
  const flat = (geo: THREE.BufferGeometry, mat: THREE.Material, y: number) => {
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, y, 0);
    scene.add(new THREE.Mesh(geo, mat));
  };
  const plane = (w: number, d: number, x: number, z: number) => {
    const g = new THREE.PlaneGeometry(w, d);
    g.rotateX(-Math.PI / 2);
    g.translate(x, 0, z);
    return g;
  };
  flat(new THREE.PlaneGeometry(1400, 1400), M.grass, -0.02);
  // Roads (asphalt), slightly above the grass
  const roads: THREE.BufferGeometry[] = [
    plane(36, 34, 0, 26), // forecourt in front of the gate
    plane(30, 8, 0, 3), // under the gate
    plane(13, 28, 0, -20), // gate to roundabout
    plane(12, 190, 0, -152), // north road
    plane(180, 12, 106, -46), // east road (the right turn)
    plane(180, 12, -106, -46), // west road
  ];
  const ring = new THREE.RingGeometry(7.2, 17, 64);
  ring.rotateX(-Math.PI / 2);
  ring.translate(RB.x, 0, RB.z);
  roads.push(ring);
  const asphalt = new THREE.Mesh(mergeGeometries(roads), M.asphalt);
  asphalt.position.y = 0.01;
  scene.add(asphalt);
  // Pavements either side of the east and entry roads
  const pav = [plane(180, 2.6, 106, -53.3), plane(180, 2.6, 106, -38.7), plane(2.6, 28, -7.8, -20), plane(2.6, 28, 7.8, -20)];
  const paving = new THREE.Mesh(mergeGeometries(pav), M.paving);
  paving.position.y = 0.06;
  scene.add(paving);
  // Island: grass, hedge ring, a tree
  const island = new THREE.CylinderGeometry(7.2, 7.2, 0.35, 48);
  island.translate(RB.x, 0.17, RB.z);
  scene.add(new THREE.Mesh(island, M.grass));
  const hedge = new THREE.TorusGeometry(6.4, 0.55, 8, 48);
  hedge.rotateX(Math.PI / 2);
  hedge.translate(RB.x, 0.6, RB.z);
  scene.add(new THREE.Mesh(hedge, M.hedge));
  const curb = new THREE.TorusGeometry(7.2, 0.18, 6, 64);
  curb.rotateX(Math.PI / 2);
  curb.translate(RB.x, 0.2, RB.z);
  scene.add(new THREE.Mesh(curb, M.curb));
}

function laneMarks(scene: THREE.Scene, M: Mats) {
  const at: THREE.Matrix4[] = [];
  for (let x = 20; x < 190; x += 6) at.push(placeAt(x, -46, 0));
  for (let x = -20; x > -190; x -= 6) at.push(placeAt(x, -46, 0));
  for (let z = -62; z > -240; z -= 6) at.push(placeAt(0, z, Math.PI / 2));
  for (let z = -8; z > -32; z -= 6) at.push(placeAt(0, z, Math.PI / 2));
  const g = new THREE.BoxGeometry(2.6, 0.02, 0.16);
  g.translate(0, 0.03, 0);
  const m = new THREE.InstancedMesh(g, M.marking, at.length);
  at.forEach((mx, i) => m.setMatrixAt(i, mx));
  scene.add(m);
}

function gate(scene: THREE.Scene, M: Mats) {
  const white: THREE.BufferGeometry[] = [];
  const dark: THREE.BufferGeometry[] = [];
  // Pillars: two outer, one centre (taller), beams across both arches
  for (const x of [-14.5, 14.5]) white.push(box(4.2, 8.6, 4.2, x, 4.3, 0));
  white.push(box(5.4, 10.4, 4.6, 0, 5.2, 0));
  white.push(box(29, 1.5, 4.2, 0, 8.2, 0)); // beam
  white.push(box(29.6, 0.3, 4.6, 0, 9.05, 0)); // cornice
  white.push(box(6, 0.4, 5, 0, 10.5, 0));
  dark.push(box(29.2, 0.18, 4.3, 0, 7.6, 0)); // dark reveal under the beam
  for (const x of [-14.5, 14.5]) dark.push(box(0.25, 8.6, 4.25, x - 1.6, 4.3, 0), box(0.25, 8.6, 4.25, x + 1.6, 4.3, 0));
  dark.push(box(0.25, 10.4, 4.65, -2.0, 5.2, 0), box(0.25, 10.4, 4.65, 2.0, 5.2, 0));
  scene.add(new THREE.Mesh(mergeGeometries(white), M.wall));
  scene.add(new THREE.Mesh(mergeGeometries(dark), M.trim));
  // Lattice panels on the pillar faces
  const lat = new THREE.MeshStandardMaterial({ map: latticeTexture(), roughness: 0.6 });
  const panels: THREE.BufferGeometry[] = [];
  for (const x of [-14.5, 14.5]) panels.push(box(2.4, 5.6, 0.06, x, 4.6, 2.13));
  panels.push(box(2.6, 3.0, 0.06, 0, 8.0, 2.33), box(2.6, 3.2, 0.06, 0, 2.0, 2.33));
  scene.add(new THREE.Mesh(mergeGeometries(panels), lat));
  // Name plate
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: signTexture() }));
  sign.position.set(0, 4.6, 2.34);
  scene.add(sign);
  // Open gate leaves (dark lattice), swung back against the inside of each arch
  const leaf = new THREE.MeshStandardMaterial({ map: latticeTexture(), roughness: 0.6, side: THREE.DoubleSide });
  for (const [x, a] of [
    [-12.3, -1.2],
    [12.3, 1.2],
  ]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.6), leaf);
    g.position.set(x, 1.3, -2.6);
    g.rotation.y = a;
    scene.add(g);
  }
  // Downlights under the beam and wall washers
  const lights: THREE.BufferGeometry[] = [];
  for (const x of [-10.5, -7, -3.8, 3.8, 7, 10.5]) lights.push(box(0.3, 0.05, 0.3, x, 7.43, 0));
  for (const x of [-16.7, -12.3, -2.8, 2.8, 12.3, 16.7]) lights.push(box(0.2, 0.3, 0.2, x, 3.2, 2.2));
  scene.add(new THREE.Mesh(mergeGeometries(lights), M.lamp));
  // Planter in front of the centre pillar
  const p = new THREE.CapsuleGeometry(1.1, 4.4, 4, 8);
  p.rotateZ(Math.PI / 2);
  p.scale(1, 0.7, 1);
  p.translate(0, 0.6, 4.2);
  scene.add(new THREE.Mesh(p, M.hedge));
  // Low boundary walls leaving the gate
  const walls = [box(40, 1.6, 0.5, -36.5, 0.8, 0), box(40, 1.6, 0.5, 36.5, 0.8, 0)];
  scene.add(new THREE.Mesh(mergeGeometries(walls), M.wall));
}

function houses(scene: THREE.Scene, M: Mats) {
  const at: THREE.Matrix4[] = [];
  // East street (the right turn): both sides, facing the road
  for (let x = 24; x < 190; x += 16) {
    at.push(placeAt(x, HOME_Z, 0));
    at.push(placeAt(x + 8, -31, Math.PI));
  }
  // West street and north road, glimpsed from the roundabout
  for (let x = -24; x > -190; x -= 16) {
    at.push(placeAt(x, HOME_Z, 0));
    at.push(placeAt(x - 8, -31, Math.PI));
  }
  for (let z = -70; z > -240; z -= 16) {
    at.push(placeAt(-15, z, Math.PI / 2));
    at.push(placeAt(15, z - 8, -Math.PI / 2));
  }
  // Rows seen through the gate, either side of the entry road
  for (let z = -6; z > -26; z -= 16) {
    at.push(placeAt(-21, z, Math.PI / 2));
    at.push(placeAt(21, z, -Math.PI / 2));
  }
  instance(scene, semiD(), { wall: M.wall, trim: M.trim, roof: M.roof, glass: M.glass, door: M.door }, at);

  // Low front walls and driveways along the east street
  const walls: THREE.Matrix4[] = [];
  for (let x = 24; x < 190; x += 16) walls.push(placeAt(x, HOME_Z + 6.3, 0), placeAt(x + 8, -31 - 6.3, Math.PI));
  const fw = mergeGeometries([box(0.4, 1.2, 0.4, -7.6, 0.6, 0), box(0.4, 1.2, 0.4, 7.6, 0.6, 0), box(0.3, 0.9, 6, -7.6, 0.45, -3)]);
  const wallM = new THREE.InstancedMesh(fw, M.wall, walls.length);
  walls.forEach((mx, i) => wallM.setMatrixAt(i, mx));
  scene.add(wallM);
  const drive = new THREE.PlaneGeometry(14, 6.6);
  drive.rotateX(-Math.PI / 2);
  drive.translate(0, 0.04, -3.3);
  const driveM = new THREE.InstancedMesh(drive, M.paving, walls.length);
  walls.forEach((mx, i) => driveM.setMatrixAt(i, mx));
  scene.add(driveM);
}

function trees(scene: THREE.Scene, M: Mats) {
  const at: THREE.Matrix4[] = [];
  const rnd = (() => {
    let s = 7;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  })();
  const add = (x: number, z: number) => at.push(placeAt(x + (rnd() - 0.5) * 1.5, z + (rnd() - 0.5) * 1.5, rnd() * 6, 0.8 + rnd() * 0.5));
  for (let x = 22; x < 190; x += 16) {
    if (Math.abs(x + 4 - HOME_X) > 9) add(x + 4, -55.4);
    add(x + 12, -36.6);
  }
  for (let x = -22; x > -190; x -= 16) { add(x - 4, -55.4); add(x - 12, -36.6); }
  for (let z = -66; z > -240; z -= 14) { add(-8, z); add(8, z - 7); }
  for (let z = -4; z > -30; z -= 9) { add(-9.6, z); add(9.6, z); }
  for (let x = -60; x <= 60; x += 9) if (Math.abs(x) > 22) add(x, 8 + rnd() * 6);
  add(RB.x, RB.z); // the roundabout's own tree
  const trunk = new THREE.CylinderGeometry(0.16, 0.24, 2.6, 6);
  trunk.translate(0, 1.3, 0);
  const crown = mergeGeometries([new THREE.IcosahedronGeometry(1.7, 1).translate(0, 3.6, 0), new THREE.IcosahedronGeometry(1.25, 1).translate(0.4, 4.9, 0.2)]);
  for (const [g, m] of [
    [trunk, M.trunk],
    [crown, M.foliage],
  ] as const) {
    const im = new THREE.InstancedMesh(g, m, at.length);
    at.forEach((mx, i) => im.setMatrixAt(i, mx));
    scene.add(im);
  }
  // Hedges along the front of the gate forecourt
  const hedges = [box(16, 1.1, 2.2, -24, 0.55, 14), box(16, 1.1, 2.2, 24, 0.55, 14)];
  scene.add(new THREE.Mesh(mergeGeometries(hedges), M.hedge));
}

function streetLamps(scene: THREE.Scene, M: Mats) {
  const spots: [number, number, number][] = [];
  for (let x = 22; x < 190; x += 24) {
    if (Math.abs(x - HOME_X) > 9) spots.push([x, -53, 0]);
    spots.push([x + 12, -39, Math.PI]);
  }
  for (let x = -22; x > -190; x -= 24) spots.push([x, -53, 0], [x - 12, -39, Math.PI]);
  for (let z = -66; z > -240; z -= 24) spots.push([-7, z, Math.PI / 2], [7, z - 12, -Math.PI / 2]);
  spots.push([-7.6, -14, Math.PI / 2], [7.6, -24, -Math.PI / 2], [-12, 22, Math.PI / 2], [12, 22, -Math.PI / 2]);
  const at = spots.map(([x, z, r]) => placeAt(x, z, r));
  const pole = mergeGeometries([new THREE.CylinderGeometry(0.07, 0.1, 6.5, 6).translate(0, 3.25, 0), box(1.4, 0.08, 0.08, 0.6, 6.45, 0)]);
  const head = box(0.5, 0.12, 0.22, 1.2, 6.38, 0);
  for (const [g, m] of [
    [pole, M.pole],
    [head, M.lamp],
  ] as const) {
    const im = new THREE.InstancedMesh(g, m, at.length);
    at.forEach((mx, i) => im.setMatrixAt(i, mx));
    scene.add(im);
  }
  // Soft halos around each lamp head
  const pos = new Float32Array(spots.length * 3);
  spots.forEach(([x, z, r], i) => {
    pos[i * 3] = x + Math.cos(r) * 1.2;
    pos[i * 3 + 1] = 6.3;
    pos[i * 3 + 2] = z - Math.sin(r) * 1.2;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const halo = new THREE.Points(
    g,
    new THREE.PointsMaterial({ map: glowTexture(), size: 3.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }),
  );
  scene.add(halo);
}

// ── Camera path ──────────────────────────────────────────────────────────────
function path() {
  const pts: THREE.Vector3[] = [];
  const y = 1.55;
  pts.push(new THREE.Vector3(-6.2, y + 0.4, 36), new THREE.Vector3(-6.4, y, 20), new THREE.Vector3(-6.4, y, 6), new THREE.Vector3(-6.2, y, -6), new THREE.Vector3(-4.4, y, -24));
  // Around the roundabout clockwise: from the south side, west, north, then out east
  for (const deg of [118, 150, 185, 220, 255, 290, 322, 345]) {
    const a = (deg * Math.PI) / 180;
    pts.push(new THREE.Vector3(RB.x + RB_R * Math.cos(a), y, RB.z + RB_R * Math.sin(a)));
  }
  pts.push(new THREE.Vector3(20, y, EAST_LANE_Z), new THREE.Vector3(40, y, EAST_LANE_Z), new THREE.Vector3(60, y, EAST_LANE_Z), new THREE.Vector3(HOME_X - 1, y, EAST_LANE_Z + 0.2));
  return new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
}

const smooth = (t: number) => t * t * (3 - 2 * t);

export function createDriveScene(canvas: HTMLCanvasElement): DriveScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.75 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#c58f8a", 60, 330);
  const M = materials();
  sky(scene);
  scene.add(new THREE.HemisphereLight("#b7a9d8", "#3b4a2f", 1.1));
  const sun = new THREE.DirectionalLight("#ffb27a", 2.4);
  sun.position.set(-60, 30, -200);
  scene.add(sun);
  const fill = new THREE.DirectionalLight("#9fb4ff", 0.5);
  fill.position.set(80, 60, 120);
  scene.add(fill);
  ground(scene, M);
  laneMarks(scene, M);
  gate(scene, M);
  houses(scene, M);
  trees(scene, M);
  streetLamps(scene, M);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 1200);
  const curve = path();
  const home = new THREE.Vector3(HOME_X, 3.6, HOME_Z);
  const pos = new THREE.Vector3();
  const ahead = new THREE.Vector3();
  const look = new THREE.Vector3();
  let last = -1;

  const draw = (f: number) => {
    // Gentle speed profile: roll in, steady through the roundabout, brake to a stop at the house
    const t = Math.min(1, Math.max(0, f));
    const u = t < 0.85 ? t / 0.85 * 0.93 : 0.93 + smooth((t - 0.85) / 0.15) * 0.07;
    curve.getPointAt(u, pos);
    curve.getPointAt(Math.min(1, u + 0.035), ahead);
    if (u > 0.985) ahead.set(HOME_X + 6, 1.6, EAST_LANE_Z);
    // Look along the road, then turn to the house over the last stretch
    const turn = smooth(Math.min(1, Math.max(0, (t - 0.8) / 0.2)));
    look.copy(ahead).lerp(home, turn);
    look.y = lerpN(ahead.y + 0.05, home.y - 0.4, turn);
    // A little body roll into the roundabout
    camera.position.copy(pos);
    camera.position.y += Math.sin(u * 40) * 0.015;
    camera.lookAt(look);
    renderer.render(scene, camera);
  };
  const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;

  return {
    setProgress(f) {
      if (Math.abs(f - last) < 0.00005) return;
      last = f;
      draw(f);
    },
    resize(w, h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Portrait screens need a taller field of view to keep the road and roofs in frame
      camera.fov = w / h < 0.8 ? 68 : 50;
      camera.updateProjectionMatrix();
      draw(Math.max(0, last));
    },
    dispose() {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
    },
  };
}
