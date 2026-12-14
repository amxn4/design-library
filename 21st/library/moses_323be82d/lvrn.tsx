"use client"

// AsciiArt — "LVRN", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=a4e16cf6-e030-476d-af3a-57c66035b80f
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3JPjnkzNrodhnWnX5tPrxLjylBD/98387b62-3900-416f-aae8-8d0db568310a.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3JPjnkzNrodhnWnX5tPrxLjylBD/bb2e33dd-b066-46a2-98a8-92b256b98c28.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"LVRN — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
