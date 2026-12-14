"use client"

// AsciiArt — "VAMPIRESPIDERASCII", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=7b6b7cd2-d479-4f1e-b9cf-2510321db46a
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3M9Ps1ew8jwN14D9ajDaaAQ67XS/934fc569-f5fd-42aa-a828-c1f5e91cfb10.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3M9Ps1ew8jwN14D9ajDaaAQ67XS/63a9eb09-cf14-4104-bd18-23893db08ecb.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"VAMPIRESPIDERASCII — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
