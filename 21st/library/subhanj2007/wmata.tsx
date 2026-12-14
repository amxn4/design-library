"use client"

// AsciiArt — "wmata", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=5e74cc0f-0108-4b07-af95-83ef69eea5cb
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MfG8mxgPsfPJDNM1Uq0uBiyp8I/33969967-e760-4399-b3e4-e4f9dbdc168e.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MfG8mxgPsfPJDNM1Uq0uBiyp8I/8f694ff5-5dcb-4e49-82d2-48ff561a62c4.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"wmata — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
