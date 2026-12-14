"use client"

// AsciiArt — "м ASCII", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=5eebb374-4526-4f1f-a0d8-b2f69878f8c6
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3EO39xl3VwiUNLomRhVzA5GVlcv/d8888c92-c175-461d-a7b2-9aa365f82335.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3EO39xl3VwiUNLomRhVzA5GVlcv/bfa651c1-39d3-4bfa-95e7-2ff2cc623bbb.png"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"м ASCII — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
