"use client"

import * as React from "react"

export interface MixtapeTrack {
  title: string
  artist: string
  time: string
}

export interface MixtapeHeroProps {
  /** URL of the background clip. It is NOT autoplayed — scroll scrubs it frame by frame. Host your own for the real look. */
  videoSrc?: string
  eyebrow?: string
  title?: string
  /** Handwritten script line under the title. */
  script?: string
  lead?: string
  primaryLabel?: string
  secondaryLabel?: string
  hint?: string
  /** Accent colour (buttons, script, hovers). */
  accent?: string
  tracklistTitle?: string
  tracklistMeta?: string
  tracks?: MixtapeTrack[]
  /** Height of the pinned scrub zone, in viewport heights. Larger = slower scrub. */
  rewindVh?: number
}

const DEFAULT_TRACKS: MixtapeTrack[] = [
  { title: "Rewind", artist: "The Analog Kids", time: "3:42" },
  { title: "Tape Hiss", artist: "Ferric Oxide", time: "4:18" },
  { title: "Side B Never Ends", artist: "Cassette Club", time: "5:03" },
  { title: "Dolby Dreams", artist: "Nightspool", time: "3:29" },
  { title: "Chrome Position", artist: "Ferric Oxide", time: "4:51" },
  { title: "Pencil & Reel", artist: "Old School I.T.", time: "2:57" },
  { title: "Fade to Black", artist: "The Analog Kids", time: "6:14" },
]

const SAMPLE_VIDEO =
  "https://cdn.21st.dev/assets/mirror/78/78feb42a8fc76315310e4085c3415c69625e3dc0762d099b4593cf8b4c99ef36.mp4"

const BG = "#0a0a0a"
const INK = "#f4f1ea"
const MUTED = "#8a867d"
const HEAD_FONT = "'Bebas Neue','Oswald',Impact,sans-serif"
const SCRIPT_FONT = "'Dancing Script','Brush Script MT',cursive"

