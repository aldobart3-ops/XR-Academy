import * as THREE from "three";
import { brick,slope,roundBrick,tube,ring,panel,box,cyl,sphere,add,track,mat,STUD,PLATE } from "./brickCore.js";

const C={
  bench:"#d8d0c0", benchDark:"#c0b8a8", benchTop:"#e8e4d8",
  cabinet:"#ddddd5", cabinetDark:"#c0c0b8",
  glassBlue:"#aaccee", glassGreen:"#aacca8", glassOrange:"#ffaa44",
  glassRed:"#ee4444", glassPurple:"#9944cc", glassYellow:"#ffee22",
  liquid1:"#44aaee", liquid2:"#ee4444", liquid3:"#44ee88",
  liquid4:"#ee88ff", liquid5:"#ffaa22",
  stand:"#444444", standDark:"#222222",
  burner:"#555555", flame:"#ff6622", flameInner:"#ffdd22",
  microscope:"#333333", lensGray:"#aaaaaa", lensBright:"#ccddee",
  periodic:"#ddeeff", periodicBorder:"#3355aa",
  safetyYellow:"#f0cc22", safetyRed:"#dd2222",
  white:"#f8f8f0", cream:"#f0e8d0",
  floorTile:"#e8e8e0", floorDark:"#d0d0c0",
  blackboard:"#2a3a2a", chalk:"#f0f0e8",
  wallTile:"#e4e8ec", tubing:"#88aacc",
  sink:"#ccd8e0", faucet:"#8899aa",
};

