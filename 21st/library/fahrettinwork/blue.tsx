// GradientBackground — "blue", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=e842ebc0-e5a2-450b-83ed-aaf5a1ded62b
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
        backgroundColor: "#DFF6F2",
        backgroundImage:
          "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.010'/></svg>\"), radial-gradient(circle at 67.81% 46.97%, rgba(11, 59, 87, 1) 0%, rgba(11, 59, 87, 0.844) 11.85%, rgba(11, 59, 87, 0.5) 23.7%, rgba(11, 59, 87, 0.156) 35.55%, rgba(11, 59, 87, 0) 47.4%), radial-gradient(circle at 25.84% 70.65%, rgba(30, 136, 168, 1) 0%, rgba(30, 136, 168, 0.844) 14.65%, rgba(30, 136, 168, 0.5) 29.3%, rgba(30, 136, 168, 0.156) 43.95%, rgba(30, 136, 168, 0) 58.6%), radial-gradient(circle at 52.26% 11.57%, rgba(111, 211, 201, 1) 0%, rgba(111, 211, 201, 0.844) 17.89%, rgba(111, 211, 201, 0.5) 35.78%, rgba(111, 211, 201, 0.156) 53.66%, rgba(111, 211, 201, 0) 71.55%), radial-gradient(circle at 76.25% 82.79%, rgba(223, 246, 242, 1) 0%, rgba(223, 246, 242, 0.844) 20.6%, rgba(223, 246, 242, 0.5) 41.2%, rgba(223, 246, 242, 0.156) 61.8%, rgba(223, 246, 242, 0) 82.4%)",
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
          opacity: 0.010,
          mixBlendMode: "overlay",
        }}
      >
        <filter id="grain-e842ebc0">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-e842ebc0)" />
      </svg>
    </div>
  )
}
