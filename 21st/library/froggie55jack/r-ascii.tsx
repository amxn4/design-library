"use client"

// AsciiArt — "r ASCII", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=c29c4262-48ef-45a1-bc81-4c96532b0996
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MgdPlfm12dnNQySHqQlq2lDHhX/41f0083e-942f-4a99-b6ad-063e710247f8.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MgdPlfm12dnNQySHqQlq2lDHhX/dd6082a2-f953-45e8-83f8-3f978dd5e43b.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"r ASCII — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
