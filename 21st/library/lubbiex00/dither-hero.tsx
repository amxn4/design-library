"use client"

// AsciiArt — "Dither Hero", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=790de783-10ef-4676-ac03-f7a899b407a4
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_39BVNoE26ISzxYS4WOKEnQxAkfQ/7100b59a-e286-474a-8e07-531b1129a36f.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_39BVNoE26ISzxYS4WOKEnQxAkfQ/50222372-92a1-42b6-9b2c-45a44415b33d.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Dither Hero — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
