"use client"

// AsciiArt — "Ember Silk Terminal", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=f262a74e-4205-4930-b3f7-5c7608d1dc2a
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3CPOBKIERBHEFyd8z4TILmTBa4Z/d2563eed-51d1-439d-94b4-98d5d6cf48ab.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3CPOBKIERBHEFyd8z4TILmTBa4Z/91ebe2d5-840c-4a1e-bd7b-ab1daf284262.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Ember Silk Terminal — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
