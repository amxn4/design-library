"use client"

// AsciiArt — "virt", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=0d9b5821-9004-40b0-9c7e-58599f16f2d9
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3GnPlI9ph3mPKDulGYS6CbhuGbY/4fe95ec9-4c21-433b-a6be-6c61f36afdb6.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3GnPlI9ph3mPKDulGYS6CbhuGbY/a993c3dd-7cb1-4b8e-9a3d-3925df3e8710.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"virt — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
