"use client"

// AsciiArt — "My pic", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=5b315914-f0dc-43ce-b47f-44c0cc107693
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3KOc5geJ5mL1VSAx1pzUtdi5plM/7139bd75-6173-4e10-aeff-c85d898ec548.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3KOc5geJ5mL1VSAx1pzUtdi5plM/fda3e78b-a490-4c07-a076-f29e1a61c3c3.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"My pic — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
