"use client"

// AsciiArt — "uss2", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=add6f360-a59b-415c-b880-c7a4fb79675c
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3FUPLeY5ayOz7rm8Knytc8YH56C/513b1336-b133-415f-a2b4-357716a26001.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3FUPLeY5ayOz7rm8Knytc8YH56C/953a7252-aea9-47f3-a21c-e825ac765937.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"uss2 — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
