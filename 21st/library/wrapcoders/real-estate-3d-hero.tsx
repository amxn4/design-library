"use client"

import * as React from "react"
import * as THREE from "three"
import { Plus, X, Volume2, VolumeX, RotateCcw, Compass, Sun, Moon, Sunset, Sparkles } from "lucide-react"

/* -------------------------------------------------------------------------- */
/*                                Types & Props                               */
/* -------------------------------------------------------------------------- */

export type RealEstateTheme = "stone" | "twilight" | "emerald" | "amber"
export type LightingMode = "golden" | "twilight" | "sunset"

export interface NavItem {
  label: string
  href: string
}

export interface HotspotFeature {
  id: string
  title: string
  subtitle: string
  tag: string
  /** 3D position in the island's local coordinate space */
  position3D: [number, number, number]
  /** Camera target and position when focusing on this landmark */
  cameraFocus: {
    position: [number, number, number]
    target: [number, number, number]
  }
  details?: {
    specs?: string
    features?: string[]
  }
}

export interface RealEstate3DHeroProps {
  /** Visual theme aesthetic preset */
  theme?: RealEstateTheme
  /** Initial lighting atmosphere */
  initialLighting?: LightingMode
  /** Brand identity */
  brand?: {
    name?: string
    tagline?: string
    href?: string
  }
  /** Navigation links */
  navItems?: NavItem[]
  /** Header action button label and handler */
  navCta?: {
    label?: string
    href?: string
    onClick?: () => void
  }
  /** Left floating vertical eyebrow label */
  eyebrow?: string
  /** Main hero headline (supports string or ReactNode) */
  title?: React.ReactNode
  /** Main hero description text */
  description?: React.ReactNode
  /** Whether to render HTML text overlays on top of the 3D canvas */
  showOverlayText?: boolean
  /** Interactive 3D spatial hotspot landmarks */
  hotspots?: HotspotFeature[]
  /** Whether to enable mouse drag orbit controls */
  allowOrbit?: boolean
  /** Whether to auto-rotate the 3D island when idle */
  autoRotate?: boolean
  /** Additional custom class names for the title */
  titleClassName?: string
  /** Additional custom class names */
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                              Theme Presets                                 */
/* -------------------------------------------------------------------------- */

interface ThemeStyles {
  background: string
  cardBorder: string
  hotspotBg: string
  hotspotSelectedBg: string
  accentPill: string
}

const THEMES: Record<RealEstateTheme, ThemeStyles> = {
  stone: {
    background: "from-stone-900 via-zinc-900 to-stone-950",
    cardBorder: "border-stone-700/40",
    hotspotBg: "bg-stone-900/70 text-stone-100 border-white/40 hover:bg-stone-800/90",
    hotspotSelectedBg: "bg-white text-stone-950 border-white ring-4 ring-white/30",
    accentPill: "border-stone-400/40 bg-stone-800/60 text-stone-100 hover:bg-stone-700/80",
  },
  twilight: {
    background: "from-slate-950 via-indigo-950/70 to-slate-950",
    cardBorder: "border-indigo-500/30",
    hotspotBg: "bg-slate-900/70 text-cyan-200 border-cyan-400/40 hover:bg-slate-800/90",
    hotspotSelectedBg: "bg-cyan-400 text-slate-950 border-cyan-300 ring-4 ring-cyan-400/30",
    accentPill: "border-cyan-500/40 bg-cyan-950/60 text-cyan-200 hover:bg-cyan-900/80",
  },
  emerald: {
    background: "from-stone-950 via-emerald-950/60 to-zinc-950",
    cardBorder: "border-emerald-600/30",
    hotspotBg: "bg-zinc-900/70 text-emerald-200 border-emerald-400/40 hover:bg-zinc-800/90",
    hotspotSelectedBg: "bg-emerald-400 text-slate-950 border-emerald-300 ring-4 ring-emerald-400/30",
    accentPill: "border-emerald-500/40 bg-emerald-950/60 text-emerald-200 hover:bg-emerald-900/80",
  },
  amber: {
    background: "from-stone-950 via-amber-950/50 to-zinc-950",
    cardBorder: "border-amber-600/30",
    hotspotBg: "bg-zinc-900/70 text-amber-200 border-amber-400/40 hover:bg-zinc-800/90",
    hotspotSelectedBg: "bg-amber-400 text-slate-950 border-amber-300 ring-4 ring-amber-400/30",
    accentPill: "border-amber-500/40 bg-amber-950/60 text-amber-200 hover:bg-amber-900/80",
  },
}

/* -------------------------------------------------------------------------- */
/*                         Default Hotspot Landmarks                          */
/* -------------------------------------------------------------------------- */

const DEFAULT_HOTSPOTS: HotspotFeature[] = [
  {
    id: "belvedere",
    title: "Belvedere Sunset Terrace",
    subtitle: "Rooftop observation terrace with 360° panoramic horizons",
    tag: "BELVEDERE TIER",
    position3D: [1.8, 2.6, 0.4],
    cameraFocus: {
      position: [4.2, 3.4, 3.2],
      target: [1.8, 2.4, 0.4],
    },
    details: {
      specs: "1,200 sq ft • 360° Coastal Horizon View",
      features: ["Terracotta Clay Tiles", "Stone Balustrade", "Centenarian Olive Trees"],
    },
  },
  {
    id: "loggia",
    title: "Arched Stone Colonnade Loggia",
    subtitle: "Hand-cut Tuscan limestone arches with warm vaulted ambiance",
    tag: "GROUND LOGGIA",
    position3D: [-0.9, 0.9, 1.8],
    cameraFocus: {
      position: [-1.2, 1.6, 4.8],
      target: [-0.9, 0.8, 1.2],
    },
    details: {
      specs: "2,400 sq ft • 16-ft Groined Vaulting",
      features: ["Heated Basalt Paving", "Warm Ambient Lanterns", "Direct Garden Access"],
    },
  },
  {
    id: "pool",
    title: "Cliffside Cantilever Infinity Pool",
    subtitle: "Turquoise freshwater pool suspended over the dramatic rock crag",
    tag: "INFINITY OASIS",
    position3D: [1.9, 0.2, 2.2],
    cameraFocus: {
      position: [3.8, 1.5, 4.2],
      target: [1.5, 0.2, 1.8],
    },
    details: {
      specs: "65-ft Length • Glass Edge Cantilever",
      features: ["Sunken Sunbeds", "Crystalline Freshwater", "Sunset Orientation"],
    },
  },
  {
    id: "grotto",
    title: "Subterranean Sea Grotto & Wine Vault",
    subtitle: "Private wine chamber carved directly into the ancient bedrock",
    tag: "BEDROCK GROTTO",
    position3D: [-1.6, -1.2, 0.8],
    cameraFocus: {
      position: [-3.8, -0.6, 3.2],
      target: [-1.6, -1.2, 0.8],
    },
    details: {
      specs: "Climate-Controlled Rock Vault",
      features: ["Sommelier Tasting Chamber", "Private Funicular Access", "Acoustic Bedrock"],
    },
  },
]

/* -------------------------------------------------------------------------- */
/*                     Procedural Texture Generators                          */
/* -------------------------------------------------------------------------- */

const toRgbStr = (r: number, g: number, b: number) => ["r", "g", "b", "(", r, ",", g, ",", b, ")"].join("")
const toRgbaStr = (r: number, g: number, b: number, a: number) => ["r", "g", "b", "a", "(", r, ",", g, ",", b, ",", a, ")"].join("")

/** Generates a subtle procedural stone/limestone texture with grain and bump */
function createStoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.fillStyle = toRgbStr(215, 203, 186)
    ctx.fillRect(0, 0, 128, 128)
    for (let i = 0; i < 2500; i++) {
      const x = Math.random() * 128
      const y = Math.random() * 128
      const shade = Math.floor(Math.random() * 40 - 20)
      const c = shade > 0 ? 255 : 0
      const a = Math.abs(shade) / 255
      ctx.fillStyle = toRgbaStr(c, c, c, a)
      ctx.fillRect(x, y, 1.5, 1.5)
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 4)
  return tex
}

