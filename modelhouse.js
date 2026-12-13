// modelHouse.js — Casa moderna de dos plantas, rediseñada con proporciones reales
// Escala: 1 STUD = 2.5 cm real → casa de ~12 m de frente × 8 m de fondo × 7 m de alto
import * as THREE from "three";
import { brick, slope, roundBrick, tube, ring, panel,
         box, cyl, sphere, dome, add, track, mat, STUD, PLATE } from "./brickCore.js";

// ── Paleta arquitectónica ────────────────────────────────────────────────────
const C = {
  // Muros
  plaster:      "#f2ede4",   // revoque blanco-crema (exterior)
  plasterDark:  "#e5dfd5",
  plasterAccent:"#d9d2c7",
  concreteRaw:  "#c8c0b0",   // concreto visto (acento)
  concreteDark: "#b0a898",
  // Muro de piedra / ladrillo aparente
  stone:        "#9a8870",
  stoneDark:    "#7a6850",
  stoneLight:   "#b8a888",
  brick:        "#b05030",
  brickDark:    "#8a3a20",
  brickMortar:  "#d0c8b8",
  // Techo
  roofTile:     "#4a2c14",
  roofTileDark: "#33190c",
  roofTileLight:"#6a3c1e",
  ridgeTile:    "#5e3418",
  // Madera
  wood:         "#c08840",
  woodDark:     "#8a5c20",
  woodLight:    "#d8a860",
  woodFloor:    "#c8965c",
  woodFloorDark:"#a87840",
  // Vidrio
  glass:        "#aacce0",
  glassTint:    "#88aacc",
  glassFrame:   "#c8b898",
  frameAlum:    "#9aacb8",
  // Metales
  steel:        "#8a9aaa",
  steelDark:    "#6a7a8a",
  ironDark:     "#3a4448",
  // Suelo / jardín
  grass:        "#4a7a30",
  grassLight:   "#6aaa45",
  grassDark:    "#356020",
  soil:         "#6a5038",
  soilDark:     "#503c28",
  pavingGray:   "#a8a8a0",
  pavingDark:   "#888880",
  mulch:        "#7a5030",
  // Agua
  poolWater:    "#2a8aaa",
  poolTile:     "#3aaabb",
  poolEdge:     "#c8d8e0",
  // Interiores
  wallInt:      "#f8f4ec",
  ceilingInt:   "#faf8f4",
  sofaGray:     "#8a8898",
  sofaDark:     "#6a6878",
  cushion:      "#c8b8a0",
  tableTop:     "#d8a860",
  tableLeg:     "#8a5c20",
  kitchenWht:   "#f0f0ec",
  kitchenTop:   "#c8d0d4",
  stairWood:    "#b87840",
  stairRail:    "#8a6030",
  // Plantas
  foliage1:     "#3a6a20",
  foliage2:     "#4a8a30",
  foliage3:     "#2a5018",
  flower1:      "#dd6644",
  flower2:      "#eebb22",
  flower3:      "#cc4488",
  // Mobiliario ext
  deckWood:     "#c8a050",
  deckDark:     "#a07830",
  umbrella:     "#cc3333",
  chairExt:     "#888898",
};

// ── helper: añade stud-texture (grid de cilindros pequeños) a una superficie ──
function studGrid(group, x, z, y, cols, rows, color, ctr) {
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const s = cyl(0.05, 0.08, color, { segs: 8 });
      s.position.set(x + c * STUD * 0.7, y, z + r * STUD * 0.7);
      add(group, s, ctr);
    }
  }
}

