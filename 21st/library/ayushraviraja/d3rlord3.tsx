"use client"

// AsciiArt — "d3rlord3", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=b07ae247-dcf8-48cb-a7c4-bec0364ed9c6
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MKVAwbHXfx6bYaPomrCGAUo19u/38e4ab01-2cc3-4cc2-800a-7e61cdbdf207.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MKVAwbHXfx6bYaPomrCGAUo19u/393a7873-b139-44aa-b97f-c3e37da21e4e.png"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"d3rlord3 — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