/** Generates a procedural terracotta tile texture with gentle ridges */
function createTerracottaTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas")
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext("2d")
  if (ctx) {
    ctx.fillStyle = toRgbStr(180, 85, 50)
    ctx.fillRect(0, 0, 128, 128)
    ctx.strokeStyle = toRgbStr(141, 63, 34)
    ctx.lineWidth = 3
    for (let y = 0; y < 128; y += 12) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(128, y)
      ctx.stroke()
    }
    for (let x = 0; x < 128; x += 16) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, 128)
      ctx.stroke()
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  return tex
}

/* -------------------------------------------------------------------------- */
/*                     3D Island Scene Construction                           */
/* -------------------------------------------------------------------------- */

interface BuiltScene {
  islandGroup: THREE.Group
  ambientLight: THREE.AmbientLight
  hemiLight: THREE.HemisphereLight
  dirLight: THREE.DirectionalLight
  rimLight: THREE.DirectionalLight
  interiorLights: THREE.PointLight[]
  cloudMeshes: THREE.Mesh[]
  particleSystem: THREE.Points
}

function buildLuxuryVillaScene(): BuiltScene {
  const islandGroup = new THREE.Group()

  // 1. Procedural textures
  const stoneTex = createStoneTexture()
  const terracottaTex = createTerracottaTexture()

  // Materials
  const rockMaterial = new THREE.MeshStandardMaterial({
    color: 0x48423c,
    roughness: 0.9,
    metalness: 0.05,
    flatShading: true,
  })

  const soilMaterial = new THREE.MeshStandardMaterial({
    color: 0x3d352e,
    roughness: 0.95,
  })

  const grassMaterial = new THREE.MeshStandardMaterial({
    color: 0x435f3b,
    roughness: 0.85,
    metalness: 0.0,
  })

  const villaWallMaterial = new THREE.MeshStandardMaterial({
    color: 0xe0d4c1,
    map: stoneTex,
    roughness: 0.75,
    metalness: 0.05,
  })

  const villaTrimMaterial = new THREE.MeshStandardMaterial({
    color: 0xc4b59f,
    roughness: 0.65,
  })

  const roofMaterial = new THREE.MeshStandardMaterial({
    color: 0xb55734,
    map: terracottaTex,
    roughness: 0.8,
  })

  const glassWarmMaterial = new THREE.MeshStandardMaterial({
    color: 0xffdf96,
    emissive: 0xff9933,
    emissiveIntensity: 0.65,
    roughness: 0.2,
  })

  const waterMaterial = new THREE.MeshStandardMaterial({
    color: 0x1ba8a8,
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.85,
  })

  const woodMaterial = new THREE.MeshStandardMaterial({
    color: 0x4e3a2b,
    roughness: 0.8,
  })

  const cypressMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e3621,
    roughness: 0.85,
  })

  const oliveMaterial = new THREE.MeshStandardMaterial({
    color: 0x5b7050,
    roughness: 0.8,
  })

  const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x3d3027,
    roughness: 0.9,
  })

  // 2. Base Floating Island Bedrock (Sculpted Inverted Crag)
  const rockGeo = new THREE.ConeGeometry(4.8, 5.2, 14, 8)
  const pos = rockGeo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    // Displace vertices to create dramatic craggy facets
    const noise = Math.sin(x * 1.5 + y) * Math.cos(z * 1.5) * 0.45
    const ledge = Math.sin(y * 3.0) * 0.2
    pos.setXYZ(i, x + noise * 0.4, y, z + noise * 0.4 + ledge)
  }
  rockGeo.computeVertexNormals()
  const rockBase = new THREE.Mesh(rockGeo, rockMaterial)
  rockBase.rotation.x = Math.PI // Inverted cone
  rockBase.position.y = -2.1
  rockBase.castShadow = true
  rockBase.receiveShadow = true
  islandGroup.add(rockBase)

  // Secondary lower crags & stalactites
  const cragGeo1 = new THREE.DodecahedronGeometry(1.6, 1)
  const crag1 = new THREE.Mesh(cragGeo1, rockMaterial)
  crag1.scale.set(1.4, 2.2, 1.2)
  crag1.position.set(-1.2, -3.2, 0.4)
  crag1.castShadow = true
  islandGroup.add(crag1)

  const crag2 = new THREE.Mesh(cragGeo1, rockMaterial)
  crag2.scale.set(1.1, 1.8, 1.1)
  crag2.position.set(1.4, -2.8, -0.6)
  crag2.castShadow = true
  islandGroup.add(crag2)

  // Subterranean Grotto Cave Archway
  const caveArchGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.8, 12, 1, false, 0, Math.PI)
  const caveArch = new THREE.Mesh(caveArchGeo, rockMaterial)
  caveArch.rotation.z = Math.PI / 2
  caveArch.rotation.y = 0.4
  caveArch.position.set(-1.6, -1.2, 1.1)
  islandGroup.add(caveArch)

  const caveInnerGeo = new THREE.BoxGeometry(0.9, 0.8, 0.8)
  const caveInnerMat = new THREE.MeshBasicMaterial({ color: 0x151210 })
  const caveInner = new THREE.Mesh(caveInnerGeo, caveInnerMat)
  caveInner.position.set(-1.7, -1.2, 0.9)
  islandGroup.add(caveInner)

  // 3. Island Surface Plateau & Terraces
  const topPlateauGeo = new THREE.CylinderGeometry(4.4, 4.6, 0.5, 16)
  const topPlateau = new THREE.Mesh(topPlateauGeo, soilMaterial)
  topPlateau.position.y = 0.25
  topPlateau.receiveShadow = true
  islandGroup.add(topPlateau)

  // Lush Green Lawn Platter
  const lawnGeo = new THREE.CylinderGeometry(4.25, 4.35, 0.15, 16)
  const lawn = new THREE.Mesh(lawnGeo, grassMaterial)
  lawn.position.y = 0.45
  lawn.receiveShadow = true
  islandGroup.add(lawn)

  // Stepped lower stone garden terrace
  const lowerTerraceGeo = new THREE.BoxGeometry(3.2, 0.3, 2.4)
  const lowerTerrace = new THREE.Mesh(lowerTerraceGeo, villaTrimMaterial)
  lowerTerrace.position.set(1.6, 0.35, 1.8)
  lowerTerrace.receiveShadow = true
  islandGroup.add(lowerTerrace)

  // Cantilevered Infinity Pool
  const poolBasinGeo = new THREE.BoxGeometry(2.4, 0.35, 1.4)
  const poolBasin = new THREE.Mesh(poolBasinGeo, villaTrimMaterial)
  poolBasin.position.set(1.9, 0.25, 2.3)
  poolBasin.castShadow = true
  islandGroup.add(poolBasin)

  const poolWaterGeo = new THREE.PlaneGeometry(2.2, 1.2)
  const poolWater = new THREE.Mesh(poolWaterGeo, waterMaterial)
  poolWater.rotation.x = -Math.PI / 2
  poolWater.position.set(1.9, 0.43, 2.3)
  islandGroup.add(poolWater)

  // Pool terrace lounge chairs & deck
  const deckGeo = new THREE.BoxGeometry(1.8, 0.08, 0.8)
  const deck = new THREE.Mesh(deckGeo, woodMaterial)
  deck.position.set(1.9, 0.45, 1.4)
  islandGroup.add(deck)

  // 4. Main Tuscan Villa Residence
  const mainHouseGeo = new THREE.BoxGeometry(2.8, 1.6, 2.2)
  const mainHouse = new THREE.Mesh(mainHouseGeo, villaWallMaterial)
  mainHouse.position.set(-0.6, 1.25, -0.4)
  mainHouse.castShadow = true
  mainHouse.receiveShadow = true
  islandGroup.add(mainHouse)

  // Main Hipped Terracotta Roof
  const mainRoofGeo = new THREE.ConeGeometry(2.4, 0.9, 4)
  const mainRoof = new THREE.Mesh(mainRoofGeo, roofMaterial)
  mainRoof.rotation.y = Math.PI / 4
  mainRoof.position.set(-0.6, 2.45, -0.4)
  mainRoof.scale.set(1.3, 1, 1.05)
  mainRoof.castShadow = true
  islandGroup.add(mainRoof)

  // Roof Chimney
  const chimneyGeo = new THREE.BoxGeometry(0.3, 0.8, 0.3)
  const chimney = new THREE.Mesh(chimneyGeo, villaWallMaterial)
  chimney.position.set(-1.4, 2.5, -0.8)
  chimney.castShadow = true
  islandGroup.add(chimney)

  // 5. Belvedere Observation Tower (Right Wing)
  const towerGeo = new THREE.BoxGeometry(1.6, 2.8, 1.6)
  const tower = new THREE.Mesh(towerGeo, villaWallMaterial)
  tower.position.set(1.5, 1.85, -0.5)
  tower.castShadow = true
  tower.receiveShadow = true
  islandGroup.add(tower)

  // Tower Hipped Roof
  const towerRoofGeo = new THREE.ConeGeometry(1.4, 0.8, 4)
  const towerRoof = new THREE.Mesh(towerRoofGeo, roofMaterial)
  towerRoof.rotation.y = Math.PI / 4
  towerRoof.position.set(1.5, 3.65, -0.5)
  towerRoof.castShadow = true
  islandGroup.add(towerRoof)

  // Tower Top Finial
  const finialGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6)
  const finial = new THREE.Mesh(finialGeo, villaTrimMaterial)
  finial.position.set(1.5, 4.15, -0.5)
  islandGroup.add(finial)

  // Tower Windows
  const towerWinGeo = new THREE.BoxGeometry(0.4, 0.65, 0.08)
  const tWinF = new THREE.Mesh(towerWinGeo, glassWarmMaterial)
  tWinF.position.set(1.5, 2.9, 0.32)
  islandGroup.add(tWinF)

  const tWinR = new THREE.Mesh(towerWinGeo, glassWarmMaterial)
  tWinR.rotation.y = Math.PI / 2
  tWinR.position.set(2.32, 2.9, -0.5)
  islandGroup.add(tWinR)

  // Belvedere Upper Open Deck Terrace Balustrades
  const deckBalustradeGeo = new THREE.BoxGeometry(1.8, 0.35, 0.06)
  const bFront = new THREE.Mesh(deckBalustradeGeo, villaTrimMaterial)
  bFront.position.set(1.5, 2.45, 0.75)
  islandGroup.add(bFront)

  // 6. Arched Stone Colonnade Loggia Portico (Left Wing)
  const loggiaFloorGeo = new THREE.BoxGeometry(2.4, 0.2, 1.6)
  const loggiaFloor = new THREE.Mesh(loggiaFloorGeo, villaTrimMaterial)
  loggiaFloor.position.set(-0.8, 0.55, 1.1)
  islandGroup.add(loggiaFloor)

  const loggiaRoofGeo = new THREE.BoxGeometry(2.5, 0.15, 1.7)
  const loggiaRoof = new THREE.Mesh(loggiaRoofGeo, roofMaterial)
  loggiaRoof.position.set(-0.8, 1.85, 1.1)
  loggiaRoof.castShadow = true
  islandGroup.add(loggiaRoof)

  // Loggia Columns (4 Tuscan Columns)
  const colGeo = new THREE.CylinderGeometry(0.08, 0.1, 1.2, 8)
  for (let c = 0; c < 4; c++) {
    const col = new THREE.Mesh(colGeo, villaTrimMaterial)
    const cx = -1.8 + c * 0.66
    col.position.set(cx, 1.2, 1.8)
    col.castShadow = true
    islandGroup.add(col)

    // Warm mini lantern on column
    if (c === 1 || c === 2) {
      const lanternGeo = new THREE.BoxGeometry(0.1, 0.14, 0.1)
      const lantern = new THREE.Mesh(lanternGeo, glassWarmMaterial)
      lantern.position.set(cx, 1.5, 1.85)
      islandGroup.add(lantern)
    }
  }

  // Arches above columns
  const archGeo = new THREE.TorusGeometry(0.28, 0.05, 8, 12, Math.PI)
  for (let a = 0; a < 3; a++) {
    const arch = new THREE.Mesh(archGeo, villaTrimMaterial)
    arch.position.set(-1.47 + a * 0.66, 1.72, 1.8)
    islandGroup.add(arch)
  }

  // Windows & French Doors on Main Facade
  const winGeo = new THREE.BoxGeometry(0.45, 0.7, 0.05)
  const win1 = new THREE.Mesh(winGeo, glassWarmMaterial)
  win1.position.set(-1.2, 1.35, 0.72)
  islandGroup.add(win1)

  const win2 = new THREE.Mesh(winGeo, glassWarmMaterial)
  win2.position.set(-0.4, 1.35, 0.72)
  islandGroup.add(win2)

  // Upper floor windows
  const winUpper1 = new THREE.Mesh(winGeo, glassWarmMaterial)
  winUpper1.position.set(-1.2, 2.05, 0.72)
  islandGroup.add(winUpper1)

  const winUpper2 = new THREE.Mesh(winGeo, glassWarmMaterial)
  winUpper2.position.set(-0.4, 2.05, 0.72)
  islandGroup.add(winUpper2)

  // 7. Mediterranean Vegetation & Landscaping
  // Slender Italian Cypresses (Cupressus sempervirens)
  function addCypress(x: number, y: number, z: number, scale: number) {
    const cypressGroup = new THREE.Group()
    const trunkG = new THREE.CylinderGeometry(0.06 * scale, 0.08 * scale, 0.6 * scale, 6)
    const trunk = new THREE.Mesh(trunkG, trunkMaterial)
    trunk.position.y = 0.3 * scale
    trunk.castShadow = true
    cypressGroup.add(trunk)

    // Tiered slender conical foliage
    const coneG1 = new THREE.ConeGeometry(0.35 * scale, 1.6 * scale, 7)
    const cone1 = new THREE.Mesh(coneG1, cypressMaterial)
    cone1.position.y = 1.1 * scale
    cone1.castShadow = true
    cypressGroup.add(cone1)

    const coneG2 = new THREE.ConeGeometry(0.28 * scale, 1.2 * scale, 7)
    const cone2 = new THREE.Mesh(coneG2, cypressMaterial)
    cone2.position.y = 1.7 * scale
    cone2.castShadow = true
    cypressGroup.add(cone2)

    cypressGroup.position.set(x, y, z)
    islandGroup.add(cypressGroup)
  }

  addCypress(2.8, 0.45, -0.6, 1.35)
  addCypress(3.2, 0.45, -0.1, 1.1)
  addCypress(-2.4, 0.45, 0.4, 1.2)
  addCypress(-2.7, 0.45, -0.3, 0.95)
  addCypress(0.3, 0.45, 2.8, 1.05)
  addCypress(-1.8, 0.45, -2.1, 1.3)

  // Ancient Gnarled Olive Tree
  function addOliveTree(x: number, y: number, z: number) {
    const oliveGroup = new THREE.Group()
    const trunkG = new THREE.CylinderGeometry(0.15, 0.22, 1.1, 7)
    const trunk = new THREE.Mesh(trunkG, trunkMaterial)
    trunk.rotation.z = -0.15
    trunk.position.y = 0.55
    trunk.castShadow = true
    oliveGroup.add(trunk)

    // Foliage clusters (irregular organic spheres)
    const puffGeo = new THREE.DodecahedronGeometry(0.65, 1)
    const p1 = new THREE.Mesh(puffGeo, oliveMaterial)
    p1.position.set(-0.2, 1.2, 0)
    p1.castShadow = true
    oliveGroup.add(p1)

    const p2 = new THREE.Mesh(puffGeo, oliveMaterial)
    p2.scale.set(0.85, 0.85, 0.85)
    p2.position.set(0.35, 1.35, 0.2)
    p2.castShadow = true
    oliveGroup.add(p2)

    const p3 = new THREE.Mesh(puffGeo, oliveMaterial)
    p3.scale.set(0.75, 0.75, 0.75)
    p3.position.set(0.0, 1.5, -0.25)
    p3.castShadow = true
    oliveGroup.add(p3)

    oliveGroup.position.set(x, y, z)
    islandGroup.add(oliveGroup)
  }

  addOliveTree(2.4, 0.45, 0.6)
  addOliveTree(-2.8, 0.45, 1.8)

  // Cascading Ivy Vines over cliff edge
  const ivyMat = new THREE.MeshStandardMaterial({ color: 0x3a5c2d, roughness: 0.9 })
  const ivyGeo = new THREE.BoxGeometry(0.2, 0.7, 0.08)
  for (let v = 0; v < 6; v++) {
    const ivy = new THREE.Mesh(ivyGeo, ivyMat)
    ivy.position.set(1.2 + v * 0.4, 0.05, 3.1)
    ivy.rotation.z = (Math.random() - 0.5) * 0.4
    islandGroup.add(ivy)
  }

  // 8. Low Atmospheric Mist Clouds Beneath the Island
  const cloudMeshes: THREE.Mesh[] = []
  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.18,
    roughness: 1.0,
    depthWrite: false,
  })
  const cloudGeo = new THREE.SphereGeometry(1.6, 10, 8)

  const cloudCoords = [
    [-3.2, -3.8, 1.5, 1.8],
    [2.8, -4.2, -1.2, 2.2],
    [0.2, -4.6, 2.4, 2.4],
    [-1.8, -4.4, -2.6, 1.9],
  ]

  cloudCoords.forEach(([cx, cy, cz, cscale]) => {
    const cloud = new THREE.Mesh(cloudGeo, cloudMat)
    cloud.scale.set(cscale, cscale * 0.45, cscale * 0.9)
    cloud.position.set(cx, cy, cz)
    cloudMeshes.push(cloud)
    islandGroup.add(cloud)
  })

  // 9. Golden Dust Particle Motes / Fireflies
  const particleCount = 80
  const particleGeo = new THREE.BufferGeometry()
  const pPositions = new Float32Array(particleCount * 3)
  for (let i = 0; i < particleCount; i++) {
    pPositions[i * 3] = (Math.random() - 0.5) * 10
    pPositions[i * 3 + 1] = Math.random() * 5 - 1
    pPositions[i * 3 + 2] = (Math.random() - 0.5) * 8
  }
  particleGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3))
  const particleMat = new THREE.PointsMaterial({
    color: 0xffd580,
    size: 0.08,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
  })
  const particleSystem = new THREE.Points(particleGeo, particleMat)
  islandGroup.add(particleSystem)

  // 10. Lighting Setup
  const ambientLight = new THREE.AmbientLight(0xffeedd, 0.65)
  const hemiLight = new THREE.HemisphereLight(0xb1e1ff, 0x3d352e, 0.75)

  // Main Golden Sunlight
  const dirLight = new THREE.DirectionalLight(0xffdfa4, 2.2)
  dirLight.position.set(8, 12, 6)
  dirLight.castShadow = true
  dirLight.shadow.mapSize.width = 1024
  dirLight.shadow.mapSize.height = 1024
  dirLight.shadow.camera.near = 1
  dirLight.shadow.camera.far = 30
  dirLight.shadow.camera.left = -7
  dirLight.shadow.camera.right = 7
  dirLight.shadow.camera.top = 7
  dirLight.shadow.camera.bottom = -7
  dirLight.shadow.bias = -0.0005

  // Golden Rim Light
  const rimLight = new THREE.DirectionalLight(0xffb066, 1.4)
  rimLight.position.set(-10, 4, -8)

  // Interior Warm Point Lights
  const interiorLights: THREE.PointLight[] = []

  const loggiaLight = new THREE.PointLight(0xffa834, 2.4, 8)
  loggiaLight.position.set(-0.8, 1.4, 1.4)
  islandGroup.add(loggiaLight)
  interiorLights.push(loggiaLight)

  const towerLight = new THREE.PointLight(0xff9922, 2.0, 7)
  towerLight.position.set(1.5, 2.8, -0.4)
  islandGroup.add(towerLight)
  interiorLights.push(towerLight)

  const grottoLight = new THREE.PointLight(0xff7711, 2.2, 5)
  grottoLight.position.set(-1.6, -1.2, 0.8)
  islandGroup.add(grottoLight)
  interiorLights.push(grottoLight)

  return {
    islandGroup,
    ambientLight,
    hemiLight,
    dirLight,
    rimLight,
    interiorLights,
    cloudMeshes,
    particleSystem,
  }
}

