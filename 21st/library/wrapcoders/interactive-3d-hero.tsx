"use client"

import * as React from "react"
import * as THREE from "three"
import { Play, X, ChevronRight, Sparkles, Menu } from "lucide-react"

/* -------------------------------------------------------------------------- */
/*                                Types & Props                               */
/* -------------------------------------------------------------------------- */

export type HeroTheme = "violet" | "emerald" | "amber" | "cyan"

export const TWENTY_FIRST_REFERRAL_URL = "#"

function isExternalHref(href?: string) {
  return Boolean(href && /^https?:\/\//i.test(href))
}

export interface NavItem {
  label: string
  href: string
  active?: boolean
}

export interface HeroCta {
  label: string
  href?: string
  onClick?: () => void
  icon?: React.ReactNode
}

export interface ClusterConfig {
  /** Luminous core orb color (hex or CSS color) */
  coreColor?: string
  /** Luminous core orb emissive color */
  coreEmissive?: string
  /** Clustered surrounding spheres base color */
  sphereColor?: string
  /** Glossy clearcoat sheen strength (0 - 1) */
  clearcoat?: number
  /** Surface roughness (0 - 1) */
  roughness?: number
  /** Number of clustered outer spheres (30 - 80) */
  sphereCount?: number
  /** Color of the orbiting satellite pearl */
  satelliteColor?: string
  /** Speed of auto-rotation and orbiting */
  speed?: number
  /** Enable mouse parallax / pointer tracking */
  enableMouseTracking?: boolean
}

export interface Hero3DProps {
  /** Unified color theme preset across the entire hero ('violet' | 'emerald' | 'amber' | 'cyan') */
  theme?: HeroTheme
  /** Brand identity */
  brand?: {
    name: string
    logo?: React.ReactNode
    href?: string
  }
  /** Navigation links across the top bar */
  navItems?: NavItem[]
  /** Action button in the top navigation */
  navCta?: HeroCta
  /** Eyebrow announcement badge */
  badge?: {
    text: string
    icon?: React.ReactNode
    href?: string
  }
  /** Main hero heading (supports string or ReactNode) */
  title?: React.ReactNode
  /** Secondary subtitle / description */
  subtitle?: React.ReactNode
  /** Primary action button */
  primaryCta?: HeroCta
  /** Secondary ghost action button */
  secondaryCta?: HeroCta
  /** Bottom right video trigger / sonar button */
  videoTrigger?: {
    label?: string
    videoUrl?: string
    onPlay?: () => void
  }
  /** WebGL 3D cluster visual tuning (optional overrides) */
  clusterConfig?: ClusterConfig
  /** Display view mode: 'flat' (default production full-bleed header) or 'isometric' (3D angled showcase card) */
  initialMode?: "isometric" | "flat"
  /** Whether to show the presentation mode toggle switch */
  allowModeToggle?: boolean
  /** Background decoration style */
  backgroundVariant?: "ribbed" | "mesh" | "clean"
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                      Utility: cn class name merger                         */
/* -------------------------------------------------------------------------- */

function cn(...classes: (string | boolean | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ")
}

/* -------------------------------------------------------------------------- */
/*                            Theme Palettes System                           */
/* -------------------------------------------------------------------------- */

export interface ThemePalette {
  name: string
  badgeStyle: string
  badgeIconColor: string
  logoGradient: string
  activeNavUnderline: string
  primaryCtaGlow: string
  secondaryCtaBorder: string
  focusRing: string
  mobileCtaBg: string
  sonarRipple: string
  sonarBorder: string
  sonarCoreBg: string
  sonarShadow: string
  meshGlowPrimary: string
  meshGlowSecondary: string
  cluster: ClusterConfig
}

export const THEME_PALETTES: Record<HeroTheme, ThemePalette> = {
  violet: {
    name: "Royal Violet",
    badgeStyle: "border-purple-500/30 bg-purple-500/10 text-purple-300",
    badgeIconColor: "text-purple-400",
    logoGradient: "from-purple-600 via-indigo-600 to-blue-500",
    activeNavUnderline: "after:bg-purple-400",
    primaryCtaGlow: "shadow-[0_0_25px_rgba(147,51,234,0.35)] hover:border-purple-400/50 hover:bg-purple-600/20",
    secondaryCtaBorder: "border-white/15 hover:border-purple-400/40 hover:bg-white/5",
    focusRing: "focus-visible:ring-purple-400",
    mobileCtaBg: "bg-purple-600/80 hover:bg-purple-600",
    sonarRipple: "bg-blue-500/20",
    sonarBorder: "border-blue-400/30",
    sonarCoreBg: "bg-blue-600/30 hover:bg-blue-600/50",
    sonarShadow: "shadow-[0_0_30px_rgba(59,130,246,0.5)]",
    meshGlowPrimary: "from-purple-900/60 via-purple-600/30",
    meshGlowSecondary: "from-blue-600/40 via-blue-700/25",
    cluster: {
      coreColor: "#60a5fa",
      coreEmissive: "#3b82f6",
      sphereColor: "#581c87",
      clearcoat: 1.0,
      roughness: 0.16,
      sphereCount: 52,
      satelliteColor: "#ffffff",
      speed: 1.0,
      enableMouseTracking: true,
    },
  },
  emerald: {
    name: "Cyber Emerald",
    badgeStyle: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    badgeIconColor: "text-emerald-400",
    logoGradient: "from-emerald-500 via-teal-600 to-cyan-500",
    activeNavUnderline: "after:bg-emerald-400",
    primaryCtaGlow: "shadow-[0_0_25px_rgba(16,185,129,0.35)] hover:border-emerald-400/50 hover:bg-emerald-600/20",
    secondaryCtaBorder: "border-white/15 hover:border-emerald-400/40 hover:bg-white/5",
    focusRing: "focus-visible:ring-emerald-400",
    mobileCtaBg: "bg-emerald-600/80 hover:bg-emerald-600",
    sonarRipple: "bg-emerald-500/20",
    sonarBorder: "border-emerald-400/30",
    sonarCoreBg: "bg-emerald-600/30 hover:bg-emerald-600/50",
    sonarShadow: "shadow-[0_0_30px_rgba(16,185,129,0.5)]",
    meshGlowPrimary: "from-emerald-950/70 via-teal-900/40",
    meshGlowSecondary: "from-emerald-600/35 via-teal-700/25",
    cluster: {
      coreColor: "#34d399",
      coreEmissive: "#059669",
      sphereColor: "#064e3b",
      clearcoat: 1.0,
      roughness: 0.14,
      sphereCount: 52,
      satelliteColor: "#a7f3d0",
      speed: 1.1,
      enableMouseTracking: true,
    },
  },
  amber: {
    name: "Solar Amber",
    badgeStyle: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    badgeIconColor: "text-amber-400",
    logoGradient: "from-amber-500 via-orange-600 to-red-500",
    activeNavUnderline: "after:bg-amber-400",
    primaryCtaGlow: "shadow-[0_0_25px_rgba(245,158,11,0.35)] hover:border-amber-400/50 hover:bg-amber-600/20",
    secondaryCtaBorder: "border-white/15 hover:border-amber-400/40 hover:bg-white/5",
    focusRing: "focus-visible:ring-amber-400",
    mobileCtaBg: "bg-amber-600/80 hover:bg-amber-600",
    sonarRipple: "bg-amber-500/20",
    sonarBorder: "border-amber-400/30",
    sonarCoreBg: "bg-amber-600/30 hover:bg-amber-600/50",
    sonarShadow: "shadow-[0_0_30px_rgba(245,158,11,0.5)]",
    meshGlowPrimary: "from-amber-950/70 via-orange-950/40",
    meshGlowSecondary: "from-amber-600/35 via-orange-700/25",
    cluster: {
      coreColor: "#fbbf24",
      coreEmissive: "#d97706",
      sphereColor: "#78350f",
      clearcoat: 1.0,
      roughness: 0.18,
      sphereCount: 52,
      satelliteColor: "#fef3c7",
      speed: 0.9,
      enableMouseTracking: true,
    },
  },
  cyan: {
    name: "Electric Cyan",
    badgeStyle: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
    badgeIconColor: "text-cyan-400",
    logoGradient: "from-cyan-500 via-sky-600 to-blue-500",
    activeNavUnderline: "after:bg-cyan-400",
    primaryCtaGlow: "shadow-[0_0_25px_rgba(6,182,212,0.35)] hover:border-cyan-400/50 hover:bg-cyan-600/20",
    secondaryCtaBorder: "border-white/15 hover:border-cyan-400/40 hover:bg-white/5",
    focusRing: "focus-visible:ring-cyan-400",
    mobileCtaBg: "bg-cyan-600/80 hover:bg-cyan-600",
    sonarRipple: "bg-cyan-500/20",
    sonarBorder: "border-cyan-400/30",
    sonarCoreBg: "bg-cyan-600/30 hover:bg-cyan-600/50",
    sonarShadow: "shadow-[0_0_30px_rgba(6,182,212,0.5)]",
    meshGlowPrimary: "from-cyan-950/70 via-blue-950/40",
    meshGlowSecondary: "from-cyan-600/35 via-sky-700/25",
    cluster: {
      coreColor: "#38bdf8",
      coreEmissive: "#0284c7",
      sphereColor: "#082f49",
      clearcoat: 1.0,
      roughness: 0.15,
      sphereCount: 52,
      satelliteColor: "#bae6fd",
      speed: 1.0,
      enableMouseTracking: true,
    },
  },
}

/* -------------------------------------------------------------------------- */
/*                 WebGL 3D Sphere Cluster Component (Three.js)               */
/* -------------------------------------------------------------------------- */

interface SphereClusterCanvasProps {
  config?: ClusterConfig
  className?: string
}

export function SphereClusterCanvas({
  config = {},
  className,
}: SphereClusterCanvasProps) {
  const mountRef = React.useRef<HTMLDivElement>(null)
  const rendererRef = React.useRef<THREE.WebGLRenderer | null>(null)
  const animFrameRef = React.useRef<number | null>(null)

  const {
    coreColor = "#60a5fa",
    coreEmissive = "#3b82f6",
    sphereColor = "#581c87",
    clearcoat = 1.0,
    roughness = 0.16,
    sphereCount = 52,
    satelliteColor = "#ffffff",
    speed = 1.0,
    enableMouseTracking = true,
  } = config

  React.useEffect(() => {
    const container = mountRef.current
    if (!container) return

    // Scene setup
    const scene = new THREE.Scene()
    const width = container.clientWidth || 600
    const height = container.clientHeight || 500

    // Adjusted camera distance (9.2) to guarantee ZERO clipping on left edge
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)
    camera.position.set(0, 0, 9.2)

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    container.appendChild(renderer.domElement)
    rendererRef.current = renderer

    // Lights
    const ambientLight = new THREE.AmbientLight(0x2e1065, 0.9)
    scene.add(ambientLight)

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8)
    keyLight.position.set(4, 5, 5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(0xc084fc, 3.2)
    rimLight.position.set(-4, -2, -3)
    scene.add(rimLight)

    const cyanRim = new THREE.DirectionalLight(0x38bdf8, 2.0)
    cyanRim.position.set(3, -4, 2)
    scene.add(cyanRim)

    // Main Cluster Group - shifted slightly right (+0.2) to provide generous left breathing room
    const clusterGroup = new THREE.Group()
    clusterGroup.position.set(0.2, 0, 0)
    clusterGroup.scale.set(0.86, 0.86, 0.86)
    scene.add(clusterGroup)

    // Center Core Luminous Orb
    const coreGeometry = new THREE.SphereGeometry(0.95, 48, 48)
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(coreColor),
      emissive: new THREE.Color(coreEmissive),
      emissiveIntensity: 1.6,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 0.8,
      clearcoatRoughness: 0.1,
      transmission: 0.2,
      thickness: 0.5,
    })
    const coreMesh = new THREE.Mesh(coreGeometry, coreMaterial)
    clusterGroup.add(coreMesh)

    // Core point light
    const corePointLight = new THREE.PointLight(new THREE.Color(coreEmissive), 3.0, 8, 1.6)
    coreMesh.add(corePointLight)

    // Outer Clustered Spheres (Toroidal / Organic Grapes cluster)
    const sphereMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(sphereColor),
      roughness,
      metalness: 0.12,
      clearcoat,
      clearcoatRoughness: 0.1,
      reflectivity: 0.85,
    })

    const spheresList: {
      mesh: THREE.Mesh
      basePos: THREE.Vector3
      phase: number
      speedFactor: number
      currentDisp: THREE.Vector3
      targetDisp: THREE.Vector3
      currentScale: number
      targetScale: number
    }[] = []

    // Cluster distribution around center
    const goldenRatio = (1 + Math.sqrt(5)) / 2
    for (let i = 0; i < sphereCount; i++) {
      const theta = 2 * Math.PI * i / goldenRatio
      const phi = Math.acos(1 - 2 * (i + 0.5) / sphereCount)

      // Torus / ellipsoid shaping with controlled radius to stay inside bounds
      const radiusVariation = 1.25 + (Math.sin(i * 1.7) * 0.28 + 0.25)
      const x = Math.sin(phi) * Math.cos(theta) * radiusVariation * 1.25
      const y = Math.sin(phi) * Math.sin(theta) * radiusVariation * 1.05
      const z = Math.cos(phi) * radiusVariation * 0.95

      const sphereRadius = 0.22 + Math.abs(Math.sin(i * 2.3)) * 0.18
      const geometry = new THREE.SphereGeometry(sphereRadius, 32, 32)
      const mesh = new THREE.Mesh(geometry, sphereMaterial)

      const basePos = new THREE.Vector3(x, y, z)
      mesh.position.copy(basePos)
      clusterGroup.add(mesh)

      spheresList.push({
        mesh,
        basePos,
        phase: i * 0.45,
        speedFactor: 0.8 + (i % 5) * 0.1,
        currentDisp: new THREE.Vector3(0, 0, 0),
        targetDisp: new THREE.Vector3(0, 0, 0),
        currentScale: 1.0,
        targetScale: 1.0,
      })
    }

    // Orbiting Satellite Sphere 1 (White Pearl)
    const satGeometry = new THREE.SphereGeometry(0.18, 32, 32)
    const satMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(satelliteColor),
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.4,
      roughness: 0.05,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    })
    const satelliteMesh = new THREE.Mesh(satGeometry, satMaterial)
    scene.add(satelliteMesh)

    // Secondary smaller satellite
    const sat2Geometry = new THREE.SphereGeometry(0.11, 24, 24)
    const sat2Material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x93c5fd),
      emissive: new THREE.Color(0x38bdf8),
      emissiveIntensity: 0.3,
      roughness: 0.1,
      clearcoat: 0.9,
    })
    const sat2Mesh = new THREE.Mesh(sat2Geometry, sat2Material)
    scene.add(sat2Mesh)

    // Mouse Tracking state
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 }
    let isDragging = false
    let dragStartX = 0
    let dragStartY = 0
    let rotationVelocityX = 0
    let rotationVelocityY = 0

    const handlePointerMove = (e: MouseEvent) => {
      if (!enableMouseTracking) return
      const rect = container.getBoundingClientRect()
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      mouse.targetX = nx * 0.45
      mouse.targetY = ny * 0.35

      if (isDragging) {
        const deltaX = e.clientX - dragStartX
        const deltaY = e.clientY - dragStartY
        dragStartX = e.clientX
        dragStartY = e.clientY
        rotationVelocityY = deltaX * 0.005
        rotationVelocityX = deltaY * 0.005
      }
    }

    const handleMouseDown = (e: MouseEvent) => {
      isDragging = true
      dragStartX = e.clientX
      dragStartY = e.clientY
    }

    const handleMouseUp = () => {
      isDragging = false
    }

    window.addEventListener("mousemove", handlePointerMove)
    container.addEventListener("mousedown", handleMouseDown)
    window.addEventListener("mouseup", handleMouseUp)

    // Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect
        if (w > 0 && h > 0) {
          camera.aspect = w / h
          camera.updateProjectionMatrix()
          renderer.setSize(w, h)
        }
      }
    })
    resizeObserver.observe(container)

    // Animation Loop
    let clock = new THREE.Clock()

    const animate = () => {
      animFrameRef.current = requestAnimationFrame(animate)

      const elapsedTime = clock.getElapsedTime() * speed

      // Smooth mouse damping
      mouse.x += (mouse.targetX - mouse.x) * 0.05
      mouse.y += (mouse.targetY - mouse.y) * 0.05

      // Cluster gentle rotation + user drag
      clusterGroup.rotation.y += 0.0035 * speed + rotationVelocityY
      clusterGroup.rotation.x += rotationVelocityX
      rotationVelocityX *= 0.94
      rotationVelocityY *= 0.94

      // Parallax lean
      clusterGroup.position.x = 0.2 + mouse.x * 0.4
      clusterGroup.position.y = mouse.y * 0.35
      clusterGroup.rotation.z = Math.sin(elapsedTime * 0.3) * 0.03

      // Compute cursor position in cluster space for smooth magnetic particle repulsion
      const halfFovRad = THREE.MathUtils.degToRad(camera.fov / 2)
      const visibleH = camera.position.z * Math.tan(halfFovRad)
      const visibleW = visibleH * camera.aspect
      const mouseWorld = new THREE.Vector3(mouse.x * visibleW, mouse.y * visibleH, 0)
      const mouseLocal = clusterGroup.worldToLocal(mouseWorld.clone())

      const repulsionRadius = 2.2
      const repulsionForce = 0.85

      // Smooth organic breathing + interactive particle dispersion
      for (let i = 0; i < spheresList.length; i++) {
        const item = spheresList[i]
        const currentPos = item.mesh.position
        const dist = currentPos.distanceTo(mouseLocal)

        // Fluid repulsion when mouse hovers nearby
        if (dist < repulsionRadius && enableMouseTracking) {
          const u = 1 - dist / repulsionRadius
          const smoothForce = u * u * (3 - 2 * u) * repulsionForce
          const pushDir = currentPos.clone().sub(mouseLocal).normalize()
          item.targetDisp.copy(pushDir.multiplyScalar(smoothForce))
          item.targetScale = 1 + smoothForce * 0.2
        } else {
          item.targetDisp.set(0, 0, 0)
          item.targetScale = 1.0
        }

        // Elastic spring interpolation for silky curve transitions
        item.currentDisp.lerp(item.targetDisp, 0.08)
        item.currentScale = THREE.MathUtils.lerp(item.currentScale, item.targetScale, 0.1)

        const pulse = Math.sin(elapsedTime * 1.8 * item.speedFactor + item.phase) * 0.035
        item.mesh.position.set(
          (item.basePos.x + item.currentDisp.x) * (1 + pulse),
          (item.basePos.y + item.currentDisp.y) * (1 + pulse),
          (item.basePos.z + item.currentDisp.z) * (1 + pulse * 0.8)
        )
        item.mesh.scale.setScalar(item.currentScale)
      }

      // Orbiting satellite 1 (smooth elliptical 3D revolution around cluster)
      const orbit1Speed = elapsedTime * 0.85
      const orbit1RadiusX = 2.2
      const orbit1RadiusY = 1.65
      satelliteMesh.position.set(
        clusterGroup.position.x + Math.cos(orbit1Speed) * orbit1RadiusX,
        Math.sin(orbit1Speed) * orbit1RadiusY * 0.88,
        Math.sin(orbit1Speed * 1.4) * 0.95 + 0.4
      )

      // Orbiting satellite 2 (counter orbit)
      const orbit2Speed = -elapsedTime * 0.65 + 1.2
      const orbit2RadiusX = 1.9
      const orbit2RadiusY = 1.3
      sat2Mesh.position.set(
        clusterGroup.position.x + Math.sin(orbit2Speed) * orbit2RadiusX,
        Math.cos(orbit2Speed) * orbit2RadiusY,
        Math.cos(orbit2Speed * 1.2) * 0.8 - 0.2
      )

      renderer.render(scene, camera)
    }

    animate()

    // Cleanup
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
      window.removeEventListener("mousemove", handlePointerMove)
      container.removeEventListener("mousedown", handleMouseDown)
      window.removeEventListener("mouseup", handleMouseUp)
      resizeObserver.disconnect()

      // Dispose Three.js resources
      coreGeometry.dispose()
      coreMaterial.dispose()
      sphereMaterial.dispose()
      satGeometry.dispose()
      satMaterial.dispose()
      sat2Geometry.dispose()
      sat2Material.dispose()

      spheresList.forEach((item) => {
        item.mesh.geometry.dispose()
      })

      renderer.dispose()
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
    }
  }, [
    coreColor,
    coreEmissive,
    sphereColor,
    clearcoat,
    roughness,
    sphereCount,
    satelliteColor,
    speed,
    enableMouseTracking,
  ])

  return (
    <div
      ref={mountRef}
      className={cn(
        "relative w-full h-full min-h-[360px] md:min-h-[480px] lg:min-h-[560px] cursor-grab active:cursor-grabbing select-none",
        className
      )}
    />
  )
}

