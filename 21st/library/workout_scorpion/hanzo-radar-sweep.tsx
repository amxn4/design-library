// GradientBackground — "HANZO Radar Sweep", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=c348ca07-f4fb-45bf-bc86-7c00f13535b7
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
        backgroundColor: "#0A0A0A",
        backgroundImage:
          "conic-gradient(from 90deg at 50% 50%, #0A0A0A 0%, #DC2828 40%, #811D1D 70%, #262626 100%)",
        }}
      />
    </div>
  )
}
