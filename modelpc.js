import * as THREE from "three";
import { brick,slope,roundBrick,tube,ring,panel,box,cyl,sphere,add,track,mat,STUD,PLATE } from "./brickCore.js";

const C = {
  caseBlack:"#1a1a1e", caseDark:"#26262c", caseGray:"#3a3a42", caseMid:"#4e4e58",
  meshGray:"#2a2a30", portBlue:"#1a3a5c", portSilver:"#8a9aaa",
  gpuGreen:"#1a4a2a", gpuBlack:"#111118",
  ramGreen:"#1e5c2a", ramDark:"#0d2e14",
  mbGreen:"#1a3d1a", mbDark:"#0a1f0a",
  psuGray:"#2e2e36", fanBlue:"#2244aa", fanBlade:"#334466",
  driveBlack:"#222228", driveSilver:"#5a6a7a",
  cablePower:"#cc3322", cableData:"#3366cc", cableBlack:"#111",
  rgb1:"#ff3366", rgb2:"#3366ff", rgb3:"#33ffaa",
  glassBlue:"#aaccee", btnPower:"#33aaff",
  thermal:"#888898", heatsink:"#7a7a88",
};

export function buildPC(){
  const root=new THREE.Group(), groups={}, ctr={count:0};

  // ============================================================
  // CHASIS — torre ATX completa, 12×6×28 studs aprox
  // ============================================================
  const chassis=new THREE.Group();
  // paredes laterales (izquierda=panel vidrio templado, derecha=acero)
  const W=12, D=7, H=28;
  // cara frontal — capas de 1-plate con ranuras para ventilación
  for(let i=0;i<H;i++){
    const c=i%4===0?C.caseDark:i%4===1?C.caseBlack:i%4===2?C.caseDark:C.caseGray;
    const b=brick(W,1,1,c,{noStuds:i%3!==0});
    b.position.set(0,i*PLATE,-D*STUD/2-STUD*0.5);
    add(chassis,b,ctr);
  }
  // cara trasera
  for(let i=0;i<H;i++){
    const c=i%3===0?C.caseBlack:C.caseDark;
    const b=brick(W,1,1,c,{noStuds:true});
    b.position.set(0,i*PLATE, D*STUD/2+STUD*0.5);
    add(chassis,b,ctr);
  }
  // pared derecha (acero)
  for(let i=0;i<H;i++){
    const c=i%4===0?C.caseDark:C.caseGray;
    const b=brick(1,D,1,c,{noStuds:true});
    b.position.set(W*STUD/2+STUD*0.5,i*PLATE,0);
    add(chassis,b,ctr);
  }
  // pared izquierda (vidrio templado azulado)
  for(let i=0;i<H;i++){
    const b=panel(1,D,1,C.glassBlue,{r:0.05,m:0.1,cc:0.9,op:0.22});
    b.position.set(-(W*STUD/2+STUD*0.5),i*PLATE,0);
    add(chassis,b,ctr);
  }
  // techo
  const top=brick(W,D,1,C.caseDark,{noStuds:true});
  top.position.set(0,H*PLATE+PLATE/2,0);
  add(chassis,top,ctr);
  // base
  const base=brick(W,D,2,C.caseBlack,{});
  base.position.set(0,-PLATE,0);
  add(chassis,base,ctr);
  // patas de goma (x4)
  for(let px of[-1,1]) for(let pz of[-1,1]){
    const foot=roundBrick(1,1,"#111",{noStuds:true});
    foot.position.set(px*(W*STUD/2-STUD),  -PLATE*1.5, pz*(D*STUD/2-STUD));
    add(chassis,foot,ctr);
  }
  track(chassis,"chassis",new THREE.Vector3(0,0,0));
  root.add(chassis); groups.chassis=chassis;

  // ============================================================
  // PANEL FRONTAL — botones, puertos, LEDs
  // ============================================================
  const frontPanel=new THREE.Group();
  // botón de encendido
  const pwrBtn=roundBrick(2,2,C.btnPower,{cc:0.8});
  pwrBtn.position.set(-2.5,(H*0.8)*PLATE,-D*STUD/2-STUD*1.1);
  add(frontPanel,pwrBtn,ctr);
  // LED de actividad (pequeño)
  const led=sphere(0.12,C.rgb1,{r:0.1,m:0.0});
  led.position.set(-1.0,(H*0.8)*PLATE,-D*STUD/2-STUD*1.2);
  add(frontPanel,led,ctr);
  // puerto USB-A x2
  for(let i=0;i<2;i++){
    const usb=box(STUD*0.9,STUD*0.45,0.15,"#222",{r:0.5,noStuds:true});
    usb.position.set(1.5+i*1.2,(H*0.75)*PLATE,-D*STUD/2-STUD*1.15);
    add(frontPanel,usb,ctr);
  }
  // puerto USB-C
  const usbc=box(STUD*0.7,STUD*0.35,0.15,"#333",{r:0.5});
  usbc.position.set(4.5,(H*0.75)*PLATE,-D*STUD/2-STUD*1.15);
  add(frontPanel,usbc,ctr);
  // jack audio 3.5mm
  const jack=cyl(0.18,0.4,"#111",{segs:12});
  jack.rotation.x=Math.PI/2;
  jack.position.set(5.8,(H*0.75)*PLATE,-D*STUD/2-STUD*1.2);
  add(frontPanel,jack,ctr);
  // tira de LEDs RGB frontal
  for(let i=0;i<12;i++){
    const col=[C.rgb1,C.rgb2,C.rgb3][i%3];
    const l=box(0.14,0.14,0.1,col,{r:0.05,m:0.0,cc:0.5});
    l.position.set(-4+i*0.72,(H*0.25)*PLATE,-D*STUD/2-STUD*1.15);
    add(frontPanel,l,ctr);
  }
  track(frontPanel,"frontPanel",new THREE.Vector3(0,0,-1.8));
  root.add(frontPanel); groups.frontPanel=frontPanel;

  // ============================================================
  // MOTHERBOARD — placa verde oscuro con zócalos y ranuras
  // ============================================================
  const motherboard=new THREE.Group();
  const mbBase=brick(10,6,2,C.mbGreen,{noStuds:true});
  mbBase.position.set(0.5, 6*PLATE, 0.2);
  add(motherboard,mbBase,ctr);
  // trazos de circuito (líneas finas doradas)
  const traceColors=["#c8a840","#b89830","#d4b448"];
  for(let i=0;i<14;i++){
    const w=0.05+Math.random()*0.04;
    const l=0.8+Math.random()*3.5;
    const tr=box(w,0.04,l,traceColors[i%3],{r:0.2,m:0.4,cc:0.6});
    tr.position.set(-3.5+Math.random()*7, 7*PLATE+0.02, -2.5+Math.random()*5);
    add(motherboard,tr,ctr);
  }
  // zócalo CPU (cuadrado con esquinas)
  const socket=box(2.2,0.12,2.2,"#1a1a20",{r:0.6});
  socket.position.set(-1.5,7.5*PLATE,0.0);
  add(motherboard,socket,ctr);
  // pines del zócalo (grilla 4x4 simplificada)
  for(let px=-1;px<=1;px+=0.7) for(let pz=-1;pz<=1;pz+=0.7){
    const pin=box(0.06,0.14,0.06,"#d4b848",{r:0.1,m:0.9});
    pin.position.set(-1.5+px,7.5*PLATE+0.13,0.0+pz);
    add(motherboard,pin,ctr);
  }
  // chipset (pequeño chip negro)
  const chip=box(0.8,0.1,0.8,"#111",{r:0.4,cc:0.5});
  chip.position.set(2.0,7.5*PLATE,1.5);
  add(motherboard,chip,ctr);
  // pines para tarjeta gráfica (ranura PCIe x16)
  const pcie=box(4.8,0.18,0.35,"#1a1a1a",{r:0.3});
  pcie.position.set(0.0,7.5*PLATE,-1.8);
  add(motherboard,pcie,ctr);
  const pcieContact=box(4.6,0.1,0.12,"#d4b848",{r:0.1,m:0.9});
  pcieContact.position.set(0.0,7.58*PLATE,-1.8);
  add(motherboard,pcieContact,ctr);
  // conectores ATX (bloque de pines blancos)
  for(let i=0;i<2;i++){
    const atxConn=box(0.6,0.35,0.9,i===0?"#eee":"#ddd",{r:0.4});
    atxConn.position.set(3.2,7.6*PLATE,-0.5+i*1.2);
    add(motherboard,atxConn,ctr);
  }
  // slots RAM (x4)
  for(let i=0;i<4;i++){
    const slot=box(0.22,0.45,3.5,"#2a2a30",{r:0.3});
    slot.position.set(1.0+i*0.55,7.65*PLATE,0.4);
    add(motherboard,slot,ctr);
  }
  // puertos I/O panel trasero (placa de pines)
  const ioShield=box(2.4,0.9,0.18,"#555",{r:0.4});
  ioShield.position.set(-3.0,8.0*PLATE,2.8);
  add(motherboard,ioShield,ctr);
  track(motherboard,"motherboard",new THREE.Vector3(-1.2,0,1.2));
  root.add(motherboard); groups.motherboard=motherboard;

  // ============================================================
  // CPU — con IHS (heat spreader) metálico
  // ============================================================
  const cpu=new THREE.Group();
  const cpuBody=box(1.8,0.18,1.8,"#111",{r:0.3,cc:0.3});
  cpuBody.position.set(-1.5,8.0*PLATE,0.0);
  add(cpu,cpuBody,ctr);
  const ihs=box(1.5,0.08,1.5,C.thermal,{r:0.1,m:0.7,cc:0.8});
  ihs.position.set(-1.5,8.1*PLATE,0.0);
  add(cpu,ihs,ctr);
  track(cpu,"cpu",new THREE.Vector3(-1.8,2.5,0));
  root.add(cpu); groups.cpu=cpu;

  // ============================================================
  // COOLER DE CPU — disipador torre + ventilador 120mm
  // ============================================================
  const cpuCooler=new THREE.Group();
  // aletas del disipador
  for(let i=0;i<10;i++){
    const fin=box(1.6,2.8,0.06,C.heatsink,{r:0.1,m:0.8,cc:0.6});
    fin.position.set(-1.5,9.5*PLATE,i*0.22-1.0);
    add(cpuCooler,fin,ctr);
  }
  // heatpipes (tubos curvos de cobre)
  for(let i=0;i<4;i++){
    const hp=cyl(0.07,3.0,"#c87820",{r:0.1,m:0.8,segs:10});
    hp.rotation.z=Math.PI/2;
    hp.position.set(-1.5+i*0.35,9.0*PLATE,0.0);
    add(cpuCooler,hp,ctr);
  }
  // ventilador 120mm
  const fanFrame=box(2.1,0.3,2.1,"#222",{r:0.4});
  fanFrame.position.set(-1.5,10.8*PLATE,-1.2);
  add(cpuCooler,fanFrame,ctr);
  for(let b=0;b<7;b++){
    const blade=box(0.18,0.06,0.85,C.fanBlade,{r:0.3});
    blade.rotation.y=b*(Math.PI*2/7);
    blade.position.set(-1.5+Math.cos(b*Math.PI*2/7)*0.6,10.85*PLATE,-1.2+Math.sin(b*Math.PI*2/7)*0.6);
    add(cpuCooler,blade,ctr);
  }
  // hub central del ventilador
  const fanHub=cyl(0.22,0.18,"#1a44aa",{segs:12});
  fanHub.position.set(-1.5,10.85*PLATE,-1.2);
  add(cpuCooler,fanHub,ctr);
  track(cpuCooler,"cpuCooler",new THREE.Vector3(-2.2,3.2,0));
  root.add(cpuCooler); groups.cpuCooler=cpuCooler;

  // ============================================================
  // GPU — tarjeta gráfica doble slot
  // ============================================================
  const gpu=new THREE.Group();
  // PCB
  const gpuPcb=box(7.0,0.22,2.8,C.gpuGreen,{r:0.4,noStuds:true});
  gpuPcb.position.set(0,7.6*PLATE,-1.8);
  add(gpu,gpuPcb,ctr);
  // backplate
  const backplate=box(7.0,0.1,2.8,"#333",{r:0.2,m:0.4});
  backplate.position.set(0,7.3*PLATE,-1.8);
  add(gpu,backplate,ctr);
  // shroud (cubierta de ventiladores)
  const shroud=box(6.0,0.8,2.4,C.gpuBlack,{r:0.3,cc:0.4});
  shroud.position.set(0.2,8.0*PLATE,-1.8);
  add(gpu,shroud,ctr);
  // 3 ventiladores de la GPU
  for(let fi=0;fi<3;fi++){
    const fframe=cyl(0.55,0.12,"#1a1a22",{segs:18});
    fframe.rotation.x=Math.PI/2;
    fframe.position.set(-2.2+fi*2.2,8.1*PLATE,-1.8);
    add(gpu,fframe,ctr);
    for(let b=0;b<6;b++){
      const blade=box(0.12,0.05,0.45,C.fanBlade,{r:0.3});
      blade.rotation.y=b*(Math.PI/3);
      blade.position.set(-2.2+fi*2.2+Math.cos(b*Math.PI/3)*0.3,8.12*PLATE,-1.8+Math.sin(b*Math.PI/3)*0.3);
      add(gpu,blade,ctr);
    }
    const fhub=cyl(0.14,0.14,"#333",{segs:10}); fhub.rotation.x=Math.PI/2;
    fhub.position.set(-2.2+fi*2.2,8.12*PLATE,-1.8); add(gpu,fhub,ctr);
  }
  // tira RGB en el shroud
  for(let i=0;i<8;i++){
    const rgbl=box(0.1,0.1,0.08,[C.rgb1,C.rgb2,C.rgb3][i%3],{r:0.05});
    rgbl.position.set(-2.8+i*0.72,8.45*PLATE,-0.68);
    add(gpu,rgbl,ctr);
  }
  // conectores de corriente (8-pin PCIe x2)
  for(let ci=0;ci<2;ci++){
    const pwr=box(0.7,0.5,0.45,"#eee",{r:0.4});
    pwr.position.set(2.5+ci*1.0,8.4*PLATE,-0.7);
    add(gpu,pwr,ctr);
  }
  // puertos de salida (HDMI, DisplayPort)
  for(let pi=0;pi<4;pi++){
    const port=box(0.4,0.28,0.15,"#111",{r:0.3});
    port.position.set(-2.6+pi*1.2,7.75*PLATE,3.0);
    add(gpu,port,ctr);
  }
  track(gpu,"gpu",new THREE.Vector3(0,0,-2.2));
  root.add(gpu); groups.gpu=gpu;

  // ============================================================
  // RAM — 2× DIMMs DDR5 con RGB
  // ============================================================
  const ram=new THREE.Group();
  for(let ri=0;ri<2;ri++){
    const dimm=box(0.2,1.8,3.4,C.ramGreen,{r:0.4});
    dimm.position.set(1.0+ri*0.55,9.3*PLATE,0.4);
    add(ram,dimm,ctr);
    const heatspr=box(0.24,1.6,3.4,C.ramDark,{r:0.2,cc:0.5});
    heatspr.position.set(1.0+ri*0.55,9.3*PLATE,0.4);
    add(ram,heatspr,ctr);
    // RGB strip en la RAM
    for(let li=0;li<6;li++){
      const l=box(0.1,0.08,0.25,[C.rgb1,C.rgb2,C.rgb3][li%3],{r:0.05});
      l.position.set(1.05+ri*0.55,10.15*PLATE,-1.5+li*0.5);
      add(ram,l,ctr);
    }
  }
  track(ram,"ram",new THREE.Vector3(1.5,2.5,-0.5));
  root.add(ram); groups.ram=ram;

  // ============================================================
  // ALMACENAMIENTO — SSD NVMe M.2 + HDD 3.5"
  // ============================================================
  const storage=new THREE.Group();
  // M.2 NVMe (pequeña tarjeta verde)
  const nvme=box(2.2,0.1,0.5,C.mbGreen,{r:0.3});
  nvme.position.set(2.0,7.8*PLATE,1.5);
  add(storage,nvme,ctr);
  const nvmeChip=box(0.5,0.1,0.4,"#222",{r:0.3});
  nvmeChip.position.set(1.5,7.88*PLATE,1.5);
  add(storage,nvmeChip,ctr);
  // HDD 3.5" (caja metálica gris)
  const hddBody=box(2.0,1.0,2.8,C.driveSilver,{r:0.2,m:0.5,cc:0.5});
  hddBody.position.set(-3.0,5.5*PLATE,-0.5);
  add(storage,hddBody,ctr);
  const hddTop=box(1.9,0.05,2.7,"#8a9aaa",{r:0.05,m:0.7,cc:0.9});
  hddTop.position.set(-3.0,6.1*PLATE,-0.5);
  add(storage,hddTop,ctr);
  const hddLabel=box(1.4,0.05,1.6,"#dde",{r:0.8});
  hddLabel.position.set(-3.0,6.13*PLATE,-0.5);
  add(storage,hddLabel,ctr);
  track(storage,"storage",new THREE.Vector3(-2.0,0,1.5));
  root.add(storage); groups.storage=storage;

  // ============================================================
  // PSU — fuente de poder modular
  // ============================================================
  const psu=new THREE.Group();
  const psuBody=box(4.0,2.4,4.2,C.psuGray,{r:0.3});
  psuBody.position.set(0,2.4*PLATE,2.0);
  add(psu,psuBody,ctr);
  // ventilador del PSU
  const pfan=cyl(0.85,0.15,"#1a1a22",{segs:18}); pfan.rotation.x=Math.PI/2;
  pfan.position.set(0,2.4*PLATE,4.25);
  add(psu,pfan,ctr);
  for(let b=0;b<7;b++){
    const blade=box(0.1,0.04,0.55,C.fanBlade,{r:0.3});
    blade.rotation.y=b*(Math.PI*2/7);
    blade.position.set(Math.cos(b*Math.PI*2/7)*0.45,2.4*PLATE,4.25+Math.sin(b*Math.PI*2/7)*0.45);
    add(psu,blade,ctr);
  }
  // cables modulares PSU
  const cableColors=[C.cablePower,"#ff9900","#ffff00",C.cableData];
  for(let ci=0;ci<4;ci++){
    for(let seg=0;seg<5;seg++){
      const c=box(0.06,0.06,0.5,cableColors[ci],{r:0.5});
      c.position.set(-1.2+ci*0.7,3.5*PLATE+seg*0.45,4.1-seg*0.2);
      c.rotation.x=Math.PI/2-seg*0.2;
      add(psu,c,ctr);
    }
  }
  // etiqueta del PSU
  const psuLabel=box(1.8,0.05,0.9,"#222",{r:0.5});
  psuLabel.position.set(0,3.65*PLATE,1.9);
  add(psu,psuLabel,ctr);
  track(psu,"psu",new THREE.Vector3(0,-2.5,1.8));
  root.add(psu); groups.psu=psu;

  // ============================================================
  // VENTILADORES DE CAJA — 3× 120mm (2 frontales + 1 trasero)
  // ============================================================
  const caseFans=new THREE.Group();
  const fanConfigs=[
    {pos:[-2.0,12*PLATE,-D*STUD/2-0.5],rotX:Math.PI/2,color:C.fanBlue},
    {pos:[2.0,12*PLATE,-D*STUD/2-0.5],rotX:Math.PI/2,color:C.fanBlue},
    {pos:[0,18*PLATE,D*STUD/2+0.5],rotX:Math.PI/2,color:C.fanBlade},
  ];
  fanConfigs.forEach(fc=>{
    const fr=box(2.1,2.1,0.3,"#1a1a22",{r:0.4});
    fr.position.copy(new THREE.Vector3(...fc.pos));
    add(caseFans,fr,ctr);
    for(let b=0;b<7;b++){
      const bl=box(0.16,0.06,0.85,fc.color,{r:0.3});
      bl.rotation.y=b*(Math.PI*2/7);
      const bpos=new THREE.Vector3(...fc.pos);
      bpos.x+=Math.cos(b*Math.PI*2/7)*0.55;
      bpos.z+=Math.sin(b*Math.PI*2/7)*0.55;
      bl.position.copy(bpos);
      add(caseFans,bl,ctr);
    }
    const hub=cyl(0.2,0.2,fc.color,{segs:12});
    hub.position.copy(new THREE.Vector3(...fc.pos));
    add(caseFans,hub,ctr);
  });
  track(caseFans,"caseFans",new THREE.Vector3(0,0.5,-2.0));
  root.add(caseFans); groups.caseFans=caseFans;

  root.position.set(0,-4,0);
  return {root, groups, pieceCount:ctr.count};
}

