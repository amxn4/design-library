"use client"

// AsciiArt — "Granite Aurora Braille", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=4504f9a3-d55f-4823-b7b5-3260d00b3514
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3CPOBKIERBHEFyd8z4TILmTBa4Z/da7d3b09-ded3-471d-8a80-ca3bf4322f66.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3CPOBKIERBHEFyd8z4TILmTBa4Z/1a3686c4-9310-4e1e-b582-94d8208dec23.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Granite Aurora Braille — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
