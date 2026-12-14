"use client"

// AsciiArt — "Kinetic Warp Blocks", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=f1b30808-b5d6-4833-9387-a5e942f04292
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3CPOBKIERBHEFyd8z4TILmTBa4Z/0cb14f1b-b4d6-4723-b38e-879e79646707.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3CPOBKIERBHEFyd8z4TILmTBa4Z/19db906f-f791-486f-91b6-c8c0d086c912.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Kinetic Warp Blocks — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
