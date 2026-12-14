"use client"

// AsciiArt — "neon", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=b5e7bd08-e583-4912-bda7-399cbdc6af06
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MysV9kuzxAYsppaafHgz5GtGd2/a9a1174c-41e3-43e0-b65e-f64973dc7d11.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MysV9kuzxAYsppaafHgz5GtGd2/07523d25-8328-4dcd-8106-7d63bd92db19.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"neon — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
