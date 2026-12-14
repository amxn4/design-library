"use client"

// AsciiArt — "Server ASCII art", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=e4b77c37-7d3d-43d7-8447-70394df6ec3a
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3BfUrZTR8b0HTbwAHA50SO4RqMs/1081dd69-4846-460f-ad5e-8b5d91078dbc.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3BfUrZTR8b0HTbwAHA50SO4RqMs/8e54de1c-df29-4894-a08b-f74875468c10.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Server ASCII art — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
