// catalog.js — Catálogo maestro de carreras y modelos 3D
// Cada carrera tiene un array de modelos.
// Cada modelo referencia su builder y sus datos de hotspots.

export const CATALOG = [
  {
    id: "ciencias",
    label: "Ciencias de la Salud",
    icon: "🔬",
    color: "#c5161d",
    colorDark: "#7a1014",
    description: "Anatomía, biología y ciencias médicas",
    models: [
      {
        id: "heart",
        label: "Corazón Humano",
        description: "Anatomía cardíaca completa con cámaras, válvulas y sistema vascular",
        icon: "❤️",
        builderModule: "./modelHeart.js",
        builderFn: "buildHeart",
        hotspotsExport: "HEART_HOTSPOTS",
        dataExport: "HEART_MODEL_DATA",
        accentColor: "#e8453a",
        pieces: 280,
      },
      {
        id: "lab",
        label: "Laboratorio Químico",
        description: "Equipamiento completo de laboratorio escolar: cristalería, mechero, microscopio",
        icon: "⚗️",
        builderModule: "./modelLab.js",
        builderFn: "buildLab",
        hotspotsExport: "LAB_HOTSPOTS",
        dataExport: "LAB_DATA",
        accentColor: "#3fb8d6",
        pieces: 195,
      },
    ],
  },
  {
    id: "tecnologia",
    label: "Tecnología e Informática",
    icon: "💻",
    color: "#2f6fb3",
    colorDark: "#1f3f63",
    description: "Hardware, redes y sistemas computacionales",
    models: [
      {
        id: "pc",
        label: "Gabinete de Computadora",
        description: "Torre ATX completa: CPU, GPU, RAM, motherboard, PSU y sistema de refrigeración",
        icon: "🖥️",
        builderModule: "./modelPC.js",
        builderFn: "buildPC",
        hotspotsExport: "PC_HOTSPOTS",
        dataExport: "PC_DATA",
        accentColor: "#3366ff",
        pieces: 210,
      },
    ],
  },
  {
    id: "arquitectura",
    label: "Arquitectura",
    icon: "🏛️",
    color: "#7a5c1e",
    colorDark: "#5a3c0e",
    description: "Diseño, construcción y espacios habitables",
    models: [
      {
        id: "house",
        label: "Casa Moderna",
        description: "Residencia de dos plantas con jardín, piscina y garaje — estructura y acabados",
        icon: "🏠",
        builderModule: "./modelHouse.js",
        builderFn: "buildHouse",
        hotspotsExport: "HOUSE_HOTSPOTS",
        dataExport: "HOUSE_DATA",
        accentColor: "#c8a840",
        pieces: 320,
      },
    ],
  },
  {
    id: "ingenieria",
    label: "Ingeniería",
    icon: "⚙️",
    color: "#2a5a2a",
    colorDark: "#1a3a1a",
    description: "Mecánica, eléctrica y energías renovables",
    models: [
      {
        id: "windturbine",
        label: "Turbina Eólica",
        description: "Aerogenerador completo: torre, góndola, rotor con 3 palas y sistema eléctrico",
        icon: "🌬️",
        builderModule: "./modelEngineering.js",
        builderFn: "buildWindTurbine",
        hotspotsExport: "TURBINE_HOTSPOTS",
        dataExport: "TURBINE_DATA",
        accentColor: "#4a9a4a",
        pieces: 175,
      },
      {
        id: "engine",
        label: "Motor de Automóvil",
        description: "Motor 4 cilindros en línea: bloque, pistones, culata, árbol de levas y distribución",
        icon: "🔧",
        builderModule: "./modelEngineering.js",
        builderFn: "buildCarEngine",
        hotspotsExport: "ENGINE_HOTSPOTS",
        dataExport: "ENGINE_DATA",
        accentColor: "#8a6a3a",
        pieces: 230,
      },
    ],
  },
];

// Helpers
export function getCareer(careerId) {
  return CATALOG.find(c => c.id === careerId);
}
export function getModel(careerId, modelId) {
  const career = getCareer(careerId);
  return career?.models.find(m => m.id === modelId);
}
export function allModels() {
  return CATALOG.flatMap(c => c.models.map(m => ({ ...m, careerId: c.id, careerLabel: c.label, careerColor: c.color })));
}