export function buildLab(){
  const root=new THREE.Group(), groups={}, ctr={count:0};

  // ============================================================
  // SALA / ESTRUCTURA DEL LABORATORIO
  // ============================================================
  const room=new THREE.Group();
  // suelo (mosaico de baldosas blancas y grises alternadas)
  for(let x=0;x<20;x++) for(let z=0;z<16;z++){
    const c=(x+z)%2===0?C.floorTile:C.floorDark;
    const t=brick(1,1,1,c,{noStuds:true});
    t.position.set((-9.5+x)*STUD,-PLATE,(z-8)*STUD);
    add(room,t,ctr);
  }
  // pared del fondo (norte) — azulejos
  for(let y=0;y<14;y++){
    const c=y<6?C.wallTile:(y%2===0?"#d8dde2":"#ccd2d8");
    const w=brick(20,1,1,c,{noStuds:true});
    w.position.set(0,y*PLATE,7.5*STUD);
    add(room,w,ctr);
  }
  // pared lateral izquierda
  for(let y=0;y<14;y++){
    const w=brick(1,16,1,C.wallTile,{noStuds:true});
    w.position.set(-9.5*STUD,y*PLATE,0);
    add(room,w,ctr);
  }
  // techo (blanco)
  const ceiling=brick(20,16,1,"#f0f0ee",{noStuds:true});
  ceiling.position.set(0,14*PLATE,0);
  add(room,ceiling,ctr);
  // pizarrón al fondo
  const board=panel(10,1,8,C.blackboard,{r:0.9});
  board.position.set(0,6*PLATE,7.4*STUD);
  add(room,board,ctr);
  // escritura en el pizarrón (líneas de tiza)
  for(let i=0;i<4;i++){
    const line=box(8*STUD,0.04,0.06,C.chalk,{r:0.8});
    line.position.set(0,(3+i*1.5)*PLATE,7.38*STUD);
    add(room,line,ctr);
  }
  // tabla periódica (cartel en la pared)
  const periodic=panel(8,1,5,C.periodic,{r:0.5});
  periodic.position.set(-5*STUD,8*PLATE,7.3*STUD);
  add(room,periodic,ctr);
  const periodicBorder=box(8*STUD+0.3,5*PLATE+0.3,0.08,C.periodicBorder,{r:0.3});
  periodicBorder.position.set(-5*STUD,8*PLATE,7.28*STUD);
  add(room,periodicBorder,ctr);
  // luces de techo (fluorescentes)
  for(let i=0;i<3;i++){
    const light=box(7*STUD,0.12,0.3,C.white,{r:0.05,m:0.0,cc:0.3});
    light.position.set((-4+i*4)*STUD,13.9*PLATE,0);
    add(room,light,ctr);
  }

  track(room,"room",new THREE.Vector3(0,0,2.5));
  root.add(room); groups.room=room;

  // ============================================================
  // MESAS DE TRABAJO — mesones con superficie resistente
  // ============================================================
  const benches=new THREE.Group();
  // mesón frontal largo
  const bench1Base=brick(16,4,5,C.bench,{noStuds:false});
  bench1Base.position.set(0,PLATE*2.5,-5*STUD);
  add(benches,bench1Base,ctr);
  const bench1Top=brick(16,4,1,C.benchTop,{noStuds:false});
  bench1Top.position.set(0,PLATE*5.5,-5*STUD);
  add(benches,bench1Top,ctr);
  // patas del mesón frontal
  for(let lx of[-7,7]) for(let lz of[-6.5,-3.5]){
    const leg=cyl(0.16,2.5*PLATE,C.benchDark,{segs:8});
    leg.position.set(lx*STUD,1.25*PLATE,lz*STUD);
    add(benches,leg,ctr);
  }
  // mesón central (isla de trabajo)
  const bench2=brick(12,5,5,C.bench,{noStuds:false});
  bench2.position.set(1*STUD,PLATE*2.5,1*STUD);
  add(benches,bench2,ctr);
  const bench2Top=brick(12,5,1,C.benchTop,{noStuds:false});
  bench2Top.position.set(1*STUD,PLATE*5.5,1*STUD);
  add(benches,bench2Top,ctr);
  // mesón lateral (pared izquierda)
  const bench3=brick(4,16,5,C.bench,{noStuds:false});
  bench3.position.set(-8*STUD,PLATE*2.5,0);
  add(benches,bench3,ctr);
  const bench3Top=brick(4,16,1,C.benchTop,{noStuds:false});
  bench3Top.position.set(-8*STUD,PLATE*5.5,0);
  add(benches,bench3Top,ctr);

  track(benches,"benches",new THREE.Vector3(0,0,1.5));
  root.add(benches); groups.benches=benches;

  // ============================================================
  // CRISTALERÍA — frascos, tubos de ensayo, erlenmeyers, buretas
  // ============================================================
  const glassware=new THREE.Group();
  // Erlenmeyer (matraz cónico)
  function erlenmeyer(x,z,liquidColor,h=1.4){
    const base=cyl(0.55,0.5,C.glassBlue,{r:0.05,m:0.1,cc:0.95,op:0.25,segs:18,rBot:0.7});
    base.position.set(x,PLATE*6+0.25,z);
    add(glassware,base,ctr);
    const neck=cyl(0.18,0.5,C.glassBlue,{r:0.05,m:0.1,cc:0.95,op:0.25,segs:14});
    neck.position.set(x,PLATE*6+0.75,z);
    add(glassware,neck,ctr);
    if(liquidColor){
      const liquid=cyl(0.5,0.3,liquidColor,{r:0.1,m:0.0,cc:0.5,op:0.75,segs:16,rBot:0.65});
      liquid.position.set(x,PLATE*6+0.15,z);
      add(glassware,liquid,ctr);
    }
  }
  erlenmeyer(-6*STUD,-5.5*STUD,C.liquid1);
  erlenmeyer(-5*STUD,-5.5*STUD,C.liquid2,1.2);
  erlenmeyer(-4*STUD,-5.5*STUD,C.liquid3);
  erlenmeyer(-3*STUD,-5.5*STUD,null);

  // Vasos de precipitados (beakers)
  function beaker(x,z,liquidColor){
    const body=cyl(0.4,0.9,C.glassBlue,{r:0.05,cc:0.9,op:0.2,segs:16});
    body.position.set(x,PLATE*6+0.45,z);
    add(glassware,body,ctr);
    if(liquidColor){
      const liq=cyl(0.35,0.55,liquidColor,{r:0.1,op:0.7,segs:14});
      liq.position.set(x,PLATE*6+0.27,z);
      add(glassware,liq,ctr);
    }
  }
  beaker(-1*STUD,-5*STUD,C.liquid4);
  beaker(0*STUD,-5*STUD,C.liquid5);
  beaker(1*STUD,-5*STUD,C.liquid1);
  beaker(2*STUD,-5.5*STUD,null);

  // Tubos de ensayo en gradilla
  const rack=box(3*STUD,0.3,0.5,C.stand,{r:0.5});
  rack.position.set(4.5*STUD,PLATE*6,1.5*STUD);
  add(glassware,rack,ctr);
  for(let i=0;i<6;i++){
    const t=cyl(0.12,0.85,[C.liquid1,C.liquid2,C.liquid3,C.liquid4,C.liquid5,C.glassBlue][i],{r:0.05,cc:0.85,op:0.6,segs:12});
    t.position.set(3.5*STUD+i*0.58,PLATE*6+0.42,1.5*STUD);
    add(glassware,t,ctr);
    const cap=sphere(0.12,"#eee",{r:0.3}); cap.position.set(3.5*STUD+i*0.58,PLATE*6+0.9,1.5*STUD);
    add(glassware,cap,ctr);
  }

  // Bureta (tubo largo con llave)
  const burette=cyl(0.1,2.8,C.glassBlue,{r:0.05,cc:0.9,op:0.25,segs:12});
  burette.position.set(-7*STUD,PLATE*7.4,-5*STUD);
  add(glassware,burette,ctr);
  const burLiquid=cyl(0.075,2.4,C.liquid2,{r:0.1,op:0.7,segs:10});
  burLiquid.position.set(-7*STUD,PLATE*7.3,-5*STUD);
  add(glassware,burLiquid,ctr);
  const burStopcock=box(0.3,0.1,0.12,"#555",{r:0.3});
  burStopcock.position.set(-7*STUD,PLATE*6.1,-5*STUD);
  add(glassware,burStopcock,ctr);

  // Matraz aforado (fondo esférico, cuello largo)
  const mBase=sphere(0.52,C.glassGreen,{r:0.05,cc:0.9,op:0.25});
  mBase.position.set(5*STUD,PLATE*6,1*STUD);
  add(glassware,mBase,ctr);
  const mNeck=cyl(0.12,1.4,C.glassGreen,{r:0.05,cc:0.9,op:0.25,segs:12});
  mNeck.position.set(5*STUD,PLATE*6+1.2,1*STUD);
  add(glassware,mNeck,ctr);
  const mLiquid=sphere(0.4,C.liquid3,{r:0.1,op:0.6});
  mLiquid.position.set(5*STUD,PLATE*6,1*STUD);
  add(glassware,mLiquid,ctr);

  track(glassware,"glassware",new THREE.Vector3(0,1.5,-2.0));
  root.add(glassware); groups.glassware=glassware;

  // ============================================================
  // MECHERO BUNSEN + SOPORTE UNIVERSAL + TRÍPODE
  // ============================================================
  const burnerStation=new THREE.Group();
  // mechero Bunsen
  const burnerBase=cyl(0.38,0.18,C.burner,{r:0.3,m:0.4,segs:16});
  burnerBase.position.set(2*STUD,PLATE*6,0);
  add(burnerStation,burnerBase,ctr);
  const burnerTube=cyl(0.12,0.85,C.burner,{r:0.3,m:0.5,segs:12});
  burnerTube.position.set(2*STUD,PLATE*6+0.52,0);
  add(burnerStation,burnerTube,ctr);
  const flameOuter=sphere(0.22,C.flame,{r:0.3,m:0.0,cc:0.2});
  flameOuter.scale.set(1,1.6,1);
  flameOuter.position.set(2*STUD,PLATE*6+1.1,0);
  add(burnerStation,flameOuter,ctr);
  const flameInner=sphere(0.12,C.flameInner,{r:0.1,m:0.0,cc:0.1});
  flameInner.scale.set(1,1.4,1);
  flameInner.position.set(2*STUD,PLATE*6+1.05,0);
  add(burnerStation,flameInner,ctr);
  const airRing=ring(0.12,0.025,C.burner);
  airRing.position.set(2*STUD,PLATE*6+0.55,0);
  add(burnerStation,airRing,ctr);
  // trípode
  const tripodTop=ring(0.32,0.04,C.stand);
  tripodTop.position.set(2*STUD,PLATE*7.2,0);
  add(burnerStation,tripodTop,ctr);
  for(let i=0;i<3;i++){
    const leg=box(0.05,0.9,0.05,C.stand,{r:0.4});
    leg.rotation.z=0.35;
    leg.position.set(2*STUD+Math.cos(i*Math.PI*2/3)*0.25,PLATE*6+0.45,Math.sin(i*Math.PI*2/3)*0.25);
    add(burnerStation,leg,ctr);
  }
  // soporte universal y nuez
  const standPole=cyl(0.05,3.5,C.standDark,{r:0.3,m:0.5,segs:8});
  standPole.position.set(-2*STUD,PLATE*6+1.75,-5*STUD);
  add(burnerStation,standPole,ctr);
  const clampBase=box(0.6,0.12,0.5,C.stand,{r:0.3});
  clampBase.position.set(-2*STUD,PLATE*6,-5*STUD);
  add(burnerStation,clampBase,ctr);
  const nuez=box(0.22,0.22,0.22,"#333",{r:0.2});
  nuez.position.set(-2*STUD,PLATE*8,-5*STUD);
  add(burnerStation,nuez,ctr);
  const arm=box(1.0,0.05,0.05,C.stand,{r:0.3});
  arm.position.set(-1.5*STUD,PLATE*8,-5*STUD);
  add(burnerStation,arm,ctr);

  track(burnerStation,"burnerStation",new THREE.Vector3(1.5,1.5,-1.5));
  root.add(burnerStation); groups.burnerStation=burnerStation;

  // ============================================================
  // MICROSCOPIO ÓPTICO
  // ============================================================
  const microscope=new THREE.Group();
  // base en U (pie)
  const mFoot=box(2.0,0.25,1.4,C.microscope,{r:0.2,m:0.2,cc:0.5});
  mFoot.position.set(-5*STUD,PLATE*6+0.12,3*STUD);
  add(microscope,mFoot,ctr);
  // brazo
  const mArm=box(0.3,2.8,0.3,C.microscope,{r:0.2,m:0.2,cc:0.5});
  mArm.position.set(-5*STUD,PLATE*6+1.5,3*STUD);
  add(microscope,mArm,ctr);
  // cabezal (revólver)
  const mHead=sphere(0.42,C.microscope,{r:0.2,m:0.2,cc:0.5});
  mHead.position.set(-5*STUD,PLATE*6+3.0,3*STUD);
  add(microscope,mHead,ctr);
  // lente objetivo x4 (tubos distintos tamaños)
  for(let i=0;i<4;i++){
    const oBig=cyl(0.09-i*0.01,0.35+i*0.1,C.lensGray,{r:0.2,m:0.3,segs:10});
    oBig.rotation.x=Math.PI/2;
    const angle=i*(Math.PI/2);
    oBig.position.set(-5*STUD+Math.cos(angle)*0.3,PLATE*6+2.65,3*STUD+Math.sin(angle)*0.3);
    add(microscope,oBig,ctr);
    const lens=sphere(0.06,C.lensBright,{r:0.05,m:0.1,cc:0.95,op:0.6});
    lens.position.set(-5*STUD+Math.cos(angle)*0.3,PLATE*6+2.28,3*STUD+Math.sin(angle)*0.3);
    add(microscope,lens,ctr);
  }
  // platina
  const stage=box(0.9,0.08,0.9,C.microscope,{r:0.2,m:0.3,cc:0.4});
  stage.position.set(-5*STUD,PLATE*6+1.75,3*STUD);
  add(microscope,stage,ctr);
  // preparación (portaobjetos)
  const slide=box(0.72,0.04,0.25,C.glassBlue,{r:0.1,m:0.05,cc:0.8,op:0.4});
  slide.position.set(-5*STUD,PLATE*6+1.8,3*STUD);
  add(microscope,slide,ctr);
  // oculares
  const oculE=cyl(0.1,0.3,C.lensGray,{r:0.2,m:0.2,segs:10});
  oculE.position.set(-5*STUD,PLATE*6+3.35,3*STUD);
  add(microscope,oculE,ctr);
  // tornillo macrométrico
  const macro=cyl(0.12,0.5,C.lensGray,{r:0.1,m:0.4,segs:14});
  macro.rotation.x=Math.PI/2;
  macro.position.set(-5*STUD+0.34,PLATE*6+2.0,3*STUD);
  add(microscope,macro,ctr);

  track(microscope,"microscope",new THREE.Vector3(-2.5,2.0,1.5));
  root.add(microscope); groups.microscope=microscope;

  // ============================================================
  // ARMARIOS DE REACTIVOS + VITRINA DE SEGURIDAD
  // ============================================================
  const cabinets=new THREE.Group();
  // armario de reactivos (pared izquierda)
  const cab=brick(4,4,16,C.cabinet,{noStuds:true});
  cab.position.set(-7.5*STUD,8*PLATE,0);
  add(cabinets,cab,ctr);
  // puertas del armario
  for(let d=0;d<2;d++){
    const door=panel(1,4,14,C.cabinetDark,{r:0.3,cc:0.4});
    door.position.set(-7.5*STUD+(d*2-1)*STUD*0.9,8*PLATE,3.8*STUD);
    add(cabinets,door,ctr);
    const handle=box(0.04,0.5,0.04,C.stand,{r:0.2,m:0.6});
    handle.position.set(-7.5*STUD+(d*2-1)*STUD*0.6,8*PLATE,4.0*STUD);
    add(cabinets,handle,ctr);
  }
  // frascos dentro del armario (vista a través de puerta)
  for(let row=0;row<3;row++) for(let col=0;col<3;col++){
    const fr=cyl(0.15,0.45,[C.liquid1,C.liquid2,C.liquid3,C.liquid4,C.liquid5,"#ee6622","#22ccaa","#aa22ee","#2288ee"][row*3+col],{r:0.1,op:0.8,segs:10});
    fr.position.set(-7.8*STUD,6*PLATE+(row*1.2+1.5)*PLATE,(-1+col)*STUD);
    add(cabinets,fr,ctr);
  }
  // vitrina de extracción de humos
  const fumeHood=box(5*STUD,4*PLATE,2*STUD,C.cabinet,{r:0.3});
  fumeHood.position.set(6.5*STUD,8*PLATE,6*STUD);
  add(cabinets,fumeHood,ctr);
  const fumeGlass=panel(5,1,3,C.glassBlue,{r:0.05,cc:0.8,op:0.3});
  fumeGlass.position.set(6.5*STUD,9*PLATE,5.2*STUD);
  add(cabinets,fumeGlass,ctr);

  // señales de seguridad
  const safetyLabel=box(0.6,0.6,0.05,C.safetyYellow,{r:0.5});
  safetyLabel.position.set(-7.4*STUD,13*PLATE,4.1*STUD);
  add(cabinets,safetyLabel,ctr);

  track(cabinets,"cabinets",new THREE.Vector3(-2.5,0,2.5));
  root.add(cabinets); groups.cabinets=cabinets;

  // ============================================================
  // FREGADERO DE LABORATORIO
  // ============================================================
  const sinkStation=new THREE.Group();
  const sinkBase=box(3*STUD,PLATE*5,2*STUD,C.benchDark,{r:0.4});
  sinkBase.position.set(7*STUD,PLATE*2.5,6*STUD);
  add(sinkStation,sinkBase,ctr);
  const sinkBowl=box(2.5*STUD,PLATE*1.5,1.5*STUD,C.sink,{r:0.1,m:0.3,cc:0.7});
  sinkBowl.position.set(7*STUD,PLATE*6.2,6*STUD);
  add(sinkStation,sinkBowl,ctr);
  const faucetPole=cyl(0.08,0.6,C.faucet,{r:0.05,m:0.7,cc:0.8,segs:10});
  faucetPole.position.set(7*STUD,PLATE*7.2,6.4*STUD);
  add(sinkStation,faucetPole,ctr);
  const faucetHead=cyl(0.05,0.55,C.faucet,{r:0.05,m:0.7,cc:0.8,segs:8});
  faucetHead.rotation.x=Math.PI/2;
  faucetHead.position.set(7*STUD,PLATE*7.7,5.8*STUD);
  add(sinkStation,faucetHead,ctr);

  track(sinkStation,"sink",new THREE.Vector3(2.5,0,2.0));
  root.add(sinkStation); groups.sink=sinkStation;

  root.position.set(0,-3.5,0);
  return {root, groups, pieceCount:ctr.count};
}

