// GradientBackground — "Granite Sky Horizon", made with the 21st.dev Gradient
// Builder and exported as live CSS (the builder's own Copy-CSS background,
// plus its soften-blur and grain passes). Zero dependencies: one <div> that
// fills its parent. Drop it behind your content:
// <div className="relative h-96"><GradientBackground className="absolute inset-0" /></div>
// Remix the source recipe (colors, mode, finish) in the editor:
// https://21st.dev/community/gradients/editor?from=e12679b8-c2e7-4112-8e34-721ccc0b4272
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
        backgroundColor: "#F7F4EC",
        backgroundImage:
          "radial-gradient(100% 50% at 50% 70%, #dfb489 0.0%, #D9A673 18.3%, #7AB663 34.8%, #314B68 51.4%, #2D66EB 68.0%, #E3622B 84.5%, rgba(227, 98, 43, 0) 85.3%), radial-gradient(42% 19% at 50% 70%, rgba(230, 197, 164, 0.396) 0%, rgba(217, 166, 115, 0.15400000000000003) 38%, rgba(217, 166, 115, 0) 72%), radial-gradient(53% 29% at 50% 70%, rgba(122, 182, 99, 0.14300000000000002) 0%, rgba(122, 182, 99, 0) 80%)",
        }}
      />
    </div>
  )
}
