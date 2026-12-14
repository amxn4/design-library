// GradientBackground — "Red White Army", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=b123d6fd-497e-4827-9486-cf3498b3927e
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
        inset: "-0.2cqmin",
        filter: "blur(0.1cqmin)",
        backgroundColor: "#D5071F",
        backgroundImage:
          "linear-gradient(163deg, #D5071F 30%, #FFFFFF 70%, #D3D3D3 100%)",
        }}
      />
    </div>
  )
}
