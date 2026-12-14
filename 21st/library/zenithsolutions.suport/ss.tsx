"use client"

// AsciiArt — "SS", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=eb497a8d-d7a7-4f5b-8ca8-2e5bd7cc2056
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3JvDGCOpKWXLHt37ywGhB2e5j6Z/717a4bfb-6bd0-4303-a0e2-e8c715a8ff01.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3JvDGCOpKWXLHt37ywGhB2e5j6Z/57b6bdd1-a7d4-4070-a531-5edda5942da5.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"SS — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