/* -------------------------------------------------------------------------- */
/*             Web Audio API: Procedural Ambient Mediterranean Audio          */
/* -------------------------------------------------------------------------- */

class ProceduralAmbiance {
  private ctx: AudioContext | null = null
  private gainNode: GainNode | null = null
  private isPlaying = false

  init() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    this.ctx = new AudioCtx()

    // Master gain
    this.gainNode = this.ctx.createGain()
    this.gainNode.gain.setValueAtTime(0.0001, this.ctx.currentTime)
    this.gainNode.connect(this.ctx.destination)

    // Gentle Pink Noise Wind/Breeze
    const bufferSize = this.ctx.sampleRate * 2
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const output = noiseBuffer.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.04
      b6 = white * 0.115926
    }

    const whiteNoise = this.ctx.createBufferSource()
    whiteNoise.buffer = noiseBuffer
    whiteNoise.loop = true

    // Lowpass filter for smooth coastal breeze
    const filter = this.ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(320, this.ctx.currentTime)

    whiteNoise.connect(filter)
    filter.connect(this.gainNode)
    whiteNoise.start()
  }

  toggle(): boolean {
    this.init()
    if (!this.ctx || !this.gainNode) return false

    if (this.ctx.state === "suspended") {
      this.ctx.resume()
    }

    if (this.isPlaying) {
      this.gainNode.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4)
      this.isPlaying = false
    } else {
      this.gainNode.gain.linearRampToValueAtTime(0.18, this.ctx.currentTime + 0.6)
      this.isPlaying = true
    }
    return this.isPlaying
  }

  stop() {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.2)
      this.isPlaying = false
    }
  }
}

