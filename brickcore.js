// ============================================================
// brickCore.js — Primitivas LEGO compartidas entre todos los modelos
// ============================================================
import * as THREE from "three";

export const STUD  = 0.8;
export const PLATE = STUD / 3;
export const STUD_R = STUD * 0.3;
export const STUD_H = STUD * 0.18;

const geoCache = new Map();
export function cached(k, f){ if(!geoCache.has(k)) geoCache.set(k,f()); return geoCache.get(k); }

export function studGeo(){ return cached("stud", ()=>new THREE.CylinderGeometry(STUD_R,STUD_R,STUD_H,14)); }

const matCache = new Map();
export function mat(color, opts={}){
  const k=`${color}_${opts.r??0.28}_${opts.m??0.04}_${opts.cc??0.22}_${opts.op??1}`;
  if(!matCache.has(k)) matCache.set(k, new THREE.MeshPhysicalMaterial({
    color, roughness:opts.r??0.28, metalness:opts.m??0.04,
    clearcoat:opts.cc??0.22, clearcoatRoughness:0.2,
    transparent:opts.op!==undefined&&opts.op<1, opacity:opts.op??1
  }));
  return matCache.get(k);
}

// ---- Brick W×D studs ----
export function brick(w,d,plates,color,opts={}){
  const h=plates*PLATE, g=new THREE.Group(), M=mat(color,opts);
  const body=new THREE.Mesh(cached(`bx${w}_${d}_${h}`,()=>new THREE.BoxGeometry(w*STUD,h,d*STUD)),M);
  body.castShadow=body.receiveShadow=true; g.add(body);
  if(!opts.noStuds){
    const sg=studGeo();
    for(let x=0;x<w;x++) for(let z=0;z<d;z++){
      const s=new THREE.Mesh(sg,M);
      s.position.set((x-(w-1)/2)*STUD, h/2+STUD_H/2, (z-(d-1)/2)*STUD);
      s.castShadow=true; g.add(s);
    }
  }
  g.userData.pc=1; return g;
}

// ---- Slope ----
export function slope(w,d,plates,color,opts={}){
  const h=plates*PLATE, g=new THREE.Group(), M=mat(color,opts);
  const sh=new THREE.Shape();
  sh.moveTo(-(d*STUD)/2,0); sh.lineTo((d*STUD)/2,0);
  sh.lineTo(-(d*STUD)/2,h); sh.lineTo(-(d*STUD)/2,0);
  const geo=new THREE.ExtrudeGeometry(sh,{depth:w*STUD,bevelEnabled:false});
  geo.rotateY(Math.PI/2); geo.translate((w*STUD)/2,0,0);
  const body=new THREE.Mesh(geo,M); body.castShadow=true; g.add(body);
  g.userData.pc=1; return g;
}

// ---- Round brick / cylinder ----
export function roundBrick(r,plates,color,opts={}){
  const h=plates*PLATE, radius=r*STUD*0.5, g=new THREE.Group(), M=mat(color,opts);
  const body=new THREE.Mesh(new THREE.CylinderGeometry(radius,opts.rEnd??radius,h,opts.segs??22),M);
  body.castShadow=true; g.add(body);
  if(!opts.noStuds){ const s=new THREE.Mesh(studGeo(),M); s.position.y=h/2+STUD_H/2; g.add(s); }
  g.userData.pc=1; return g;
}

// ---- Tube segment ----
export function tube(radius,length,color,opts={}){
  const M=mat(color,opts);
  const geo=new THREE.CylinderGeometry(radius,opts.rEnd??radius,length,opts.segs??20,1,!!opts.open);
  const mesh=new THREE.Mesh(geo,M); mesh.castShadow=true;
  if(opts.open){
    const cap=new THREE.Mesh(new THREE.RingGeometry(radius*0.5,radius,20),mat("#111",{r:0.9}));
    cap.rotation.x=-Math.PI/2; cap.position.y=length/2; mesh.add(cap);
  }
  mesh.userData.pc=1; return mesh;
}

// ---- Ring (torus) ----
export function ring(radius,thick,color,opts={}){
  const mesh=new THREE.Mesh(new THREE.TorusGeometry(radius,thick,10,24),mat(color,opts));
  mesh.rotation.x=Math.PI/2; mesh.castShadow=true; mesh.userData.pc=1; return mesh;
}

// ---- Dome ----
export function dome(r,hPlates,color,opts={}){
  const radius=r*STUD*0.5, h=hPlates*PLATE;
  const geo=new THREE.SphereGeometry(radius,20,12,0,Math.PI*2,0,opts.full?Math.PI:Math.PI/2);
  const mesh=new THREE.Mesh(geo,mat(color,opts));
  mesh.scale.set(1,h/radius,1); mesh.castShadow=true; mesh.userData.pc=1; return mesh;
}

// ---- Thin panel / plate without studs ----
export function panel(w,d,plates,color,opts={}){
  return brick(w,d,plates,color,{...opts,noStuds:true});
}

// ---- Box (raw Three.js box, for non-LEGO details) ----
export function box(w,h,d,color,opts={}){
  const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,opts));
  mesh.castShadow=mesh.receiveShadow=true; mesh.userData.pc=1; return mesh;
}

// ---- Cylinder (raw) ----
export function cyl(r,h,color,opts={}){
  const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,opts.rBot??r,h,opts.segs??20),mat(color,opts));
  mesh.castShadow=true; mesh.userData.pc=1; return mesh;
}

// ---- Sphere (raw) ----
export function sphere(r,color,opts={}){
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(r,18,12),mat(color,opts));
  mesh.castShadow=true; mesh.userData.pc=1; return mesh;
}

// ---- Add helper with counter ----
export function add(group,piece,ctr){ group.add(piece); ctr.count+=(piece.userData.pc??1); }

// ---- Track group for explode ----
export function track(g,name,dir){
  g.userData.explodeDir=dir;
  g.userData.basePos=g.position.clone();
  g.name=name; return g;
}
