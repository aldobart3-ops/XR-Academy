
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { VRButton }       from "three/addons/webxr/VRButton.js";
import { XRControllerModelFactory } from "three/addons/webxr/XRControllerModelFactory.js";
import { GLTFExporter }   from "three/addons/exporters/GLTFExporter.js";
import { CATALOG }        from "./catalog.js";


const state = {
  screen:         "home",        
  selectedCareer: null,         
  selectedModel:  null,         
  carouselIndex:  0,
  // Visor 3D
  scene:    null, camera: null, renderer: null, controls: null,
  modelRoot: null, modelGroups: {}, modelData: {}, modelHotspots: {},
  exploded: false, idleTimer: 0,
  hotspotEls: {}, hotspotVecs: {},
  highlightedGroup: null, highlightMats: new Map(),
  animMeshes: [], introProgress: 0, introRunning: false,
};

// ============================================================
// NAVEGACIÓN ENTRE PANTALLAS
// ============================================================
function showScreen(id){
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("hidden", s.id !== id));
  state.screen = id.replace("screen-","");
}

// ============================================================
// PANTALLA HOME
// ============================================================
// Ladrillos decorativos flotantes
const bricksContainer = document.getElementById("home-bricks");
const brickColors = ["#c5161d","#e8453a","#3fb8d6","#f0d9a8","#2f6fb3","#4a7a30","#9944cc"];
for(let i=0;i<18;i++){
  const el = document.createElement("div");
  el.className = "home-brick";
  const s = 20+Math.random()*40;
  el.style.cssText = `width:${s}px;height:${s*0.6}px;background:${brickColors[i%brickColors.length]};
    left:${Math.random()*100}%;top:${Math.random()*100}%;
    animation-delay:${Math.random()*6}s;animation-duration:${6+Math.random()*6}s;
    border-radius:4px;`;
  bricksContainer.appendChild(el);
}

