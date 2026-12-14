"use client"

import { useEffect, useId, useRef, useState } from "react"

type Palette = "ironbow" | "rainbow" | "white-hot"

// Transfer tables for feComponentTransfer: luminance in, false colour out.
const PALETTES: Record<Palette, { r: string; g: string; b: string }> = {
  ironbow: { r: "0.02 0.30 0.62 0.86 0.98 1 1", g: "0 0 0.06 0.30 0.62 0.86 1", b: "0.10 0.45 0.52 0.25 0.05 0.25 0.85" },
  rainbow: { r: "0.05 0 0 0.2 0.95 1 1", g: "0 0.15 0.65 0.9 0.85 0.35 0.95", b: "0.35 0.9 0.85 0.2 0 0 0.9" },
  "white-hot": { r: "0 0.12 0.35 0.62 0.86 1", g: "0 0.12 0.35 0.62 0.86 1", b: "0 0.14 0.38 0.64 0.87 1" },
}

export interface ThermalLensProps {
  src: string
  alt: string
  /** Lens diameter in CSS pixels. */
  lensSize?: number
  palette?: Palette
  /** Temperature range the readout maps brightness onto. */
  range?: [number, number]
  unit?: "C" | "F"
  /** Show the whole image in thermal instead of only inside the lens. */
  fullFrame?: boolean
  className?: string
}

/**
 * Hover any image to look at it through a thermal camera.
 * The lens renders a false-colour heat map with a live temperature readout.
 */