export function buildHouse() {
  const root = new THREE.Group();
  const groups = {};
  const ctr = { count: 0 };

  // ============================================================
  // LOSA DE CIMENTACIÓN Y BANQUETA
  // ============================================================
  const foundation = new THREE.Group();

  // Losa principal
  const slab = brick(32, 26, 3, C.concreteDark, { noStuds: true });
  slab.position.set(0, -PLATE * 1.5, 0);
  add(foundation, slab, ctr);

  // Bordillo perimetral elevado
  for (let i = 0; i < 32; i++) {
    const b = brick(1, 1, 2, C.concreteRaw, { noStuds: true });
    b.position.set((-15.5 + i) * STUD, PLATE * 0.5, -12.5 * STUD);
    add(foundation, b, ctr);
    const b2 = brick(1, 1, 2, C.concreteRaw, { noStuds: true });
    b2.position.set((-15.5 + i) * STUD, PLATE * 0.5, 12.5 * STUD);
    add(foundation, b2, ctr);
  }
  for (let i = 0; i < 26; i++) {
    const b = brick(1, 1, 2, C.concreteRaw, { noStuds: true });
    b.position.set(-15.5 * STUD, PLATE * 0.5, (-12.5 + i) * STUD);
    add(foundation, b, ctr);
    const b2 = brick(1, 1, 2, C.concreteRaw, { noStuds: true });
    b2.position.set(15.5 * STUD, PLATE * 0.5, (-12.5 + i) * STUD);
    add(foundation, b2, ctr);
  }

  track(foundation, "foundation", new THREE.Vector3(0, -1.5, 0));
  root.add(foundation); groups.foundation = foundation;

  // ============================================================
  // PLANTA BAJA — muros con variación de textura
  // ============================================================
  const groundFloor = new THREE.Group();
  const GH = 18; // capas 1-plate → ~1.5 m de altura real

  // FRENTE (sur) — muro articulado con retranqueos
  // Segmento izquierdo: ladrillo aparente (acento)
  for (let y = 0; y < GH; y++) {
    const col = y % 2 === 0 ? C.brick : C.brickDark;
    const b = brick(8, 1, 1, col, { noStuds: y % 3 !== 0 });
    b.position.set(-10 * STUD, y * PLATE, -10 * STUD);
    add(groundFloor, b, ctr);
    // líneas de mortero
    if (y % 2 === 1) {
      const mortar = panel(8, 1, 0.3, C.brickMortar, {});
      mortar.position.set(-10 * STUD, y * PLATE - PLATE * 0.85, -10 * STUD);
      add(groundFloor, mortar, ctr);
    }
  }
  // Segmento central: revoque blanco (sobre y bajo ventanas)
  for (let y = 0; y < GH; y++) {
    const col = y % 3 === 0 ? C.plaster : (y % 3 === 1 ? C.plasterDark : C.plasterAccent);
    // bajo ventana (y < 4) y sobre ventana (y > 11)
    if (y < 4 || y > 11) {
      const b = brick(10, 1, 1, col, { noStuds: y % 4 !== 0 });
      b.position.set(1 * STUD, y * PLATE, -10 * STUD);
      add(groundFloor, b, ctr);
    }
    // jambas laterales de la ventana
    else {
      const j1 = brick(2, 1, 1, col, { noStuds: true });
      j1.position.set(-4 * STUD, y * PLATE, -10 * STUD);
      add(groundFloor, j1, ctr);
      const j2 = brick(2, 1, 1, col, { noStuds: true });
      j2.position.set(6 * STUD, y * PLATE, -10 * STUD);
      add(groundFloor, j2, ctr);
    }
  }
  // Segmento derecho: muro con puerta
  for (let y = 0; y < GH; y++) {
    const col = y % 3 === 0 ? C.plaster : C.plasterAccent;
    if (y < 2 || y > 13) {
      const b = brick(8, 1, 1, col, { noStuds: y % 4 !== 0 });
      b.position.set(10 * STUD, y * PLATE, -10 * STUD);
      add(groundFloor, b, ctr);
    } else {
      // jambas puerta
      const j1 = brick(1, 1, 1, col, { noStuds: true });
      j1.position.set(7 * STUD, y * PLATE, -10 * STUD);
      add(groundFloor, j1, ctr);
      const j2 = brick(1, 1, 1, col, { noStuds: true });
      j2.position.set(13 * STUD, y * PLATE, -10 * STUD);
      add(groundFloor, j2, ctr);
    }
  }

  // MURO TRASERO (norte) — revoque completo
  for (let y = 0; y < GH; y++) {
    const col = y % 4 === 0 ? C.plasterAccent : (y % 4 === 2 ? C.plasterDark : C.plaster);
    const b = brick(26, 1, 1, col, { noStuds: y % 5 !== 0 });
    b.position.set(0, y * PLATE, 10 * STUD);
    add(groundFloor, b, ctr);
  }

  // MURO LATERAL IZQUIERDO — piedra vista
  for (let y = 0; y < GH; y++) {
    const col = y % 3 === 0 ? C.stone : (y % 3 === 1 ? C.stoneDark : C.stoneLight);
    const b = brick(1, 20, 1, col, { noStuds: true });
    b.position.set(-13 * STUD, y * PLATE, 0);
    add(groundFloor, b, ctr);
  }

  // MURO LATERAL DERECHO — revoque + ventana lateral
  for (let y = 0; y < GH; y++) {
    const col = y % 3 === 0 ? C.plaster : C.plasterDark;
    if (y < 5 || y > 13) {
      const b = brick(1, 20, 1, col, { noStuds: true });
      b.position.set(13 * STUD, y * PLATE, 0);
      add(groundFloor, b, ctr);
    } else {
      const j1 = brick(1, 5, 1, col, { noStuds: true });
      j1.position.set(13 * STUD, y * PLATE, -7.5 * STUD);
      add(groundFloor, j1, ctr);
      const j2 = brick(1, 5, 1, col, { noStuds: true });
      j2.position.set(13 * STUD, y * PLATE, 7.5 * STUD);
      add(groundFloor, j2, ctr);
    }
  }

  // Losa de entrepiso
  const slab1 = brick(26, 20, 2, C.concreteRaw, { noStuds: true });
  slab1.position.set(0, GH * PLATE + PLATE, 0);
  add(groundFloor, slab1, ctr);

  // vigas de entrepiso visibles bajo la losa
  for (let vi = -3; vi <= 3; vi++) {
    const viga = box(0.25, 0.45, 20 * STUD, C.wood, { r: 0.4 });
    viga.position.set(vi * 3 * STUD, GH * PLATE - 0.1, 0);
    add(groundFloor, viga, ctr);
  }

  track(groundFloor, "groundFloor", new THREE.Vector3(0, 0, 0));
  root.add(groundFloor); groups.groundFloor = groundFloor;

  // ============================================================
  // PLANTA ALTA — muros más ligeros, balcón volado
  // ============================================================
  const upperFloor = new THREE.Group();
  const UY = (GH + 2) * PLATE;
  const UH = 15; // ~1.25 m de altura real

  // FRENTE — ventana corrida de piso a techo central
  for (let y = 0; y < UH; y++) {
    const col = y % 3 === 0 ? C.plasterAccent : (y % 3 === 1 ? C.plaster : C.plasterDark);
    // columnas laterales
    const b1 = brick(7, 1, 1, col, { noStuds: y % 4 !== 0 });
    b1.position.set(-10 * STUD, UY + y * PLATE, -10 * STUD);
    add(upperFloor, b1, ctr);
    const b2 = brick(7, 1, 1, col, { noStuds: y % 4 !== 0 });
    b2.position.set(10 * STUD, UY + y * PLATE, -10 * STUD);
    add(upperFloor, b2, ctr);
    // dinteles arriba/abajo de la ventana corrida
    if (y < 2 || y > UH - 3) {
      const bc = brick(12, 1, 1, col, { noStuds: true });
      bc.position.set(0, UY + y * PLATE, -10 * STUD);
      add(upperFloor, bc, ctr);
    }
  }

  // MUROS LATERALES planta alta
  for (let y = 0; y < UH; y++) {
    const col = y % 3 === 0 ? C.plaster : C.plasterDark;
    const l = brick(1, 20, 1, col, { noStuds: true });
    l.position.set(-13 * STUD, UY + y * PLATE, 0);
    add(upperFloor, l, ctr);
    const r2 = brick(1, 20, 1, col, { noStuds: true });
    r2.position.set(13 * STUD, UY + y * PLATE, 0);
    add(upperFloor, r2, ctr);
  }

  // MURO TRASERO planta alta
  for (let y = 0; y < UH; y++) {
    const col = y % 4 === 0 ? C.plasterAccent : C.plaster;
    const b = brick(26, 1, 1, col, { noStuds: true });
    b.position.set(0, UY + y * PLATE, 10 * STUD);
    add(upperFloor, b, ctr);
  }

  // Losa de cubierta plana (sobre planta alta, sirve de base al tejado)
  const slab2 = brick(26, 20, 2, C.concreteRaw, { noStuds: true });
  slab2.position.set(0, UY + UH * PLATE + PLATE, 0);
  add(upperFloor, slab2, ctr);

  // BALCÓN VOLADO — losa que vuela 4 studs al frente
  const balcSlab = brick(14, 5, 2, C.concreteRaw, { noStuds: false });
  balcSlab.position.set(-1 * STUD, UY - PLATE, -12.5 * STUD);
  add(upperFloor, balcSlab, ctr);

  // Barandilla del balcón — postes cada 2 studs + pasamanos
  for (let i = 0; i < 7; i++) {
    const post = cyl(0.08, 1.2, C.frameAlum, { r: 0.1, m: 0.5, segs: 10 });
    post.position.set((-6 + i * 2) * STUD, UY + 0.6, -14.5 * STUD);
    add(upperFloor, post, ctr);
  }
  const rail = box(14 * STUD, 0.1, 0.1, C.frameAlum, { r: 0.1, m: 0.5 });
  rail.position.set(-1 * STUD, UY + 1.2, -14.5 * STUD);
  add(upperFloor, rail, ctr);
  // Barandilla lateral balcón
  for (let i = 0; i < 3; i++) {
    const post = cyl(0.08, 1.2, C.frameAlum, { r: 0.1, m: 0.5, segs: 10 });
    post.position.set(6 * STUD, UY + 0.6, (-14.5 + i * 2) * STUD);
    add(upperFloor, post, ctr);
  }
  const railSide = box(0.1, 0.1, 5 * STUD, C.frameAlum, { r: 0.1, m: 0.5 });
  railSide.position.set(6 * STUD, UY + 1.2, -13 * STUD);
  add(upperFloor, railSide, ctr);

  // Pilares de apoyo del balcón
  for (let px of [-6, 6]) {
    const pillar = brick(2, 2, GH, C.concreteRaw, { noStuds: true });
    pillar.position.set(px * STUD, (GH / 2) * PLATE, -14.5 * STUD);
    add(upperFloor, pillar, ctr);
  }

  track(upperFloor, "upperFloor", new THREE.Vector3(0, 2.5, 0));
  root.add(upperFloor); groups.upperFloor = upperFloor;

  // ============================================================
  // TECHO A DOS AGUAS — tejado de tejas con cumbrera y alero
  // ============================================================
  const roofGroup = new THREE.Group();
  const RY = UY + UH * PLATE + 2 * PLATE;

  // Pendiente: 8 capas de slopes, cada capa más estrecha
  const LAYERS = 10;
  for (let layer = 0; layer < LAYERS; layer++) {
    const inset = layer;
    const ow = 28 - inset * 2;
    const yOff = RY + layer * PLATE * 3.2;
    const col = layer % 3 === 0 ? C.roofTile : (layer % 3 === 1 ? C.roofTileDark : C.roofTileLight);

    // Vertiente sur (frontal) — fila de slopes
    for (let xi = 0; xi < ow; xi++) {
      const sl = slope(1, 3, 3, col);
      sl.rotation.z = Math.PI;
      sl.rotation.y = Math.PI;
      sl.position.set((-ow / 2 + xi + 0.5) * STUD, yOff, (-10 + inset * 0.9) * STUD);
      add(roofGroup, sl, ctr);
    }
    // Vertiente norte (trasera)
    for (let xi = 0; xi < ow; xi++) {
      const sl = slope(1, 3, 3, col);
      sl.position.set((-ow / 2 + xi + 0.5) * STUD, yOff, (10 - inset * 0.9) * STUD);
      add(roofGroup, sl, ctr);
    }
    // Tapas triangulares (hastiales)
    const triH = layer;
    for (let y2 = 0; y2 < triH; y2++) {
      const tw = triH - y2;
      if (tw > 0) {
        const bl = brick(tw, 1, 1, col, { noStuds: true });
        bl.position.set(0, RY + y2 * PLATE * 3.2, (-10 + inset * 0.9) * STUD);
      }
    }
    // Cumbrera (ridge) horizontal
    const ridge = brick(ow, 2, 2, C.ridgeTile, { noStuds: layer === LAYERS - 1 });
    ridge.position.set(0, yOff + PLATE * 3.5, 0);
    add(roofGroup, ridge, ctr);
  }

  // Alero frontal — vuelo decorativo
  const aleroF = brick(30, 3, 1, C.roofTileDark, { noStuds: false });
  aleroF.position.set(0, RY - PLATE, -11 * STUD);
  add(roofGroup, aleroF, ctr);
  // canecillos de madera bajo el alero
  for (let i = -7; i <= 7; i += 2) {
    const can = box(0.22, 0.18, 1.8 * STUD, C.wood, { r: 0.4 });
    can.position.set(i * 2 * STUD, RY - PLATE * 1.5, -10.5 * STUD);
    add(roofGroup, can, ctr);
  }
  // Alero trasero
  const aleroB = brick(30, 3, 1, C.roofTileDark, { noStuds: false });
  aleroB.position.set(0, RY - PLATE, 11 * STUD);
  add(roofGroup, aleroB, ctr);

  // CHIMENEA de ladrillo visto
  const chimneyY = RY + 4 * PLATE * 3.2;
  for (let y = 0; y < 14; y++) {
    const col = y % 2 === 0 ? C.brick : C.brickDark;
    const cb = brick(3, 3, 1, col, { noStuds: y % 2 === 0 });
    cb.position.set(6 * STUD, chimneyY + y * PLATE, 3 * STUD);
    add(roofGroup, cb, ctr);
    if (y % 2 === 1) {
      const m = panel(3, 3, 0.3, C.brickMortar, {});
      m.position.set(6 * STUD, chimneyY + y * PLATE - PLATE * 0.85, 3 * STUD);
      add(roofGroup, m, ctr);
    }
  }
  const chimCap = brick(4, 4, 2, C.concreteDark, { noStuds: false });
  chimCap.position.set(6 * STUD, chimneyY + 15 * PLATE, 3 * STUD);
  add(roofGroup, chimCap, ctr);
  // humo simbólico (esferas)
  for (let s = 0; s < 4; s++) {
    const smoke = sphere(0.3 + s * 0.12, "#c8c8c8", { r: 0.9 });
    smoke.position.set(6 * STUD + (s - 1.5) * 0.28, chimneyY + 18 * PLATE + s * 0.5, 3 * STUD);
    add(roofGroup, smoke, ctr);
  }

  // CLARABOYA (ventana de techo) sobre zona de escalera
  const skylight = panel(4, 6, 1, C.glass, { r: 0.05, m: 0.1, cc: 0.9, op: 0.35 });
  skylight.rotation.x = -Math.PI / 5.5;
  skylight.position.set(-4 * STUD, RY + 2 * PLATE * 3.2, -4 * STUD);
  add(roofGroup, skylight, ctr);
  const skylightFrame = box(4 * STUD + 0.25, 0.1, 6 * STUD + 0.25, C.frameAlum, { r: 0.1, m: 0.5 });
  skylightFrame.rotation.x = -Math.PI / 5.5;
  skylightFrame.position.set(-4 * STUD, RY + 2 * PLATE * 3.2 + 0.06, -4 * STUD);
  add(roofGroup, skylightFrame, ctr);

  track(roofGroup, "roof", new THREE.Vector3(0, 3.5, 0));
  root.add(roofGroup); groups.roof = roofGroup;

  // ============================================================
  // VENTANAS Y PUERTAS
  // ============================================================
  const openings = new THREE.Group();

  // Ventana grande planta baja (ventanal corrido)
  const winG = panel(12, 1, 8, C.glass, { r: 0.02, m: 0.05, cc: 0.92, op: 0.28 });
  winG.position.set(1 * STUD, 7 * PLATE, -10.05 * STUD);
  add(openings, winG, ctr);
  // marcos del ventanal (aluminio)
  const winFrameH = box(12 * STUD + 0.4, 0.12, 0.14, C.frameAlum, { r: 0.1, m: 0.5 });
  for (let fy of [3 * PLATE - 0.1, 11 * PLATE + 0.1]) {
    const f = winFrameH.clone(); f.position.set(1 * STUD, fy, -10.08 * STUD); openings.add(f); ctr.count++;
  }
  // montantes verticales del ventanal
  for (let i = -2; i <= 2; i++) {
    const mv = box(0.1, 8 * PLATE + 0.2, 0.1, C.frameAlum, { r: 0.1, m: 0.5 });
    mv.position.set((1 + i * 3) * STUD, 7 * PLATE, -10.08 * STUD);
    add(openings, mv, ctr);
  }

  // Ventana corrida planta alta (panorámica)
  const winU = panel(12, 1, UH - 4, C.glassTint, { r: 0.02, m: 0.05, cc: 0.94, op: 0.25 });
  winU.position.set(0, UY + (UH / 2) * PLATE, -10.05 * STUD);
  add(openings, winU, ctr);
  // marco planta alta
  for (let i = -3; i <= 3; i++) {
    const mv = box(0.1, (UH - 4) * PLATE + 0.2, 0.1, C.frameAlum, { r: 0.1, m: 0.5 });
    mv.position.set(i * 2 * STUD, UY + (UH / 2) * PLATE, -10.06 * STUD);
    add(openings, mv, ctr);
  }

  // Puerta principal — madera maciza con ventana lateral
  const doorPanel = panel(3, 1, 12, C.wood, { r: 0.55, cc: 0.35 });
  doorPanel.position.set(9.5 * STUD, 6 * PLATE, -10.06 * STUD);
  add(openings, doorPanel, ctr);
  const doorGlass = panel(1, 1, 9, C.glass, { r: 0.02, cc: 0.9, op: 0.4 });
  doorGlass.position.set(8 * STUD, 6 * PLATE, -10.06 * STUD);
  add(openings, doorGlass, ctr);
  const doorFrame = box(4 * STUD + 0.3, 12 * PLATE + 0.3, 0.18, C.woodDark, { r: 0.3 });
  doorFrame.position.set(9.0 * STUD, 6 * PLATE, -10.09 * STUD);
  add(openings, doorFrame, ctr);
  // pomo de puerta (latón)
  const knob = sphere(0.14, "#c8a820", { r: 0.05, m: 0.85, cc: 0.8 });
  knob.position.set(7.6 * STUD, 4.5 * PLATE, -10.15 * STUD);
  add(openings, knob, ctr);
  // buzón junto a la puerta
  const mailbox = box(0.5, 0.4, 0.7, C.ironDark, { r: 0.3, m: 0.3 });
  mailbox.position.set(6.5 * STUD, 5 * PLATE, -10.1 * STUD);
  add(openings, mailbox, ctr);

  // Ventana lateral planta baja
  const winS = panel(1, 8, 8, C.glass, { r: 0.02, cc: 0.92, op: 0.28 });
  winS.position.set(13.05 * STUD, 9 * PLATE, 0);
  add(openings, winS, ctr);

  // Puerta-ventana al jardín trasero (patio)
  const winBack = panel(8, 1, 14, C.glass, { r: 0.02, cc: 0.9, op: 0.3 });
  winBack.position.set(-4 * STUD, 7 * PLATE, 10.05 * STUD);
  add(openings, winBack, ctr);
  const winBackFrame = box(8 * STUD + 0.3, 14 * PLATE + 0.3, 0.14, C.frameAlum, { r: 0.1, m: 0.5 });
  winBackFrame.position.set(-4 * STUD, 7 * PLATE, 10.08 * STUD);
  add(openings, winBackFrame, ctr);

  track(openings, "openings", new THREE.Vector3(0, 0, -2.5));
  root.add(openings); groups.openings = openings;

  // ============================================================
  // INTERIOR — sala, cocina, escalera y dormitorio
  // ============================================================
  const interior = new THREE.Group();

  // Suelo planta baja (parquet de madera)
  for (let xi = -6; xi < 6; xi++) {
    for (let zi = -5; zi < 5; zi++) {
      const col = (xi + zi) % 2 === 0 ? C.woodFloor : C.woodFloorDark;
      const fl = brick(2, 2, 1, col, { noStuds: false });
      fl.position.set(xi * 2 * STUD, PLATE / 2, zi * 2 * STUD);
      add(interior, fl, ctr);
    }
  }

  // SOFÁ en L (sala)
  const sofaBase = brick(10, 4, 4, C.sofaGray, { noStuds: false });
  sofaBase.position.set(-6 * STUD, 2 * PLATE, -5 * STUD);
  add(interior, sofaBase, ctr);
  const sofaBack = brick(10, 1, 6, C.sofaDark, { noStuds: false });
  sofaBack.position.set(-6 * STUD, 5 * PLATE, -3 * STUD);
  add(interior, sofaBack, ctr);
  const sofaArm = brick(2, 4, 5, C.sofaDark, { noStuds: false });
  sofaArm.position.set(-10 * STUD, 2.5 * PLATE, -5 * STUD);
  add(interior, sofaArm, ctr);
  // cojines
  for (let ci = 0; ci < 3; ci++) {
    const cushion = brick(3, 3, 2, C.cushion, { noStuds: false });
    cushion.position.set((-8 + ci * 3) * STUD, 4.5 * PLATE, -4.5 * STUD);
    add(interior, cushion, ctr);
  }

  // MESA DE CENTRO con patas
  const tableTop2 = brick(6, 4, 2, C.tableTop, { noStuds: false });
  tableTop2.position.set(-6 * STUD, 3 * PLATE, 1 * STUD);
  add(interior, tableTop2, ctr);
  for (let px of [-8, -4]) for (let pz of [-0.5, 2.5]) {
    const leg = cyl(0.1, 3 * PLATE, C.tableLeg, { segs: 8 });
    leg.position.set(px * STUD, 1.5 * PLATE, pz * STUD);
    add(interior, leg, ctr);
  }

  // TELEVISOR en la pared
  const tvBack = box(6 * STUD, 3.5 * PLATE, 0.15, C.ironDark, { r: 0.2, m: 0.4, cc: 0.5 });
  tvBack.position.set(-6 * STUD, 9 * PLATE, -9.5 * STUD);
  add(interior, tvBack, ctr);
  const tvScreen = box(5.5 * STUD, 3.0 * PLATE, 0.06, "#0a0a1a", { r: 0.8, cc: 0.6 });
  tvScreen.position.set(-6 * STUD, 9 * PLATE, -9.4 * STUD);
  add(interior, tvScreen, ctr);

  // COCINA (isla + armarios)
  const counterTop = brick(8, 4, 5, C.concreteRaw, { noStuds: true });
  counterTop.position.set(7 * STUD, 2.5 * PLATE, 5 * STUD);
  add(interior, counterTop, ctr);
  const counterFace = brick(8, 1, 5, C.kitchenWht, { noStuds: false });
  counterFace.position.set(7 * STUD, 2.5 * PLATE, 3.5 * STUD);
  add(interior, counterFace, ctr);
  const countertop = box(8 * STUD + 0.1, 0.15, 4 * STUD + 0.1, C.kitchenTop, { r: 0.05, m: 0.4, cc: 0.7 });
  countertop.position.set(7 * STUD, 5.2 * PLATE, 5 * STUD);
  add(interior, countertop, ctr);
  // fregadero
  const sinkBowl = box(2 * STUD, 0.6, 2 * STUD, "#b0c0cc", { r: 0.1, m: 0.5, cc: 0.7 });
  sinkBowl.position.set(6 * STUD, 5.5 * PLATE, 5 * STUD);
  add(interior, sinkBowl, ctr);
  // grifo
  const tap = cyl(0.07, 0.7, C.frameAlum, { r: 0.05, m: 0.7, cc: 0.8, segs: 8 });
  tap.position.set(6 * STUD, 6.2 * PLATE, 4.5 * STUD);
  add(interior, tap, ctr);
  // armarios altos de cocina
  const cabTop = brick(8, 2, 8, C.kitchenWht, { noStuds: false });
  cabTop.position.set(7 * STUD, 11 * PLATE, 9 * STUD);
  add(interior, cabTop, ctr);

  // ESCALERA — peldaños de madera con barandilla
  for (let step = 0; step < 12; step++) {
    const riser = brick(4, 2, 2, C.stairWood, { noStuds: false });
    riser.position.set(3 * STUD, step * 2 * PLATE + PLATE, (8 - step * 1.5) * STUD);
    add(interior, riser, ctr);
  }
  // barandilla escalera
  for (let step = 0; step < 12; step++) {
    const post = cyl(0.07, 1.5, C.stairRail, { r: 0.3, segs: 8 });
    post.position.set(1.5 * STUD, step * 2 * PLATE + 0.75, (8 - step * 1.5) * STUD);
    add(interior, post, ctr);
  }
  const handrail = box(0.1, 0.1, 18 * STUD, C.stairRail, { r: 0.3 });
  handrail.rotation.x = Math.atan2(1.5, 12 * 2 * PLATE);
  handrail.position.set(1.5 * STUD, 7 * PLATE, 1 * STUD);
  add(interior, handrail, ctr);

  // Suelo planta alta (baldosa blanca)
  const floor2 = brick(26, 20, 1, "#f0eeea", { noStuds: true });
  floor2.position.set(0, UY + PLATE, 0);
  add(interior, floor2, ctr);

  // CAMA dormitorio principal (planta alta)
  const bedFrame = brick(8, 5, 3, C.wood, { noStuds: false });
  bedFrame.position.set(-7 * STUD, UY + 3 * PLATE, 6 * STUD);
  add(interior, bedFrame, ctr);
  const headboard = brick(8, 1, 6, C.woodDark, { noStuds: false });
  headboard.position.set(-7 * STUD, UY + 6 * PLATE, 8 * STUD);
  add(interior, headboard, ctr);
  const mattress = brick(8, 5, 2, C.wallInt, { noStuds: false });
  mattress.position.set(-7 * STUD, UY + 5 * PLATE, 6 * STUD);
  add(interior, mattress, ctr);
  // almohadas
  for (let pi of [-9, -5]) {
    const pil = brick(3, 4, 1, "#f8f4ee", { noStuds: false });
    pil.position.set(pi * STUD, UY + 7 * PLATE, 8 * STUD);
    add(interior, pil, ctr);
  }

  track(interior, "interior", new THREE.Vector3(0, 0, 2.5));
  root.add(interior); groups.interior = interior;

  // ============================================================
  // JARDÍN DELANTERO — paisajismo detallado
  // ============================================================
  const garden = new THREE.Group();

  // Césped (3 zonas con variación de tono)
  const gzones = [
    { pos: [-7 * STUD, -12.5 * STUD], w: 14, d: 6, col: C.grass },
    { pos: [5 * STUD,  -12.5 * STUD], w: 8,  d: 6, col: C.grassLight },
    { pos: [-13 * STUD, 0],            w: 2,  d: 20, col: C.grassDark },
  ];
  gzones.forEach(z => {
    const g2 = brick(z.w, z.d, 1, z.col, { noStuds: false });
    g2.position.set(z.pos[0], -PLATE * 0.5, z.pos[1]);
    add(garden, g2, ctr);
  });

  // Setos recortados (arbustos rectangulares)
  for (let i = 0; i < 5; i++) {
    const sh = brick(2, 2, 4, i % 2 === 0 ? C.foliage1 : C.foliage3, { noStuds: false });
    sh.position.set((-9 + i * 4) * STUD, PLATE * 2, -11.5 * STUD);
    add(garden, sh, ctr);
  }

  // Árboles (3) — tronco detallado + copa en capas
  const treePositions = [
    { x: -11, z: -10, h: 6, r: 2.2 },
    { x: -10, z: -14, h: 5, r: 1.8 },
    { x: 11,  z: -11, h: 7, r: 2.5 },
  ];
  treePositions.forEach(tp => {
    // tronco articulado
    for (let ty = 0; ty < tp.h; ty++) {
      const tr = cyl(0.22 - ty * 0.02, PLATE * 2.5, ty % 2 === 0 ? C.woodDark : C.soil, { r: 0.6, segs: 10 });
      tr.position.set(tp.x * STUD, ty * PLATE * 2.5, tp.z * STUD);
      add(garden, tr, ctr);
    }
    // copa en 3 capas escalonadas
    for (let cl = 0; cl < 3; cl++) {
      const foliage = sphere(tp.r * STUD * (1 - cl * 0.2), [C.foliage1, C.foliage2, C.foliage3][cl], { r: 0.6 });
      foliage.position.set(
        tp.x * STUD + (cl - 1) * 0.3,
        (tp.h * PLATE * 2.5 + cl * PLATE * 3),
        tp.z * STUD + (cl - 1) * 0.2
      );
      add(garden, foliage, ctr);
    }
  });

  // Camino de entrada — losas de piedra irregulares
  for (let i = 0; i < 7; i++) {
    const losa = brick(3, 3, 1, i % 2 === 0 ? C.pavingGray : C.pavingDark, { noStuds: true });
    losa.rotation.y = (Math.random() - 0.5) * 0.3;
    losa.position.set((8.5 + i * 0.15) * STUD, -PLATE * 0.5, (-10 + i * 1.8) * STUD);
    add(garden, losa, ctr);
  }

  // Farolas (x2) — poste metálico + luminaria
  for (let fx of [-8, 9]) {
    const pole = cyl(0.09, 4.5, C.ironDark, { r: 0.2, m: 0.5, segs: 8 });
    pole.position.set(fx * STUD, 2.25, -12 * STUD);
    add(garden, pole, ctr);
    const arm = box(1.2 * STUD, 0.08, 0.08, C.ironDark, { r: 0.3, m: 0.5 });
    arm.position.set((fx - 0.5) * STUD, 4.6, -12 * STUD);
    add(garden, arm, ctr);
    const lampHead = sphere(0.28, "#f8e890", { r: 0.05, m: 0.0, cc: 0.5 });
    lampHead.position.set((fx - 1) * STUD, 4.6, -12 * STUD);
    add(garden, lampHead, ctr);
    const shade = new THREE.Mesh(
      new THREE.ConeGeometry(0.35, 0.35, 12, 1, true),
      mat(C.ironDark, { r: 0.3, m: 0.5 })
    );
    shade.position.set((fx - 1) * STUD, 4.85, -12 * STUD);
    garden.add(shade); ctr.count++;
  }

  // Flores (macizos de color)
  const flowerPos = [[-9, -11.5], [-5, -11.5], [3, -11.5], [7, -11.5]];
  const flowerCols = [C.flower1, C.flower2, C.flower3, C.flower1];
  flowerPos.forEach(([fx, fz], fi) => {
    for (let f = 0; f < 5; f++) {
      const fl = sphere(0.2 + Math.random() * 0.12, flowerCols[fi], { r: 0.4 });
      fl.position.set((fx + (Math.random() - 0.5) * 2) * STUD, PLATE * 2.5, (fz + (Math.random() - 0.5)) * STUD);
      add(garden, fl, ctr);
    }
  });

  track(garden, "garden", new THREE.Vector3(0, -1.0, -2.5));
  root.add(garden); groups.garden = garden;

  // ============================================================
  // PISCINA Y ZONA EXTERIOR TRASERA
  // ============================================================
  const pool = new THREE.Group();

  // Losa base de la zona de pool
  const poolZone = brick(16, 12, 1, C.pavingGray, { noStuds: false });
  poolZone.position.set(4 * STUD, -PLATE * 0.5, 14 * STUD);
  add(pool, poolZone, ctr);

  // Piscina — bordes de azulejo + agua
  const poolBorderN = brick(16, 1, 3, C.poolEdge, { noStuds: false });
  poolBorderN.position.set(4 * STUD, PLATE, 20 * STUD);
  add(pool, poolBorderN, ctr);
  const poolBorderS = brick(16, 1, 3, C.poolEdge, { noStuds: false });
  poolBorderS.position.set(4 * STUD, PLATE, 8.5 * STUD);
  add(pool, poolBorderS, ctr);
  for (let bz = 9; bz < 20; bz++) {
    const pb1 = brick(1, 1, 3, C.poolEdge, { noStuds: false });
    pb1.position.set(-4 * STUD, PLATE, bz * STUD);
    add(pool, pb1, ctr);
    const pb2 = brick(1, 1, 3, C.poolEdge, { noStuds: false });
    pb2.position.set(12 * STUD, PLATE, bz * STUD);
    add(pool, pb2, ctr);
  }
  // interior de la piscina (azulejo turquesa)
  const poolFloor = brick(14, 10, 1, C.poolTile, { noStuds: false });
  poolFloor.position.set(4 * STUD, -PLATE * 0.5, 14.5 * STUD);
  add(pool, poolFloor, ctr);
  // agua (semitransparente)
  const water = box(14 * STUD, 0.15, 10 * STUD, C.poolWater, { r: 0.02, m: 0.1, cc: 0.9, op: 0.6 });
  water.position.set(4 * STUD, PLATE * 1.2, 14.5 * STUD);
  add(pool, water, ctr);
  // escalones de acceso a la piscina
  for (let st = 0; st < 3; st++) {
    const step2 = brick(3, 2, 1, C.poolEdge, { noStuds: false });
    step2.position.set(-3 * STUD, (st - 1) * PLATE, (9 + st) * STUD);
    add(pool, step2, ctr);
  }

  // Deck de madera alrededor de la piscina
  for (let di = 0; di < 9; di++) {
    const plank = brick(16, 1, 2, di % 2 === 0 ? C.deckWood : C.deckDark, { noStuds: false });
    plank.position.set(4 * STUD, -PLATE * 0.3, (21 + di * 0.8) * STUD);
    add(pool, plank, ctr);
  }

  // Sombrilla + sillas
  const umbrellaPole = cyl(0.1, 3.5, C.woodDark, { r: 0.3, segs: 8 });
  umbrellaPole.position.set(6 * STUD, 1.75, 22 * STUD);
  add(pool, umbrellaPole, ctr);
  const umbrellaTop = new THREE.Mesh(
    new THREE.ConeGeometry(2.2 * STUD, 0.8, 16, 1, true),
    mat(C.umbrella, { r: 0.5, cc: 0.1 })
  );
  umbrellaTop.position.set(6 * STUD, 3.6, 22 * STUD);
  pool.add(umbrellaTop); ctr.count++;
  // sillas de jardín
  for (let cx of [3, 9]) {
    const chair = brick(2, 2, 4, C.chairExt, { noStuds: false });
    chair.position.set(cx * STUD, PLATE, 22 * STUD);
    add(pool, chair, ctr);
    const chairBack = brick(2, 1, 4, "#707080", { noStuds: false });
    chairBack.position.set(cx * STUD, PLATE * 5, 23 * STUD);
    add(pool, chairBack, ctr);
  }

  track(pool, "pool", new THREE.Vector3(2.0, 0, 2.5));
  root.add(pool); groups.pool = pool;

  // ============================================================
  // GARAJE ADOSADO (izquierda)
  // ============================================================
  const garage = new THREE.Group();
  const GRH = 14; // altura garaje 1 planta

  // Muros del garaje
  for (let y = 0; y < GRH; y++) {
    const col = y % 3 === 0 ? C.plasterAccent : C.plaster;
    // frente
    if (y < 2 || y > 9) {
      const gf = brick(10, 1, 1, col, { noStuds: y % 4 !== 0 });
      gf.position.set(-19 * STUD, y * PLATE, -10 * STUD);
      add(garage, gf, ctr);
    }
    // laterales
    const gl = brick(1, 8, 1, col, { noStuds: true });
    gl.position.set(-23 * STUD, y * PLATE, -7 * STUD);
    add(garage, gl, ctr);
    const gb = brick(10, 1, 1, col, { noStuds: true });
    gb.position.set(-19 * STUD, y * PLATE, -3 * STUD);
    add(garage, gb, ctr);
  }

  // Puerta seccional del garaje — paneles horizontales con textura
  for (let y = 2; y < 10; y++) {
    const gd = brick(8, 1, 1, y % 2 === 0 ? C.steelDark : C.steel, { noStuds: true });
    gd.position.set(-19 * STUD, y * PLATE, -10.06 * STUD);
    add(garage, gd, ctr);
    // líneas de panel
    const groove = box(8 * STUD, 0.06, 0.06, C.ironDark, { r: 0.5 });
    groove.position.set(-19 * STUD, y * PLATE - PLATE * 0.5, -10.08 * STUD);
    add(garage, groove, ctr);
  }

  // Techo del garaje (plano)
  const gRoof = brick(10, 8, 2, C.concreteDark, { noStuds: false });
  gRoof.position.set(-19 * STUD, GRH * PLATE + PLATE, -7 * STUD);
  add(garage, gRoof, ctr);

  // Suelo del garaje (hormigón)
  const gFloor = brick(8, 8, 1, C.concreteDark, { noStuds: true });
  gFloor.position.set(-19 * STUD, -PLATE * 0.5, -7 * STUD);
  add(garage, gFloor, ctr);

  // Coche estilizado dentro del garaje
  const carBody = brick(5, 4, 3, "#223344", { noStuds: false });
  carBody.position.set(-19 * STUD, 2 * PLATE, -7 * STUD);
  add(garage, carBody, ctr);
  const carRoof2 = brick(4, 3, 2, "#1a2a38", { noStuds: false });
  carRoof2.position.set(-19 * STUD, 5 * PLATE, -6.5 * STUD);
  add(garage, carRoof2, ctr);
  // ruedas
  for (let wx of [-20.5, -17.5]) for (let wz of [-8.5, -5.5]) {
    const wheel = cyl(0.48, 0.4, "#222", { r: 0.3, segs: 16 });
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx * STUD, 1 * PLATE, wz * STUD);
    add(garage, wheel, ctr);
  }
  // faros
  for (let fx of [-20.5, -17.5]) {
    const headlight = box(0.6, 0.35, 0.12, "#eef8ff", { r: 0.05, m: 0.0, cc: 0.9 });
    headlight.position.set(fx * STUD, 2.5 * PLATE, -9.5 * STUD);
    add(garage, headlight, ctr);
  }

  track(garage, "garage", new THREE.Vector3(-2.5, 0, -1.0));
  root.add(garage); groups.garage = garage;

  root.position.set(0, -4, 0);
  return { root, groups, pieceCount: ctr.count };
}

