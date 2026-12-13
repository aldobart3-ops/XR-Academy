// modelEngineering.js — Turbina eólica y Motor de coche, rediseñados
import * as THREE from "three";
import { brick, slope, roundBrick, tube, ring, panel,
         box, cyl, sphere, dome, add, track, mat, STUD, PLATE } from "./brickCore.js";

// ── Paleta turbina ──────────────────────────────────────────────────────────
const CT = {
  tower:       "#dde2e8", towerMid:  "#c8d0d8", towerDark: "#b0bcc8",
  towerStripe: "#a0b0be", conc:      "#c0bab0", concDark:  "#a8a298",
  nacelle:     "#e8ecf0", nacelleDk: "#c8ced4",
  hub:         "#b8bec4", hubDark:   "#8a9098",
  bladeWhite:  "#f0f4f6", bladeMid:  "#d8e0e6", bladeDark: "#b8c4cc",
  bladeEdge:   "#e4edf2",
  field:       "#3a6a20", fieldDk:   "#2a5015", fieldLt:   "#4a8a2a",
  road:        "#8a8880", roadDk:    "#6a6860",
  gearBox:     "#5a5a62", gearDk:    "#3a3a42",
  genGray:     "#4a5058", cableBlk:  "#222228",
  transf:      "#3a4048", transfDk:  "#2a3038",
  yellow:      "#f0c820", red:       "#cc2222",
  sky:         "#88aacc",
};

// ── Paleta motor ─────────────────────────────────────────────────────────────
const CE = {
  blkDark:  "#2a2a32", blkMid:   "#3a3a42", blkLight: "#4a4a54",
  rib:      "#353540", head:     "#303038", headDk:   "#222228",
  gasket:   "#aa1818",
  piston:   "#7a7a84", pistonRg: "#606068", pistonPin:"#50505a",
  crank:    "#484850", crankJr:  "#585860", counterW: "#404048",
  rod:      "#686870", rodBig:   "#787880",
  cam:      "#464050", camshft:  "#383244", lobe:     "#504858",
  valve:    "#7a7888", valveSp:  "#909098",
  spark:    "#eeee22", plug:     "#808088",
  intake:   "#556677", exhaust:  "#7a3a22",
  oilPan:   "#1e1e26", oilLiqd:  "#b87818",
  coolHose: "#1a5a78", altGray:  "#484858",
  belt:     "#181820", beltTth:  "#282830",
  copper:   "#b06818", gold:     "#c8a020",
  timBelt:  "#1a1a22",
};

