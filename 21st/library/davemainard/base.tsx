"use client"

// AsciiArt — "Base", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=8f16481e-3c5e-4a2e-a37c-8c7fc769f335
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MxdgqKZNgI65IzduyiDmjYoyNw/ffc995bc-01ec-4b87-afe2-4496dd770885.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MxdgqKZNgI65IzduyiDmjYoyNw/25964842-a7f4-463d-91d2-f1d47139b127.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"Base — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
