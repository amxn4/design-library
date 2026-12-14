// GradientBackground — "mavi", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=51b02879-5b6e-4c1d-9ce5-3ea848b4b2dc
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
        backgroundColor: "#5E5CC0",
        backgroundImage:
          "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.010'/></svg>\"), radial-gradient(150% 52.8% at 51.06% 6%, rgba(247, 243, 255, 0.92) 0%, rgba(247, 243, 255, 0.7764800000000001) 14.63%, rgba(247, 243, 255, 0.46) 29.25%, rgba(247, 243, 255, 0.14352) 43.88%, rgba(247, 243, 255, 0) 58.5%), radial-gradient(150% 52.8% at 45.19% 29%, rgba(155, 184, 240, 0.92) 0%, rgba(155, 184, 240, 0.7764800000000001) 14.63%, rgba(155, 184, 240, 0.46) 29.25%, rgba(155, 184, 240, 0.14352) 43.88%, rgba(155, 184, 240, 0) 58.5%), radial-gradient(150% 52.8% at 55.15% 94%, rgba(94, 92, 192, 0.92) 0%, rgba(94, 92, 192, 0.7764800000000001) 14.63%, rgba(94, 92, 192, 0.46) 29.25%, rgba(94, 92, 192, 0.14352) 43.88%, rgba(94, 92, 192, 0) 58.5%), radial-gradient(150% 52.8% at 49.71% 94%, rgba(27, 23, 64, 0.92) 0%, rgba(27, 23, 64, 0.7764800000000001) 14.63%, rgba(27, 23, 64, 0.46) 29.25%, rgba(27, 23, 64, 0.14352) 43.88%, rgba(27, 23, 64, 0) 58.5%)",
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
        <filter id="grain-51b02879">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-51b02879)" />
      </svg>
    </div>
  )
}