// ============================================================
// TURBINA EÓLICA — rediseñada con proporciones reales
// ============================================================
export function buildWindTurbine() {
  const root = new THREE.Group();
  const groups = {};
  const ctr = { count: 0 };

  // ── TERRENO Y CIMENTACIÓN ──────────────────────────────────
  const foundation = new THREE.Group();

  // Parcela verde (varios tonos de hierba)
  for (let xi = -14; xi < 14; xi++) {
    for (let zi = -14; zi < 14; zi++) {
      const d = Math.sqrt(xi * xi + zi * zi);
      const col = d < 4 ? CT.concDark : (xi + zi) % 3 === 0 ? CT.field : (xi + zi) % 3 === 1 ? CT.fieldDk : CT.fieldLt;
      const b = brick(1, 1, 1, col, { noStuds: d > 4 });
      b.position.set(xi * STUD, -PLATE * 0.5, zi * STUD);
      add(foundation, b, ctr);
    }
  }

  // Losa de cimentación circular escalonada (3 anillos)
  for (let ring2 = 0; ring2 < 3; ring2++) {
    const steps = Math.round((3.5 - ring2 * 0.9) * 2 * Math.PI);
    const r2 = (3.5 - ring2 * 0.9) * STUD;
    for (let s = 0; s < steps; s++) {
      const angle = (s / steps) * Math.PI * 2;
      const b = brick(1, 1, 1 + ring2, CT.conc, { noStuds: ring2 === 0 });
      b.position.set(Math.cos(angle) * r2, ring2 * PLATE, Math.sin(angle) * r2);
      add(foundation, b, ctr);
    }
  }
  // Centro de cimentación macizo
  const cfound = cyl(2.5 * STUD, PLATE * 3, CT.concDark, { r: 0.3, segs: 20 });
  cfound.position.set(0, PLATE * 1.5, 0);
  add(foundation, cfound, ctr);

  // Camino de acceso (grava + asfalto)
  for (let i = 0; i < 10; i++) {
    const roadSeg = brick(3, 2, 1, i % 2 === 0 ? CT.road : CT.roadDk, { noStuds: true });
    roadSeg.position.set(0, -PLATE * 0.5, (5 + i * 2) * STUD);
    add(foundation, roadSeg, ctr);
  }
  // Señal de advertencia junto a la base
  const sign = box(0.08, 1.4, 0.08, CT.cableBlk, { r: 0.3 });
  sign.position.set(4 * STUD, 0.7, 4 * STUD);
  add(foundation, sign, ctr);
  const signPlate = box(0.7, 0.5, 0.06, CT.yellow, { r: 0.4 });
  signPlate.position.set(4 * STUD, 1.1, 4 * STUD);
  add(foundation, signPlate, ctr);

  track(foundation, "foundation", new THREE.Vector3(0, -1.5, 0));
  root.add(foundation); groups.foundation = foundation;

  // ── TORRE CÓNICA ────────────────────────────────────────────
  const tower = new THREE.Group();
  const NSEG = 32;   // segmentos de cilindro para suavidad
  const NLAYERS = 40; // capas de platos

  for (let i = 0; i < NLAYERS; i++) {
    const t = i / NLAYERS;
    const r = (2.2 - t * 1.6) * STUD; // radio base 2.2 → cima 0.6
    const h = PLATE * 1.8;
    // color alterno claro/oscuro para simular segmentos de torre
    const col = i % 6 < 3 ? CT.tower : CT.towerMid;
    const seg = cyl(r, h, col, { r: 0.08, m: 0.12, cc: 0.35, segs: NSEG });
    seg.position.y = i * PLATE * 1.8 + PLATE * 3;
    add(tower, seg, ctr);
    // reborde de unión entre segmentos cada 8 capas
    if (i % 8 === 0 && i > 0) {
      const flange = ring(r * 1.04, 0.055, CT.towerDark);
      flange.position.y = i * PLATE * 1.8 + PLATE * 3;
      add(tower, flange, ctr);
    }
  }

  // Puerta de acceso en la base
  const door = box(0.55, 1.4, 0.12, CT.towerDark, { r: 0.4 });
  door.position.set(0, 1 * PLATE * 1.8 + PLATE * 3 + 0.7, -2.15 * STUD);
  add(tower, door, ctr);
  const doorFrame2 = box(0.65, 1.5, 0.08, CT.gearDk, { r: 0.3 });
  doorFrame2.position.set(0, 1 * PLATE * 1.8 + PLATE * 3 + 0.75, -2.18 * STUD);
  add(tower, doorFrame2, ctr);
  // Escalera interna (visible como elemento decorativo a través de la pared)
  for (let step = 0; step < 20; step++) {
    const st = box(1.0 * STUD, 0.06, 0.22, CT.gearBox, { r: 0.3 });
    st.position.set(0, step * PLATE * 3.6 + PLATE * 4, 0.5 * STUD);
    add(tower, st, ctr);
  }
  // Cable de tierra (exterior)
  const earthCable = cyl(0.04, NLAYERS * PLATE * 1.8 * 0.9, CT.cableBlk, { r: 0.5, segs: 6 });
  earthCable.position.set(2.1 * STUD, NLAYERS * 0.5 * PLATE * 1.8 + PLATE * 3, 0);
  add(tower, earthCable, ctr);

  const towerTopY = NLAYERS * PLATE * 1.8 + PLATE * 3;
  track(tower, "tower", new THREE.Vector3(0, 0, 0));
  root.add(tower); groups.tower = tower;

  // ── GÓNDOLA (NACELLE) ─────────────────────────────────────
  const nacelle = new THREE.Group();
  const NY = NLAYERS * PLATE * 1.8 + PLATE * 4;

  // Cuerpo principal de la góndola (forma aerodinámica)
  const nacelleBody = box(4.5 * STUD, 2.5 * STUD, 8 * STUD, CT.nacelle, { r: 0.08, m: 0.1, cc: 0.45 });
  nacelleBody.position.set(0, NY, 0);
  add(nacelle, nacelleBody, ctr);
  // Cubierta superior redondeada (cúpula aplanada)
  const nacelleTop = cyl(2.1 * STUD, 0.5 * STUD, CT.nacelleDk, { r: 0.05, m: 0.1, cc: 0.5, segs: 24 });
  nacelleTop.position.set(0, NY + 1.35 * STUD, 0);
  nacelleTop.scale.set(1, 0.4, 1.8);
  add(nacelle, nacelleTop, ctr);
  // Nariz aerodinámica delantera
  const nacelleNose = new THREE.Mesh(
    new THREE.ConeGeometry(1.15 * STUD, 2.5 * STUD, 20),
    mat(CT.nacelleDk, { r: 0.06, m: 0.1, cc: 0.5 })
  );
  nacelleNose.rotation.z = -Math.PI / 2;
  nacelleNose.position.set(3.4 * STUD, NY, 0);
  nacelleNose.castShadow = true;
  nacelle.add(nacelleNose); ctr.count++;
  // Rejillas de ventilación laterales
  for (let i = 0; i < 5; i++) {
    const vent = box(0.06, 0.8 * STUD, 0.35 * STUD, CT.towerDark, { r: 0.4 });
    vent.position.set(-2.28 * STUD, NY, (-1.5 + i * 0.8) * STUD);
    add(nacelle, vent, ctr);
  }
  // Anemómetro (plato giratorio + vástago)
  const anemPole = cyl(0.05, 1.0, CT.towerDark, { r: 0.3, segs: 8 });
  anemPole.position.set(-1 * STUD, NY + 1.55 * STUD, -3.0 * STUD);
  add(nacelle, anemPole, ctr);
  for (let i = 0; i < 3; i++) {
    const cup = sphere(0.12, CT.hub, { r: 0.2 });
    const angle = i * (Math.PI * 2 / 3);
    cup.position.set(-1 * STUD + Math.cos(angle) * 0.32, NY + 1.65 * STUD + Math.sin(angle) * 0.32, -3.0 * STUD);
    add(nacelle, cup, ctr);
  }
  const anemArm = box(0.65 * STUD, 0.04, 0.04, CT.towerDark, { r: 0.3 });
  anemArm.position.set(-0.7 * STUD, NY + 1.65 * STUD, -3.0 * STUD);
  add(nacelle, anemArm, ctr);
  // Veleta
  const vane = box(1.2 * STUD, 0.5 * STUD, 0.04, CT.nacelleDk, { r: 0.4 });
  vane.position.set(-1 * STUD, NY + 1.6 * STUD, -3.5 * STUD);
  add(nacelle, vane, ctr);
  // Caja de engranajes (bloque interior visible)
  const gearbox = box(2.0 * STUD, 1.6 * STUD, 3.0 * STUD, CT.gearBox, { r: 0.25, m: 0.15, cc: 0.4 });
  gearbox.position.set(-0.5 * STUD, NY, -0.5 * STUD);
  add(nacelle, gearbox, ctr);
  // Detalles de engranajes en el exterior de la caja
  for (let t = 0; t < 12; t++) {
    const tooth = box(0.08, 0.22 * STUD, 0.1, CT.gearDk, { r: 0.2 });
    tooth.position.set(-1.48 * STUD, NY + Math.cos(t * Math.PI / 6) * 0.6 * STUD, -0.5 * STUD + Math.sin(t * Math.PI / 6) * 0.6 * STUD);
    add(nacelle, tooth, ctr);
  }
  // Generador eléctrico
  const generator = box(1.6 * STUD, 1.6 * STUD, 2.5 * STUD, CT.genGray, { r: 0.2, m: 0.25, cc: 0.5 });
  generator.position.set(-0.5 * STUD, NY, -3.2 * STUD);
  add(nacelle, generator, ctr);
  // Devanados del generador (anillos decorativos)
  for (let wi = 0; wi < 5; wi++) {
    const winding = ring(0.7 * STUD, 0.045, CT.copper);
    winding.position.set(-0.5 * STUD, NY, (-2.0 - wi * 0.4) * STUD);
    winding.rotation.x = Math.PI / 2;
    add(nacelle, winding, ctr);
  }
  // Plataforma de mantenimiento
  const platform = box(4.0 * STUD, 0.12, 7.5 * STUD, CT.towerMid, { r: 0.3 });
  platform.position.set(0, NY - 1.3 * STUD, 0);
  add(nacelle, platform, ctr);

  track(nacelle, "nacelle", new THREE.Vector3(2.5, 0.8, 0));
  root.add(nacelle); groups.nacelle = nacelle;

  // ── HUB CENTRAL DEL ROTOR ─────────────────────────────────
  const rotorHub = new THREE.Group();
  const HY = NY;
  // Hub esférico achatado
  const hubBody = sphere(1.1 * STUD, CT.hub, { r: 0.08, m: 0.1, cc: 0.4 });
  hubBody.scale.set(1, 0.8, 0.8);
  hubBody.position.set(2.5 * STUD, HY, 0);
  add(rotorHub, hubBody, ctr);
  // Spinner cónico (tapa frontal)
  const spinner = new THREE.Mesh(
    new THREE.ConeGeometry(1.1 * STUD, 2.2 * STUD, 20),
    mat(CT.nacelleDk, { r: 0.05, m: 0.08, cc: 0.55 })
  );
  spinner.rotation.z = -Math.PI / 2;
  spinner.position.set(4.1 * STUD, HY, 0);
  spinner.castShadow = true;
  rotorHub.add(spinner); ctr.count++;
  // Pernos del hub (seis pernos visibles)
  for (let i = 0; i < 6; i++) {
    const angle = i * (Math.PI / 3);
    const bolt = cyl(0.08, 0.25, CT.hubDark, { r: 0.2, m: 0.5, segs: 8 });
    bolt.position.set(2.5 * STUD, HY + Math.cos(angle) * 0.85 * STUD, Math.sin(angle) * 0.85 * STUD);
    add(rotorHub, bolt, ctr);
  }
  // Logos de fábrica (detalles de etiqueta en el hub)
  const logo = box(0.5 * STUD, 0.28 * STUD, 0.04, "#ffffff", { r: 0.5 });
  logo.position.set(4.25 * STUD, HY + 0.3 * STUD, 0.1 * STUD);
  add(rotorHub, logo, ctr);

  track(rotorHub, "rotorHub", new THREE.Vector3(2.0, 0.5, 0));
  root.add(rotorHub); groups.rotorHub = rotorHub;

  // ── PALAS (3) — perfil aerodinámico real ──────────────────
  const rotor = new THREE.Group();
  const BLADE_SEGS = 16; // secciones por pala

  for (let b = 0; b < 3; b++) {
    const angle = b * (Math.PI * 2 / 3);
    const bladePivot = new THREE.Group();
    bladePivot.rotation.x = angle;
    bladePivot.position.set(2.5 * STUD, HY, 0);

    for (let seg = 0; seg < BLADE_SEGS; seg++) {
      const t = seg / BLADE_SEGS; // 0=raíz, 1=punta
      // Cuerda decrece desde raíz a punta (perfil aerodinámico)
      const chord = (1.8 - t * 1.4) * STUD;
      const thickness = (0.35 - t * 0.28) * STUD;
      // Torsión aerodinámica: ángulo varía de 15° en raíz a 2° en punta
      const twist = (15 - t * 13) * (Math.PI / 180);
      const col = seg % 3 === 0 ? CT.bladeWhite : (seg % 3 === 1 ? CT.bladeMid : CT.bladeDark);
      const section = box(thickness, chord, 1.6 * STUD, col, { r: 0.06, m: 0.05, cc: 0.4 });
      section.rotation.z = twist;
      section.position.set(0, seg * 1.6 * STUD + 1.2 * STUD, 0);
      bladePivot.add(section); ctr.count++;
    }

    // Leading edge (borde de ataque) más brillante
    const le = cyl(0.07, BLADE_SEGS * 1.6 * STUD, CT.bladeEdge, { r: 0.04, m: 0.05, cc: 0.6, segs: 10 });
    le.position.set(0, BLADE_SEGS * 0.8 * STUD + 1.2 * STUD, -0.8 * STUD);
    bladePivot.add(le); ctr.count++;
    // Trailing edge (borde de salida)
    const te = cyl(0.04, BLADE_SEGS * 1.6 * STUD, CT.bladeDark, { r: 0.1, segs: 8 });
    te.position.set(0, BLADE_SEGS * 0.8 * STUD + 1.2 * STUD, 0.8 * STUD);
    bladePivot.add(te); ctr.count++;
    // Luz de obstáculo en la punta (roja)
    const tipLight = sphere(0.18, CT.red, { r: 0.1, m: 0.0, cc: 0.3 });
    tipLight.position.set(0, BLADE_SEGS * 1.6 * STUD + 1.5 * STUD, 0);
    bladePivot.add(tipLight); ctr.count++;
    // Refuerzo de raíz (brida circular)
    const rootFlange = ring(0.9 * STUD, 0.1, CT.hubDark);
    rootFlange.position.set(0, 0.8 * STUD, 0);
    rootFlange.rotation.x = Math.PI / 2;
    bladePivot.add(rootFlange); ctr.count++;

    rotor.add(bladePivot);
  }

  track(rotor, "rotor", new THREE.Vector3(2.5, 1.5, 2.5));
  root.add(rotor); groups.rotor = rotor;

  // ── SISTEMA ELÉCTRICO ─────────────────────────────────────
  const electrical = new THREE.Group();
  // Cables bajantes por la torre (3 cables trifásicos)
  for (let phi = 0; phi < 3; phi++) {
    const angle = phi * (Math.PI * 2 / 3);
    const cable = cyl(0.045, NLAYERS * PLATE * 1.8, CT.cableBlk, { r: 0.5, segs: 6 });
    cable.position.set(Math.cos(angle) * 0.3 * STUD, NLAYERS * 0.5 * PLATE * 1.8 + PLATE * 3, Math.sin(angle) * 0.3 * STUD);
    add(electrical, cable, ctr);
  }
  // Transformador en la base
  const transf = box(2.5 * STUD, 2.0 * STUD, 2.5 * STUD, CT.transf, { r: 0.25, m: 0.1, cc: 0.4 });
  transf.position.set(5 * STUD, PLATE, 5 * STUD);
  add(electrical, transf, ctr);
  // Aisladores del transformador
  for (let i = 0; i < 3; i++) {
    const ins = cyl(0.12, 0.8, CT.tower, { r: 0.2, segs: 10 });
    ins.position.set((4 + i * 0.6) * STUD, 2.2 * STUD, 5 * STUD);
    add(electrical, ins, ctr);
    const cap = sphere(0.16, CT.towerMid, { r: 0.15 });
    cap.position.set((4 + i * 0.6) * STUD, 2.65 * STUD, 5 * STUD);
    add(electrical, cap, ctr);
  }
  // Caja de control (inversor)
  const controlBox = box(1.5 * STUD, 1.8 * STUD, 0.8 * STUD, CT.gearBox, { r: 0.3, cc: 0.4 });
  controlBox.position.set(2.4 * STUD, PLATE * 4, -2.0 * STUD);
  add(electrical, controlBox, ctr);
  // Display LED en la caja
  const display = box(0.6 * STUD, 0.35 * STUD, 0.04, "#003318", { r: 0.8, cc: 0.3 });
  display.position.set(2.4 * STUD, PLATE * 4.8, -1.62 * STUD);
  add(electrical, display, ctr);

  track(electrical, "electrical", new THREE.Vector3(3.0, 0.5, 3.0));
  root.add(electrical); groups.electrical = electrical;

  root.position.set(0, -5, 0);
  return { root, groups, pieceCount: ctr.count };
}

