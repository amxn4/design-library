"use client"

// AsciiArt — "njkhbjkhjkhjkhkjhjkh", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=53664d7b-b38c-48f3-879f-672bc98bd451
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3HglXYxRVtqtNzwEcHcaUlaqKao/c53553d4-1064-4f95-8d2d-a6b60c3141e8.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3HglXYxRVtqtNzwEcHcaUlaqKao/8850481e-d90c-4f6b-ad11-53a948aa9fba.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"njkhbjkhjkhjkhkjhjkh — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
