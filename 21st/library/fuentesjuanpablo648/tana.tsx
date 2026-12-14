"use client"

// AsciiArt — "tana", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=6c435d58-5ece-498f-867d-56118ca37696
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3Md7Y0SVqf1abJX2d3LcVUCMvJC/a5dec5c5-029c-4f11-aff0-917f67a9dd88.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3Md7Y0SVqf1abJX2d3LcVUCMvJC/2beadcc1-f317-4022-8840-6bd257c031cc.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"tana — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
