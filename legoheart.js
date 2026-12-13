import * as THREE from "three";



const STUD = 0.8;
const PLATE_H = STUD / 3;
const STUD_R = STUD * 0.3;
const STUD_H = STUD * 0.18;

const geoCache = new Map();
function cached(key, factory) {
  if (!geoCache.has(key)) geoCache.set(key, factory());
  return geoCache.get(key);
}

function studGeometry() {
  return cached("stud", () => new THREE.CylinderGeometry(STUD_R, STUD_R, STUD_H, 14));
}

function brickBoxGeometry(w, d, h) {
  const key = `box_${w}_${d}_${h}`;
  return cached(key, () => new THREE.BoxGeometry(w * STUD, h, d * STUD));
}

// ---- Brick rectangular con tachones ----
export function makeBrick(w, d, plates, color, opts = {}) {
  const h = plates * PLATE_H;
  const group = new THREE.Group();
  const mat = getMaterial(color, opts);

  const body = new THREE.Mesh(brickBoxGeometry(w, d, h), mat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  if (!opts.noStuds) {
    const sg = studGeometry();
    const studMat = opts.studColor ? getMaterial(opts.studColor, opts) : mat;
    for (let ix = 0; ix < w; ix++) {
      for (let iz = 0; iz < d; iz++) {
        const stud = new THREE.Mesh(sg, studMat);
        stud.position.set(
          (ix - (w - 1) / 2) * STUD,
          h / 2 + STUD_H / 2,
          (iz - (d - 1) / 2) * STUD
        );
        stud.castShadow = true;
        group.add(stud);
      }
    }
  }
  group.userData.dims = { w, d, plates, h };
  group.userData.pieceCost = 1;
  return group;
}

// ---- Slope (cuña triangular) ----
export function makeSlope(w, d, plates, color, opts = {}) {
  const h = plates * PLATE_H;
  const group = new THREE.Group();
  const mat = getMaterial(color, opts);

  const shape = new THREE.Shape();
  shape.moveTo(-(d * STUD) / 2, 0);
  shape.lineTo((d * STUD) / 2, 0);
  shape.lineTo(-(d * STUD) / 2, h);
  shape.lineTo(-(d * STUD) / 2, 0);

  const extrude = new THREE.ExtrudeGeometry(shape, { depth: w * STUD, bevelEnabled: false });
  extrude.rotateY(Math.PI / 2);
  extrude.translate((w * STUD) / 2, 0, 0);

  const body = new THREE.Mesh(extrude, mat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  group.userData.dims = { w, d, plates, h };
  group.userData.pieceCost = 1;
  return group;
}

// ---- Cúpula / cono truncado ----
export function makeDome(radiusStuds, heightPlates, color, opts = {}) {
  const r = radiusStuds * STUD * 0.5;
  const h = heightPlates * PLATE_H;
  const group = new THREE.Group();
  const mat = getMaterial(color, opts);
  const phiEnd = opts.full ? Math.PI : Math.PI / 2;
  const geo = new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, phiEnd);
  const body = new THREE.Mesh(geo, mat);
  body.scale.set(1, h / r, 1);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  group.userData.pieceCost = 1;
  return group;
}

// ---- Tubo / arteria (segmento cilíndrico, soporta radios distintos en cada extremo) ----
export function makeTubeSegment(radius, length, color, opts = {}) {
  const mat = getMaterial(color, opts);
  const segs = opts.segs ?? 22;
  const geo = new THREE.CylinderGeometry(radius, opts.radiusEnd ?? radius, length, segs, 1, !!opts.open);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (opts.open) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius * 0.55, radius, segs),
      getMaterial("#241010", { roughness: 0.85 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = length / 2;
    mesh.add(ring);
    // interior oscuro del tubo
    const inner = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, length * 0.3, segs),
      getMaterial("#1a0d0d", { roughness: 0.9 })
    );
    inner.position.y = length / 2 - length * 0.15;
    mesh.add(inner);
  }
  mesh.userData.pieceCost = 1;
  return mesh;
}

// ---- Anillo decorativo (juntas entre segmentos de tubo) ----
export function makeRing(radius, thickness, color, opts = {}) {
  const mat = getMaterial(color, opts);
  const geo = new THREE.TorusGeometry(radius, thickness, 10, 24);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = Math.PI / 2;
  mesh.castShadow = true;
  mesh.userData.pieceCost = 1;
  return mesh;
}

// ---- Round brick (cilindro con tachón opcional) ----
export function makeRoundBrick(radiusStuds, plates, color, opts = {}) {
  const h = plates * PLATE_H;
  const r = radiusStuds * STUD * 0.5;
  const group = new THREE.Group();
  const mat = getMaterial(color, opts);
  const segs = opts.segs ?? 24;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, opts.rEnd ?? r, h, segs), mat);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);
  if (!opts.noStuds) {
    const stud = new THREE.Mesh(studGeometry(), mat);
    stud.position.y = h / 2 + STUD_H / 2;
    group.add(stud);
  }
  group.userData.pieceCost = 1;
  return group;
}

// ---- Pieza tipo "petal" para válvulas (cuña curva delgada) ----
export function makeValveLeaflet(width, length, color, opts = {}) {
  const mat = getMaterial(color, { ...opts, roughness: opts.roughness ?? 0.25, clearcoat: 0.4 });
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(width * 0.6, length * 0.3, width * 0.5, length);
  shape.quadraticCurveTo(width * 0.1, length * 0.6, 0, 0);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  geo.center();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.pieceCost = 1;
  return mesh;
}

