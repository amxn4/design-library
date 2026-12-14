"use client"

// AsciiArt — "aafs bg", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=a0487bf1-c8d2-4826-a91c-f76359b2a5d3
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3ARy7yb1VpikaDCTfsedjdlSvvR/fc715a62-0cf1-417f-be6a-cf785dc5a5bb.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3ARy7yb1VpikaDCTfsedjdlSvvR/4516b6d4-8bcf-4e06-8fc2-29a92c68dbd6.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"aafs bg — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
