"use client"

// AsciiArt — "Lauren_Weeks", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=c0505889-0ef4-43af-8db0-f53af5a604cf
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_39fm4Vn9JRZxIDavlqXFa5DaQB6/7bd9f432-0b5d-4684-ac70-74117dda42c2.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_39fm4Vn9JRZxIDavlqXFa5DaQB6/f8d29927-dd62-442a-b857-14ba6ac77a0c.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Lauren_Weeks — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
