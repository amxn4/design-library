"use client"

// AsciiArt — "x0x_code", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=18450751-f811-4326-afa2-b610156c40d2
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MZ80gCr2QKr0dTtE9i3sueS74l/d8dd22af-096c-4461-8088-9bfc7b0c7d0e.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MZ80gCr2QKr0dTtE9i3sueS74l/6dec14d5-272f-4cb4-9206-313e4ef3afa5.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"x0x_code — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
