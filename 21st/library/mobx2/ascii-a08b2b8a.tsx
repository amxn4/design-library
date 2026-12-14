"use client"

// AsciiArt — "صث", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=a08b2b8a-08f0-423a-8e6f-cce137be6ed4
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MAaXk8jEfvbbyI1AyGwfG4voYJ/4f8334dc-2a77-4796-992e-2b62c3495b83.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MAaXk8jEfvbbyI1AyGwfG4voYJ/16dcd2b9-fd27-465a-848b-11d8053d510c.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"صث — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