// ---- Datos de hotspots ----
export const PC_HOTSPOTS={
  chassis:     {x:0,    y:5,   z:0},
  motherboard: {x:0.5,  y:2,   z:0.2},
  cpu:         {x:-1.5, y:2.8, z:0},
  cpuCooler:   {x:-1.5, y:4.0, z:-1.2},
  gpu:         {x:0,    y:2.6, z:-1.8},
  ram:         {x:1.2,  y:3.2, z:0.4},
  storage:     {x:-3.0, y:1.8, z:-0.5},
  psu:         {x:0,    y:0.8, z:2.0},
  caseFans:    {x:-2.0, y:3.8, z:-2.5},
  frontPanel:  {x:0,    y:7.0, z:-2.5},
};

export const PC_DATA={
  chassis:{tag:"ESTRUCTURA",color:"#4e4e58",title:"Chasis ATX Mid-Tower",
    desc:"Torre de aluminio y acero con panel lateral de vidrio templado. Aloja todos los componentes y gestiona el flujo de aire de entrada (frontal) hacia la salida (trasera/superior).",
    func:"Proteger los componentes, gestionar el flujo térmico y proporcionar puntos de montaje estándar ATX para todos los periféricos internos.",
    stats:[{label:"Factor de forma",value:"ATX Mid-Tower"},{label:"Material",value:"Acero + vidrio templado"},{label:"Ranuras de expansión",value:"7 PCIe"}],pieces:32},
  motherboard:{tag:"COMPONENTE",color:"#1a3d1a",title:"Tarjeta Madre (Motherboard)",
    desc:"La placa principal del sistema: interconecta CPU, RAM, GPU, almacenamiento y periféricos a través de buses de datos de alta velocidad. Define el factor de forma del sistema y los protocolos soportados (PCIe 5.0, DDR5, USB4).",
    func:"Centro de comunicación del sistema. Coordina el flujo de datos entre todos los componentes mediante buses PCIe, SATA, M.2 y controladores I/O.",
    stats:[{label:"Chipset",value:"Z790 / X670E"},{label:"Ranuras RAM",value:"4× DDR5 hasta 192 GB"},{label:"Conectores M.2",value:"5× PCIe 5.0 / 4.0"}],pieces:28},
  cpu:{tag:"PROCESADOR",color:"#8a9aaa",title:"CPU (Unidad Central de Proceso)",
    desc:"El cerebro del sistema. Compuesto por múltiples núcleos independientes que ejecutan instrucciones en paralelo. El IHS (Integrated Heat Spreader) de níquel transfiere el calor al disipador.",
    func:"Ejecutar instrucciones de programas, controlar el sistema operativo y coordinar todos los periféricos a velocidades de 3–6 GHz.",
    stats:[{label:"Núcleos",value:"8P + 16E (híbrido)"},{label:"Frecuencia",value:"3.2 – 5.8 GHz"},{label:"Proceso",value:"Intel 7 / TSMC 4nm"}],pieces:8},
  cpuCooler:{tag:"REFRIGERACIÓN",color:"#7a7a88",title:"Disipador de CPU (Tower Cooler)",
    desc:"Sistema de refrigeración de aire con aletas de aluminio unidas por heatpipes de cobre. Las heatpipes usan cambio de fase del líquido interior para transportar calor con altísima eficiencia.",
    func:"Mantener la CPU por debajo de 90°C bajo carga disipando el calor generado hacia el flujo de aire del chasis.",
    stats:[{label:"TDP soportado",value:"hasta 250W"},{label:"Ventiladores",value:"1-2× 120mm PWM"},{label:"Material",value:"Cu heatpipes + Al aletas"}],pieces:22},
  gpu:{tag:"GRÁFICOS",color:"#1a4a2a",title:"Tarjeta Gráfica (GPU)",
    desc:"El componente más potente del sistema para procesamiento visual. Contiene miles de núcleos de shader que procesan geometría, iluminación y efectos en paralelo masivo. La VRAM de alta velocidad almacena texturas y framebuffers.",
    func:"Renderizar imágenes 2D/3D, acelerar IA, procesar video y ejecutar cómputo paralelo (CUDA/OpenCL).",
    stats:[{label:"Núcleos shader",value:"16,384 (Ada Lovelace)"},{label:"VRAM",value:"24 GB GDDR6X"},{label:"Interfaz",value:"PCIe 4.0 x16"}],pieces:35},
  ram:{tag:"MEMORIA",color:"#1e5c2a",title:"Memoria RAM DDR5",
    desc:"Memoria volátil de acceso aleatorio de altísima velocidad. Almacena temporalmente el sistema operativo, programas activos y datos en proceso. DDR5 duplica la tasa de transferencia de DDR4 y reduce la tensión de operación.",
    func:"Proporcionar un espacio de trabajo ultrarrápido para la CPU, evitando accesos constantes al almacenamiento lento.",
    stats:[{label:"Tipo",value:"DDR5-6000 CL30"},{label:"Capacidad",value:"2× 16 GB = 32 GB"},{label:"Ancho de banda",value:"96 GB/s por módulo"}],pieces:16},
  storage:{tag:"ALMACENAMIENTO",color:"#5a6a7a",title:"Almacenamiento SSD NVMe + HDD",
    desc:"El SSD NVMe M.2 usa NAND Flash y el protocolo PCIe para velocidades de lectura de 7 GB/s. El HDD mecánico usa platos magnéticos giratorios a 7200 RPM para almacenamiento masivo a menor costo.",
    func:"El NVMe actúa como disco de sistema y juegos (velocidad); el HDD como almacén de datos multimedia (capacidad).",
    stats:[{label:"NVMe",value:"2 TB PCIe 4.0 — 7000 MB/s"},{label:"HDD",value:"4 TB SATA 6Gb/s"},{label:"Interfaz NVMe",value:"M.2 2280"}],pieces:10},
  psu:{tag:"ENERGÍA",color:"#2e2e36",title:"Fuente de Poder (PSU) Modular",
    desc:"Convierte la corriente alterna (220V) en corriente continua regulada en múltiples voltajes (+12V, +5V, +3.3V). El diseño modular permite retirar los cables no utilizados para mejorar el airflow.",
    func:"Proveer energía estable y limpia a todos los componentes. El PFC activo garantiza eficiencia >80 PLUS Gold.",
    stats:[{label:"Potencia",value:"850W 80 PLUS Gold"},{label:"Eficiencia",value:">90% a carga media"},{label:"Protecciones",value:"OCP, OVP, SCP, OTP"}],pieces:20},
  caseFans:{tag:"REFRIGERACIÓN",color:"#334466",title:"Ventiladores de Caja (120mm ARGB)",
    desc:"Ventiladores de presión estática elevada para mover el mayor volumen de aire posible a través de los radiadores y filtros del chasis. Los LEDs ARGB permiten iluminación programable sincronizada.",
    func:"Crear flujo de aire positivo (presión estática mayor en la entrada) para refrigerar todos los componentes y expulsar el calor acumulado.",
    stats:[{label:"Tamaño",value:"120 mm ARGB"},{label:"RPM",value:"500 – 1800 RPM PWM"},{label:"CFM",value:"60 CFM a máx. velocidad"}],pieces:18},
  frontPanel:{tag:"PANEL",color:"#33aaff",title:"Panel Frontal I/O",
    desc:"Interfaz de usuario accesible desde el exterior del chasis. Integra el botón de encendido con LED de estado, puertos de alta velocidad y conectores de audio para uso directo sin acceder a la parte trasera.",
    func:"Dar acceso rápido a puertos USB y audio sin necesidad de ir a la parte trasera del equipo.",
    stats:[{label:"USB",value:"2× USB-A 3.2 + 1× USB-C"},{label:"Audio",value:"jack 3.5mm combo"},{label:"LEDs",value:"Power + HDD activity"}],pieces:14},
};
