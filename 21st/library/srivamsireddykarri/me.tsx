"use client"

// AsciiArt — "Me", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=f825d2c7-4658-4afe-a3b7-36621599ca07
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MZRTitF1N0p0bLmjrMnFfutdnD/071cdb5f-abe9-499d-b3c4-07dac2ace307.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MZRTitF1N0p0bLmjrMnFfutdnD/db0625b4-c1ce-4042-a79b-93597d7183a2.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Me — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
