"use client"

// AsciiArt — "My Art", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=cf767716-7b41-41b9-bbe9-f250bdcdb7c8
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3KGamlW0K2jP9fnoT6QZ9ydbUMe/7a5490e7-7b57-4ad2-a3ca-c667b4f48380.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3KGamlW0K2jP9fnoT6QZ9ydbUMe/fd6c38a0-7d97-46e8-b984-8da074a845c4.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"My Art — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
