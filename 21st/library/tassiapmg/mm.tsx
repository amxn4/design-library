"use client"

// AsciiArt — "mm", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=156844d6-de83-4b5d-830c-5a74b9bbc339
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MTRujPPWLSR3rRgXzkBImQKelV/01353548-76d9-4544-92d9-35bd2de2b678.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MTRujPPWLSR3rRgXzkBImQKelV/11e5bfd1-7f41-4420-84f7-a2b80450f550.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"mm — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
