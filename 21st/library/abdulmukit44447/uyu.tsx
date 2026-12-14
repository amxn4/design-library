"use client"

// AsciiArt — "uyu", made with the 21st ASCII editor and baked
// to its exact rendered output (looping video + poster). Zero dependencies:
// one <video> that fills its parent. Drop it behind or inside your content:
// <div className="relative h-96"><AsciiArt className="absolute inset-0" /></div>
// Remix the source recipe (styles, animation, palette) in the editor:
// https://21st.dev/community/ascii/editor?from=61279022-82bc-4da2-b05a-7a6ce0091193
export function AsciiArt({ className }: { className?: string }) {
  return (
    <video
      className={className}
      src={"https://assets.21st.dev/ascii-recipes/videos/user_3MIfHKuKCygffcKdSbqKUnz1eWZ/4b9aa3ae-5e94-4743-9a50-c29e138e3cfb.mp4"}
      poster={"https://assets.21st.dev/ascii-recipes/thumbnails/user_3MIfHKuKCygffcKdSbqKUnz1eWZ/b23ad16e-7e7d-49b2-925f-dec62726c80f.webp"}
      autoPlay
      loop
      muted
      playsInline
      aria-label={"uyu — animated ASCII art"}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        objectFit: "cover",
      }}
    />
  )
}
