"use client"

// AsciiArt — "hgvj", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=453ea752-41eb-4b15-88cb-28af92369864
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MV0BRKnGaMJm5xolI21WW2zUZd/9fb26b00-6d73-41d6-abe6-5ee25e868a2e.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MV0BRKnGaMJm5xolI21WW2zUZd/c5c89de5-fa46-4cf8-b4c1-ffe9ab5de468.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"hgvj — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