export function ThermalLens({
  src,
  alt,
  lensSize = 200,
  palette = "ironbow",
  range = [16, 41],
  unit = "C",
  fullFrame = false,
  className = "",
}: ThermalLensProps) {
  const id = useId().replace(/:/g, "")
  const wrapRef = useRef<HTMLDivElement>(null)
  const heatRef = useRef<HTMLImageElement>(null)
  const lensRef = useRef<HTMLDivElement>(null)
  const readRef = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(false)
  const pal = PALETTES[palette]
  const [lo, hi] = range

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const pos = { x: 0, y: 0, tx: 0, ty: 0 }
    let raf = 0
    let sampler: { data: Uint8ClampedArray; w: number; h: number } | null = null
    let smoothTemp = lo

    // Downsample the image once so the readout can sample brightness cheaply.
    // Images from hosts without CORS headers can't be read; the readout then stays hidden.
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      try {
        const c = document.createElement("canvas")
        c.width = 96
        c.height = Math.max(1, Math.round((96 * img.naturalHeight) / img.naturalWidth))
        const cx = c.getContext("2d", { willReadFrequently: true })!
        cx.filter = "blur(1px)"
        cx.drawImage(img, 0, 0, c.width, c.height)
        sampler = { data: cx.getImageData(0, 0, c.width, c.height).data, w: c.width, h: c.height }
      } catch {
        sampler = null
      }
    }
    img.src = src

    const sample = (x: number, y: number, w: number, h: number) => {
      if (!sampler) return null
      // Map the point back through object-cover cropping to image coordinates.
      const ir = sampler.w / sampler.h
      const br = w / h
      let sx: number, sy: number
      if (ir > br) {
        const scale = h / sampler.h
        sx = (x + (sampler.w * scale - w) / 2) / scale
        sy = y / scale
      } else {
        const scale = w / sampler.w
        sx = x / scale
        sy = (y + (sampler.h * scale - h) / 2) / scale
      }
      const ix = Math.max(0, Math.min(sampler.w - 1, Math.round(sx)))
      const iy = Math.max(0, Math.min(sampler.h - 1, Math.round(sy)))
      const i = (iy * sampler.w + ix) * 4
      const lum = (0.2126 * sampler.data[i] + 0.7152 * sampler.data[i + 1] + 0.0722 * sampler.data[i + 2]) / 255
      return lo + lum * (hi - lo)
    }

    const frame = () => {
      const k = reduce ? 1 : 0.22
      pos.x += (pos.tx - pos.x) * k
      pos.y += (pos.ty - pos.y) * k
      const rect = wrap.getBoundingClientRect()
      const r = lensSize / 2
      if (heatRef.current && !fullFrame) heatRef.current.style.clipPath = `circle(${r}px at ${pos.x}px ${pos.y}px)`
      if (lensRef.current) lensRef.current.style.transform = `translate(${pos.x - r}px, ${pos.y - r}px)`
      const t = sample(pos.x, pos.y, rect.width, rect.height)
      if (readRef.current) {
        if (t == null) readRef.current.style.display = "none"
        else {
          smoothTemp += (t - smoothTemp) * 0.15
          const shown = unit === "F" ? smoothTemp * 1.8 + 32 : smoothTemp
          readRef.current.style.display = ""
          readRef.current.textContent = `${shown.toFixed(1)}°${unit}`
        }
      }
      if (Math.abs(pos.tx - pos.x) + Math.abs(pos.ty - pos.y) > 0.3 || t != null) raf = requestAnimationFrame(frame)
      else raf = 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const move = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect()
      pos.tx = e.clientX - rect.left
      pos.ty = e.clientY - rect.top
      kick()
    }
    const enter = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect()
      pos.x = pos.tx = e.clientX - rect.left
      pos.y = pos.ty = e.clientY - rect.top
      setActive(true)
      kick()
    }
    const leave = () => {
      setActive(false)
      cancelAnimationFrame(raf)
      raf = 0
    }
    const key = (e: KeyboardEvent) => {
      const rect = wrap.getBoundingClientRect()
      const by = e.shiftKey ? 60 : 16
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return
      e.preventDefault()
      if (pos.tx === 0 && pos.ty === 0) {
        pos.x = pos.tx = rect.width / 2
        pos.y = pos.ty = rect.height / 2
      }
      if (e.key === "ArrowLeft") pos.tx -= by
      if (e.key === "ArrowRight") pos.tx += by
      if (e.key === "ArrowUp") pos.ty -= by
      if (e.key === "ArrowDown") pos.ty += by
      pos.tx = Math.max(0, Math.min(rect.width, pos.tx))
      pos.ty = Math.max(0, Math.min(rect.height, pos.ty))
      setActive(true)
      kick()
    }
    const blur = () => leave()

    wrap.addEventListener("pointermove", move)
    wrap.addEventListener("pointerenter", enter)
    wrap.addEventListener("pointerdown", enter)
    wrap.addEventListener("pointerleave", leave)
    wrap.addEventListener("keydown", key)
    wrap.addEventListener("blur", blur)
    return () => {
      cancelAnimationFrame(raf)
      wrap.removeEventListener("pointermove", move)
      wrap.removeEventListener("pointerenter", enter)
      wrap.removeEventListener("pointerdown", enter)
      wrap.removeEventListener("pointerleave", leave)
      wrap.removeEventListener("keydown", key)
      wrap.removeEventListener("blur", blur)
    }
  }, [src, lensSize, lo, hi, unit, fullFrame])

  const r = lensSize / 2
  return (
    <div
      ref={wrapRef}
      tabIndex={0}
      aria-label={`${alt}. Thermal view: hover or use the arrow keys to move the lens.`}
      className={`relative isolate cursor-none touch-none select-none overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-ring ${className}`}
    >
      <svg aria-hidden className="absolute h-0 w-0">
        <filter id={`thermal-${id}`} colorInterpolationFilters="sRGB">
          {/* Collapse to luminance, lift contrast, then map onto the palette. */}
          <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0" />
          <feComponentTransfer>
            <feFuncR type="gamma" amplitude="1.15" exponent="1.25" offset="-0.04" />
            <feFuncG type="gamma" amplitude="1.15" exponent="1.25" offset="-0.04" />
            <feFuncB type="gamma" amplitude="1.15" exponent="1.25" offset="-0.04" />
          </feComponentTransfer>
          <feGaussianBlur stdDeviation="1.4" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues={pal.r} />
            <feFuncG type="table" tableValues={pal.g} />
            <feFuncB type="table" tableValues={pal.b} />
          </feComponentTransfer>
        </filter>
      </svg>

      <img src={src} alt={alt} draggable={false} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      <img
        ref={heatRef}
        src={src}
        alt=""
        aria-hidden
        draggable={false}
        style={{ filter: `url(#thermal-${id})`, clipPath: fullFrame ? undefined : "circle(0px at -100px -100px)" }}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${active || fullFrame ? "opacity-100" : "opacity-0"}`}
      />

      <div
        ref={lensRef}
        aria-hidden
        style={{ width: lensSize, height: lensSize }}
        className={`pointer-events-none absolute left-0 top-0 transition-opacity duration-200 ${active ? "opacity-100" : "opacity-0"}`}
      >
        <div className="absolute inset-0 rounded-full border border-white/70 shadow-[0_0_0_1px_rgba(0,0,0,0.35),0_10px_40px_rgba(0,0,0,0.45)]" />
        {/* Sensor scanlines and a faint vignette sell the camera. */}
        <div className="absolute inset-0 rounded-full bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.16)_0px,rgba(0,0,0,0.16)_1px,transparent_1px,transparent_3px)] mix-blend-multiply" />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(closest-side,transparent_70%,rgba(0,0,0,0.35))]" />
        <div className="absolute left-1/2 top-1/2 h-px w-5 -translate-x-1/2 bg-white/90" />
        <div className="absolute left-1/2 top-1/2 h-5 w-px -translate-y-1/2 bg-white/90" />
        <span
          ref={readRef}
          className="absolute left-1/2 -translate-x-1/2 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-white"
          style={{ top: r + 14 }}
        />
        <span className="absolute left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.2em] text-white/85" style={{ top: 14 }}>
          IR · {palette}
        </span>
      </div>
    </div>
  )
}

export default ThermalLens
