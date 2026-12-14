"use client"

// AsciiArt — "me", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=3535a215-50c4-450c-9aff-d6125537a4aa
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MZRTitF1N0p0bLmjrMnFfutdnD/fd210730-b4a8-4a70-97b3-b9b0e493595f.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MZRTitF1N0p0bLmjrMnFfutdnD/b3b653e8-462d-4383-875e-afb49880e66a.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"me — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
