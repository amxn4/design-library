"use client"

// AsciiArt — "ASCII winters", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=808edc38-9ebe-4ada-915c-a606507db0a7
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3JmWAy21aBP4gUcwhgLDPKpYAQv/4214d37e-0b0f-4ebb-8054-e62f97f9b186.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3JmWAy21aBP4gUcwhgLDPKpYAQv/3e694a6f-957d-493e-9604-a55d8f55fa8e.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"ASCII winters — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