// ── Hotspot positions (local coords) ─────────────────────────────────────────
export const HOUSE_HOTSPOTS = {
  foundation:  { x: 0,      y: -1.0,  z: 0 },
  groundFloor: { x: -3,     y: 3.5,   z: -8 },
  upperFloor:  { x: 2,      y: 8.5,   z: -8 },
  roof:        { x: 0,      y: 14.0,  z: 0 },
  openings:    { x: 5,      y: 3.0,   z: -8.5 },
  interior:    { x: -4,     y: 2.5,   z: 2 },
  garden:      { x: -6,     y: 0.5,   z: -12 },
  pool:        { x: 4,      y: 1.0,   z: 14 },
  garage:      { x: -14,    y: 2.5,   z: -7 },
};

export const HOUSE_DATA = {
  foundation: {
    tag: "INGENIERÍA CIVIL", color: "#c0b8a8",
    title: "Cimentación y Losa de Concreto",
    desc: "La cimentación transmite el peso total de la estructura al suelo portante. En este diseño se usa una losa de cimentación de concreto armado de 25 cm de espesor con malla electrosoldada, ideal para suelos de capacidad de carga media-alta.",
    func: "Distribuir uniformemente las cargas de la edificación al subsuelo, impidiendo asentamientos diferenciales que generarían grietas en la superestructura.",
    stats: [{ label: "Tipo", value: "Losa de cimentación armada" }, { label: "Resistencia concreto", value: "f'c = 250 kg/cm²" }, { label: "Acero de refuerzo", value: "Varilla #4 @ 20 cm en dos sentidos" }],
    pieces: 48,
  },
  groundFloor: {
    tag: "ARQUITECTURA", color: "#f2ede4",
    title: "Planta Baja — Muros y Estructura",
    desc: "Los muros de carga de planta baja están compuestos por ladrillo aparente en el muro de acento izquierdo, revoque blanco-crema en el frente y piedra vista en el lateral. Esta combinación de materiales genera riqueza textural sin perder unidad compositiva.",
    func: "Los muros de carga soportan la losa de entrepiso y la planta alta. Las vigas de madera visibles bajo la losa forman parte del sistema de entrepiso mixto.",
    stats: [{ label: "Altura libre PB", value: "2.70 m" }, { label: "Muro de ladrillo", value: "Aparente recocido 28×14×6 cm" }, { label: "Entrepiso", value: "Losa + vigas de madera 3×4\"" }],
    pieces: 95,
  },
  upperFloor: {
    tag: "ARQUITECTURA", color: "#e5dfd5",
    title: "Planta Alta y Balcón Volado",
    desc: "El segundo nivel presenta muros más ligeros en revoque blanco con gran ventanal panorámico de fachada. El balcón vuela 1.2 m sobre la planta baja, apoyado en dos pilares de concreto visible y una losa volada, generando una sombra dramática sobre la fachada.",
    func: "Aloja las habitaciones privadas. La ventana corrida de 3 m de ancho maximiza la vista y la entrada de luz natural, reduciendo el consumo eléctrico de iluminación.",
    stats: [{ label: "Altura libre PA", value: "2.50 m" }, { label: "Balcón", value: "Losa volada 1.20 m, concreto f'c=250" }, { label: "Barandilla", value: "Aluminio anodizado, h=100 cm" }],
    pieces: 72,
  },
  roof: {
    tag: "ARQUITECTURA", color: "#4a2c14",
    title: "Techo a Dos Aguas con Chimenea y Claraboya",
    desc: "El tejado a dos aguas con pendiente del 30% utiliza tejas de barro en tres tonos que simulan el envejecimiento natural. Los aleros de 40 cm de vuelo protegen los muros de la lluvia. La claraboya de vidrio templado ilumina naturalmente la escalera interior.",
    func: "Evacuar el agua pluvial hacia los bajantes perimetrales, aislar térmicamente la planta alta y aportar el elemento formal más reconocible de la vivienda.",
    stats: [{ label: "Pendiente", value: "30° (óptimo para lluvia)" }, { label: "Teja", value: "Barro 38×23 cm, 3 tonos" }, { label: "Claraboya", value: "Vidrio templado 6+12+6 mm" }],
    pieces: 88,
  },
  openings: {
    tag: "ACABADOS", color: "#aacce0",
    title: "Ventanas, Puertas y Acristalamientos",
    desc: "El sistema de ventanas usa perfilería de aluminio anodizado champán con vidrio doble laminado low-E. El gran ventanal de planta baja (3 m ancho × 1.8 m alto) y el panorámico de planta alta crean una fachada de alto contraste entre macizo y transparencia. La puerta principal de madera maciza de roble tiene panel de vidrio lateral.",
    func: "Controlar la entrada de luz, ventilación cruzada y eficiencia energética. La orientación sur de los principales ventanales maximiza la ganancia solar pasiva.",
    stats: [{ label: "Vidrio", value: "Low-E doble 4+12+4 mm" }, { label: "Marco", value: "Aluminio 6063-T5 anodizado" }, { label: "U-valor", value: "1.1 W/m²K" }],
    pieces: 55,
  },
  interior: {
    tag: "DISEÑO INTERIOR", color: "#d8a860",
    title: "Interior: Sala, Cocina, Escalera y Dormitorio",
    desc: "La planta libre de la planta baja integra sala y cocina en un espacio continuo con parquet de madera de roble. La cocina en L con isla maximiza el triángulo de trabajo. La escalera de madera con barandilla metálica es el elemento escultórico central. El dormitorio principal ocupa toda la planta alta con cama king y vestidor.",
    func: "Organizar los flujos de circulación separando zona social (PB) de zona privada (PA). La cocina y baños se concentran en la zona húmeda para reducir instalaciones.",
    stats: [{ label: "Suelo PB", value: "Parquet roble 90×14 cm" }, { label: "Cocina", value: "Diseño en L con isla de trabajo" }, { label: "Escalera", value: "Madera roble, huella 28 cm / tabica 18 cm" }],
    pieces: 82,
  },
  garden: {
    tag: "PAISAJISMO", color: "#4a7a30",
    title: "Jardín Delantero y Paisajismo",
    desc: "El jardín delantero combina zonas de césped fino, setos recortados de boj, árboles de hoja caduca y macizos de flores de temporada. El camino de acceso usa losas de piedra caliza irregular colocadas sobre lecho de arena. Las farolas de fundición reproducen el diseño de 1920.",
    func: "Crear una zona de transición entre el espacio público y privado, mejorar el confort microclimático con la evapotranspiración y aumentar el valor del inmueble hasta un 15%.",
    stats: [{ label: "Superficie verde", value: "~45 m²" }, { label: "Setos", value: "Buxus sempervirens" }, { label: "Camino", value: "Caliza Capri sobre arena lavada" }],
    pieces: 68,
  },
  pool: {
    tag: "INFRAESTRUCTURA", color: "#2a8aaa",
    title: "Piscina y Zona de Estar Exterior",
    desc: "Piscina rectangular de 5×3.5 m con revestimiento interior de gresite cerámico turquesa. El borde de coronación usa baldosa de porcelana blanca. La zona de estar incluye deck de madera de ipé con sombrilla y tumbonas. El sistema de filtración trabaja 8 horas/día con bomba de 0.5 CV.",
    func: "Proveer espacio de recreación y bienestar exterior. El agua tiene un efecto refrescante microclimatológico que puede reducir la temperatura ambiente hasta 3°C en zonas adyacentes.",
    stats: [{ label: "Dimensiones", value: "5 × 3.5 × 1.4 m" }, { label: "Revestimiento", value: "Gresite cerámico 2.5×2.5 cm" }, { label: "Deck", value: "Madera ipé 2.5 cm, aceite protector" }],
    pieces: 60,
  },
  garage: {
    tag: "INGENIERÍA CIVIL", color: "#9aa0a8",
    title: "Garaje Adosado con Automóvil",
    desc: "Garaje para un vehículo adosado al cuerpo principal de la vivienda con cubierta plana transitables. La puerta seccional de acero galvanizado con accionamiento automático tiene 2.5 m de luz. El interior aloja un vehículo eléctrico con su punto de recarga en la pared.",
    func: "Proteger el vehículo y servir como zona de transición entre el espacio exterior y el interior de la vivienda. El techo plano puede usarse como terraza o azotea ajardinada.",
    stats: [{ label: "Dimensiones", value: "4 × 6 m (claro interior)" }, { label: "Puerta", value: "Seccional acero, apertura automática" }, { label: "Cubierta", value: "Plana con impermeabilizante líquido" }],
    pieces: 45,
  },
};
