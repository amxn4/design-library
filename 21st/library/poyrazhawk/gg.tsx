"use client"

// AsciiArt — "gg", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=7975030e-0244-497a-9d43-5327e7e2ab06
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_38dTPmnvxt4Ud6smxMnoCiSlKN5/fa0e7686-5438-4d3e-bded-cf1c7554e573.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_38dTPmnvxt4Ud6smxMnoCiSlKN5/a53764ae-be24-4d82-bd04-c30ff4a1795c.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"gg — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
