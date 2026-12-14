"use client"

// AsciiArt — "Hehe", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=d33fe237-8337-42c9-ad4e-fa20575cf670
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3LuOE0Vm1B598i0rZxf2FXCISeX/1795d7f0-901f-4b04-bd1b-ebde431dc2ee.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3LuOE0Vm1B598i0rZxf2FXCISeX/1527f3ba-dcaf-44f7-afe1-c325e44ab377.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Hehe — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