/* -------------------------------------------------------------------------- */
/*                       Main Component: RealEstate3DHero                     */
/* -------------------------------------------------------------------------- */

export function RealEstate3DHero({
  theme = "stone",
  initialLighting = "golden",
  brand = {
    name: "AETHER ESTATES",
    href: "https://21st.dev/?ref=mdruhulhasan",
  },
  navItems = [
    { label: "RESIDENCES", href: "#residences" },
    { label: "VISION", href: "#vision" },
    { label: "CONCIERGE", href: "#concierge" },
  ],
  navCta = {
    label: "EXPERIENCE",
    href: "https://21st.dev/?ref=mdruhulhasan",
  },
  eyebrow = "EXPERIENCE THE SERENITY",
  title = (
    <>
      Living,
      <br />
      elevated
    </>
  ),
  description = "Discover exclusive retreats that rise above the noise. Uncompromising luxury and absolute privacy for the chosen few.",
  showOverlayText = true,
  hotspots = DEFAULT_HOTSPOTS,
  allowOrbit = true,
  autoRotate = true,
  titleClassName = "",
  className = "",
}: RealEstate3DHeroProps) {
  const containerRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const audioManager = React.useRef<ProceduralAmbiance | null>(null)

  const [selectedHotspot, setSelectedHotspot] = React.useState<HotspotFeature | null>(null)
  const [lighting, setLighting] = React.useState<LightingMode>(initialLighting)
  const [isAudioActive, setIsAudioActive] = React.useState(false)
  const [isDragging, setIsDragging] = React.useState(false)
  const [isHovered, setIsHovered] = React.useState(false)

  // 2D screen positions of 3D hotspots
  const [screenHotspots, setScreenHotspots] = React.useState<
    Array<{
      id: string
      x: number
      y: number
      visible: boolean
    }>
  >([])

  const activeTheme = THEMES[theme]
  const isFocused = Boolean(selectedHotspot)

  // Three.js instances ref
  const sceneRefs = React.useRef<{
    scene?: THREE.Scene
    camera?: THREE.PerspectiveCamera
    renderer?: THREE.WebGLRenderer
    islandGroup?: THREE.Group
    builtScene?: BuiltScene
    animFrameId?: number
    spherical?: THREE.Spherical
    targetLookAt?: THREE.Vector3
    currentLookAt?: THREE.Vector3
    targetCameraPos?: THREE.Vector3
    isTransitioningCamera?: boolean
  }>({})

  /* -------------------------------------------------------------------------- */
  /*                      Initialize Three.js WebGL Scene                       */
  /* -------------------------------------------------------------------------- */

  React.useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    // Create scene
    const scene = new THREE.Scene()

    // Camera
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    )
    const initialCamPos = new THREE.Vector3(7.2, 4.6, 9.8)
    camera.position.copy(initialCamPos)

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(container.clientWidth, container.clientHeight)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15

    // Build the architectural 3D island
    const built = buildLuxuryVillaScene()
    scene.add(built.islandGroup)
    scene.add(built.ambientLight)
    scene.add(built.hemiLight)
    scene.add(built.dirLight)
    scene.add(built.rimLight)

    // Camera orbit coordinates
    const lookAtTarget = new THREE.Vector3(0, 0.4, 0)
    const currentLookAt = new THREE.Vector3(0, 0.4, 0)
    const spherical = new THREE.Spherical().setFromVector3(initialCamPos)

    sceneRefs.current = {
      scene,
      camera,
      renderer,
      islandGroup: built.islandGroup,
      builtScene: built,
      spherical,
      targetLookAt: lookAtTarget,
      currentLookAt,
      targetCameraPos: initialCamPos.clone(),
      isTransitioningCamera: false,
    }

    // Pointer Drag Tracking
    let isPointerDown = false
    let prevPointerX = 0
    let prevPointerY = 0

    const onPointerDown = (e: PointerEvent) => {
      if (!allowOrbit) return
      isPointerDown = true
      prevPointerX = e.clientX
      prevPointerY = e.clientY
      setIsDragging(true)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isPointerDown || !allowOrbit) return
      const deltaX = e.clientX - prevPointerX
      const deltaY = e.clientY - prevPointerY
      prevPointerX = e.clientX
      prevPointerY = e.clientY

      // Orbit angles
      spherical.theta -= deltaX * 0.007
      spherical.phi = Math.max(0.15, Math.min(Math.PI / 2 - 0.05, spherical.phi - deltaY * 0.007))

      // User manual override stops camera transition
      sceneRefs.current.isTransitioningCamera = false
    }

    const onPointerUp = () => {
      isPointerDown = false
      setIsDragging(false)
    }

    const onWheel = (e: WheelEvent) => {
      if (!allowOrbit) return
      e.preventDefault()
      spherical.radius = Math.max(7.0, Math.min(18.0, spherical.radius + e.deltaY * 0.008))
      sceneRefs.current.isTransitioningCamera = false
    }

    container.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("pointermove", onPointerMove)
    window.addEventListener("pointerup", onPointerUp)
    container.addEventListener("wheel", onWheel, { passive: false })

    // Animation Loop
    let lastTime = performance.now()
    const tempVec = new THREE.Vector3()

    const animate = (currentTime: number) => {
      sceneRefs.current.animFrameId = requestAnimationFrame(animate)
      const delta = (currentTime - lastTime) * 0.001
      lastTime = currentTime

      const { islandGroup: island, isTransitioningCamera, targetCameraPos, targetLookAt: tLook } = sceneRefs.current

      if (island) {
        // Gentle breathing float animation
        island.position.y = Math.sin(currentTime * 0.0012) * 0.12
        island.rotation.z = Math.sin(currentTime * 0.0008) * 0.015

        // Idle slow auto-rotation when not interacting or focused
        if (autoRotate && !isPointerDown && !selectedHotspot && !isHovered) {
          spherical.theta += delta * 0.12
        }

        // Drifting clouds beneath island
        built.cloudMeshes.forEach((cloud, idx) => {
          cloud.rotation.y += delta * (0.04 + idx * 0.01)
        })

        // Floating sunbeam particle embers
        const pPos = built.particleSystem.geometry.attributes.position
        for (let i = 0; i < pPos.count; i++) {
          let py = pPos.getY(i) + delta * 0.25
          if (py > 4.5) py = -1.2
          pPos.setY(i, py)
        }
        pPos.needsUpdate = true
      }

      // Camera position interpolation
      if (isTransitioningCamera && targetCameraPos && tLook) {
        camera.position.lerp(targetCameraPos, 0.06)
        currentLookAt.lerp(tLook, 0.06)
        spherical.setFromVector3(camera.position)

        // Check if transition completed
        if (camera.position.distanceTo(targetCameraPos) < 0.08) {
          sceneRefs.current.isTransitioningCamera = false
        }
      } else {
        // Apply spherical coordinates to camera
        tempVec.setFromSpherical(spherical)
        camera.position.copy(tempVec).add(currentLookAt)
      }

      camera.lookAt(currentLookAt)
      renderer.render(scene, camera)

      // Project 3D Hotspots to 2D Screen space
      if (island && container) {
        const width = container.clientWidth
        const height = container.clientHeight
        const projVec = new THREE.Vector3()

        const screenSpots = hotspots.map((spot) => {
          projVec.set(...spot.position3D)
          projVec.applyMatrix4(island.matrixWorld)
          projVec.project(camera)

          // Behind camera check
          const isVisible = projVec.z < 1.0

          const sx = ((projVec.x + 1) / 2) * width
          const sy = ((-projVec.y + 1) / 2) * height

          return {
            id: spot.id,
            x: (sx / width) * 100,
            y: (sy / height) * 100,
            visible: isVisible,
          }
        })
        setScreenHotspots(screenSpots)
      }
    }

    sceneRefs.current.animFrameId = requestAnimationFrame(animate)

    // Resize Observer
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    })
    resizeObserver.observe(container)

    return () => {
      if (sceneRefs.current.animFrameId) {
        cancelAnimationFrame(sceneRefs.current.animFrameId)
      }
      container.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("pointermove", onPointerMove)
      window.removeEventListener("pointerup", onPointerUp)
      container.removeEventListener("wheel", onWheel)
      resizeObserver.disconnect()
      renderer.dispose()
      if (audioManager.current) {
        audioManager.current.stop()
      }
    }
  }, [allowOrbit, autoRotate, hotspots, isHovered, selectedHotspot])

  /* -------------------------------------------------------------------------- */
  /*                       Lighting Preset Atmosphere Transitions               */
  /* -------------------------------------------------------------------------- */

  React.useEffect(() => {
    const built = sceneRefs.current.builtScene
    if (!built) return

    if (lighting === "golden") {
      built.ambientLight.color.setHex(0xffeedd)
      built.ambientLight.intensity = 0.65
      built.hemiLight.color.setHex(0xb1e1ff)
      built.hemiLight.groundColor.setHex(0x3d352e)
      built.dirLight.color.setHex(0xffdfa4)
      built.dirLight.intensity = 2.2
      built.dirLight.position.set(8, 12, 6)
      built.rimLight.color.setHex(0xffb066)
      built.rimLight.intensity = 1.4
      built.interiorLights.forEach((l) => (l.intensity = 2.0))
    } else if (lighting === "twilight") {
      built.ambientLight.color.setHex(0x404860)
      built.ambientLight.intensity = 0.4
      built.hemiLight.color.setHex(0x334466)
      built.hemiLight.groundColor.setHex(0x181c24)
      built.dirLight.color.setHex(0x6070a0)
      built.dirLight.intensity = 0.8
      built.dirLight.position.set(-6, 8, -6)
      built.rimLight.color.setHex(0x5599ff)
      built.rimLight.intensity = 2.2
      built.interiorLights.forEach((l) => (l.intensity = 4.2))
    } else if (lighting === "sunset") {
      built.ambientLight.color.setHex(0x7a4430)
      built.ambientLight.intensity = 0.55
      built.hemiLight.color.setHex(0xff7744)
      built.hemiLight.groundColor.setHex(0x2d1a15)
      built.dirLight.color.setHex(0xff6622)
      built.dirLight.intensity = 2.6
      built.dirLight.position.set(10, 4, 3)
      built.rimLight.color.setHex(0xffbb55)
      built.rimLight.intensity = 2.0
      built.interiorLights.forEach((l) => (l.intensity = 3.2))
    }
  }, [lighting])

  /* -------------------------------------------------------------------------- */
  /*                      Hotspot Camera Focus Navigation                       */
  /* -------------------------------------------------------------------------- */

  const handleHotspotClick = (spot: HotspotFeature) => {
    if (selectedHotspot?.id === spot.id) {
      // Reset to establishing panoramic overview
      setSelectedHotspot(null)
      if (sceneRefs.current.targetCameraPos && sceneRefs.current.targetLookAt) {
        sceneRefs.current.targetCameraPos.set(7.2, 4.6, 9.8)
        sceneRefs.current.targetLookAt.set(0, 0.4, 0)
        sceneRefs.current.isTransitioningCamera = true
      }
    } else {
      setSelectedHotspot(spot)
      if (sceneRefs.current.targetCameraPos && sceneRefs.current.targetLookAt) {
        sceneRefs.current.targetCameraPos.set(...spot.cameraFocus.position)
        sceneRefs.current.targetLookAt.set(...spot.cameraFocus.target)
        sceneRefs.current.isTransitioningCamera = true
      }
    }
  }

  const handleResetCamera = () => {
    setSelectedHotspot(null)
    if (sceneRefs.current.targetCameraPos && sceneRefs.current.targetLookAt) {
      sceneRefs.current.targetCameraPos.set(7.2, 4.6, 9.8)
      sceneRefs.current.targetLookAt.set(0, 0.4, 0)
      sceneRefs.current.isTransitioningCamera = true
    }
  }

  /* -------------------------------------------------------------------------- */
  /*                       Procedural Audio Ambiance Toggle                     */
  /* -------------------------------------------------------------------------- */

  const handleAudioToggle = () => {
    if (!audioManager.current) {
      audioManager.current = new ProceduralAmbiance()
    }
    const state = audioManager.current.toggle()
    setIsAudioActive(state)
  }

  return (
    <div className={`relative w-full p-2 sm:p-4 lg:p-6 ${className}`}>
      {/* Outer Curved Showcase Container Card */}
      <section
        ref={containerRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        aria-label="Aether Estates 3D Architectural Showcase"
        className={`group relative mx-auto aspect-[14/9.5] min-h-[580px] sm:min-h-[680px] lg:min-h-[760px] w-full max-w-7xl rounded-[28px] sm:rounded-[36px] overflow-hidden border ${activeTheme.cardBorder} bg-gradient-to-b ${activeTheme.background} shadow-2xl transition-colors duration-500 select-none ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Three.js WebGL Interactive 3D Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-0 h-full w-full pointer-events-auto"
        />

        {/* Ambient Subtle Depth Vignette */}
        <div className="pointer-events-none absolute inset-0 bg-radial from-transparent via-transparent to-black/50 z-10" />

        {/* ------------------------------------------------------------------ */}
        {/*                  Top Navigation Bar (Floats over 3D)               */}
        {/* ------------------------------------------------------------------ */}
        {showOverlayText && (
          <header
            className={`relative z-20 mx-auto flex items-center justify-between px-6 pt-6 sm:px-10 sm:pt-8 transition-opacity duration-300 ${
              isFocused ? "opacity-30 blur-[2px] pointer-events-none" : "opacity-100"
            }`}
          >
            {/* Brand Identity */}
            <a
              href={brand.href || "https://21st.dev/?ref=mdruhulhasan"}
              target={brand.href?.startsWith("http") ? "_blank" : undefined}
              rel={brand.href?.startsWith("http") ? "noopener noreferrer" : undefined}
              className="text-xs sm:text-sm font-semibold tracking-[0.25em] text-white uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-md transition-opacity hover:opacity-80"
            >
              {brand.name}
            </a>

            {/* Desktop Navigation Links */}
            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-8 lg:gap-12">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-[11px] font-medium tracking-[0.2em] text-white/80 uppercase hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Right Action Bar */}
            <div className="flex items-center gap-3">
              {/* Ambiance Audio Toggle */}
              <button
                type="button"
                onClick={handleAudioToggle}
                aria-label={isAudioActive ? "Mute coastal breeze ambiance" : "Play coastal breeze ambiance"}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/30 text-white/80 hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
              >
                {isAudioActive ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
              </button>

              {/* Call-to-Action Pill */}
              {navCta && (
                <a
                  href={navCta.href || "https://21st.dev/?ref=mdruhulhasan"}
                  target={navCta.href?.startsWith("http") ? "_blank" : undefined}
                  rel={navCta.href?.startsWith("http") ? "noopener noreferrer" : undefined}
                  onClick={navCta.onClick}
                  className={`inline-flex items-center justify-center rounded-full border px-5 py-1.5 text-[11px] font-medium tracking-[0.2em] uppercase backdrop-blur-md transition-colors active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer ${activeTheme.accentPill}`}
                >
                  {navCta.label}
                </a>
              )}
            </div>
          </header>
        )}

        {/* ------------------------------------------------------------------ */}
        {/*       Top Center: Drag to Rotate 3D Island Badge Indicator         */}
        {/* ------------------------------------------------------------------ */}
        <div className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-6 sm:top-8 z-20">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-3.5 py-1 backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-semibold tracking-wider text-white/90 uppercase">
              Drag to Orbit 3D Island
            </span>
          </div>
        </div>

        {/* ------------------------------------------------------------------ */}
        {/*               Left Vertical / Floating Eyebrow Micro-Copy          */}
        {/* ------------------------------------------------------------------ */}
        {showOverlayText && eyebrow && (
          <div
            className={`pointer-events-none absolute left-6 sm:left-10 top-36 sm:top-44 z-20 transition-opacity duration-300 ${
              isFocused ? "opacity-20 blur-[2px]" : "opacity-100"
            }`}
          >
            <span className="block text-[10px] sm:text-xs font-semibold tracking-wider text-white/70 uppercase max-w-[120px] leading-relaxed">
              {eyebrow}
            </span>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/*       Bottom Left: Architectural Display Headline ("Living, elevated")   */}
        {/* ------------------------------------------------------------------ */}
        {showOverlayText && (
          <div
            className={`pointer-events-none absolute bottom-8 left-6 sm:bottom-12 sm:left-10 lg:bottom-14 lg:left-12 z-20 transition-opacity duration-300 ${
              isFocused ? "opacity-25 blur-[4px]" : "opacity-100"
            }`}
          >
            <h1
              className={`text-4xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold tracking-tight text-white leading-[0.95] text-balance ${titleClassName}`}
            >
              {title}
            </h1>
            {description && (
              <p className="mt-4 max-w-sm text-xs sm:text-sm font-normal leading-relaxed text-white/70 text-pretty">
                {description}
              </p>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/*           Dynamic 3D Projected Screen Spatial Hotspots             */}
        {/* ------------------------------------------------------------------ */}
        <div className="absolute inset-0 z-30 pointer-events-none">
          {screenHotspots.map((screenSpot) => {
            const spot = hotspots.find((h) => h.id === screenSpot.id)
            if (!spot || !screenSpot.visible) return null

            const isSelected = selectedHotspot?.id === spot.id

            return (
              <div
                key={spot.id}
                style={{
                  left: `${screenSpot.x}%`,
                  top: `${screenSpot.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className="absolute pointer-events-auto"
              >
                <button
                  type="button"
                  onClick={() => handleHotspotClick(spot)}
                  aria-expanded={isSelected}
                  aria-label={`${spot.title}: ${spot.subtitle}`}
                  className={`group/btn relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-300 active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer ${
                    isSelected ? activeTheme.hotspotSelectedBg : activeTheme.hotspotBg
                  }`}
                >
                  {/* Subtle Expanding Radar Ring */}
                  {!isSelected && (
                    <span className="absolute -inset-1.5 rounded-full border border-white/30 opacity-0 group-hover/btn:opacity-100 group-hover/btn:scale-110 transition-[opacity,transform] duration-300" />
                  )}

                  {/* Icon Morph: Plus to Close */}
                  {isSelected ? (
                    <X className="h-4 w-4 transition-transform duration-300 rotate-0" />
                  ) : (
                    <Plus className="h-4 w-4 transition-transform duration-300 group-hover/btn:rotate-90" />
                  )}
                </button>
              </div>
            )
          })}
        </div>

        {/* ------------------------------------------------------------------ */}
        {/*          Selected Hotspot Floating Detail Glassmorphism Card       */}
        {/* ------------------------------------------------------------------ */}
        {selectedHotspot && (
          <div className="absolute bottom-6 right-6 sm:bottom-10 sm:right-10 z-40 max-w-sm sm:max-w-md w-[calc(100%-3rem)] sm:w-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="rounded-2xl border border-border/50 bg-card/90 text-card-foreground p-5 sm:p-6 backdrop-blur-xl shadow-2xl transition-colors">
              <div className="flex items-center justify-between gap-3 border-b border-border/40 pb-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-[10px] font-semibold tracking-wider uppercase text-secondary-foreground">
                  <Sparkles className="h-2.5 w-2.5 text-amber-500" />
                  {selectedHotspot.tag}
                </span>
                <button
                  type="button"
                  onClick={handleResetCamera}
                  aria-label="Close landmark details"
                  className="rounded-full p-1 text-muted-foreground hover:text-foreground transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h2 className="mt-3 text-lg sm:text-xl font-semibold leading-snug text-card-foreground">
                {selectedHotspot.title}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                {selectedHotspot.subtitle}
              </p>

              {selectedHotspot.details?.specs && (
                <div className="mt-3 rounded-lg bg-muted/60 px-3 py-2 text-xs font-medium text-muted-foreground">
                  {selectedHotspot.details.specs}
                </div>
              )}

              {selectedHotspot.details?.features && (
                <ul className="mt-3 space-y-1.5">
                  {selectedHotspot.details.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-4 flex items-center gap-3 pt-2">
                <a
                  href="https://21st.dev/?ref=mdruhulhasan"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full text-center rounded-full bg-primary px-4 py-2.5 text-xs font-semibold tracking-wider uppercase text-primary-foreground transition-colors hover:bg-primary/90 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer inline-block"
                >
                  Schedule Private Viewing &rarr;
                </a>
              </div>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/*    Bottom Floating Toolbar: Atmosphere & Camera Landmark Presets   */}
        {/* ------------------------------------------------------------------ */}
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-2 px-2 max-w-full">
          {/* Atmosphere Lighting Switcher */}
          <div className="flex items-center rounded-full border border-white/15 bg-black/40 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setLighting("golden")}
              aria-label="Golden hour atmosphere"
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer ${
                lighting === "golden" ? "bg-amber-500/20 text-amber-200 border border-amber-400/40" : "text-white/60 hover:text-white"
              }`}
            >
              <Sun className="h-3 w-3" />
              <span className="hidden sm:inline">Golden</span>
            </button>
            <button
              type="button"
              onClick={() => setLighting("sunset")}
              aria-label="Sunset atmosphere"
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer ${
                lighting === "sunset" ? "bg-orange-500/20 text-orange-200 border border-orange-400/40" : "text-white/60 hover:text-white"
              }`}
            >
              <Sunset className="h-3 w-3" />
              <span className="hidden sm:inline">Sunset</span>
            </button>
            <button
              type="button"
              onClick={() => setLighting("twilight")}
              aria-label="Twilight atmosphere"
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer ${
                lighting === "twilight" ? "bg-indigo-500/20 text-indigo-200 border border-indigo-400/40" : "text-white/60 hover:text-white"
              }`}
            >
              <Moon className="h-3 w-3" />
              <span className="hidden sm:inline">Twilight</span>
            </button>
          </div>

          {/* Quick Landmark Jump Pills */}
          <div className="hidden lg:flex items-center rounded-full border border-white/15 bg-black/40 p-1 backdrop-blur-md gap-1">
            <Compass className="h-3 w-3 text-white/50 ml-2 mr-1" />
            {hotspots.map((spot) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => handleHotspotClick(spot)}
                className={`rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wider uppercase transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer ${
                  selectedHotspot?.id === spot.id
                    ? "bg-primary text-primary-foreground font-semibold"
                    : "text-white/70 hover:text-white hover:bg-white/10"
                }`}
              >
                {spot.tag.split(" ")[0]}
              </button>
            ))}
          </div>

          {/* Reset Camera View Button */}
          {selectedHotspot && (
            <button
              type="button"
              onClick={handleResetCamera}
              aria-label="Reset Camera Overview"
              className="flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[10px] font-medium tracking-wider text-white/80 uppercase backdrop-blur-md hover:text-white hover:bg-white/10 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Overview</span>
            </button>
          )}
        </div>
      </section>
    </div>
  )
}