/* -------------------------------------------------------------------------- */
/*                Pulsing Sonar Video Play Button Subcomponent                */
/* -------------------------------------------------------------------------- */

interface SonarPlayButtonProps {
  palette: ThemePalette
  onClick?: () => void
  label?: string
  className?: string
}

export function SonarPlayButton({
  palette,
  onClick,
  label = "Watch preview",
  className,
}: SonarPlayButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "group relative flex items-center justify-center p-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 rounded-full",
        palette.focusRing,
        className
      )}
    >
      {/* Outer pulsing ripple sonar ring 1 */}
      <span
        className={cn(
          "absolute inset-0 rounded-full animate-ping opacity-60 pointer-events-none",
          palette.sonarRipple
        )}
      />

      {/* Ripple ring 2 */}
      <span
        className={cn(
          "absolute -inset-2 rounded-full border opacity-70 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none",
          palette.sonarBorder
        )}
      />

      {/* Core Play Button Disc */}
      <span
        className={cn(
          "relative flex h-14 w-14 items-center justify-center rounded-full backdrop-blur-md border border-white/20 text-white group-active:scale-95 transition-colors duration-200",
          palette.sonarCoreBg,
          palette.sonarShadow
        )}
      >
        <Play className="h-5 w-5 fill-white text-white ml-0.5" />
      </span>
    </button>
  )
}

