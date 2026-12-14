// GradientBackground — "g Gradient", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=0044e41a-0c0c-4a9e-ac45-1249ff22ef3e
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
          "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.170'/></svg>\"), radial-gradient(circle at 66.94% 46.43%, rgba(25, 25, 25, 1) 0%, rgba(25, 25, 25, 0.844) 19.02%, rgba(25, 25, 25, 0.5) 38.05%, rgba(25, 25, 25, 0.156) 57.07%, rgba(25, 25, 25, 0) 76.1%), radial-gradient(circle at 34.69% 66.31%, rgba(250, 250, 250, 1) 0%, rgba(250, 250, 250, 0.844) 17.8%, rgba(250, 250, 250, 0.5) 35.6%, rgba(250, 250, 250, 0.156) 53.4%, rgba(250, 250, 250, 0) 71.2%), radial-gradient(circle at 48.93% 19.32%, rgba(138, 138, 138, 1) 0%, rgba(138, 138, 138, 0.844) 11.94%, rgba(138, 138, 138, 0.5) 23.88%, rgba(138, 138, 138, 0.156) 35.81%, rgba(138, 138, 138, 0) 47.75%), radial-gradient(circle at 80.23% 87.54%, rgba(74, 74, 74, 1) 0%, rgba(74, 74, 74, 0.844) 10.28%, rgba(74, 74, 74, 0.5) 20.55%, rgba(74, 74, 74, 0.156) 30.83%, rgba(74, 74, 74, 0) 41.1%)",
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
        <filter id="grain-0044e41a">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-0044e41a)" />
      </svg>
    </div>
  )
}