export default function MixtapeHero({
  videoSrc = SAMPLE_VIDEO,
  eyebrow = "Old School Sound · Est. 1987",
  title = "Mixtape",
  script = "rewind to your youth",
  lead = "Warm analog sound, the hiss of the reel and a Side B nobody ever skipped. Scroll to wind the tape back into the cassette.",
  primaryLabel = "Play Side A",
  secondaryLabel = "Tracklist",
  hint = "scroll to move the tape",
  accent = "#F78C2B",
  tracklistTitle = "Side A",
  tracklistMeta = "7 tracks · 32:14 · TDK-90 tape",
  tracks = DEFAULT_TRACKS,
  rewindVh = 260,
}: MixtapeHeroProps) {
  const rewindRef = React.useRef<HTMLDivElement | null>(null)
  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const hintRef = React.useRef<HTMLDivElement | null>(null)
  const dotRef = React.useRef<HTMLSpanElement | null>(null)

  const [hoverPrimary, setHoverPrimary] = React.useState(false)
  const [hoverGhost, setHoverGhost] = React.useState(false)
  const [hoverTrack, setHoverTrack] = React.useState<number | null>(null)

  // load display + script fonts without a CSS @import (safer for sandboxes)
  React.useEffect(() => {
    const href =
      "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Dancing+Script:wght@600;700&display=swap"
    if (typeof document === "undefined") return
    if (document.querySelector(`link[data-mixtape-font]`)) return
    const link = document.createElement("link")
    link.rel = "stylesheet"
    link.href = href
    link.setAttribute("data-mixtape-font", "true")
    document.head.appendChild(link)
  }, [])

  // scroll-scrub: the video never autoplays — scroll drives currentTime
  React.useEffect(() => {
    const rewind = rewindRef.current
    const vid = videoRef.current
    if (!rewind || !vid) return

    let dur = 0
    let target = 0
    let cur = 0
    let raf = 0

    vid.pause()
    const onMeta = () => {
      dur = vid.duration || 0
    }
    vid.addEventListener("loadedmetadata", onMeta)
    if (vid.readyState >= 1) dur = vid.duration || 0

    const onScroll = () => {
      const rect = rewind.getBoundingClientRect()
      const total = rewind.offsetHeight - window.innerHeight
      let p = total > 0 ? -rect.top / total : 0
      p = Math.max(0, Math.min(1, p))
      const wind = Math.min(1, p / 0.88)
      if (dur) target = wind * (dur - 0.05)
      if (hintRef.current) hintRef.current.style.opacity = wind > 0.03 ? "0" : "1"
    }

    const tick = () => {
      if (dur) {
        cur += (target - cur) * 0.18
        if (Math.abs(target - cur) < 0.004) cur = target
        if (vid.readyState >= 2) {
          try {
            vid.currentTime = cur
          } catch {}
        }
      }
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    onScroll()
    raf = requestAnimationFrame(tick)

    // hint dot animation via Web Animations API (no CSS keyframes needed)
    let anim: Animation | undefined
    if (dotRef.current && "animate" in dotRef.current) {
      anim = dotRef.current.animate(
        [
          { opacity: 0, transform: "translateY(-10px)" },
          { opacity: 1, offset: 0.4 },
          { opacity: 0, transform: "translateY(12px)" },
        ],
        { duration: 1600, iterations: Infinity }
      )
    }

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      vid.removeEventListener("loadedmetadata", onMeta)
      if (anim) anim.cancel()
    }
  }, [videoSrc])

  const btnBase: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    gap: 12,
    cursor: "pointer",
    fontFamily: HEAD_FONT,
    fontSize: 20,
    letterSpacing: ".1em",
    textTransform: "uppercase",
    padding: "15px 34px",
    borderRadius: 16,
    transition: "transform .2s ease, box-shadow .2s ease, border-color .2s, color .2s",
  }

  return (
    <div style={{ background: BG, color: INK, fontFamily: HEAD_FONT, letterSpacing: ".02em" }}>
      {/* pinned scrub zone */}
      <div ref={rewindRef} style={{ position: "relative", height: `${rewindVh}vh` }}>
        <section
          style={{
            position: "sticky",
            top: 0,
            height: "100vh",
            display: "flex",
            alignItems: "center",
            padding: "0 6vw",
            overflow: "hidden",
          }}
        >
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            playsInline
            preload="auto"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 0,
            }}
          />
          {/* scrim for text legibility */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 1,
              pointerEvents: "none",
              background:
                "linear-gradient(90deg, rgba(10,10,10,.94) 0%, rgba(10,10,10,.8) 30%, rgba(10,10,10,.35) 62%, rgba(10,10,10,.6) 100%), linear-gradient(0deg, rgba(10,10,10,.85) 0%, rgba(10,10,10,0) 42%)",
            }}
          />

          <div style={{ position: "relative", zIndex: 2, maxWidth: 600 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                fontSize: 13,
                letterSpacing: ".42em",
                textTransform: "uppercase",
                color: MUTED,
                marginBottom: 26,
              }}
            >
              <span style={{ width: 42, height: 1, background: MUTED }} />
              {eyebrow}
            </div>

            <h1
              style={{
                fontFamily: HEAD_FONT,
                fontWeight: 400,
                lineHeight: 0.8,
                letterSpacing: ".01em",
                fontSize: "clamp(70px,11vw,168px)",
                margin: 0,
              }}
            >
              {title}
              <span
                style={{
                  display: "block",
                  fontFamily: SCRIPT_FONT,
                  fontSize: ".36em",
                  lineHeight: 1,
                  color: accent,
                  marginTop: 4,
                  textTransform: "none",
                  letterSpacing: 0,
                }}
              >
                {script}
              </span>
            </h1>

            <p
              style={{
                margin: "26px 0 40px",
                fontSize: 21,
                lineHeight: 1.12,
                letterSpacing: ".03em",
                color: "#cbc7bd",
                maxWidth: 450,
              }}
            >
              {lead}
            </p>

            <div style={{ display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
              <button
                onMouseEnter={() => setHoverPrimary(true)}
                onMouseLeave={() => setHoverPrimary(false)}
                style={{
                  ...btnBase,
                  background: accent,
                  color: "#0a0a0a",
                  border: "none",
                  transform: hoverPrimary ? "translateY(-2px)" : "none",
                  boxShadow: hoverPrimary ? "0 12px 32px rgba(247,140,43,.32)" : "none",
                }}
              >
                <span
                  style={{
                    width: 0,
                    height: 0,
                    borderStyle: "solid",
                    borderWidth: "6px 0 6px 10px",
                    borderColor: "transparent transparent transparent #0a0a0a",
                  }}
                />
                {primaryLabel}
              </button>

              <button
                onMouseEnter={() => setHoverGhost(true)}
                onMouseLeave={() => setHoverGhost(false)}
                style={{
                  ...btnBase,
                  background: "none",
                  color: hoverGhost ? accent : INK,
                  border: `1px solid ${hoverGhost ? accent : "#3a3833"}`,
                }}
              >
                {secondaryLabel}
              </button>
            </div>
          </div>

          <div
            ref={hintRef}
            style={{
              position: "absolute",
              left: "6vw",
              bottom: 34,
              zIndex: 2,
              fontSize: 11,
              letterSpacing: ".34em",
              textTransform: "uppercase",
              color: MUTED,
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              gap: 10,
              transition: "opacity .3s ease",
            }}
          >
            <span>{hint}</span>
            <span
              ref={dotRef}
              style={{
                width: 1,
                height: 34,
                background: `linear-gradient(${MUTED}, transparent)`,
              }}
            />
          </div>
        </section>
      </div>

      {/* handoff: tracklist */}
      <section
        style={{
          position: "relative",
          zIndex: 5,
          minHeight: "100vh",
          background: BG,
          borderTop: "1px solid #232220",
          padding: "110px 6vw 140px",
        }}
      >
        <h2
          style={{
            fontFamily: HEAD_FONT,
            fontSize: "clamp(44px,6vw,84px)",
            lineHeight: 0.85,
            letterSpacing: ".02em",
            margin: "0 0 8px",
          }}
        >
          {tracklistTitle}
        </h2>
        <div
          style={{
            color: MUTED,
            letterSpacing: ".24em",
            fontSize: 12,
            textTransform: "uppercase",
            marginBottom: 50,
          }}
        >
          {tracklistMeta}
        </div>

        {tracks.map((t, i) => {
          const hovered = hoverTrack === i
          return (
            <div
              key={i}
              onMouseEnter={() => setHoverTrack(i)}
              onMouseLeave={() => setHoverTrack(null)}
              style={{
                display: "grid",
                gridTemplateColumns: "56px 1fr auto auto",
                alignItems: "center",
                gap: 24,
                padding: "22px 8px",
                borderTop: "1px solid #201f1d",
                borderBottom: i === tracks.length - 1 ? "1px solid #201f1d" : "none",
                cursor: "pointer",
                background: hovered ? "#111" : "transparent",
                transition: "background .2s ease",
              }}
            >
              <span style={{ color: MUTED, fontSize: 14 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <div
                  style={{
                    fontSize: "clamp(24px,2.4vw,34px)",
                    fontFamily: HEAD_FONT,
                    letterSpacing: ".03em",
                  }}
                >
                  {t.title}
                </div>
                <div style={{ color: MUTED, fontSize: 13, marginTop: 4 }}>{t.artist}</div>
              </div>
              <span
                style={{
                  color: MUTED,
                  fontSize: 14,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {t.time}
              </span>
              <span
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: "50%",
                  border: `1px solid ${hovered ? accent : "#3a3833"}`,
                  background: hovered ? accent : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: ".2s ease",
                }}
              >
                <span
                  style={{
                    width: 0,
                    height: 0,
                    borderStyle: "solid",
                    borderWidth: "5px 0 5px 8px",
                    borderColor: `transparent transparent transparent ${hovered ? "#0a0a0a" : INK}`,
                  }}
                />
              </span>
            </div>
          )
        })}
      </section>
    </div>
  )
}