export const TURBINE_HOTSPOTS = {
  foundation:  { x: 0,   y: -1,  z: 0 },
  tower:       { x: 0,   y: 6,   z: -1.8 },
  nacelle:     { x: 2,   y: 10,  z: -3 },
  rotorHub:    { x: 4,   y: 10,  z: 0 },
  rotor:       { x: 4,   y: 14,  z: 4 },
  electrical:  { x: 4,   y: 0.5, z: 4 },
};

export const TURBINE_DATA = {
  foundation: {
    tag: "INGENIERÍA CIVIL", color: "#c0bab0",
    title: "Cimentación de la Turbina Eólica",
    desc: "La cimentación es una mega-losa circular de concreto armado de 15-20 m de diámetro y hasta 3 m de espesor, anclada profundamente al subsuelo. Debe resistir el enorme momento de vuelco generado por el viento sobre la torre.",
    func: "Anclar la torre al subsuelo resistiendo fuerzas de vuelco de hasta 50 MN·m en turbinas de gran escala, garantizando estabilidad en cualquier condición de viento.",
    stats: [{ label: "Diámetro cimentación", value: "15 – 20 m" }, { label: "Concreto", value: "f'c = 350 kg/cm² + armado especial" }, { label: "Vida útil diseño", value: "25 – 30 años" }], pieces: 65,
  },
  tower: {
    tag: "ESTRUCTURA", color: "#dde2e8",
    title: "Torre Cónica de Acero",
    desc: "La torre cónica hueca de acero laminado se fabrica en secciones de 20-30 m que se transportan en camión y se ensamblan con bridas atornilladas. La forma cónica es estructuralmente óptima: mayor diámetro en la base donde el momento flector es máximo, menor en la cima.",
    func: "Elevar el rotor a 80-150 m de altura donde el viento es más intenso y uniforme, y transmitir todas las cargas dinámicas a la cimentación.",
    stats: [{ label: "Altura típica", value: "80 – 150 m" }, { label: "Material", value: "Acero S355 / S420 laminado" }, { label: "Diámetro base", value: "4 – 5.5 m" }], pieces: 52,
  },
  nacelle: {
    tag: "MECÁNICA", color: "#e8ecf0",
    title: "Góndola y Tren de Transmisión",
    desc: "La góndola aloja la caja multiplicadora (que eleva de 10-20 RPM del rotor a 1500 RPM del generador), el generador síncrono y todos los sistemas de control. El sistema de orientación (yaw) la gira 360° para apuntar siempre al viento. Pesa entre 80 y 300 toneladas.",
    func: "Convertir el par mecánico lento del rotor en rotación rápida para el generador, produciendo electricidad trifásica de 690 V.",
    stats: [{ label: "Masa total", value: "80 – 300 toneladas" }, { label: "Relación caja mult.", value: "1:100 aprox." }, { label: "Potencia nominal", value: "2 – 15 MW" }], pieces: 48,
  },
  rotorHub: {
    tag: "MECÁNICA", color: "#b8bec4",
    title: "Buje (Hub) y Sistema de Paso",
    desc: "El buje conecta las tres palas al eje principal y aloja los actuadores de paso (pitch). El sistema de paso gira cada pala sobre su eje longitudinal para regular la potencia captada según la velocidad del viento: en vientos fuertes, las palas se 'despitchean' para no sobrecargar el generador.",
    func: "Transmitir el par aerodinámico de las palas al eje principal y controlar el ángulo de paso de cada pala de forma independiente.",
    stats: [{ label: "Ángulo de paso", value: "0° – 90° (rango completo)" }, { label: "Actuadores", value: "Eléctricos o hidráulicos × 3" }, { label: "Material buje", value: "Hierro nodular GGG40" }], pieces: 22,
  },
  rotor: {
    tag: "AERODINÁMICA", color: "#f0f4f6",
    title: "Palas con Perfil Aerodinámico NACA",
    desc: "Las palas de fibra de vidrio/carbono tienen perfil aerodinámico tipo NACA 634xx. La torsión aerodinámica varía de 15° en la raíz a 2° en la punta para optimizar el ángulo de ataque en toda la longitud. La cuerda (anchura) decrece de 3.5 m en la raíz a 0.5 m en la punta.",
    func: "Extraer energía cinética del viento mediante sustentación aerodinámica (igual que un ala de avión), convirtiendo el flujo de viento en par rotacional.",
    stats: [{ label: "Longitud pala", value: "50 – 90 m" }, { label: "Material", value: "Fibra vidrio + epoxi (raíz en carbono)" }, { label: "Coeficiente de potencia Cp", value: "0.44 – 0.49 (máx. Betz: 0.593)" }], pieces: 55,
  },
  electrical: {
    tag: "ELECTROTECNIA", color: "#3a4048",
    title: "Sistema Eléctrico y Transformador",
    desc: "El generador produce CA de frecuencia variable (varía con las RPM). El convertidor back-to-back (AC→DC→AC) sincroniza la salida a 50/60 Hz constantes. El transformador de la base eleva la tensión de 690 V a 33 kV para la transmisión hasta la subestación colectora del parque.",
    func: "Adaptar la energía eléctrica producida por el generador a las condiciones de la red eléctrica nacional (frecuencia y tensión constantes).",
    stats: [{ label: "Tensión generador", value: "690 V CA trifásico" }, { label: "Tensión red parque", value: "33 kV" }, { label: "Factor de potencia", value: "> 0.95 con compensación" }], pieces: 28,
  },
};

