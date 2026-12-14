// GradientBackground — "Murmur Ember Tide", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=1c285404-d552-4ac3-a7ef-faac03a352b6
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
        backgroundColor: "#DFB19F",
        backgroundImage:
          "radial-gradient(150% 49.2% at 42.14% 6%, rgba(226, 100, 50, 0.92) 0%, rgba(226, 100, 50, 0.7764800000000001) 13.5%, rgba(226, 100, 50, 0.46) 27%, rgba(226, 100, 50, 0.14352) 40.5%, rgba(226, 100, 50, 0) 54%), radial-gradient(150% 49.2% at 42.93% 25%, rgba(102, 153, 109, 0.92) 0%, rgba(102, 153, 109, 0.7764800000000001) 13.5%, rgba(102, 153, 109, 0.46) 27%, rgba(102, 153, 109, 0.14352) 40.5%, rgba(102, 153, 109, 0) 54%), radial-gradient(150% 49.2% at 51.11% 50%, rgba(70, 74, 83, 0.92) 0%, rgba(70, 74, 83, 0.7764800000000001) 13.5%, rgba(70, 74, 83, 0.46) 27%, rgba(70, 74, 83, 0.14352) 40.5%, rgba(70, 74, 83, 0) 54%), radial-gradient(150% 49.2% at 53.43% 75%, rgba(214, 177, 92, 0.92) 0%, rgba(214, 177, 92, 0.7764800000000001) 13.5%, rgba(214, 177, 92, 0.46) 27%, rgba(214, 177, 92, 0.14352) 40.5%, rgba(214, 177, 92, 0) 54%), radial-gradient(150% 49.2% at 56.55% 94%, rgba(223, 177, 159, 0.92) 0%, rgba(223, 177, 159, 0.7764800000000001) 13.5%, rgba(223, 177, 159, 0.46) 27%, rgba(223, 177, 159, 0.14352) 40.5%, rgba(223, 177, 159, 0) 54%)",
        }}
      />
    </div>
  )
}
