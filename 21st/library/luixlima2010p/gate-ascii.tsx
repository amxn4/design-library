"use client"

// AsciiArt — "Gate ASCII", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=52975de2-264b-4fd4-b9ec-c9789f94c8ca
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MhoMTtZIN5YbqKNtLlE6L408KI/7997219f-9e4f-4431-9acc-858e7f13ffc5.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MhoMTtZIN5YbqKNtLlE6L408KI/5c7898a6-1019-4d65-8e29-628b9a4f43ed.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Gate ASCII — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