// ── Star field generativo en la pantalla de inicio ──────────────────────────
(function(){
  const container = document.getElementById("star-field");
  if(!container) return;
  for(let i = 0; i < 160; i++){
    const s = document.createElement("div");
    s.className = "star";
    const size = Math.random() * 2.5 + 0.5;
    s.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%; top:${Math.random()*100}%;
      --d:${2+Math.random()*5}s; --op:${0.3+Math.random()*0.7};
      animation-delay:${Math.random()*5}s;
    `;
    container.appendChild(s);
  }
})();

document.getElementById("btn-start").onclick = () => { buildCareersScreen(); showScreen("screen-careers"); };

// ============================================================
// PANTALLA CARRERAS
// ============================================================
function buildCareersScreen(){
  const grid = document.getElementById("careers-grid");
  grid.innerHTML = "";
  CATALOG.forEach(career => {
    const card = document.createElement("div");
    card.className = "career-card";
    card.style.color = career.color;
    const modelCount = career.models.length;
    card.innerHTML = `
      <div class="career-icon">${career.icon}</div>
      <div class="career-name">${career.label}</div>
      <div class="career-desc">${career.description}</div>
      <div class="career-count">${modelCount} modelo${modelCount>1?"s":""}</div>
      <span class="career-arrow">›</span>`;
    card.style.setProperty("--career-color", career.color);
    card.onclick = () => { state.selectedCareer = career; buildModelsScreen(career); showScreen("screen-models"); };
    grid.appendChild(card);
  });
}
document.getElementById("btn-careers-back").onclick = () => showScreen("screen-home");

// ============================================================
// PANTALLA MODELOS (CARRUSEL)
// ============================================================
function buildModelsScreen(career){
  document.getElementById("models-title").textContent = career.label;
  document.getElementById("models-career-tag").textContent = career.icon+" "+career.label;
  state.carouselIndex = 0;
  renderCarousel(career);
}

function renderCarousel(career){
  const track = document.getElementById("carousel-track");
  const dotsEl = document.getElementById("carousel-dots");
  track.innerHTML = ""; dotsEl.innerHTML = "";

  career.models.forEach((model, i) => {
    const card = document.createElement("div");
    card.className = "model-card" + (i === state.carouselIndex ? " active" : "");
    card.dataset.index = i;
    const bgColor = model.accentColor+"22";
    card.innerHTML = `
      <div class="model-card-preview" style="background:linear-gradient(135deg,${bgColor},var(--surface2))">
        <div style="position:absolute;inset:0;background:${bgColor};"></div>
        <span style="position:relative;z-index:1;font-size:4.5rem;">${model.icon}</span>
      </div>
      <div class="model-card-body">
        <div class="model-card-title">${model.label}</div>
        <div class="model-card-desc">${model.description}</div>
        <div class="model-card-meta">
          <span class="meta-badge">🧱 ~${model.pieces} piezas</span>
          <span class="meta-badge">🥽 VR</span>
          <span class="meta-badge">📦 GLB</span>
        </div>
      </div>`;
    card.onclick = () => { state.carouselIndex = i; renderCarousel(career); };
    track.appendChild(card);

    const dot = document.createElement("div");
    dot.className = "carousel-dot" + (i === state.carouselIndex ? " active" : "");
    dot.onclick = () => { state.carouselIndex = i; renderCarousel(career); };
    dotsEl.appendChild(dot);
  });

  // centrar la card activa
  const activeCard = track.children[state.carouselIndex];
  if(activeCard){
    const containerW = document.querySelector(".carousel-container")?.offsetWidth || 800;
    const offset = activeCard.offsetLeft - containerW/2 + activeCard.offsetWidth/2;
    track.style.transform = `translateX(${-offset}px)`;
  }
}

document.getElementById("carousel-prev").onclick = () => {
  const n = state.selectedCareer?.models.length || 1;
  state.carouselIndex = (state.carouselIndex - 1 + n) % n;
  renderCarousel(state.selectedCareer);
};
document.getElementById("carousel-next").onclick = () => {
  const n = state.selectedCareer?.models.length || 1;
  state.carouselIndex = (state.carouselIndex + 1) % n;
  renderCarousel(state.selectedCareer);
};
document.getElementById("btn-models-back").onclick = () => showScreen("screen-careers");
document.getElementById("btn-launch").onclick  = async () => {
  const model = state.selectedCareer?.models[state.carouselIndex];
  if(!model) return;
  state.selectedModel = model;
  await launchViewer(model);
};

// ============================================================
// VISOR 3D — inicialización única, reutilizado entre modelos
// ============================================================
let viewerInitialized = false;

async function launchViewer(modelDef){
  showScreen("screen-viewer");
  document.getElementById("loading").classList.remove("hidden");
  document.getElementById("loading-pct").textContent = "0%";
  document.getElementById("loading-msg").textContent = "Cargando módulo…";

  // Importar módulo del modelo dinámicamente
  let builderModule;
  try{
    builderModule = await import(modelDef.builderModule);
  } catch(e){
    console.error("Error cargando módulo:", e);
    showToast("Error al cargar el modelo. Revisa la consola.");
    return;
  }
  document.getElementById("loading-pct").textContent = "20%";

  const builderFn  = builderModule[modelDef.builderFn];
  const hotspots   = builderModule[modelDef.hotspotsExport];
  const data       = builderModule[modelDef.dataExport];

  if(!builderFn || !hotspots || !data){
    console.error("Funciones no encontradas en el módulo:", modelDef.builderModule);
    showToast("Error: módulo incompleto.");
    return;
  }

  // Construir el modelo
  document.getElementById("loading-msg").textContent = "Ensamblando piezas LEGO…";
  await new Promise(r => requestAnimationFrame(r)); // yield para que el DOM actualice
  const { root, groups, pieceCount } = builderFn();

  document.getElementById("loading-pct").textContent = "60%";
  document.getElementById("loading-msg").textContent = "Preparando escena 3D…";

  if(!viewerInitialized){ initThreeScene(); viewerInitialized = true; }

  // Limpiar modelo anterior
  clearCurrentModel();

  // Añadir nuevo modelo
  state.modelRoot   = root;
  state.modelGroups = groups;
  state.modelData   = data;
  state.modelHotspots = hotspots;
  state.scene.add(root);
  root.rotation.set(0, 0, 0);

  // Guardar userData.basePos para todos los grupos
  for(const k in groups){
    const g = groups[k];
    if(!g.userData.basePos) g.userData.basePos = g.position.clone();
  }

  // Animación de intro (construcción pieza a pieza)
  state.animMeshes = [];
  root.traverse(obj => { if(obj.isMesh){ obj.scale.setScalar(0.001); state.animMeshes.push(obj); }});
  state.animMeshes.sort(() => Math.random() - 0.5);
  state.introProgress = 0;
  state.introRunning  = true;

  // Centrar cámara
  const box3 = new THREE.Box3().setFromObject(root);
  const center = box3.getCenter(new THREE.Vector3());
  const size   = box3.getSize(new THREE.Vector3()).length();
  state.controls.target.copy(center);
  state.camera.position.copy(center).add(new THREE.Vector3(size*.2, size*.15, size*.5));
  state.camera.near = size * 0.01;
  state.camera.far  = size * 10;
  state.camera.updateProjectionMatrix();
  state.controls.minDistance = size * 0.15;
  state.controls.maxDistance = size * 4;
  state.controls.update();
  state._defaultCamPos = state.camera.position.clone();
  state._defaultTarget = state.controls.target.clone();

  // UI
  document.getElementById("piece-num").textContent     = pieceCount.toLocaleString("es-MX");
  document.getElementById("viewer-model-name").textContent = modelDef.label;
  document.getElementById("viewer-dot").style.background  = modelDef.accentColor;
  document.getElementById("viewer-dot").style.boxShadow   = `0 0 10px ${modelDef.accentColor}`;
  buildLegend(data, modelDef);
  buildHotspots(hotspots, data);

  // Ocultar loading
  document.getElementById("loading-pct").textContent = "100%";
  setTimeout(()=>{ document.getElementById("loading").classList.add("hidden"); }, 600);

  // Ocultar onboard tras 9s
  const onboard = document.getElementById("onboard");
  onboard.classList.remove("hidden");
  clearTimeout(state._onboardTimer);
  state._onboardTimer = setTimeout(()=> onboard.classList.add("hidden"), 9000);

  // Resetear estado
  state.exploded = false;
  document.getElementById("btn-explode").classList.remove("active");
  document.getElementById("info-panel").classList.remove("open");
}

function clearCurrentModel(){
  if(state.modelRoot){ state.scene.remove(state.modelRoot); state.modelRoot = null; }
  state.modelGroups = {}; state.modelData = {}; state.modelHotspots = {};
  // Limpiar hotspots del DOM
  document.querySelectorAll(".hotspot").forEach(h=>h.remove());
  state.hotspotEls = {}; state.hotspotVecs = {};
  document.getElementById("legend-items").innerHTML = "";
}

// ============================================================
// THREE.JS — Inicialización de escena (una sola vez)
// ============================================================
function initThreeScene(){
  const wrap = document.getElementById("viewer-canvas-wrap");
  const W = window.innerWidth, H = window.innerHeight;

  state.scene = new THREE.Scene();
  state.camera = new THREE.PerspectiveCamera(45, W/H, 0.01, 1000);
  state.camera.position.set(0, 5, 20);

  state.renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  state.renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  state.renderer.setSize(W, H);
  state.renderer.shadowMap.enabled = true;
  state.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  state.renderer.xr.enabled = true;
  wrap.appendChild(state.renderer.domElement);

  // Iluminación
  state.scene.add(new THREE.HemisphereLight(0xfff4e8, 0x0a0810, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 1.8);
  key.position.set(10, 18, 14); key.castShadow = true;
  key.shadow.mapSize.set(2048,2048); key.shadow.camera.far = 200;
  [-20,20].forEach(v=>{ key.shadow.camera.left=key.shadow.camera.bottom=v; key.shadow.camera.right=key.shadow.camera.top=-v; });
  state.scene.add(key);
  const rim = new THREE.PointLight(0x8866ff, 0.8, 200); rim.position.set(-12, 8,-10); state.scene.add(rim);
  const fill = new THREE.DirectionalLight(0x88aaff, 0.3); fill.position.set(-8,-4, 8); state.scene.add(fill);

  // Suelo sutil
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200,200), new THREE.ShadowMaterial({opacity:0.25}));
  ground.rotation.x = -Math.PI/2; ground.position.y = -12; ground.receiveShadow = true;
  state.scene.add(ground);

  // Controles
  state.controls = new OrbitControls(state.camera, state.renderer.domElement);
  state.controls.enableDamping = true;
  state.controls.dampingFactor = 0.08;
  state.controls.maxPolarAngle = Math.PI * 0.92;
  state.controls.addEventListener("start", ()=>{ state.idleTimer=0; });

  // VR
  setupVR();

  // Resize
  window.addEventListener("resize", ()=>{
    state.camera.aspect = innerWidth/innerHeight;
    state.camera.updateProjectionMatrix();
    state.renderer.setSize(innerWidth, innerHeight);
  });

  // Raycasting
  setupRaycasting();

  // Inicializar el panel 3D desde el inicio (no lazy) para garantizar que esté listo en VR
  _initVRPanel();

  // Loop
  const clock = new THREE.Clock();
  state.renderer.setAnimationLoop(()=>{
    const dt = Math.min(clock.getDelta(), 0.1);
    if(state.screen !== "viewer") return;
    state.idleTimer += dt;
    updateIntro(dt);
    updateExplode(dt);
    // Leer gamepads VR (thumbsticks: rotación y zoom)
    if(state.renderer.xr.isPresenting){
      updateVRControls();
      // Auto-rotación continua en VR — se pausa cuando el panel está abierto
      if(state.modelRoot && !_vrPanel.visible){
        state.modelRoot.rotation.y += dt * 0.12;
      }
    }
    state.controls.update();
    // Rotación continua en modo escritorio (siempre activa)
    if(!state.renderer.xr.isPresenting && state.modelRoot){
      state.modelRoot.rotation.y += dt * 0.08;
    }
    if(!state.renderer.xr.isPresenting) updateHotspotPositions();
    state.renderer.render(state.scene, state.camera);
  });
}

// ============================================================
// INTRO ANIMATION (construcción pieza a pieza)
// ============================================================
function updateIntro(dt){
  if(!state.introRunning) return;
  state.introProgress = Math.min(1, state.introProgress + dt * 0.5);
  const visible = Math.floor(state.introProgress * state.animMeshes.length);
  state.animMeshes.forEach((m,i)=> m.scale.setScalar(i < visible ? 1 : 0.001));
  document.getElementById("loading-pct").textContent = Math.round(state.introProgress*100)+"%";
  if(state.introProgress >= 1){
    state.animMeshes.forEach(m=> m.scale.setScalar(1));
    state.introRunning = false;
  }
}

// ============================================================
// EXPLODE
// ============================================================
const EXPLODE_SCALE = 1.1;
function updateExplode(dt){
  for(const k in state.modelGroups){
    const g = state.modelGroups[k];
    if(!g.userData.basePos || !g.userData.explodeDir) continue;
    const target = state.exploded
      ? g.userData.basePos.clone().add(g.userData.explodeDir.clone().multiplyScalar(EXPLODE_SCALE))
      : g.userData.basePos.clone();
    g.position.lerp(target, Math.min(1, dt*5));
  }
}

document.getElementById("btn-explode").onclick = ()=>{
  state.exploded = !state.exploded;
  document.getElementById("btn-explode").classList.toggle("active", state.exploded);
};
document.getElementById("btn-reset").onclick = ()=>{
  if(!state._defaultCamPos) return;
  state.camera.position.copy(state._defaultCamPos);
  state.controls.target.copy(state._defaultTarget);
  state.controls.update();
  state.modelRoot && (state.modelRoot.rotation.y = 0);
  state.idleTimer = 0;
};
document.getElementById("btn-viewer-back").onclick = ()=>{
  showScreen("screen-models");
  if(state.modelRoot) state.modelRoot.rotation.y = 0;
  state.idleTimer = 0;
};

// ============================================================
// HOTSPOTS
// ============================================================
function buildHotspots(hotspots, data){
  const layer = document.getElementById("hotspot-layer");
  state.hotspotEls = {}; state.hotspotVecs = {};
  for(const key in hotspots){
    if(!data[key]) continue;
    const pos = hotspots[key];
    const el = document.createElement("div");
    el.className = "hotspot pulse";
    el.title = data[key].title;
    layer.appendChild(el);
    state.hotspotEls[key] = el;
    state.hotspotVecs[key] = new THREE.Vector3(pos.x, pos.y, pos.z);
    el.addEventListener("click", ()=> openPanel(key));
  }
}

function updateHotspotPositions(){
  if(!state.modelRoot) return;
  const W2 = innerWidth/2, H2 = innerHeight/2;
  for(const key in state.hotspotVecs){
    const local = state.hotspotVecs[key].clone();
    // aplica offset de explode
    const g = state.modelGroups[key];
    if(g){ const off = g.position.clone().sub(g.userData.basePos||g.position); local.add(off); }
    const world = local.clone();
    state.modelRoot.localToWorld(world);
    const proj = world.clone().project(state.camera);
    const el = state.hotspotEls[key];
    const x = proj.x*W2+W2, y = -proj.y*H2+H2;
    const behind = proj.z > 1;
    el.style.display = (behind||x<-50||x>innerWidth+50||y<-50||y>innerHeight+50) ? "none" : "flex";
    el.style.left = `${x}px`; el.style.top = `${y}px`;
  }
}

// ============================================================
// PANEL DE INFORMACIÓN — HTML en escritorio, 3D en VR
// ============================================================

// ── Panel 3D para VR (canvas → textura → plano flotante) ────
// ── Panel de información: HTML en escritorio, canvas 2D overlay en VR ──
// En WebXR el DOM no se ve, pero SÍ podemos dibujar sobre el canvas
// del renderer usando ctx 2D DESPUÉS de cada frame WebXR.

const _vrPanel = {
  visible: false,
  data:    null,
  canvas:  null,   // canvas 2D overlay encima del renderer
  ctx:     null,
};

function _initVRPanel(){
  if(_vrPanel.canvas) return;
  // Crear un canvas 2D absolutamente posicionado encima del canvas WebGL
  const c = document.createElement("canvas");
  c.style.cssText = `
    position:fixed; top:0; left:0; width:100%; height:100%;
    pointer-events:none; z-index:999;
  `;
  c.width  = window.innerWidth;
  c.height = window.innerHeight;
  document.body.appendChild(c);
  _vrPanel.canvas = c;
  _vrPanel.ctx    = c.getContext("2d");
  window.addEventListener("resize", ()=>{
    c.width = window.innerWidth; c.height = window.innerHeight;
    if(_vrPanel.visible) _drawVROverlay();
  });
}

function _drawVROverlay(){
  const d = _vrPanel.data;
  if(!d || !_vrPanel.ctx) return;
  const ctx = _vrPanel.ctx;
  const W = _vrPanel.canvas.width;
  const H = _vrPanel.canvas.height;
  ctx.clearRect(0, 0, W, H);
  if(!_vrPanel.visible) return;

  // Panel ocupa el tercio inferior de la pantalla, ancho completo
  const PW = W, PH = Math.floor(H * 0.38);
  const PX = 0,  PY = H - PH;

  // Fondo sólido
  ctx.fillStyle = "#0a0814";
  ctx.fillRect(PX, PY, PW, PH);

  // Línea superior con color del elemento
  ctx.fillStyle = d.color || "#6655ff";
  ctx.fillRect(PX, PY, PW, 5);

  // TAG
  ctx.fillStyle = d.color || "#aaaaff";
  ctx.font = `bold ${Math.floor(PH*0.09)}px Arial,sans-serif`;
  ctx.fillText(d.tag || "", PX+28, PY + Math.floor(PH*0.13));

  // Título
  ctx.fillStyle = "#ffffff";
  ctx.font = `bold ${Math.floor(PH*0.13)}px Arial,sans-serif`;
  ctx.fillText(_clip(d.title || "", ctx, PW - 56), PX+28, PY + Math.floor(PH*0.27));

  // Separador
  ctx.strokeStyle = "rgba(102,85,255,0.4)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(PX+28, PY + Math.floor(PH*0.32));
  ctx.lineTo(PX+PW-28, PY + Math.floor(PH*0.32));
  ctx.stroke();

  // Descripción (2 líneas)
  ctx.fillStyle = "#bbbbcc";
  ctx.font = `${Math.floor(PH*0.09)}px Arial,sans-serif`;
  const descWords = (d.desc || "").split(" ");
  let line1 = "", line2 = "";
  for(const w of descWords){
    const t = line1 ? line1+" "+w : w;
    if(ctx.measureText(t).width < PW - 56) line1 = t;
    else { line2 += (line2?" ":"")+w; }
  }
  ctx.fillText(line1, PX+28, PY + Math.floor(PH*0.47));
  if(line2) ctx.fillText(_clip(line2, ctx, PW-56), PX+28, PY + Math.floor(PH*0.58));

  // Stats en la parte derecha (compactos)
  if(d.stats && d.stats.length > 0){
    const colX = Math.floor(PW * 0.62);
    ctx.font = `bold ${Math.floor(PH*0.085)}px Arial,sans-serif`;
    d.stats.slice(0,3).forEach((s, i) => {
      const sy = PY + Math.floor(PH*(0.38 + i*0.195));
      ctx.fillStyle = "#8888aa";
      ctx.textAlign = "left";
      ctx.fillText(_clip(s.label, ctx, PW*0.32), colX, sy);
      ctx.fillStyle = "#f0d9a8";
      ctx.textAlign = "right";
      ctx.fillText(s.value, PX+PW-28, sy);
    });
    ctx.textAlign = "left";
  }

  // Instrucción de cierre
  ctx.fillStyle = "rgba(120,110,160,0.7)";
  ctx.font = `${Math.floor(PH*0.075)}px Arial,sans-serif`;
  ctx.textAlign = "right";
  ctx.fillText("Presiona el botón para cerrar", PX+PW-28, PY+PH-14);
  ctx.textAlign = "left";
}

function _clip(text, ctx, maxW){
  if(ctx.measureText(text).width <= maxW) return text;
  let t = text;
  while(t.length > 0 && ctx.measureText(t+"…").width > maxW) t = t.slice(0,-1);
  return t + "…";
}

function _clearVROverlay(){
  if(_vrPanel.ctx){
    const c = _vrPanel.canvas;
    _vrPanel.ctx.clearRect(0, 0, c.width, c.height);
  }
}

function openPanel(key){
  const d = state.modelData[key]; if(!d) return;
  applyHighlight(key);

  if(state.renderer.xr.isPresenting){
    if(!_vrPanel.canvas) _initVRPanel();
    _vrPanel.data    = d;
    _vrPanel.visible = true;
    _drawVROverlay();
  } else {
    document.getElementById("panel-tag").textContent   = d.tag;
    document.getElementById("panel-tag").style.color   = d.color;
    document.getElementById("panel-title").textContent = d.title;
    document.getElementById("panel-desc").textContent  = d.desc;
    document.getElementById("panel-func").textContent  = d.func;
    document.getElementById("panel-pieces").textContent = `${d.pieces} piezas LEGO`;
    const statsEl = document.getElementById("panel-stats");
    statsEl.innerHTML = "";
    d.stats.forEach(s=>{
      const row = document.createElement("div"); row.className="stat-row";
      row.innerHTML=`<span>${s.label}</span><span class="sv">${s.value}</span>`;
      statsEl.appendChild(row);
    });
    document.getElementById("info-panel").classList.add("open");
  }
}

function closePanel(){
  _vrPanel.visible = false;
  _vrPanel.data    = null;
  _clearVROverlay();
  document.getElementById("info-panel").classList.remove("open");
  clearHighlight();
}

document.getElementById("close-panel").onclick = ()=> closePanel();

function applyHighlight(key){
  clearHighlight();
  const g = state.modelGroups[key]; if(!g) return;
  state.highlightedGroup = g;
  g.traverse(obj=>{
    if(obj.isMesh){
      const m = obj.material.clone();
      m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = 0.3;
      state.highlightMats.set(obj, obj.material);
      obj.material = m;
    }
  });
}
function clearHighlight(){
  if(!state.highlightedGroup) return;
  state.highlightedGroup.traverse(obj=>{
    if(obj.isMesh && state.highlightMats.has(obj)) obj.material = state.highlightMats.get(obj);
  });
  state.highlightMats.clear(); state.highlightedGroup = null;
}

// ============================================================
// RAYCASTING — click directo sobre piezas
// ============================================================
function setupRaycasting(){
  const rc = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let downPos = null;
  state.renderer.domElement.addEventListener("pointerdown", e=>{ downPos={x:e.clientX,y:e.clientY}; });
  state.renderer.domElement.addEventListener("pointerup", e=>{
    if(!downPos) return;
    const dx=e.clientX-downPos.x, dy=e.clientY-downPos.y;
    downPos=null;
    if(Math.hypot(dx,dy)>6) return;
    ptr.x=(e.clientX/innerWidth)*2-1; ptr.y=-(e.clientY/innerHeight)*2+1;
    rc.setFromCamera(ptr,state.camera);
    if(!state.modelRoot) return;
    const hits = rc.intersectObject(state.modelRoot, true);
    if(!hits.length) return;
    const key = findGroupName(hits[0].object);
    if(key) openPanel(key);
    state.idleTimer=0;
  });
  state.renderer.domElement.addEventListener("pointermove", ()=>{ state.idleTimer=0; });
}
function findGroupName(obj){
  let o = obj;
  while(o){ if(o.name && state.modelData[o.name]) return o.name; o=o.parent; }
  return null;
}

// ============================================================
// LEYENDA
// ============================================================
function buildLegend(data, modelDef){
  const el = document.getElementById("legend-items");
  el.innerHTML = "";
  const seen = new Set();
  Object.values(data).forEach(d=>{
    if(seen.has(d.color)) return; seen.add(d.color);
    const row=document.createElement("div"); row.className="legend-row";
    row.innerHTML=`<span class="swatch" style="background:${d.color}"></span><span>${d.tag}</span>`;
    el.appendChild(row);
  });
}

// ============================================================
// EXPORT GLB
// ============================================================
document.getElementById("btn-export").onclick = ()=>{
  if(!state.modelRoot){ showToast("Carga un modelo primero."); return; }
  showToast("Generando archivo .glb…");
  const wasExploded=state.exploded;
  if(wasExploded){ state.exploded=false; updateExplode(1); }
  new GLTFExporter().parse(
    state.modelRoot,
    result=>{
      const url=URL.createObjectURL(new Blob([result],{type:"model/gltf-binary"}));
      const a=Object.assign(document.createElement("a"),{href:url,download:`edubrick-${state.selectedModel?.id||"model"}.glb`});
      document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      showToast("Descargado: edubrick-"+state.selectedModel?.id+".glb");
      if(wasExploded) state.exploded=true;
    },
    err=>{ console.error(err); showToast("Error al exportar."); },
    { binary:true, onlyVisible:true }
  );
};

// ============================================================
// VR / WebXR — Compatible con Shinecon y controles tipo clicker
//
// El Shinecon tiene un joystick Bluetooth con:
//   axes[0]=X, axes[1]=Y → mover el joystick
//   buttons[0]            → clic principal
//
// Funcionamiento:
//   JOYSTICK sin clic  → ROTA el modelo
//   CLIC simple        → SELECCIONA el elemento que apunta el cursor central
//   CLIC + mantener    → mientras se mantenga, el joystick hace ZOOM (↑ acerca, ↓ aleja)
//   CURSOR central 3D  → siempre apunta al centro de la vista
// ============================================================

const _vr = {
  pressing:    false,
  holdTimer:   0,       // tiempo que lleva presionado
  mode:        "none",  // "rotate" | "zoom" | "select"
  prevAx:      0,
  prevAy:      0,
  cursorMesh:  null,
  cursorRing:  null,
};

const HOLD_THRESH = 0.25; // segundos para distinguir clic vs mantener

function updateVRControls(){
  if(!state.modelRoot) return;
  const session = state.renderer.xr.getSession();
  if(!session) return;

  const dt = 0.016; // aprox 60fps
  const DEAD = 0.10;

  // Siempre actualizar el cursor central
  _updateVRCursor();

  for(const src of session.inputSources){
    const gp = src.gamepad;
    if(!gp) continue;

    const axes    = gp.axes    || [];
    const buttons = gp.buttons || [];

    // Leer ejes — Shinecon usa axes[0]/axes[1]
    const ax = axes[0] ?? 0;
    const ay = axes[1] ?? 0;

    const btnDown = buttons[0]?.pressed ?? false;

    // ── Detectar inicio de clic ──────────────────────────────────
    if(btnDown && !_vr.pressing){
      _vr.pressing  = true;
      _vr.holdTimer = 0;
      _vr.mode      = "none";
    }

    // ── Mientras está presionado ─────────────────────────────────
    if(_vr.pressing && btnDown){
      _vr.holdTimer += dt;

      // Determinar modo según cuánto lleva presionado
      if(_vr.mode === "none"){
        if(_vr.holdTimer > HOLD_THRESH){
          // Mantenido → modo zoom
          _vr.mode = "zoom";
        }
      }

      if(_vr.mode === "zoom"){
        // Joystick ↑↓ hace zoom mientras mantiene clic
        if(Math.abs(ay) > DEAD){
          const xrCam = state.renderer.xr.getCamera();
          const dir   = new THREE.Vector3();
          xrCam.getWorldDirection(dir);
          // ay negativo = joystick arriba = acercar
          state.modelRoot.position.addScaledVector(dir, -ay * 0.04);
        }
      }
    }

    // ── Detectar fin de clic ─────────────────────────────────────
    if(!btnDown && _vr.pressing){
      _vr.pressing = false;
      if(_vr.mode === "none" || _vr.holdTimer < HOLD_THRESH){
        // Clic corto → seleccionar
        _vrSelect();
      }
      _vr.mode      = "none";
      _vr.holdTimer = 0;
    }

    // ── Sin clic: joystick rota el modelo ────────────────────────
    if(!_vr.pressing){
      if(Math.abs(ax) > DEAD)
        state.modelRoot.rotation.y += ax * 0.030;
      if(Math.abs(ay) > DEAD){
        state.modelRoot.rotation.x = Math.max(-1.2, Math.min(1.2,
          state.modelRoot.rotation.x + ay * 0.025
        ));
      }
    }

    _vr.prevAx = ax;
    _vr.prevAy = ay;
  }
}

function _vrSelect(){
  if(!state.modelRoot) return;

  // Si el panel ya está abierto, cerrarlo con el siguiente clic
  if(_vrPanel.visible){
    closePanel();
    return;
  }

  const xrCam = state.renderer.xr.getCamera();
  const origin = new THREE.Vector3();
  const dir    = new THREE.Vector3();
  xrCam.getWorldPosition(origin);
  xrCam.getWorldDirection(dir);

  const rc   = new THREE.Raycaster(origin, dir.normalize());
  const hits = rc.intersectObject(state.modelRoot, true);
  if(hits.length){
    const k = findGroupName(hits[0].object);
    if(k){
      openPanel(k);
      // Flash en el cursor al seleccionar
      if(_vr.cursorMesh){
        _vr.cursorMesh.material.color.setHex(0x00ff88);
        setTimeout(()=>{ if(_vr.cursorMesh) _vr.cursorMesh.material.color.setHex(0xffffff); }, 400);
      }
    }
  }
}

function _updateVRCursor(){
  if(!_vr.cursorMesh || !state.modelRoot) return;
  const xrCam = state.renderer.xr.getCamera();
  const origin = new THREE.Vector3();
  const dir    = new THREE.Vector3();
  xrCam.getWorldPosition(origin);
  xrCam.getWorldDirection(dir);

  const rc   = new THREE.Raycaster(origin, dir.normalize());
  const hits = rc.intersectObject(state.modelRoot, true);

  // Posicionar el cursor donde intersecta, o a distancia fija
  const dist = hits.length ? hits[0].distance : 1.4;
  const pos  = origin.clone().addScaledVector(dir, dist);
  _vr.cursorMesh.position.copy(pos);
  _vr.cursorRing.position.copy(pos);

  // El anillo siempre mira hacia la cámara
  _vr.cursorRing.lookAt(origin);

  // Color: verde si hay elemento seleccionable, dorado si no
  const hasHit = hits.length > 0 && !!findGroupName(hits[0].object);
  const col = hasHit ? 0x00ff88 : 0xf0d9a8;
  _vr.cursorMesh.material.color.setHex(col);
  _vr.cursorRing.material.color.setHex(col);
}

function setupVR(){
  const vrBtn = document.getElementById("btn-vr");
  if(!navigator.xr){ return; }
  navigator.xr.isSessionSupported("immersive-vr").then(ok=>{
    if(!ok) return;
    vrBtn.disabled = false;
    const realBtn = VRButton.createButton(state.renderer);
    vrBtn.onclick = ()=> realBtn.click();
  }).catch(()=>{});

  const factory     = new XRControllerModelFactory();
  const vrRaycaster = new THREE.Raycaster();
  const vrMat       = new THREE.Matrix4();

  // ── Cursor 3D central ──────────────────────────────────────────
  const cursorDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.007, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0xf0d9a8, depthTest: false })
  );
  cursorDot.renderOrder = 999;
  cursorDot.visible     = false;
  state.scene.add(cursorDot);

  const cursorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.011, 0.017, 28),
    new THREE.MeshBasicMaterial({ color: 0xf0d9a8, side: THREE.DoubleSide, depthTest: false })
  );
  cursorRing.renderOrder = 998;
  cursorRing.visible     = false;
  state.scene.add(cursorRing);

  _vr.cursorMesh = cursorDot;
  _vr.cursorRing = cursorRing;

  // ── Función central de selección por gaze/centro de vista ──────
  // Esta función hace el raycast desde el centro de la cámara XR
  // y es válida para CUALQUIER tipo de input del Shinecon
  function selectFromCenter(){
    if(!state.modelRoot) return;
    if(_vrPanel.visible){ closePanel(); return; }

    const xrCam = state.renderer.xr.getCamera();
    const origin = new THREE.Vector3();
    const dir    = new THREE.Vector3();
    xrCam.getWorldPosition(origin);
    xrCam.getWorldDirection(dir);

    const rc   = new THREE.Raycaster(origin, dir.normalize());
    const hits = rc.intersectObject(state.modelRoot, true);
    if(hits.length){
      const k = findGroupName(hits[0].object);
      if(k){
        openPanel(k);
        // Flash verde en el cursor
        if(_vr.cursorMesh){
          _vr.cursorMesh.material.color.setHex(0x00ff88);
          setTimeout(()=>{ if(_vr.cursorMesh) _vr.cursorMesh.material.color.setHex(0xf0d9a8); }, 400);
        }
      }
    }
  }

  // ── Capturar TODOS los tipos de select de la sesión XR ─────────
  // Esto cubre: controller trigger, gaze, screen tap, Shinecon button
  state.renderer.xr.addEventListener("sessionstart", () => {
    const session = state.renderer.xr.getSession();
    if(!session) return;

    // Evento 'select' de la sesión — se dispara con CUALQUIER tipo de input
    session.addEventListener("select", (event) => {
      const src = event.inputSource;

      if(src.targetRayMode === "gaze" || src.targetRayMode === "screen"){
        // Shinecon / gaze: raycast desde el centro de la cámara
        selectFromCenter();

      } else if(src.targetRayMode === "tracked-pointer"){
        // Controller con rayo (Quest, etc): raycast desde el rayo del controller
        if(!state.modelRoot) return;
        if(_vrPanel.visible){ closePanel(); return; }
        const space = src.targetRaySpace;
        const frame = event.frame;
        const refSpace = state.renderer.xr.getReferenceSpace();
        if(!frame || !refSpace) { selectFromCenter(); return; }
        try {
          const pose = frame.getPose(space, refSpace);
          if(!pose) { selectFromCenter(); return; }
          const m = new THREE.Matrix4().fromArray(pose.transform.matrix);
          const origin = new THREE.Vector3().setFromMatrixPosition(m);
          const dir    = new THREE.Vector3(0,0,-1).applyMatrix4(m).normalize();
          dir.sub(origin).normalize();
          const rc   = new THREE.Raycaster(origin, dir);
          const hits = rc.intersectObject(state.modelRoot, true);
          if(hits.length){
            const k = findGroupName(hits[0].object);
            if(k) openPanel(k);
          } else {
            selectFromCenter(); // fallback
          }
        } catch(e){
          selectFromCenter(); // fallback seguro
        }
      }
    });

    // También escuchar squeeze (botón lateral) para cerrar panel
    session.addEventListener("squeeze", () => closePanel());

    // Posicionar y escalar el modelo
    if(state.modelRoot){
      const box3  = new THREE.Box3().setFromObject(state.modelRoot);
      const size  = box3.getSize(new THREE.Vector3()).length();
      const scale = 1.1 / size;
      state.modelRoot.scale.setScalar(scale);
      state.modelRoot.position.set(0, 1.1, -0.7);
      state.modelRoot.rotation.set(0, 0, 0);
    }
    document.getElementById("hotspot-layer").style.display = "none";
    if(_vr.cursorMesh) _vr.cursorMesh.visible = true;
    if(_vr.cursorRing) _vr.cursorRing.visible = true;
  });

  // ── Controladores físicos (backup, para Quest etc.) ─────────────
  [0, 1].forEach(i => {
    const ctrl = state.renderer.xr.getController(i);
    ctrl.addEventListener("squeezestart", () => closePanel());
    const rayGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0,0,0), new THREE.Vector3(0,0,-5)
    ]);
    ctrl.add(new THREE.Line(rayGeo, new THREE.LineBasicMaterial({ color: 0xf0d9a8 })));
    state.scene.add(ctrl);
    const grip = state.renderer.xr.getControllerGrip(i);
    grip.add(factory.createControllerModel(grip));
    state.scene.add(grip);
  });

  // ── Al salir de VR ─────────────────────────────────────────────
  state.renderer.xr.addEventListener("sessionend", () => {
    if(state.modelRoot){
      state.modelRoot.scale.setScalar(1);
      state.modelRoot.position.set(0, 0, 0);
      state.modelRoot.rotation.set(0, 0, 0);
    }
    document.getElementById("hotspot-layer").style.display = "";
    if(_vr.cursorMesh) _vr.cursorMesh.visible = false;
    if(_vr.cursorRing) _vr.cursorRing.visible = false;
    
    _vrPanel.visible = false;
    _vr.pressing = false; _vr.mode = "none"; _vr.holdTimer = 0;
  });
}

// ============================================================
// TOAST
// ============================================================
let _toastTimer;
function showToast(msg){
  const t=document.getElementById("toast");
  t.textContent=msg; t.classList.add("show");
  clearTimeout(_toastTimer); _toastTimer=setTimeout(()=>t.classList.remove("show"),4200);
}

// ============================================================
// ARRANQUE
// ============================================================
document.getElementById("loading").classList.add("hidden");
showScreen("screen-home");