const matCache = new Map();
function getMaterial(color, opts = {}) {
  const clearcoat = opts.clearcoat ?? 0.25;
  const key = `${color}_${opts.roughness ?? 0.28}_${opts.metalness ?? 0.04}_${opts.transparent ? 1 : 0}_${opts.opacity ?? 1}_${clearcoat}`;
  if (!matCache.has(key)) {
    matCache.set(
      key,
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: opts.roughness ?? 0.28,
        metalness: opts.metalness ?? 0.04,
        clearcoat,
        clearcoatRoughness: 0.25,
        transparent: !!opts.transparent,
        opacity: opts.opacity ?? 1,
      })
    );
  }
  return matCache.get(key);
}


export const COLORS = {
  darkRed: "#7a1014",
  brightRed: "#c5161d",
  red: "#e8453a",
  redLight: "#f0625a",
  redDeep: "#5e0c10",
  teal: "#3fb8d6",
  tealDark: "#2e93ad",
  tealLight: "#7fd4e8",
  tealDeep: "#1f6f87",
  cream: "#f0d9a8",
  creamDark: "#d9bd84",
  creamLight: "#f8eccb",
  blue: "#2f6fb3",
  navy: "#1f3f63",
  gray: "#8a98a6",
  grayLight: "#aab4bf",
  darkGray: "#4d5560",
  black: "#1c1c1c",
  baseGray: "#9aa0a6",
  baseDark: "#3a3d42",
  valveCream: "#fbeed8",
};

// helper: añade una pieza a un grupo y suma su costo de piezas
function add(group, piece, counterObj) {
  group.add(piece);
  counterObj.count += piece.userData.pieceCost ?? 1;
}

