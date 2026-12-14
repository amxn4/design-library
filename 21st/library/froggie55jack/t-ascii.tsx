"use client"

// AsciiArt — "t ASCII", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=aeea236c-c953-49b7-b897-87c7fcf42951
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MgdPlfm12dnNQySHqQlq2lDHhX/ab6de306-68be-4224-93b3-1d27d53c78fb.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MgdPlfm12dnNQySHqQlq2lDHhX/d5be985b-7f8a-4615-bf49-0d05d52b4d14.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"t ASCII — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
