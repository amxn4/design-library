"use client"

// AsciiArt — "hands 2", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=f73dd5e0-19a5-4f43-997b-2cf5820d31d5
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MNwJJmW2ROkmjxiZRl12gNKZN6/19cee338-ef39-4de1-a7a5-bfbc82c7b5d4.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MNwJJmW2ROkmjxiZRl12gNKZN6/ec0cc886-9dcb-480d-8e12-e4fb8161ad88.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"hands 2 — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
