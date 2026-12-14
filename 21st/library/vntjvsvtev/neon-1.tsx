"use client"

// AsciiArt — "neon 1", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=7c94cd44-cbc1-4cf9-9203-7c6b68270d2f
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MysV9kuzxAYsppaafHgz5GtGd2/52d483fc-522a-4f5a-8b61-98534c84a209.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MysV9kuzxAYsppaafHgz5GtGd2/b7f2e52d-e613-4297-b7dc-486528098038.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"neon 1 — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
