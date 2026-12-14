"use client"

// AsciiArt — "45", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=ab52c21b-0d8d-4b57-baaf-1d31a059c5b7
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MJzy1Ir4OhSXy8Q9XDeW2ZWMwe/65db607e-7b89-4195-bfda-524dd28c8f9d.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MJzy1Ir4OhSXy8Q9XDeW2ZWMwe/3f0090c3-1f19-4963-aac9-7dfae1be975e.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"45 — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
