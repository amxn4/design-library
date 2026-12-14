"use client"

// AsciiArt — "Card", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=f30ade3d-ce44-4f18-875b-7c9a84a848cb
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3GARi3Xw6QOrJrZxAP3z9Kv4YSx/ef0a6bba-e60d-4390-b7b2-b4a073dcb39e.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3GARi3Xw6QOrJrZxAP3z9Kv4YSx/24d430a0-91d2-41ed-b531-ac06fe488eb0.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Card — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
