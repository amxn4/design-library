// GradientBackground — "i Gradient", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=f6e6e0e5-853a-4b53-908b-8e10388f24b3
export function GradientBackground({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        width: "100%",
        height: "100%",
        containerType: "size",
      }}
    >
      <div
        style={{
          position: "absolute",
        inset: 0,
        backgroundColor: "#191919",
        backgroundImage:
          "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.170'/></svg>\"), radial-gradient(150% 49.2% at 48.91% 94%, rgba(25, 25, 25, 0.92) 0%, rgba(25, 25, 25, 0.7764800000000001) 13.5%, rgba(25, 25, 25, 0.46) 27%, rgba(25, 25, 25, 0.14352) 40.5%, rgba(25, 25, 25, 0) 54%), radial-gradient(150% 49.2% at 44.55% 86%, rgba(250, 250, 250, 0.92) 0%, rgba(250, 250, 250, 0.7764800000000001) 13.5%, rgba(250, 250, 250, 0.46) 27%, rgba(250, 250, 250, 0.14352) 40.5%, rgba(250, 250, 250, 0) 54%), radial-gradient(150% 49.2% at 49.57% 19%, rgba(138, 138, 138, 0.92) 0%, rgba(138, 138, 138, 0.7764800000000001) 13.5%, rgba(138, 138, 138, 0.46) 27%, rgba(138, 138, 138, 0.14352) 40.5%, rgba(138, 138, 138, 0) 54%), radial-gradient(150% 49.2% at 41.82% 6%, rgba(74, 74, 74, 0.92) 0%, rgba(74, 74, 74, 0.7764800000000001) 13.5%, rgba(74, 74, 74, 0.46) 27%, rgba(74, 74, 74, 0.14352) 40.5%, rgba(74, 74, 74, 0) 54%)",
        backgroundSize: "120px 120px, auto, auto, auto, auto",
        backgroundBlendMode: "overlay, normal, normal, normal, normal",
        }}
      />
      <svg
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.170,
          mixBlendMode: "overlay",
        }}
      >
        <filter id="grain-f6e6e0e5">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-f6e6e0e5)" />
      </svg>
    </div>
  )
}