// ============================================================
// Construcción del corazón completo — v3
// ============================================================
export function buildLegoHeart() {
  const root = new THREE.Group();
  const groups = {};
  const counter = { count: 0 };

  const track = (g, name, explodeDir) => {
    g.userData.explodeDir = explodeDir;
    g.userData.basePos = g.position.clone();
    g.name = name;
    return g;
  };

  // ============================================================
  // VENTRÍCULO DERECHO — 14 capas (1-plate) con curvatura suave,
  // textura trabecular ampliada y banda muscular
  // ============================================================
  const rightVentricle = new THREE.Group();
  const rvProfile = [
    { y: -4.95, w: 5, d: 5, sx: 0.62, sz: 0.78 },
    { y: -4.55, w: 6, d: 5, sx: 0.74, sz: 0.84 },
    { y: -4.15, w: 6, d: 5, sx: 0.84, sz: 0.9 },
    { y: -3.75, w: 7, d: 6, sx: 0.92, sz: 0.94 },
    { y: -3.35, w: 7, d: 6, sx: 0.98, sz: 0.97 },
    { y: -2.95, w: 8, d: 6, sx: 1.02, sz: 1.0 },
    { y: -2.55, w: 8, d: 6, sx: 1.05, sz: 1.0 },
    { y: -2.15, w: 8, d: 6, sx: 1.06, sz: 1.0 },
    { y: -1.75, w: 8, d: 6, sx: 1.06, sz: 1.0 },
    { y: -1.35, w: 8, d: 6, sx: 1.05, sz: 1.0 },
    { y: -0.95, w: 8, d: 6, sx: 1.03, sz: 0.99 },
    { y: -0.55, w: 8, d: 6, sx: 1.0, sz: 0.98 },
    { y: -0.15, w: 7, d: 6, sx: 0.97, sz: 0.96 },
    { y: 0.25,  w: 7, d: 6, sx: 0.93, sz: 0.94 },
    { y: 0.65,  w: 6, d: 5, sx: 0.88, sz: 0.9 },
  ];
  rvProfile.forEach((L, i) => {
    const color = i % 4 === 0 ? COLORS.brightRed : (i % 4 === 1 ? COLORS.darkRed : (i % 4 === 2 ? COLORS.red : COLORS.brightRed));
    const brick = makeBrick(L.w, L.d, 1, color, {});
    brick.position.set(1.6, L.y, 0.4);
    brick.scale.set(L.sx, 1, L.sz);
    add(rightVentricle, brick, counter);
  });
  // textura trabecular densa en cara frontal (grid 9x7)
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 5; col++) {
      const offset = (row % 2) * 0.4;
      const px = makeBrick(1, 1, 1, (row + col) % 2 === 0 ? COLORS.darkRed : COLORS.brightRed, { noStuds: true });
      px.position.set(2.4 + col * 0.72 + offset, -4.0 + row * 0.62, 2.35 - Math.abs(col - 2) * 0.06);
      px.scale.set(0.88, 0.85, 0.55);
      add(rightVentricle, px, counter);
    }
  }
  // banda muscular diagonal (moderator band, detalle anatómico real)
  for (let i = 0; i < 4; i++) {
    const band = makeBrick(2, 1, 1, COLORS.darkRed, { noStuds: true });
    band.position.set(2.0 + i * 0.5, -1.0 + i * 0.6, 2.3);
    band.rotation.z = 0.5;
    band.scale.set(1, 0.6, 0.5);
    add(rightVentricle, band, counter);
  }
  track(rightVentricle, "rightVentricle", new THREE.Vector3(1.7, -0.6, 1.5));
  root.add(rightVentricle);
  groups.rightVentricle = rightVentricle;

  // ============================================================
  // VENTRÍCULO IZQUIERDO — 17 capas (1-plate), pared gruesa y cónica
  // ============================================================
  const leftVentricle = new THREE.Group();
  const lvProfile = [
    { y: -6.8, w: 2, d: 3, sx: 0.45, sz: 0.55 },
    { y: -6.4, w: 3, d: 3, sx: 0.55, sz: 0.62 },
    { y: -6.0, w: 4, d: 4, sx: 0.65, sz: 0.7 },
    { y: -5.6, w: 4, d: 4, sx: 0.74, sz: 0.78 },
    { y: -5.2, w: 5, d: 4, sx: 0.82, sz: 0.85 },
    { y: -4.8, w: 6, d: 5, sx: 0.89, sz: 0.91 },
    { y: -4.4, w: 6, d: 5, sx: 0.94, sz: 0.95 },
    { y: -4.0, w: 7, d: 5, sx: 0.98, sz: 0.98 },
    { y: -3.6, w: 7, d: 6, sx: 1.0, sz: 1.0 },
    { y: -3.2, w: 8, d: 6, sx: 1.0, sz: 1.0 },
    { y: -2.8, w: 8, d: 6, sx: 1.0, sz: 1.0 },
    { y: -2.4, w: 8, d: 6, sx: 1.0, sz: 1.0 },
    { y: -2.0, w: 8, d: 6, sx: 1.0, sz: 1.0 },
    { y: -1.6, w: 8, d: 6, sx: 1.0, sz: 1.0 },
    { y: -1.2, w: 8, d: 6, sx: 0.99, sz: 0.99 },
    { y: -0.8, w: 7, d: 6, sx: 0.97, sz: 0.97 },
    { y: -0.4, w: 7, d: 6, sx: 0.94, sz: 0.95 },
    { y: 0.0,  w: 6, d: 5, sx: 0.9, sz: 0.92 },
  ];
  lvProfile.forEach((L, i) => {
    const color = i % 4 === 0 ? COLORS.brightRed : (i % 4 === 1 ? COLORS.darkRed : (i % 4 === 2 ? COLORS.red : COLORS.brightRed));
    const brick = makeBrick(L.w, L.d, 1, color, {});
    brick.position.set(-1.2, L.y, 0.6);
    brick.scale.set(L.sx, 1, L.sz);
    add(leftVentricle, brick, counter);
  });
  // textura trabecular densa
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 5; col++) {
      const offset = (row % 2) * 0.4;
      const px = makeBrick(1, 1, 1, (row + col) % 2 === 0 ? COLORS.darkRed : COLORS.brightRed, { noStuds: true });
      px.position.set(-3.0 + col * 0.72 + offset, -5.6 + row * 0.6, 2.65 - Math.abs(col - 2) * 0.05);
      px.scale.set(0.88, 0.85, 0.55);
      add(leftVentricle, px, counter);
    }
  }
  // papilar muscles (pequeñas protuberancias cónicas internas, visibles desde el frente)
  for (let i = 0; i < 2; i++) {
    const papillary = makeDome(1.4, 1.6, COLORS.darkRed, { full: true });
    papillary.scale.set(1, 1.4, 1);
    papillary.position.set(-2.0 + i * 1.6, -4.2 + i * 0.6, 2.4);
    add(leftVentricle, papillary, counter);
  }
  track(leftVentricle, "leftVentricle", new THREE.Vector3(-1.7, -1.0, 1.7));
  root.add(leftVentricle);
  groups.leftVentricle = leftVentricle;

  // ============================================================
  // SEPTO INTERVENTRICULAR
  // ============================================================
  const septum = new THREE.Group();
  for (let i = 0; i < 14; i++) {
    const seg = makeBrick(1, 5, 1, i % 2 === 0 ? COLORS.darkRed : COLORS.redDeep, { noStuds: true });
    seg.position.set(0.2, -5.6 + i * 0.5, 1.95 - i * 0.025);
    seg.scale.set(0.4, 1.05, 1.05 - i * 0.008);
    add(septum, seg, counter);
  }
  track(septum, "leftVentricle", new THREE.Vector3(0, -1.0, 1.7));
  root.add(septum);

  // ============================================================
  // ÁPEX — multi-capa con remate suave
  // ============================================================
  const apex = new THREE.Group();
  const apexLayers = [
    { y: -7.0, w: 6, d: 7, color: COLORS.brightRed, scale: 0.62 },
    { y: -7.35, w: 5, d: 6, color: COLORS.darkRed, scale: 0.52 },
    { y: -7.7, w: 4, d: 5, color: COLORS.brightRed, scale: 0.4 },
    { y: -8.0, w: 3, d: 4, color: COLORS.darkRed, scale: 0.3 },
  ];
  apexLayers.forEach((L) => {
    const brick = makeBrick(L.w, L.d, 1, L.color, {});
    brick.position.set(0.1, L.y, 0.8);
    brick.scale.set(L.scale * 1.45, 1, L.scale * 1.55);
    add(apex, brick, counter);
  });
  const apexSlopeL = makeSlope(4, 5, 5, COLORS.brightRed);
  apexSlopeL.rotation.z = Math.PI;
  apexSlopeL.position.set(-0.7, -6.7, 0.6);
  add(apex, apexSlopeL, counter);

  const apexSlopeR = makeSlope(3, 4, 4, COLORS.darkRed);
  apexSlopeR.rotation.z = Math.PI;
  apexSlopeR.rotation.y = Math.PI;
  apexSlopeR.position.set(1.5, -7.1, 0.4);
  add(apex, apexSlopeR, counter);

  const apexTip = makeRoundBrick(1.4, 2, COLORS.brightRed, {});
  apexTip.position.set(0.25, -8.5, 0.8);
  add(apex, apexTip, counter);

  const apexTipCap = makeDome(1.4, 1.0, COLORS.darkRed, {});
  apexTipCap.position.set(0.25, -8.75, 0.8);
  apexTipCap.rotation.x = Math.PI;
  add(apex, apexTipCap, counter);

  track(apex, "apex", new THREE.Vector3(0.1, -1.9, 0.8));
  root.add(apex);
  groups.apex = apex;

  // ============================================================
  // AURÍCULA DERECHA — más capas finas + orejuela detallada + cresta terminal
  // ============================================================
  const rightAtrium = new THREE.Group();
  const raLayers = [
    { y: 1.6, w: 4, d: 4, color: COLORS.darkRed, sx: 0.7, sz: 0.7, x: 2.6, z: 1.4 },
    { y: 2.1, w: 5, d: 5, color: COLORS.red, sx: 0.85, sz: 0.85, x: 2.9, z: 0.4 },
    { y: 2.6, w: 5, d: 5, color: COLORS.redLight, sx: 0.95, sz: 0.95, x: 3.0, z: 0.4 },
    { y: 3.1, w: 5, d: 5, color: COLORS.red, sx: 1.0, sz: 1.0, x: 3.0, z: 0.4 },
    { y: 3.6, w: 5, d: 5, color: COLORS.redLight, sx: 1.0, sz: 0.98, x: 3.0, z: 0.2 },
    { y: 4.1, w: 4, d: 4, color: COLORS.red, sx: 0.9, sz: 0.9, x: 3.2, z: 0.0 },
    { y: 4.6, w: 3, d: 3, color: COLORS.darkRed, sx: 0.75, sz: 0.75, x: 3.4, z: -0.2 },
    { y: 5.05, w: 2, d: 2, color: COLORS.red, sx: 0.6, sz: 0.6, x: 3.6, z: -0.4 },
  ];
  raLayers.forEach((L) => {
    const brick = makeBrick(L.w, L.d, 1, L.color, {});
    brick.position.set(L.x, L.y, L.z);
    brick.scale.set(L.sx, 1, L.sz);
    add(rightAtrium, brick, counter);
  });
  // orejuela derecha — pliegues curvos
  for (let i = 0; i < 6; i++) {
    const slope = makeSlope(2, 3, 2, i % 2 ? COLORS.redLight : COLORS.red);
    slope.rotation.y = Math.PI / 2 + i * 0.16;
    slope.position.set(5.0 + Math.cos(i * 0.5) * 0.4, 4.6 + i * 0.42, -0.8 + Math.sin(i * 0.5) * 0.6);
    add(rightAtrium, slope, counter);
  }
  // cresta terminal — relieve interno (visible en corte parcial)
  for (let i = 0; i < 5; i++) {
    const ridge = makeBrick(1, 3, 1, COLORS.darkRed, { noStuds: true });
    ridge.position.set(4.6, 1.8 + i * 0.6, -0.5 + i * 0.2);
    ridge.scale.set(0.5, 0.7, 1);
    add(rightAtrium, ridge, counter);
  }
  // textura de superficie
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 4; col++) {
      const px = makeRoundBrick(0.85, 1, row % 2 === col % 2 ? COLORS.redLight : COLORS.red, { noStuds: true, segs: 10 });
      px.position.set(4.85 + col * 0.04, 1.6 + row * 0.72, -1.3 + col * 0.6);
      px.scale.set(0.78, 0.6, 0.78);
      add(rightAtrium, px, counter);
    }
  }
  track(rightAtrium, "rightAtrium", new THREE.Vector3(2.7, 1.9, 0.7));
  root.add(rightAtrium);
  groups.rightAtrium = rightAtrium;

  // ============================================================
  // AURÍCULA IZQUIERDA — más capas + orejuela izquierda detallada
  // ============================================================
  const leftAtrium = new THREE.Group();
  const laLayers = [
    { y: 1.4, w: 4, d: 4, color: COLORS.darkRed, sx: 0.7, sz: 0.7, x: -1.6, z: 1.8 },
    { y: 1.9, w: 5, d: 5, color: COLORS.red, sx: 0.85, sz: 0.88, x: -1.8, z: 1.8 },
    { y: 2.4, w: 5, d: 5, color: COLORS.redLight, sx: 0.95, sz: 0.97, x: -1.9, z: 1.8 },
    { y: 2.9, w: 5, d: 5, color: COLORS.red, sx: 1.0, sz: 1.0, x: -2.0, z: 1.6 },
    { y: 3.4, w: 5, d: 5, color: COLORS.redLight, sx: 1.0, sz: 0.98, x: -2.2, z: 1.5 },
    { y: 3.9, w: 4, d: 4, color: COLORS.red, sx: 0.88, sz: 0.9, x: -2.4, z: 1.5 },
    { y: 4.4, w: 3, d: 3, color: COLORS.darkRed, sx: 0.72, sz: 0.74, x: -2.6, z: 1.4 },
    { y: 4.85, w: 2, d: 2, color: COLORS.red, sx: 0.58, sz: 0.6, x: -2.8, z: 1.2 },
  ];
  laLayers.forEach((L) => {
    const brick = makeBrick(L.w, L.d, 1, L.color, {});
    brick.position.set(L.x, L.y, L.z);
    brick.scale.set(L.sx, 1, L.sz);
    add(leftAtrium, brick, counter);
  });
  for (let i = 0; i < 6; i++) {
    const slope = makeSlope(2, 2, 2, i % 2 ? COLORS.darkRed : COLORS.red);
    slope.rotation.y = -Math.PI / 2 - i * 0.18;
    slope.position.set(-4.2 - Math.cos(i * 0.55) * 0.3, 3.8 + i * 0.46, 1.7 + Math.sin(i * 0.55) * 0.4);
    add(leftAtrium, slope, counter);
  }
  for (let row = 0; row < 6; row++) {
    for (let col = 0; col < 3; col++) {
      const px = makeRoundBrick(0.85, 1, row % 2 === col % 2 ? COLORS.darkRed : COLORS.red, { noStuds: true, segs: 10 });
      px.position.set(-3.6 - col * 0.08, 1.8 + row * 0.72, 2.6 + col * 0.4);
      px.scale.set(0.78, 0.6, 0.78);
      add(leftAtrium, px, counter);
    }
  }
  track(leftAtrium, "leftAtrium", new THREE.Vector3(-2.1, 1.7, 1.6));
  root.add(leftAtrium);
  groups.leftAtrium = leftAtrium;

  // ============================================================
  // VÁLVULAS CARDÍACAS — visibles en el plano de separación
  // entre aurículas y ventrículos (vista parcial "transparente")
  // ============================================================
  const valves = new THREE.Group();
  // válvula tricúspide (lado derecho)
  for (let i = 0; i < 3; i++) {
    const leaflet = makeValveLeaflet(1.0, 1.3, COLORS.valveCream, { roughness: 0.2 });
    leaflet.position.set(2.6 + Math.cos(i * 2.1) * 0.6, 1.5, 1.4 + Math.sin(i * 2.1) * 0.6);
    leaflet.rotation.x = -Math.PI / 2.3;
    leaflet.rotation.z = i * 2.1;
    add(valves, leaflet, counter);
  }
  // anillo valvular tricúspide
  const tricuspidRing = makeRing(1.0, 0.07, COLORS.creamDark);
  tricuspidRing.position.set(2.6, 1.55, 1.4);
  tricuspidRing.scale.set(1, 1, 1.1);
  add(valves, tricuspidRing, counter);

  // válvula mitral (lado izquierdo, bicúspide)
  for (let i = 0; i < 2; i++) {
    const leaflet = makeValveLeaflet(1.1, 1.4, COLORS.valveCream, { roughness: 0.2 });
    leaflet.position.set(-1.9 + Math.cos(i * Math.PI) * 0.55, 1.3, 1.8 + Math.sin(i * Math.PI) * 0.4);
    leaflet.rotation.x = -Math.PI / 2.3;
    leaflet.rotation.z = i * Math.PI + 0.3;
    add(valves, leaflet, counter);
  }
  const mitralRing = makeRing(1.05, 0.07, COLORS.creamDark);
  mitralRing.position.set(-1.9, 1.35, 1.8);
  mitralRing.scale.set(1, 1, 1.05);
  add(valves, mitralRing, counter);

  // válvula aórtica (3 valvas semilunares, en la base de la aorta)
  for (let i = 0; i < 3; i++) {
    const cusp = makeValveLeaflet(0.7, 0.9, COLORS.creamLight, { roughness: 0.18 });
    cusp.scale.set(0.85, 0.85, 0.85);
    cusp.position.set(1.0 + Math.cos(i * 2.1) * 0.35, 4.55, 0.4 + Math.sin(i * 2.1) * 0.35);
    cusp.rotation.x = -Math.PI / 2.4;
    cusp.rotation.z = i * 2.1;
    add(valves, cusp, counter);
  }
  const aorticRing = makeRing(0.78, 0.06, COLORS.creamDark);
  aorticRing.position.set(1.0, 4.6, 0.4);
  add(valves, aorticRing, counter);

  // válvula pulmonar (3 valvas)
  for (let i = 0; i < 3; i++) {
    const cusp = makeValveLeaflet(0.75, 0.95, COLORS.creamLight, { roughness: 0.18 });
    cusp.scale.set(0.9, 0.9, 0.9);
    cusp.position.set(2.4 + Math.cos(i * 2.1) * 0.4, 4.35, 0.6 + Math.sin(i * 2.1) * 0.4);
    cusp.rotation.x = -Math.PI / 2.4;
    cusp.rotation.z = i * 2.1 + 0.5;
    add(valves, cusp, counter);
  }
  const pulmonicRing = makeRing(0.85, 0.06, COLORS.creamDark);
  pulmonicRing.position.set(2.4, 4.4, 0.6);
  add(valves, pulmonicRing, counter);

  track(valves, "valves", new THREE.Vector3(0, 1.0, 2.2));
  root.add(valves);
  groups.valves = valves;

  // ============================================================
  // AORTA — 9 segmentos suaves, anillos, ramas del cayado con 3 segmentos
  // ============================================================
  const aorta = new THREE.Group();
  const aortaPath = [
    { p: [1.0, 4.2, 0.4], r: 0.95, len: 0.9, rot: [0, 0, 0] },
    { p: [1.0, 5.0, 0.4], r: 0.93, len: 0.9, rot: [0, 0, 0.05] },
    { p: [1.02, 5.85, 0.41], r: 0.91, len: 0.9, rot: [0, 0, 0.15] },
    { p: [1.0, 6.7, 0.43], r: 0.88, len: 0.9, rot: [0, 0, 0.3] },
    { p: [0.85, 7.5, 0.46], r: 0.85, len: 0.9, rot: [0, 0, 0.48] },
    { p: [0.55, 8.2, 0.49], r: 0.81, len: 0.9, rot: [0, 0, 0.7] },
    { p: [0.1, 8.8, 0.5], r: 0.77, len: 0.9, rot: [0, 0, 0.95] },
    { p: [-0.55, 9.2, 0.5], r: 0.72, len: 0.9, rot: [0, 0, 1.25] },
    { p: [-1.3, 9.4, 0.5], r: 0.68, len: 0.9, rot: [0, 0, 1.55] },
  ];
  aortaPath.forEach((seg, i) => {
    const tube = makeTubeSegment(seg.r, seg.len, i % 2 === 0 ? COLORS.red : COLORS.redLight, { open: i === aortaPath.length - 1 });
    tube.position.set(...seg.p);
    tube.rotation.set(...seg.rot);
    add(aorta, tube, counter);
    if (i < aortaPath.length - 1) {
      const ring = makeRing(seg.r * 0.96, 0.05, COLORS.darkRed);
      ring.position.set(seg.p[0], seg.p[1] + seg.len / 2, seg.p[2]);
      ring.rotation.set(seg.rot[0], seg.rot[1], seg.rot[2] + Math.PI / 2);
      add(aorta, ring, counter);
    }
  });
  // 3 ramas del cayado, cada una con 3 segmentos progresivamente más finos
  const archBranches = [
    { base: [-2.0, 9.6, 0.2], dir: [-0.1, 1, 0.05], r: 0.38 },
    { base: [-1.1, 9.85, 0.45], dir: [0.05, 1, 0.05], r: 0.36 },
    { base: [-0.1, 9.9, 0.55], dir: [0.3, 1, 0], r: 0.36 },
  ];
  archBranches.forEach((br) => {
    for (let s = 0; s < 3; s++) {
      const r0 = br.r * (1 - s * 0.12);
      const tube = makeTubeSegment(r0, 0.95, COLORS.red, { open: s === 2, radiusEnd: r0 * 0.92 });
      tube.position.set(br.base[0] + br.dir[0] * (0.5 + s * 1.0), br.base[1] + s * 1.0, br.base[2] + br.dir[2] * (0.5 + s * 1.0));
      tube.rotation.set(0.08, 0, br.dir[0] * 0.35);
      add(aorta, tube, counter);
      if (s < 2) {
        const ring = makeRing(r0 * 0.95, 0.04, COLORS.darkRed);
        ring.position.set(tube.position.x, tube.position.y + 0.48, tube.position.z);
        ring.rotation.x = Math.PI / 2;
        add(aorta, ring, counter);
      }
    }
  });
  track(aorta, "aorta", new THREE.Vector3(0.6, 3.2, -1.0));
  root.add(aorta);
  groups.aorta = aorta;

  // ============================================================
  // ARTERIA PULMONAR — 6 segmentos + bifurcación de 3 segmentos por rama
  // ============================================================
  const pulmonaryArtery = new THREE.Group();
  const paPath = [
    { p: [2.4, 4.3, 0.6], r: 1.05, len: 0.85 },
    { p: [2.45, 5.1, 0.6], r: 1.02, len: 0.85 },
    { p: [2.55, 5.9, 0.61], r: 0.98, len: 0.85 },
    { p: [2.75, 6.7, 0.63], r: 0.94, len: 0.85 },
    { p: [3.0, 7.45, 0.65], r: 0.9, len: 0.85 },
    { p: [3.25, 8.2, 0.67], r: 0.86, len: 0.85 },
  ];
  paPath.forEach((seg, i) => {
    const tube = makeTubeSegment(seg.r, seg.len, i % 2 === 0 ? COLORS.teal : COLORS.tealLight, {});
    tube.position.set(seg.p[0], seg.p[1], seg.p[2]);
    tube.rotation.z = i * 0.04;
    add(pulmonaryArtery, tube, counter);
    if (i < paPath.length - 1) {
      const ring = makeRing(seg.r * 0.96, 0.05, COLORS.tealDark);
      ring.position.set(seg.p[0], seg.p[1] + seg.len / 2, seg.p[2]);
      ring.rotation.x = Math.PI / 2;
      add(pulmonaryArtery, ring, counter);
    }
  });
  const paBranches = [
    { base: [3.6, 8.6, 0.7], dir: [1, 0.3, 0.1], color: COLORS.teal },
    { base: [3.2, 8.65, 0.78], dir: [0.15, 0.75, -0.32], color: COLORS.tealLight },
  ];
  paBranches.forEach((br, bi) => {
    for (let s = 0; s < 3; s++) {
      const r0 = 0.58 - s * 0.07;
      const tube = makeTubeSegment(r0, 1.0, br.color, { open: s === 2, radiusEnd: r0 * 0.9 });
      tube.position.set(br.base[0] + br.dir[0] * (0.6 + s * 1.0), br.base[1] + br.dir[1] * (0.6 + s * 1.0), br.base[2] + br.dir[2] * (0.6 + s * 1.0));
      tube.rotation.set(0, 0, bi === 0 ? -1.2 - s * 0.08 : -0.4 + s * 0.22);
      add(pulmonaryArtery, tube, counter);
    }
  });
  track(pulmonaryArtery, "pulmonaryArtery", new THREE.Vector3(1.8, 2.4, -0.8));
  root.add(pulmonaryArtery);
  groups.pulmonaryArtery = pulmonaryArtery;

  // ============================================================
  // VENA CAVA SUPERIOR — 5 segmentos + anillos + collar de entrada
  // ============================================================
  const superiorVenaCava = new THREE.Group();
  const svcSegs = [
    { p: [-3.0, 4.8, -0.4], r: 1.6, len: 1.0 },
    { p: [-3.02, 5.75, -0.5], r: 1.57, len: 1.0 },
    { p: [-3.08, 6.7, -0.6], r: 1.53, len: 1.0 },
    { p: [-3.16, 7.6, -0.72], r: 1.48, len: 0.95 },
    { p: [-3.26, 8.5, -0.85], r: 1.42, len: 0.9 },
  ];
  svcSegs.forEach((seg, i) => {
    const tube = makeTubeSegment(seg.r, seg.len, i % 2 === 0 ? COLORS.teal : COLORS.tealLight, { open: i === svcSegs.length - 1, segs: 24 });
    tube.position.set(...seg.p);
    tube.rotation.x = Math.PI / 2.6;
    tube.rotation.z = 0.18 + i * 0.03;
    add(superiorVenaCava, tube, counter);
    if (i < svcSegs.length - 1) {
      const ring = makeRing(seg.r * 0.97, 0.06, COLORS.tealDark);
      ring.position.set(seg.p[0], seg.p[1] + seg.len * 0.5, seg.p[2] - seg.len * 0.28);
      ring.rotation.x = Math.PI / 2.6;
      add(superiorVenaCava, ring, counter);
    }
  });
  // collar de entrada a la aurícula
  const svcCollar = makeRing(1.65, 0.12, COLORS.tealDeep);
  svcCollar.position.set(-3.0, 4.3, -0.35);
  svcCollar.rotation.x = Math.PI / 2.6;
  add(superiorVenaCava, svcCollar, counter);

  track(superiorVenaCava, "superiorVenaCava", new THREE.Vector3(-2.5, 2.0, -1.6));
  root.add(superiorVenaCava);
  groups.superiorVenaCava = superiorVenaCava;

  // ============================================================
  // VENA CAVA INFERIOR — entra desde abajo de la aurícula derecha
  // ============================================================
  const inferiorVenaCava = new THREE.Group();
  const ivcSegs = [
    { p: [2.4, 0.6, -0.6], r: 1.3, len: 1.0 },
    { p: [2.35, -0.4, -0.7], r: 1.25, len: 1.0 },
    { p: [2.3, -1.4, -0.8], r: 1.18, len: 1.0 },
  ];
  ivcSegs.forEach((seg, i) => {
    const tube = makeTubeSegment(seg.r, seg.len, i % 2 === 0 ? COLORS.teal : COLORS.tealLight, { open: i === ivcSegs.length - 1, segs: 22 });
    tube.position.set(...seg.p);
    tube.rotation.x = -Math.PI / 2.8;
    tube.rotation.z = 0.1;
    add(inferiorVenaCava, tube, counter);
    if (i < ivcSegs.length - 1) {
      const ring = makeRing(seg.r * 0.97, 0.06, COLORS.tealDark);
      ring.position.set(seg.p[0], seg.p[1] - seg.len * 0.5, seg.p[2] + seg.len * 0.18);
      ring.rotation.x = -Math.PI / 2.8;
      add(inferiorVenaCava, ring, counter);
    }
  });
  track(inferiorVenaCava, "superiorVenaCava", new THREE.Vector3(1.6, -2.2, -1.2));
  root.add(inferiorVenaCava);
  groups.inferiorVenaCava = inferiorVenaCava;

  // ============================================================
  // VASOS CORONARIOS — red más completa con más ramas
  // ============================================================
  const coronaryVessels = new THREE.Group();
  function addVesselPath(path, radius, color, withNodes = true) {
    for (let i = 0; i < path.length - 1; i++) {
      const a = new THREE.Vector3(...path[i]);
      const b = new THREE.Vector3(...path[i + 1]);
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const len = a.distanceTo(b);
      const seg = makeTubeSegment(radius, len, color, { roughness: 0.45, segs: 10 });
      seg.position.copy(mid);
      const dir = b.clone().sub(a).normalize();
      seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      add(coronaryVessels, seg, counter);
    }
    if (withNodes) {
      for (let i = 0; i < path.length; i++) {
        const node = makeRoundBrick(0.5, 1, COLORS.cream, { noStuds: true, segs: 10 });
        node.position.set(...path[i]);
        add(coronaryVessels, node, counter);
      }
    }
  }
  // arteria descendente anterior (DA) — tronco principal
  const ladPath = [
    [0.6, 2.8, 2.7], [0.45, 1.8, 2.8], [0.3, 0.8, 2.85],
    [0.15, -0.2, 2.85], [0.0, -1.2, 2.8], [-0.15, -2.2, 2.6],
    [-0.3, -3.2, 2.3], [-0.45, -4.2, 1.9], [-0.55, -5.0, 1.5],
  ];
  addVesselPath(ladPath, 0.2, COLORS.gray);
  // ramas diagonales de la DA
  const diag1 = [[0.3, 0.8, 2.85], [1.7, 0.0, 2.6], [3.0, -1.0, 2.1]];
  const diag2 = [[0.0, -1.2, 2.8], [-1.4, -1.8, 2.5], [-2.8, -2.4, 1.9]];
  const diag3 = [[-0.15, -2.2, 2.6], [-1.6, -3.0, 2.1], [-2.9, -3.8, 1.5]];
  addVesselPath(diag1, 0.15, COLORS.grayLight);
  addVesselPath(diag2, 0.15, COLORS.grayLight);
  addVesselPath(diag3, 0.13, COLORS.grayLight, false);
  // arteria circunfleja (lado izquierdo, alrededor del surco AV)
  const circumflex = [[-2.6, 1.6, 1.6], [-3.4, 0.4, 1.2], [-3.8, -1.0, 0.5], [-3.6, -2.4, -0.2]];
  addVesselPath(circumflex, 0.17, COLORS.gray);
  // arteria coronaria derecha (surco AV derecho)
  const rca = [[3.6, 1.4, 0.4], [4.2, 0.0, -0.4], [4.0, -1.6, -1.0], [3.2, -3.0, -0.8]];
  addVesselPath(rca, 0.18, COLORS.gray);

  track(coronaryVessels, "coronaryVessels", new THREE.Vector3(2.8, -0.4, 1.8));
  root.add(coronaryVessels);
  groups.coronaryVessels = coronaryVessels;

  // ============================================================
  // GRASA PERICÁRDICA — más lóbulos con variación de tamaño y altura
  // ============================================================
  const pericardialFat = new THREE.Group();
  const fatBlobs = [
    { pos: [-1.4, 4.6, 2.6], r: 3.2, h: 2.3 },
    { pos: [-0.1, 4.15, 2.85], r: 2.5, h: 2.1 },
    { pos: [-2.8, 3.7, 2.4], r: 2.1, h: 1.9 },
    { pos: [0.9, 3.35, 2.85], r: 2.7, h: 2.0 },
    { pos: [-1.1, 2.7, 3.0], r: 1.9, h: 1.5 },
    { pos: [1.9, 2.45, 2.65], r: 1.7, h: 1.5 },
    { pos: [-3.5, 2.65, 2.0], r: 1.6, h: 1.4 },
    { pos: [0.2, 1.7, 3.1], r: 1.5, h: 1.2 },
    { pos: [-2.0, 5.6, 2.0], r: 1.3, h: 1.1 },
    { pos: [3.0, 0.6, 2.0], r: 1.4, h: 1.2 },
  ];
  fatBlobs.forEach((b) => {
    const blob = makeDome(b.r, b.h, COLORS.cream, {});
    blob.position.set(...b.pos);
    add(pericardialFat, blob, counter);
    const blobBase = makeRoundBrick(b.r, 1, COLORS.creamDark, { noStuds: true, segs: 16 });
    blobBase.scale.set(1, 0.35, 1);
    blobBase.position.set(b.pos[0], b.pos[1] - 0.12, b.pos[2]);
    add(pericardialFat, blobBase, counter);
    // pequeño tachón crema encima de cada lóbulo grande para textura
    if (b.r > 1.8) {
      const dot = makeRoundBrick(0.5, 1, COLORS.creamLight, { noStuds: true, segs: 8 });
      dot.scale.set(1, 0.3, 1);
      dot.position.set(b.pos[0] + b.r * 0.3, b.pos[1] + b.h * PLATE_H * 0.4, b.pos[2] + b.r * 0.2);
      add(pericardialFat, dot, counter);
    }
  });
  track(pericardialFat, "pericardialFat", new THREE.Vector3(-0.9, 3.0, 4.0));
  root.add(pericardialFat);
  groups.pericardialFat = pericardialFat;

  // ============================================================
  // BASE / SOPORTE — placas escalonadas + columnas + detalle de etiqueta
  // ============================================================
  const standGroup = new THREE.Group();
  const basePlate = makeBrick(14, 12, 1, COLORS.baseGray, {});
  basePlate.position.set(0, -10.2, 0);
  add(standGroup, basePlate, counter);

  const basePlate2 = makeBrick(12, 10, 1, COLORS.darkGray, { noStuds: true });
  basePlate2.position.set(0, -9.9, 0);
  add(standGroup, basePlate2, counter);

  const basePlate3 = makeBrick(10, 8, 1, COLORS.baseGray, { noStuds: false });
  basePlate3.position.set(0, -9.6, 0);
  add(standGroup, basePlate3, counter);

  const column = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 4.2, 0.6),
    new THREE.MeshPhysicalMaterial({ color: COLORS.baseDark, roughness: 0.25, metalness: 0.5, clearcoat: 0.3 })
  );
  column.position.set(0.3, -8.0, 0.6);
  column.rotation.z = -0.05;
  column.castShadow = true;
  standGroup.add(column);
  counter.count++;

  const columnAngled = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 4.6, 0.5),
    new THREE.MeshPhysicalMaterial({ color: "#1a1c1f", roughness: 0.1, metalness: 0.7, clearcoat: 0.5 })
  );
  columnAngled.position.set(-0.6, -7.8, 0.2);
  columnAngled.rotation.z = 0.12;
  columnAngled.castShadow = true;
  standGroup.add(columnAngled);
  counter.count++;

  track(standGroup, "stand", new THREE.Vector3(0, 0, 0));
  root.add(standGroup);
  groups.stand = standGroup;

  root.position.y = 1.5;

  return { root, groups, pieceCount: counter.count };
}
