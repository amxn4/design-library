"use client"

// AsciiArt — "Dog", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=3b46f990-750b-434a-bf51-08dc1b58c934
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3NBt7heOgOQI7oqm7dpgyLoFHA6/94ae6203-7433-4c33-a109-6397333648b8.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3NBt7heOgOQI7oqm7dpgyLoFHA6/201edd97-bd21-4fbf-9218-e496d356d422.png"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Dog — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