// ============================================================
// MOTOR DE AUTOMÓVIL 4 CILINDROS — rediseñado
// ============================================================
export function buildCarEngine() {
  const root = new THREE.Group();
  const groups = {};
  const ctr = { count: 0 };

  // ── BLOQUE DEL MOTOR ──────────────────────────────────────
  const engineBlock = new THREE.Group();

  // Cuerpo principal del bloque (forma en U vista desde arriba)
  const mainBlock = box(7 * STUD, 5.5 * STUD, 9 * STUD, CE.blkDark, { r: 0.18, m: 0.08, cc: 0.4 });
  mainBlock.position.set(0, 0, 0);
  add(engineBlock, mainBlock, ctr);

  // Aletas de refrigeración en los lados (15 aletas por lado)
  for (let side of [-1, 1]) {
    for (let i = 0; i < 15; i++) {
      const fin = box(0.06, 4.5 * STUD, 0.45 * STUD, CE.blkLight, { r: 0.15, m: 0.08 });
      fin.position.set(side * (3.55 * STUD + 0.03), 0, (-3.5 + i * 0.52) * STUD);
      add(engineBlock, fin, ctr);
    }
  }
  // Ranuras de ventilación en la parte baja
  for (let i = 0; i < 8; i++) {
    const slot = box(6.5 * STUD, 0.08, 0.18 * STUD, CE.blkMid, { r: 0.3 });
    slot.position.set(0, -2.4 * STUD, (-3.5 + i * 1.0) * STUD);
    add(engineBlock, slot, ctr);
  }
  // Bancadas de cigüeñal (5 apoyos)
  for (let i = 0; i < 5; i++) {
    const bearing = box(6 * STUD, 0.28 * STUD, 0.55 * STUD, CE.rib, { r: 0.15, m: 0.15 });
    bearing.position.set(0, -1.8 * STUD, (-3.2 + i * 1.6) * STUD);
    add(engineBlock, bearing, ctr);
    // pernos de bancada
    for (let bx2 of [-2.5, 2.5]) {
      const bolt = cyl(0.09, 0.5 * STUD, CE.blkLight, { r: 0.15, m: 0.4, segs: 8 });
      bolt.position.set(bx2 * STUD, -1.4 * STUD, (-3.2 + i * 1.6) * STUD);
      add(engineBlock, bolt, ctr);
    }
  }
  // Plano de junta con la culata (superficie superior plana)
  const deckSurface = box(6.5 * STUD, 0.1, 8.5 * STUD, CE.blkMid, { r: 0.1, m: 0.1 });
  deckSurface.position.set(0, 2.85 * STUD, 0);
  add(engineBlock, deckSurface, ctr);
  // Orificios de cilindros (4 cilindros en línea)
  for (let i = 0; i < 4; i++) {
    const bore = cyl(0.72 * STUD, 0.15, CE.head, { r: 0.5, segs: 18 });
    bore.position.set(0, 2.9 * STUD, (-2.4 + i * 1.6) * STUD);
    add(engineBlock, bore, ctr);
  }

  track(engineBlock, "engineBlock", new THREE.Vector3(0, -1.5, 0));
  root.add(engineBlock); groups.engineBlock = engineBlock;

  // ── PISTONES, BIELAS Y CIGÜEÑAL ───────────────────────────
  const crankAssembly = new THREE.Group();

  // Cigüeñal (eje con 4 muñequillas y 5 cojinetes)
  const crankMain = cyl(0.18, 9.5 * STUD, CE.crank, { r: 0.08, m: 0.5, cc: 0.5, segs: 14 });
  crankMain.rotation.x = Math.PI / 2;
  crankMain.position.set(0, -1.6 * STUD, 0);
  add(crankAssembly, crankMain, ctr);

  const phases = [0, Math.PI, Math.PI, 0]; // par de encendido 1-3-4-2
  for (let i = 0; i < 4; i++) {
    const z = (-2.4 + i * 1.6) * STUD;
    const ph = phases[i];
    // muñequilla
    const journal = cyl(0.24, 0.52 * STUD, CE.crankJr, { r: 0.06, m: 0.55, cc: 0.5, segs: 12 });
    journal.rotation.x = Math.PI / 2;
    journal.position.set(Math.cos(ph) * 0.65 * STUD, -1.6 * STUD + Math.sin(ph) * 0.65 * STUD, z);
    add(crankAssembly, journal, ctr);
    // contrapeso
    for (let cws of [-0.35, 0.35]) {
      const cw = box(0.7 * STUD, 0.8 * STUD, 0.4 * STUD, CE.counterW, { r: 0.1, m: 0.3 });
      cw.position.set(-Math.cos(ph) * 0.7 * STUD, -1.6 * STUD - Math.sin(ph) * 0.7 * STUD, z + cws * STUD);
      add(crankAssembly, cw, ctr);
    }
    // biela
    const rodLen = 1.8 * STUD;
    const rod2 = box(0.18 * STUD, rodLen, 0.18 * STUD, CE.rod, { r: 0.12, m: 0.3 });
    const midY = -1.6 * STUD + Math.sin(ph) * 0.65 * STUD + rodLen * 0.4;
    const midX = Math.cos(ph) * 0.65 * STUD * 0.5;
    rod2.position.set(midX, midY, z);
    rod2.rotation.z = ph * 0.2;
    add(crankAssembly, rod2, ctr);
    // cabeza grande de biela
    const bigEnd = cyl(0.32 * STUD, 0.45 * STUD, CE.rodBig, { r: 0.08, m: 0.3, segs: 12 });
    bigEnd.rotation.x = Math.PI / 2;
    bigEnd.position.set(Math.cos(ph) * 0.65 * STUD, -1.6 * STUD + Math.sin(ph) * 0.65 * STUD, z);
    add(crankAssembly, bigEnd, ctr);
    // pistón
    const pistonY = -1.6 * STUD + Math.sin(ph) * 0.65 * STUD + rodLen * 0.9;
    const piston = cyl(0.7 * STUD, 0.85 * STUD, CE.piston, { r: 0.08, m: 0.25, cc: 0.4, segs: 16 });
    piston.position.set(Math.cos(ph) * 0.15 * STUD, pistonY, z);
    add(crankAssembly, piston, ctr);
    // segmentos del pistón (3 anillos)
    for (let ri = 0; ri < 3; ri++) {
      const pgRing = ring(0.71 * STUD, 0.038, CE.pistonRg);
      pgRing.position.set(Math.cos(ph) * 0.15 * STUD, pistonY + (0.22 - ri * 0.22) * STUD, z);
      add(crankAssembly, pgRing, ctr);
    }
    // bulón del pistón
    const pin = cyl(0.09, 1.45 * STUD, CE.pistonPin, { r: 0.05, m: 0.6, segs: 10 });
    pin.rotation.x = Math.PI / 2;
    pin.position.set(Math.cos(ph) * 0.15 * STUD, pistonY, z);
    add(crankAssembly, pin, ctr);
  }
  // Polea del cigüeñal con correa serpentina
  const mainPulley = ring(0.9 * STUD, 0.13, CE.blkMid);
  mainPulley.position.set(0, -1.6 * STUD, -5.0 * STUD);
  add(crankAssembly, mainPulley, ctr);
  const innerPulley = cyl(0.4 * STUD, 0.35 * STUD, CE.crank, { r: 0.1, m: 0.4, segs: 16 });
  innerPulley.rotation.x = Math.PI / 2;
  innerPulley.position.set(0, -1.6 * STUD, -5.05 * STUD);
  add(crankAssembly, innerPulley, ctr);

  track(crankAssembly, "crankAssembly", new THREE.Vector3(0, 0, -2.5));
  root.add(crankAssembly); groups.crankAssembly = crankAssembly;

  // ── CULATA Y VÁLVULAS ─────────────────────────────────────
  const cylinderHead = new THREE.Group();

  // Cuerpo de la culata
  const headBody = box(6.5 * STUD, 1.4 * STUD, 8.5 * STUD, CE.head, { r: 0.12, m: 0.1, cc: 0.4 });
  headBody.position.set(0, 3.5 * STUD, 0);
  add(cylinderHead, headBody, ctr);
  // Junta de culata
  const headGasket = box(6.4 * STUD, 0.1, 8.4 * STUD, CE.gasket, { r: 0.5 });
  headGasket.position.set(0, 2.87 * STUD, 0);
  add(cylinderHead, headGasket, ctr);
  // Cubierta de válvulas (valve cover) con nervios
  const valveCover = box(6.0 * STUD, 0.8 * STUD, 8.0 * STUD, CE.headDk, { r: 0.1, m: 0.1, cc: 0.5 });
  valveCover.position.set(0, 4.75 * STUD, 0);
  add(cylinderHead, valveCover, ctr);
  // nervios sobre la cubierta
  for (let ni = -2; ni <= 2; ni++) {
    const rib2 = box(0.12, 0.25 * STUD, 7.6 * STUD, CE.blkMid, { r: 0.2 });
    rib2.position.set(ni * 1.3 * STUD, 5.25 * STUD, 0);
    add(cylinderHead, rib2, ctr);
  }
  // Tapón de aceite
  const oilCap = cyl(0.25, 0.35, CE.blkLight, { r: 0.15, m: 0.1, segs: 12 });
  oilCap.position.set(-2.0 * STUD, 5.45 * STUD, -3.5 * STUD);
  add(cylinderHead, oilCap, ctr);

  // Válvulas por cilindro (2 admisión + 2 escape × 4 = 16 válvulas)
  for (let i = 0; i < 4; i++) {
    const z = (-2.4 + i * 1.6) * STUD;
    for (let v = 0; v < 4; v++) {
      const isExhaust = v >= 2;
      const vx = (-0.9 + v * 0.6) * STUD;
      // vástago
      const stem = cyl(0.065, 1.2 * STUD, CE.valve, { r: 0.1, m: 0.3, segs: 8 });
      stem.position.set(vx, 3.85 * STUD, z);
      add(cylinderHead, stem, ctr);
      // cabeza de válvula
      const vHead = cyl(0.22 * STUD, 0.08 * STUD, isExhaust ? CE.exhaust : CE.intake, { r: 0.08, m: 0.2, segs: 14 });
      vHead.position.set(vx, 3.1 * STUD, z);
      add(cylinderHead, vHead, ctr);
      // muelle
      const spring = new THREE.Mesh(
        new THREE.TorusGeometry(0.12 * STUD, 0.028 * STUD, 6, 14),
        mat(CE.valveSp, { r: 0.2 })
      );
      spring.rotation.x = Math.PI / 2;
      spring.position.set(vx, 4.2 * STUD, z);
      cylinderHead.add(spring); ctr.count++;
    }
    // bujía
    const sparkBody = cyl(0.11, 0.55 * STUD, CE.plug, { r: 0.2, m: 0.2, segs: 10 });
    sparkBody.position.set(2.2 * STUD, 3.7 * STUD, z);
    add(cylinderHead, sparkBody, ctr);
    const sparkElec = sphere(0.07, CE.spark, { r: 0.05, m: 0.0, cc: 0.2 });
    sparkElec.position.set(2.2 * STUD, 3.02 * STUD, z);
    add(cylinderHead, sparkElec, ctr);
    // cable de bujía
    const cable = cyl(0.04, 1.5, CE.cableBlk, { r: 0.5, segs: 6 });
    cable.rotation.x = 0.4;
    cable.position.set(2.4 * STUD, 4.5 * STUD, z);
    add(cylinderHead, cable, ctr);
  }

  track(cylinderHead, "cylinderHead", new THREE.Vector3(0, 2.5, 0));
  root.add(cylinderHead); groups.cylinderHead = cylinderHead;

  // ── ÁRBOL DE LEVAS Y DISTRIBUCIÓN ─────────────────────────
  const valvetrain = new THREE.Group();

  // Árbol de levas de admisión
  const camshaft1 = cyl(0.13, 9.5 * STUD, CE.camshft, { r: 0.08, m: 0.4, cc: 0.5, segs: 12 });
  camshaft1.rotation.x = Math.PI / 2;
  camshaft1.position.set(-0.9 * STUD, 4.6 * STUD, 0);
  add(valvetrain, camshaft1, ctr);
  // Árbol de levas de escape
  const camshaft2 = cyl(0.13, 9.5 * STUD, CE.camshft, { r: 0.08, m: 0.4, cc: 0.5, segs: 12 });
  camshaft2.rotation.x = Math.PI / 2;
  camshaft2.position.set(0.9 * STUD, 4.6 * STUD, 0);
  add(valvetrain, camshaft2, ctr);

  // Lóbulos de leva (2 por válvula × 4 cilindros × 2 árboles)
  for (let i = 0; i < 4; i++) {
    const z = (-2.4 + i * 1.6) * STUD;
    for (let cs of [-0.9, 0.9]) {
      for (let lobe = 0; lobe < 2; lobe++) {
        const lobeGeo = new THREE.CapsuleGeometry
          ? new THREE.CapsuleGeometry(0.12 * STUD, 0.16 * STUD, 4, 8)
          : new THREE.SphereGeometry(0.18 * STUD, 8, 6);
        const lobeMesh = new THREE.Mesh(lobeGeo, mat(CE.lobe, { r: 0.08, m: 0.3 }));
        lobeMesh.rotation.x = Math.PI / 2;
        lobeMesh.position.set(cs * STUD, 4.6 * STUD, z + (lobe - 0.5) * 0.4 * STUD);
        valvetrain.add(lobeMesh); ctr.count++;
      }
    }
  }

  // Piñones y correa de distribución
  for (let px of [-0.9, 0.9]) {
    const camGear = ring(0.58 * STUD, 0.07, CE.blkMid);
    camGear.position.set(px * STUD, 4.6 * STUD, -4.9 * STUD);
    add(valvetrain, camGear, ctr);
    for (let t = 0; t < 16; t++) {
      const tooth = box(0.055, 0.14 * STUD, 0.08, CE.blkDark, { r: 0.2 });
      tooth.position.set(px * STUD + Math.cos(t * Math.PI / 8) * 0.6 * STUD, 4.6 * STUD + Math.sin(t * Math.PI / 8) * 0.6 * STUD, -4.9 * STUD);
      add(valvetrain, tooth, ctr);
    }
  }
  const crankGear = ring(0.4 * STUD, 0.06, CE.blkMid);
  crankGear.position.set(0, -1.6 * STUD, -4.95 * STUD);
  add(valvetrain, crankGear, ctr);
  // Correa dentada
  const belt = box(0.45 * STUD, 6.4 * STUD, 0.12, CE.timBelt, { r: 0.6 });
  belt.position.set(0, 1.5 * STUD, -4.95 * STUD);
  add(valvetrain, belt, ctr);
  // Dientes de la correa
  for (let dt = 0; dt < 18; dt++) {
    const dent = box(0.42 * STUD, 0.12, 0.1, CE.beltTth, { r: 0.2 });
    dent.position.set(0, (-2 + dt * 0.72) * STUD, -4.9 * STUD);
    add(valvetrain, dent, ctr);
  }
  // Tensor de la correa
  const tensioner = cyl(0.28 * STUD, 0.25, CE.blkLight, { r: 0.15, m: 0.2, segs: 14 });
  tensioner.rotation.x = Math.PI / 2;
  tensioner.position.set(1.6 * STUD, 1.2 * STUD, -4.9 * STUD);
  add(valvetrain, tensioner, ctr);

  track(valvetrain, "valvetrain", new THREE.Vector3(2.5, 1.5, 0));
  root.add(valvetrain); groups.valvetrain = valvetrain;

  // ── COLECTORES Y SISTEMA DE ADMISIÓN/ESCAPE ───────────────
  const intake = new THREE.Group();

  // Colector de admisión (aluminio pulido)
  const intakeBox2 = box(1.8 * STUD, 2.5 * STUD, 8.5 * STUD, CE.intake, { r: 0.15, m: 0.08, cc: 0.5 });
  intakeBox2.position.set(-4.5 * STUD, 3.5 * STUD, 0);
  add(intake, intakeBox2, ctr);
  // Ramales de admisión (4 tubos curvados)
  for (let i = 0; i < 4; i++) {
    const runner = cyl(0.32, 1.8 * STUD, CE.intake, { r: 0.1, m: 0.05, segs: 14 });
    runner.rotation.z = -0.45;
    runner.position.set(-3.1 * STUD, 4.0 * STUD, (-2.4 + i * 1.6) * STUD);
    add(intake, runner, ctr);
  }
  // Cuerpo de aceleración (throttle body)
  const throttle = cyl(0.55, 0.9 * STUD, CE.blkLight, { r: 0.2, m: 0.1, segs: 16 });
  throttle.rotation.z = Math.PI / 2;
  throttle.position.set(-5.8 * STUD, 3.5 * STUD, -3.5 * STUD);
  add(intake, throttle, ctr);
  const airbox = box(2.0 * STUD, 1.5 * STUD, 2.0 * STUD, CE.blkMid, { r: 0.3 });
  airbox.position.set(-6.8 * STUD, 3.5 * STUD, -3.5 * STUD);
  add(intake, airbox, ctr);

  // Colector de escape (acero inoxidable, cuatro tubos + colector)
  for (let i = 0; i < 4; i++) {
    const exPipe = cyl(0.26, 2.2 * STUD, CE.exhaust, { r: 0.1, m: 0.45, cc: 0.5, segs: 12 });
    exPipe.rotation.z = 0.5;
    exPipe.position.set(4.0 * STUD, 3.6 * STUD, (-2.4 + i * 1.6) * STUD);
    add(intake, exPipe, ctr);
  }
  const collector = box(0.9 * STUD, 2.2 * STUD, 8 * STUD, CE.exhaust, { r: 0.1, m: 0.5, cc: 0.5 });
  collector.position.set(5.2 * STUD, 3.6 * STUD, 0);
  add(intake, collector, ctr);
  // Catalizador (bloque de cerámica hexagonal)
  const cat = cyl(0.55, 1.5 * STUD, "#b0b0a0", { r: 0.3, m: 0.05, segs: 6 });
  cat.rotation.x = Math.PI / 2;
  cat.position.set(5.5 * STUD, 3.6 * STUD, 5.0 * STUD);
  add(intake, cat, ctr);
  const catHousing = cyl(0.65, 1.6 * STUD, CE.exhaust, { r: 0.08, m: 0.45, segs: 14 });
  catHousing.rotation.x = Math.PI / 2;
  catHousing.position.set(5.5 * STUD, 3.6 * STUD, 5.0 * STUD);
  add(intake, catHousing, ctr);

  track(intake, "intake", new THREE.Vector3(-2.5, 1.5, 0));
  root.add(intake); groups.intake = intake;

  // ── CÁRTER Y LUBRICACIÓN ──────────────────────────────────
  const oilPan = new THREE.Group();

  const pan = box(6.5 * STUD, 2.0 * STUD, 8.5 * STUD, CE.oilPan, { r: 0.15, m: 0.12, cc: 0.4 });
  pan.position.set(0, -3.7 * STUD, 0);
  add(oilPan, pan, ctr);
  // Forma escalonada del cárter (más profundo en el centro)
  const panDeep = box(5.0 * STUD, 1.2 * STUD, 6.0 * STUD, CE.blkDark, { r: 0.1 });
  panDeep.position.set(0, -4.7 * STUD, 0);
  add(oilPan, panDeep, ctr);
  // Tapón de vaciado de aceite
  const drain = cyl(0.14, 0.22, CE.blkLight, { r: 0.1, m: 0.5, segs: 8 });
  drain.rotation.x = Math.PI / 2;
  drain.position.set(2.5 * STUD, -4.6 * STUD, 3.8 * STUD);
  add(oilPan, drain, ctr);
  // Aceite (líquido ambarino semitransparente)
  const oil = box(5.8 * STUD, 0.5 * STUD, 7.8 * STUD, CE.oilLiqd, { r: 0.05, m: 0.1, cc: 0.5, op: 0.75 });
  oil.position.set(0, -4.45 * STUD, 0);
  add(oilPan, oil, ctr);
  // Varilla del nivel de aceite (dipstick)
  const dipstick = cyl(0.045, 3.2, CE.gold, { r: 0.15, m: 0.7, segs: 6 });
  dipstick.rotation.x = 0.35;
  dipstick.position.set(-3.2 * STUD, -2.0 * STUD, -2.5 * STUD);
  add(oilPan, dipstick, ctr);
  const dipHandle = sphere(0.18, CE.gold, { r: 0.1, m: 0.6 });
  dipHandle.position.set(-3.2 * STUD, -0.4 * STUD, -2.5 * STUD);
  add(oilPan, dipHandle, ctr);
  // Bomba de aceite (visible bajo el bloque)
  const oilPump = box(1.0 * STUD, 0.8 * STUD, 0.8 * STUD, CE.blkMid, { r: 0.2, m: 0.1 });
  oilPump.position.set(-1.5 * STUD, -2.9 * STUD, -3.5 * STUD);
  add(oilPan, oilPump, ctr);

  track(oilPan, "oilPan", new THREE.Vector3(0, -2.0, 1.5));
  root.add(oilPan); groups.oilPan = oilPan;

  root.position.set(0, -2, 0);
  return { root, groups, pieceCount: ctr.count };
}

