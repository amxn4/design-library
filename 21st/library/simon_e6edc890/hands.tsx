"use client"

// AsciiArt — "hands", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=2b86783e-9028-4c32-9073-e012cf625a6d
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MNwJJmW2ROkmjxiZRl12gNKZN6/616db8ff-f949-4dd8-891c-346ab4af3336.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MNwJJmW2ROkmjxiZRl12gNKZN6/0c3b5704-41fb-4dd6-997d-2b64c06e998b.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"hands — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