/* -------------------------------------------------------------------------- */
/*                        Video Modal Preview Dialog                          */
/* -------------------------------------------------------------------------- */

interface VideoModalProps {
  isOpen: boolean
  onClose: () => void
  videoUrl?: string
  palette: ThemePalette
}

function VideoModal({ isOpen, onClose, videoUrl, palette }: VideoModalProps) {
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown)
      document.body.style.overflow = "hidden"
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
      document.body.style.overflow = "unset"
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        className="fixed inset-0"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-4xl overflow-hidden rounded-2xl border border-white/20 bg-slate-950 p-2 sm:p-4 shadow-2xl">
        <div className="flex items-center justify-between pb-3 px-2">
          <h3
            id="video-modal-title"
            className="text-sm font-semibold tracking-wide text-white flex items-center gap-2"
          >
            <Sparkles className={cn("h-4 w-4", palette.badgeIconColor)} />
            Class Experience Preview
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-900 flex items-center justify-center">
          {videoUrl ? (
            <iframe
              src={videoUrl}
              title="Class Preview"
              className="w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center p-8 space-y-4">
              <div
                className={cn(
                  "h-16 w-16 rounded-full border flex items-center justify-center shadow-lg",
                  palette.sonarCoreBg,
                  palette.sonarBorder,
                  palette.sonarShadow
                )}
              >
                <Play className="h-8 w-8 fill-white text-white ml-1" />
              </div>
              <div className="max-w-md">
                <p className="text-base font-medium text-white">Interactive Video Modal</p>
                <p className="text-xs text-slate-400 mt-1">
                  Connect any YouTube, Vimeo, or HTML5 MP4 video stream via the <code className="text-white/80 bg-white/10 px-1 py-0.5 rounded">videoTrigger.videoUrl</code> prop.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                       Main Interactive 3D Hero Header                      */
/* -------------------------------------------------------------------------- */

export function Hero3DHeader({
  theme = "violet",
  brand = { name: "Eduvibe", href: TWENTY_FIRST_REFERRAL_URL },
  navItems = [
    { label: "Student", href: "#student" },
    { label: "Resource", href: "#resource" },
    { label: "About Us", href: "#about" },
    { label: "Contact", href: "#contact" },
  ],
  navCta = { label: "Get Started", href: TWENTY_FIRST_REFERRAL_URL },
  badge = { text: "Next Generation Learning Experience", href: TWENTY_FIRST_REFERRAL_URL },
  title = "Unlock growth with every class",
  subtitle = "Every class doesn't just teach—you grow sharper, more confident, and ready for what's next.",
  primaryCta = { label: "Get Started", href: TWENTY_FIRST_REFERRAL_URL },
  secondaryCta = { label: "Join Us", href: TWENTY_FIRST_REFERRAL_URL },
  videoTrigger,
  clusterConfig,
  initialMode = "flat", // Default to flat view per user instruction
  allowModeToggle = true,
  backgroundVariant = "ribbed",
  className,
}: Hero3DProps) {
  const [mode, setMode] = React.useState<"isometric" | "flat">(initialMode)
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false)
  const [isVideoModalOpen, setIsVideoModalOpen] = React.useState(false)

  // Resolve active theme palette
  const activePalette = THEME_PALETTES[theme] || THEME_PALETTES.violet
  const effectiveClusterConfig = {
    ...activePalette.cluster,
    ...clusterConfig,
  }

  // Interactive 3D Card Tilt state
  const [tilt, setTilt] = React.useState({ x: 0, y: 0 })
  const cardRef = React.useRef<HTMLDivElement>(null)

  const handleCardMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (mode !== "isometric" || !cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const tiltX = (y - centerY) / centerY * -6
    const tiltY = (x - centerX) / centerX * 7
    setTilt({ x: tiltX, y: tiltY })
  }

  const handleCardMouseLeave = () => {
    setTilt({ x: 0, y: 0 })
  }

  const handleOpenVideo = () => {
    if (videoTrigger?.onPlay) {
      videoTrigger.onPlay()
    } else {
      setIsVideoModalOpen(true)
    }
  }

  return (
    <div
      className={cn(
        "relative w-full overflow-hidden text-slate-100",
        backgroundVariant === "ribbed" && "bg-slate-950",
        className
      )}
    >
      {/* Background Ribbed Slats (Luxury slatted stage backdrop) */}
      {backgroundVariant === "ribbed" && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          <div
            className="absolute -inset-[50%] opacity-75"
            style={{
              transform: "rotate(-18deg) skewX(-4deg)",
              backgroundImage:
                "repeating-linear-gradient(0deg, #05050d 0px, #05050d 58px, #181028 59px, #2a1548 60px, #05050d 61px)",
            }}
          />

          <div
            className="absolute top-1/3 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-purple-500/40 to-transparent blur-[0.5px]"
            style={{ transform: "rotate(-18deg)" }}
          />
          <div
            className="absolute bottom-1/4 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/30 to-transparent blur-[0.5px]"
            style={{ transform: "rotate(-18deg)" }}
          />

          <div className="absolute inset-0 bg-radial-[circle_at_center,transparent_30%,#02040a_100%] opacity-90" />
        </div>
      )}

      {/* Mode switcher pill (Default Flat Screen View, switchable to 3D Showcase View) */}
      {allowModeToggle && (
        <aside
          aria-label="Display View Controls"
          className="relative z-30 mx-auto flex max-w-7xl justify-end px-4 pt-4 sm:px-6 lg:px-8"
        >
          <div className="flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/80 p-1 backdrop-blur-md shadow-lg text-xs">
            <button
              type="button"
              onClick={() => setMode("flat")}
              className={cn(
                "rounded-full px-3.5 py-1.5 font-medium transition-colors",
                mode === "flat"
                  ? "bg-white/20 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              )}
            >
              Flat Screen View
            </button>
            <button
              type="button"
              onClick={() => setMode("isometric")}
              className={cn(
                "rounded-full px-3.5 py-1.5 font-medium transition-colors",
                mode === "isometric"
                  ? "bg-white/20 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              )}
            >
              3D Showcase View
            </button>
          </div>
        </aside>
      )}

      {/* Hero Display Stage Container */}
      <section
        aria-label="Hero Section"
        className={cn(
          "relative z-10 mx-auto flex items-center justify-center transition-transform duration-300",
          mode === "isometric"
            ? "max-w-7xl px-4 py-8 sm:py-16 md:py-24 perspective-[1600px]"
            : "w-full px-4 py-4 md:py-8"
        )}
      >
        {/* Floating Beveled Glass Display Screen */}
        <div
          ref={cardRef}
          onMouseMove={handleCardMouseMove}
          onMouseLeave={handleCardMouseLeave}
          style={
            mode === "isometric"
              ? {
                  transform: `rotateX(${11 + tilt.x}deg) rotateY(${-7 + tilt.y}deg) rotateZ(2.5deg)`,
                  transformStyle: "preserve-3d",
                  transition: "transform 0.15s ease-out",
                }
              : undefined
          }
          className={cn(
            "relative w-full overflow-hidden rounded-2xl md:rounded-3xl border border-white/20 bg-[#08071a] shadow-2xl backdrop-blur-2xl transition-transform",
            mode === "isometric"
              ? "max-w-6xl shadow-[0_35px_80px_-15px_rgba(0,0,0,0.9),0_0_100px_-20px_rgba(147,51,234,0.35)]"
              : "max-w-7xl shadow-[0_20px_50px_rgba(0,0,0,0.7)]"
          )}
        >
          {/* Beveled Rim Highlight Reflection along the top and right edge */}
          <div
            className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/80 to-transparent z-30 pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute top-0 right-0 bottom-0 w-[1.5px] bg-gradient-to-b from-white/70 via-white/20 to-transparent z-30 pointer-events-none"
            aria-hidden="true"
          />

          {/* Internal Mesh Background Glow (Color adapts dynamically based on theme preset) */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {/* Primary radial glow blob (Left / Center) */}
            <div
              className={cn(
                "absolute -bottom-20 -left-20 rounded-full bg-gradient-to-tr to-transparent blur-[90px] transition-colors duration-500",
                activePalette.meshGlowPrimary
              )}
              style={{ width: "min(520px, 90vw)", height: "min(520px, 90vw)" }}
            />
            {/* Secondary vibrant glow behind 3D sphere cluster (Right) */}
            <div
              className={cn(
                "absolute top-10 right-0 rounded-full bg-gradient-to-bl to-transparent blur-[100px] transition-colors duration-500",
                activePalette.meshGlowSecondary
              )}
              style={{ width: "min(600px, 90vw)", height: "min(600px, 90vw)" }}
            />
            {/* Ambient center subtle light */}
            <div
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-900/40 blur-[110px]"
              style={{ width: "min(700px, 90vw)", height: "min(400px, 60vh)" }}
            />
          </div>

          {/* Navigation Bar */}
          <header className="relative z-20 flex items-center justify-between px-6 py-5 sm:px-10 border-b border-white/[0.07]">
            {/* Brand Logo with theme-reactive gradient */}
            <a
              href={brand.href || "#"}
              target={isExternalHref(brand.href) ? "_blank" : undefined}
              rel={isExternalHref(brand.href) ? "noopener noreferrer" : undefined}
              className="flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-lg"
            >
              {brand.logo || (
                <div
                  className={cn(
                    "h-8 w-8 rounded-xl bg-gradient-to-tr p-[1px] shadow-sm transition-colors duration-300",
                    activePalette.logoGradient
                  )}
                >
                  <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-slate-950 text-white font-bold text-sm">
                    E
                  </div>
                </div>
              )}
              <span className="font-semibold text-xl tracking-tight text-white group-hover:opacity-90 transition-opacity">
                {brand.name}
              </span>
            </a>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={cn(
                    "transition-colors hover:text-white py-1 relative",
                    item.active
                      ? cn("text-white font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px]", activePalette.activeNavUnderline)
                      : "text-slate-300/90"
                  )}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* Desktop Right CTA */}
            <div className="hidden md:flex items-center gap-4">
              {navCta && (
                navCta.href ? (
                  <a
                    href={navCta.href}
                    target={isExternalHref(navCta.href) ? "_blank" : undefined}
                    rel={isExternalHref(navCta.href) ? "noopener noreferrer" : undefined}
                    onClick={navCta.onClick}
                    className={cn(
                      "rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-semibold tracking-wide text-white backdrop-blur-md transition-colors hover:bg-white/20 hover:border-white/40 active:scale-95 shadow-sm inline-flex items-center justify-center",
                      activePalette.focusRing
                    )}
                  >
                    {navCta.label}
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={navCta.onClick}
                    className={cn(
                      "rounded-full border border-white/20 bg-white/10 px-5 py-2 text-xs font-semibold tracking-wide text-white backdrop-blur-md transition-colors hover:bg-white/20 hover:border-white/40 active:scale-95 shadow-sm",
                      activePalette.focusRing
                    )}
                  >
                    {navCta.label}
                  </button>
                )
              )}
            </div>

            {/* Mobile Menu Toggle Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              className="md:hidden rounded-lg p-2 text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </header>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <nav
              aria-label="Mobile Navigation"
              className="md:hidden relative z-20 border-b border-white/10 bg-slate-950/95 px-6 py-4 backdrop-blur-xl animate-in slide-in-from-top-2 duration-200"
            >
              <div className="flex flex-col space-y-3">
                {navItems.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="text-sm font-medium text-slate-300 hover:text-white py-1.5 transition-colors"
                  >
                    {item.label}
                  </a>
                ))}
                {navCta && (
                  navCta.href ? (
                    <a
                      href={navCta.href}
                      target={isExternalHref(navCta.href) ? "_blank" : undefined}
                      rel={isExternalHref(navCta.href) ? "noopener noreferrer" : undefined}
                      onClick={() => {
                        setMobileMenuOpen(false)
                        navCta.onClick?.()
                      }}
                      className={cn(
                        "w-full mt-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-white transition-colors text-center inline-block",
                        activePalette.mobileCtaBg
                      )}
                    >
                      {navCta.label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false)
                        navCta.onClick?.()
                      }}
                      className={cn(
                        "w-full mt-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold text-white transition-colors",
                        activePalette.mobileCtaBg
                      )}
                    >
                      {navCta.label}
                    </button>
                  )
                )}
              </div>
            </nav>
          )}

          {/* Main Hero Grid Content */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center gap-8 px-6 py-10 sm:px-10 sm:py-16 md:py-20 lg:py-24">
            {/* Left Column: Typography & CTAs */}
            <div className="lg:col-span-6 flex flex-col items-start space-y-6 text-left">
              {badge && (
                <a
                  href={badge.href || TWENTY_FIRST_REFERRAL_URL}
                  target={isExternalHref(badge.href) ? "_blank" : undefined}
                  rel={isExternalHref(badge.href) ? "noopener noreferrer" : undefined}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-medium backdrop-blur-md transition-colors duration-300 hover:brightness-110",
                    activePalette.badgeStyle
                  )}
                >
                  {badge.icon || <Sparkles className={cn("h-3.5 w-3.5", activePalette.badgeIconColor)} />}
                  <span>{badge.text}</span>
                </a>
              )}

              {/* Headline */}
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.12]">
                {title}
              </h1>

              {/* Subheading */}
              <p className="max-w-xl text-base sm:text-lg text-slate-300/85 leading-relaxed font-normal">
                {subtitle}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-2 w-full sm:w-auto">
                {primaryCta && (
                  primaryCta.href ? (
                    <a
                      href={primaryCta.href}
                      target={isExternalHref(primaryCta.href) ? "_blank" : undefined}
                      rel={isExternalHref(primaryCta.href) ? "noopener noreferrer" : undefined}
                      onClick={primaryCta.onClick}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors active:scale-95",
                        activePalette.primaryCtaGlow
                      )}
                    >
                      <span>{primaryCta.label}</span>
                      {primaryCta.icon || <ChevronRight className="h-4 w-4" />}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={primaryCta.onClick}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-7 py-3 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors active:scale-95",
                        activePalette.primaryCtaGlow
                      )}
                    >
                      <span>{primaryCta.label}</span>
                      {primaryCta.icon || <ChevronRight className="h-4 w-4" />}
                    </button>
                  )
                )}

                {secondaryCta && (
                  secondaryCta.href ? (
                    <a
                      href={secondaryCta.href}
                      target={isExternalHref(secondaryCta.href) ? "_blank" : undefined}
                      rel={isExternalHref(secondaryCta.href) ? "noopener noreferrer" : undefined}
                      onClick={secondaryCta.onClick}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-full border bg-transparent px-7 py-3 text-sm font-semibold text-slate-200 backdrop-blur-sm transition-colors hover:text-white active:scale-95",
                        activePalette.secondaryCtaBorder
                      )}
                    >
                      <span>{secondaryCta.label}</span>
                      {secondaryCta.icon}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={secondaryCta.onClick}
                      className={cn(
                        "flex items-center justify-center gap-2 rounded-full border bg-transparent px-7 py-3 text-sm font-semibold text-slate-200 backdrop-blur-sm transition-colors hover:text-white active:scale-95",
                        activePalette.secondaryCtaBorder
                      )}
                    >
                      <span>{secondaryCta.label}</span>
                      {secondaryCta.icon}
                    </button>
                  )
                )}
              </div>

              {/* Social Proof / Stats Strip */}
              <div className="pt-4 flex items-center gap-4 text-xs text-slate-400">
                <div className="flex -space-x-2">
                  <div className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900 bg-white/10 border border-white/20 flex items-center justify-center text-[10px] text-white font-medium">
                    JS
                  </div>
                  <div className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900 bg-white/10 border border-white/20 flex items-center justify-center text-[10px] text-white font-medium">
                    AL
                  </div>
                  <div className="inline-block h-7 w-7 rounded-full ring-2 ring-slate-900 bg-white/10 border border-white/20 flex items-center justify-center text-[10px] text-white font-medium">
                    MK
                  </div>
                </div>
                <span>Joined by <strong>40,000+</strong> students globally</span>
              </div>
            </div>

            {/* Right Column: 3D Sphere Cluster + Sonar Play Trigger */}
            <div className="lg:col-span-6 relative flex items-center justify-center min-h-[360px] sm:min-h-[440px] md:min-h-[520px]">
              {/* Three.js Canvas - Zero clipping guaranteed */}
              <div className="relative w-full h-full flex items-center justify-center">
                <SphereClusterCanvas config={effectiveClusterConfig} />
              </div>

              {/* Bottom Right Pulsing Sonar Play Button */}
              <div className="absolute bottom-2 right-2 sm:bottom-4 sm:right-4 z-20">
                <SonarPlayButton
                  palette={activePalette}
                  onClick={handleOpenVideo}
                  label={videoTrigger?.label || "Watch preview demo"}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Video Modal Preview */}
      <VideoModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        videoUrl={videoTrigger?.videoUrl}
        palette={activePalette}
      />
    </div>
  )
}

export default Hero3DHeader
