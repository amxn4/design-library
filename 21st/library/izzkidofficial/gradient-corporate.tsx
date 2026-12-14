// GradientBackground — "gradient corporate", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=0d15e426-cf2d-4a11-adef-a647a850402f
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
        inset: "-2.8cqmin",
        filter: "blur(1.4cqmin)",
        backgroundColor: "#FFFFFF",
        backgroundImage:
          "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.475'/></svg>\"), radial-gradient(circle at 63.62% 44.62%, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.844) 8.53%, rgba(255, 255, 255, 0.5) 17.05%, rgba(255, 255, 255, 0.156) 25.58%, rgba(255, 255, 255, 0) 34.1%), radial-gradient(circle at 30.27% 72.47%, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.844) 17.27%, rgba(255, 255, 255, 0.5) 34.55%, rgba(255, 255, 255, 0.156) 51.82%, rgba(255, 255, 255, 0) 69.1%), radial-gradient(circle at 52.09% 23.77%, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.844) 12.9%, rgba(255, 255, 255, 0.5) 25.8%, rgba(255, 255, 255, 0.156) 38.7%, rgba(255, 255, 255, 0) 51.6%), radial-gradient(circle at 77.54% 80.86%, rgba(187, 187, 187, 1) 0%, rgba(187, 187, 187, 0.844) 10.71%, rgba(187, 187, 187, 0.5) 21.43%, rgba(187, 187, 187, 0.156) 32.14%, rgba(187, 187, 187, 0) 42.85%), radial-gradient(circle at 13.31% 36.67%, rgba(125, 125, 125, 1) 0%, rgba(125, 125, 125, 0.844) 15.09%, rgba(125, 125, 125, 0.5) 30.18%, rgba(125, 125, 125, 0.156) 45.26%, rgba(125, 125, 125, 0) 60.35%)",
        backgroundSize: "120px 120px, auto, auto, auto, auto, auto",
        backgroundBlendMode: "overlay, normal, normal, normal, normal, normal",
        }}
      />
      <svg
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.475,
          mixBlendMode: "overlay",
        }}
      >
        <filter id="grain-0d15e426">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-0d15e426)" />
      </svg>
    </div>
  )
}
