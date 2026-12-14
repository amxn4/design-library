"use client"

// AsciiArt — "lawyer", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=2f430dce-ee34-40c8-8267-e558d6a2e89e
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MCLYTjevDLqCmnFKVD0lxcKIjH/ac78faa4-1d6d-4d3a-9bbb-1a4dfc9615e6.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MCLYTjevDLqCmnFKVD0lxcKIjH/fcc668ac-5b2b-4081-bfb0-033070f1b129.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"lawyer — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
