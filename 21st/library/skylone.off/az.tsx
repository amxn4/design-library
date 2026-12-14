"use client"

// AsciiArt — "az", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=c3ccf631-cb96-4178-88b1-0347a6d166a7
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3N3uE4r7SMbzsDlgiQPsxuEaI5J/2a0e31ba-035a-4bdb-9144-32c34dc0fa93.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3N3uE4r7SMbzsDlgiQPsxuEaI5J/48058513-ffbf-4854-b81a-66111b173831.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"az — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
