// GradientBackground — "Bloom Field gradient", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=e160917c-7bf5-44a2-ae4d-f879a5da1cc6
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
        backgroundColor: "#242724",
        backgroundImage:
          "url(\"data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.400'/></svg>\"), radial-gradient(circle at 50% 50%, rgba(0, 0, 0, 0) 52%, rgba(0, 0, 0, 0.384) 100%), radial-gradient(circle at 65.23% 46.43%, rgba(36, 39, 36, 1) 0%, rgba(36, 39, 36, 0.844) 19.02%, rgba(36, 39, 36, 0.5) 38.05%, rgba(36, 39, 36, 0.156) 57.07%, rgba(36, 39, 36, 0) 76.1%), radial-gradient(circle at 36.89% 64.3%, rgba(217, 245, 107, 1) 0%, rgba(217, 245, 107, 0.844) 16.75%, rgba(217, 245, 107, 0.5) 33.5%, rgba(217, 245, 107, 0.156) 50.25%, rgba(217, 245, 107, 0) 67%), radial-gradient(circle at 48.6% 23.14%, rgba(16, 17, 16, 1) 0%, rgba(16, 17, 16, 0.844) 10.28%, rgba(16, 17, 16, 0.5) 20.55%, rgba(16, 17, 16, 0.156) 30.83%, rgba(16, 17, 16, 0) 41.1%), radial-gradient(circle at 77.47% 83.94%, rgba(95, 91, 99, 1) 0%, rgba(95, 91, 99, 0.844) 13.78%, rgba(95, 91, 99, 0.5) 27.55%, rgba(95, 91, 99, 0.156) 41.33%, rgba(95, 91, 99, 0) 55.1%), radial-gradient(circle at 8.82% 38.74%, rgba(13, 22, 47, 1) 0%, rgba(13, 22, 47, 0.844) 12.46%, rgba(13, 22, 47, 0.5) 24.93%, rgba(13, 22, 47, 0.156) 37.39%, rgba(13, 22, 47, 0) 49.85%)",
        backgroundSize: "120px 120px, auto, auto, auto, auto, auto, auto",
        backgroundBlendMode: "overlay, normal, normal, normal, normal, normal, normal",
        }}
      />
      <svg
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: 0.400,
          mixBlendMode: "overlay",
        }}
      >
        <filter id="grain-e160917c">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="2"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-e160917c)" />
      </svg>
    </div>
  )
}