export const ENGINE_HOTSPOTS = {
  engineBlock:    { x: 0,    y: 0,    z: 0 },
  crankAssembly:  { x: 0,    y: -1.5, z: -2 },
  cylinderHead:   { x: 0,    y: 3.0,  z: 2 },
  valvetrain:     { x: 2.5,  y: 4.0,  z: 0 },
  intake:         { x: -4,   y: 2.5,  z: 0 },
  oilPan:         { x: 0,    y: -3.8, z: 2 },
};

export const ENGINE_DATA = {
  engineBlock: {
    tag: "INGENIERÍA MECÁNICA", color: "#3a3a42",
    title: "Bloque del Motor (Monobloque)",
    desc: "El bloque es la pieza fundida más grande del motor. Contiene los cuatro cilindros en línea, los canales internos del circuito de refrigerante y los cinco cojinetes de bancada del cigüeñal. Fabricado en aluminio aleado A380 por colada a presión o en fundición gris (hierro) en motores de alta resistencia.",
    func: "Ser el esqueleto estructural del motor: contener la combustión, alojar los pistones, soportar el cigüeñal y servir como colector de todos los sistemas auxiliares (lubricación, refrigeración).",
    stats: [{ label: "Material", value: "Aluminio A380 / Hierro GG-25" }, { label: "Cilindrada total", value: "1600 – 2000 cc" }, { label: "Presión max. combustión", value: "60 – 80 bar" }], pieces: 36,
  },
  crankAssembly: {
    tag: "INGENIERÍA MECÁNICA", color: "#484850",
    title: "Cigüeñal, Bielas y Pistones (Grupo Motor)",
    desc: "El cigüeñal convierte el movimiento alternativo de los pistones en rotación. Las bielas son el eslabón entre el pistón (movimiento lineal) y el cigüeñal (movimiento circular). Los pistones de aluminio tienen 3 segmentos: 2 de compresión (evitan que los gases escapen) y 1 rascador de aceite.",
    func: "Transformar la energía de la expansión de gases de combustión (presión sobre el pistón) en par torsor disponible en el volante del motor.",
    stats: [{ label: "Material cigüeñal", value: "Acero forjado 42CrMo4" }, { label: "RPM máximas", value: "6000 – 8000 RPM" }, { label: "Segmentos pistón", value: "3 (2 compresión + 1 aceite)" }], pieces: 52,
  },
  cylinderHead: {
    tag: "INGENIERÍA MECÁNICA", color: "#303038",
    title: "Culata, Válvulas y Bujías (16V DOHC)",
    desc: "La culata (cylinder head) sella la parte superior de los 4 cilindros y aloja el sistema de distribución de gases: 16 válvulas (4 por cilindro: 2 admisión + 2 escape), las cámaras de combustión, los inyectores y las bujías. La junta de culata es la pieza más crítica: sella a 70-80 bar contra alta temperatura.",
    func: "Controlar la entrada de mezcla aire-combustible (válvulas admisión), el encendido por chispa (bujías) y la evacuación de gases quemados (válvulas escape).",
    stats: [{ label: "Configuración", value: "DOHC 16 válvulas" }, { label: "Material", value: "Aluminio A356 tratado T6" }, { label: "Temperatura servicio", value: "150 – 200°C en culata" }], pieces: 48,
  },
  valvetrain: {
    tag: "INGENIERÍA MECÁNICA", color: "#464050",
    title: "Tren de Válvulas DOHC y Distribución",
    desc: "Dos árboles de levas (uno por fila de válvulas: admisión y escape) giran a la mitad de la velocidad del cigüeñal gracias a la relación 1:2 de la correa dentada de distribución. Cada lóbulo de leva empuja directamente el vástago de la válvula en el momento exacto del ciclo de 4 tiempos.",
    func: "Sincronizar con precisión la apertura y cierre de las 16 válvulas con la posición del cigüeñal para maximizar el llenado del cilindro y la evacuación de gases.",
    stats: [{ label: "Tipo", value: "DOHC (doble árbol de levas)" }, { label: "Sincronización", value: "Correa dentada o cadena" }, { label: "Fase variable", value: "VVT-i (Toyota) / VTEC (Honda)" }], pieces: 42,
  },
  intake: {
    tag: "INGENIERÍA MECÁNICA", color: "#556677",
    title: "Colectores de Admisión y Escape + Catalizador",
    desc: "El colector de admisión en aluminio distribuye la mezcla aire-combustible desde el cuerpo de aceleración hacia los 4 cilindros. El colector de escape en acero inoxidable recoge los gases quemados y los conduce al catalizador de 3 vías (TWC), que elimina HC, CO y NOx a más de 400°C.",
    func: "Distribuir uniformemente la mezcla a los cilindros (admisión) y evacuar eficientemente los gases de combustión minimizando las emisiones contaminantes (escape + catalizador).",
    stats: [{ label: "Admisión", value: "Aluminio inyectado, geometría variable" }, { label: "Escape", value: "Acero inox. 1.4509, colector 4-2-1" }, { label: "Catalizador", value: "TWC 3 vías, λ = 1, 400 células/pulgada²" }], pieces: 30,
  },
  oilPan: {
    tag: "LUBRICACIÓN", color: "#1e1e26",
    title: "Cárter y Sistema de Lubricación",
    desc: "El cárter inferior (oil pan) almacena 4.5-5.5 litros de aceite de motor. La bomba de aceite, accionada por el cigüeñal, lo presuriza a 3-5 bar y lo distribuye por toda la red de conductos internos del bloque y la culata, lubricando cojinetes, muñequillas, levas y guías de válvulas.",
    func: "Lubricar todas las superficies en deslizamiento para reducir la fricción y el desgaste, refrigerar los pistones desde abajo mediante toberas de pulverización y limpiar partículas metálicas de desgaste.",
    stats: [{ label: "Capacidad", value: "4.5 – 5.5 litros" }, { label: "Presión de servicio", value: "3 – 5 bar" }, { label: "Norma aceite", value: "0W-20 / 5W-30 API SN Plus" }], pieces: 24,
  },
};