export const LAB_HOTSPOTS={
  room:          {x:0,    y:4.0, z:5.0},
  benches:       {x:0,    y:1.5, z:-3.5},
  glassware:     {x:-3,   y:2.5, z:-4.0},
  burnerStation: {x:1.5,  y:2.5, z:-0.5},
  microscope:    {x:-4,   y:3.0, z:2.0},
  cabinets:      {x:-6,   y:3.5, z:0.0},
  sink:          {x:5.5,  y:2.5, z:4.5},
};

export const LAB_DATA={
  room:{tag:"INFRAESTRUCTURA",color:"#e8e8e0",title:"Instalaciones del Laboratorio",
    desc:"El laboratorio escolar cumple normas de seguridad NOM-017: iluminación ≥500 lux, ventilación mecánica, pisos y paredes de materiales resistentes a ácidos/álcalis, salidas de emergencia señalizadas y extintor accesible.",
    func:"Proveer un ambiente seguro y controlado para la experimentación científica reproducible.",
    stats:[{label:"Iluminación",value:"≥500 lux (fluorescente)"},{label:"Ventilación",value:"6-10 cambios de aire/hora"},{label:"Pisos",value:"Cerámico resistente a químicos"}],pieces:32},
  benches:{tag:"EQUIPAMIENTO",color:"#d8d0c0",title:"Mesones de Trabajo",
    desc:"Las superficies de los mesones son de resina epoxi o fenólica, resistentes a la mayoría de ácidos, bases, solventes orgánicos, calor y abrasión mecánica. La altura estándar es 90 cm para trabajo de pie.",
    func:"Proveer superficie estable, resistente y fácil de limpiar para el montaje de experimentos y manipulación de reactivos.",
    stats:[{label:"Superficie",value:"Resina epoxi / fenólica"},{label:"Altura",value:"90 cm (bipersonal)"},{label:"Resistencia",value:"pH 2-12, hasta 120°C"}],pieces:26},
  glassware:{tag:"MATERIAL DE LABORATORIO",color:"#aaccee",title:"Cristalería de Laboratorio",
    desc:"El vidrio borosilicato (Pyrex®) resiste choques térmicos y reactivos agresivos. Los matraces Erlenmeyer permiten mezclar sin derrames. Los vasos de precipitados sirven para preparar soluciones. Los tubos de ensayo permiten calentar directamente a la llama.",
    func:"Contener, medir, mezclar, calentar y transferir sustancias con precisión volumétrica y resistencia química.",
    stats:[{label:"Material",value:"Borosilicato 3.3 (Pyrex)"},{label:"Temperatura máx.",value:"490°C (continuo)"},{label:"Coef. dilatación",value:"3.3 × 10⁻⁶/K"}],pieces:38},
  burnerStation:{tag:"EQUIPAMIENTO",color:"#555555",title:"Mechero Bunsen y Soporte Universal",
    desc:"El mechero Bunsen mezcla gas natural con aire en proporciones controladas por la válvula de aire (anillo de Bunsen). La llama azul (cónica interna) alcanza ~1500°C. El soporte universal permite sostener recipientes a altura variable con precisión.",
    func:"Proveer calor controlado para reacciones de combustión, calcinación, fusión y destilación.",
    stats:[{label:"Temperatura llama",value:"~1540°C (llama azul)"},{label:"Gas",value:"Gas natural o LP"},{label:"Regulación",value:"Flujo + apertura de aire"}],pieces:20},
  microscope:{tag:"INSTRUMENTO",color:"#333333",title:"Microscopio Óptico Compuesto",
    desc:"El microscopio óptico compuesto usa dos sistemas de lentes (objetivo y ocular) para ampliar la imagen de una preparación histológica. Los objetivos de 4×, 10×, 40× y 100× (inmersión) permiten observar desde tejidos hasta bacterias y cromosomas.",
    func:"Ampliar estructuras demasiado pequeñas para ser vistas a simple vista, permitiendo el estudio de células, tejidos y microorganismos.",
    stats:[{label:"Aumento máximo",value:"1000× (100× obj. + 10× oc.)"},{label:"Resolución",value:"0.2 μm con obj. de inmersión"},{label:"Iluminación",value:"LED Köhler 3W"}],pieces:24},
  cabinets:{tag:"SEGURIDAD",color:"#ddddd5",title:"Armarios de Reactivos y Vitrina de Humos",
    desc:"Los reactivos se almacenan clasificados según compatibilidad química: oxidantes separados de reductores, ácidos de bases, y materiales inflamables en armarios anti-deflagrantes. La vitrina de extracción elimina vapores tóxicos con ventilador centrífugo.",
    func:"Almacenar reactivos con seguridad y contener/evacuar vapores y gases peligrosos generados durante los experimentos.",
    stats:[{label:"Vitrina",value:"Flujo de aire: 0.5 m/s frontal"},{label:"Armario",value:"Capacidad 60 L, resistente al fuego 30 min"},{label:"Etiquetado",value:"Sistema GHS/SGA (pictogramas)"}],pieces:22},
  sink:{tag:"SERVICIOS",color:"#ccd8e0",title:"Fregadero de Laboratorio",
    desc:"Fregadero de acero inoxidable 316L o polipropileno, resistente a la mayoría de reactivos de laboratorio. Conectado a desagüe con trampa neutralizadora de pH antes de verter a la red de drenaje municipal.",
    func:"Lavar cristalería, material y manos. El neutralizador de pH asegura que el efluente cumpla la NOM-001-SEMARNAT antes de su descarga.",
    stats:[{label:"Material",value:"Acero inox. 316L"},{label:"Trampa",value:"Neutralizador de pH en desagüe"},{label:"Agua",value:"Fría + caliente + agua destilada"}],pieces:14},
};
