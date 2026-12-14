"use client"

// AsciiArt — "sdas", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=15efc69e-fe17-4a03-80f5-3fca0d2b90cd
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MkRJZNwMSVrCCHnFMUlIfg0IMU/7dee181d-2301-4e20-8b3a-f813387b1414.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MkRJZNwMSVrCCHnFMUlIfg0IMU/f51de66c-faa8-47f6-9da4-e60420f78944.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"sdas — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
