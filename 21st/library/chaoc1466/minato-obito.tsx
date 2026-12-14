"use client"

// AsciiArt — "minato obito", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=ae4e1d01-fc30-481b-844b-c5a8e08fedd0
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MXKZFRz4XUvdVQ7Yvmizj0gG7t/c448bcd0-26c0-45cb-b94f-3619d9f18dcc.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MXKZFRz4XUvdVQ7Yvmizj0gG7t/534b061f-8cd0-4c4d-a2a2-03ce9685c6c1.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"minato obito — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
