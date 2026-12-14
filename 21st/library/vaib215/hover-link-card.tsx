import React, { MouseEvent, useRef } from "react";

const IconLink = ({ src, alt, className }: { src: string; alt: string; className?: string }) => (
  <img src={src} alt={alt} className={className} />
);

const LINKS = [
  { src: 'https://cdn.21st.dev/assets/mirror/a6/a60266dab17c1c00981c7077fa025aa84c92782e0657ca2f78b7f70cbb8d5a56.svg', alt: 'Google', gridCols: 2 },
  { src: 'https://cdn.21st.dev/assets/mirror/86/86e19afda708cead229b714d25de147ef0b920cfea807c5b2933b30d17a234db.svg', alt: 'Shopify', gridCols: 2 },
  { src: 'https://cdn.21st.dev/assets/mirror/30/30673d61e5c72c4f1911a29f743f846e5f09a6dc88f46681e3414afcda6c5a76.svg', alt: 'Messenger', gridCols: 4 },
  { src: 'https://svgl.app/library/whatsapp.svg', alt: 'Whatsapp', gridCols: 4 },
  { src: 'https://cdn.21st.dev/assets/mirror/b9/b99b41710adc839b62ac81e85ab769fd1433526b4270b11f6bf96a8f93184542.svg', alt: 'Adobe', gridCols: 4 },
  { src: 'https://svgl.app/library/facebook.svg', alt: 'Facebook', gridCols: 4 },
  { src: 'https://svgl.app/library/tiktok.svg', alt: 'TikTok', gridCols: 3 },
  { src: 'https://cdn.21st.dev/assets/mirror/d3/d3f7f94d90089fd318a2649807d5d57cf353affcf9d4cd2c5d373062822cf507.svg', alt: 'Spotify', gridCols: 3 },
  { src: 'https://cdn.21st.dev/assets/mirror/ac/ac8c9e0426de08e1f0ae7ca0d4f7551c89a011071c6dfe2ff926fa6b7dfd0942.svg', alt: 'LinkedIn', gridCols: 3 },
];

const NO_CLIP = "polygon(0 0, 100% 0, 100% 100%, 0% 100%)";
const BOTTOM_RIGHT_CLIP = "polygon(0 0, 100% 0, 0 0, 0% 100%)";
const TOP_RIGHT_CLIP = "polygon(0 0, 0 100%, 100% 100%, 0% 100%)";
const BOTTOM_LEFT_CLIP = "polygon(100% 100%, 100% 0, 100% 100%, 0 100%)";
const TOP_LEFT_CLIP = "polygon(0 0, 100% 0, 100% 100%, 100% 0)";

const ENTRANCE_KEYFRAMES = {
  left: [BOTTOM_RIGHT_CLIP, NO_CLIP],
  bottom: [BOTTOM_RIGHT_CLIP, NO_CLIP],
  top: [BOTTOM_RIGHT_CLIP, NO_CLIP],
  right: [TOP_LEFT_CLIP, NO_CLIP],
};

const EXIT_KEYFRAMES = {
  left: [NO_CLIP, TOP_RIGHT_CLIP],
  bottom: [NO_CLIP, TOP_RIGHT_CLIP],
  top: [NO_CLIP, TOP_RIGHT_CLIP],
  right: [NO_CLIP, BOTTOM_LEFT_CLIP],
};

const LinkBox = ({ src, alt, href }: { src: string; alt: string; href: string }) => {
  const overlayRef = useRef<HTMLDivElement>(null);

  const getNearestSide = (e: MouseEvent) => {
    const box = (e.target as HTMLElement).getBoundingClientRect();
    const proximities = [
      { proximity: Math.abs(box.left - e.clientX), side: "left" as const },
      { proximity: Math.abs(box.right - e.clientX), side: "right" as const },
      { proximity: Math.abs(box.top - e.clientY), side: "top" as const },
      { proximity: Math.abs(box.bottom - e.clientY), side: "bottom" as const },
    ].sort((a, b) => a.proximity - b.proximity);
    return proximities[0].side;
  };

  const animate = (element: HTMLElement, side: keyof typeof ENTRANCE_KEYFRAMES, isEntering: boolean) => {
    const keyframes = isEntering ? ENTRANCE_KEYFRAMES[side] : EXIT_KEYFRAMES[side];
    element.animate(
      [{ clipPath: keyframes[0] }, { clipPath: keyframes[1] }],
      { duration: 500, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' }
    );
  };

  const handleMouseEnter = (e: MouseEvent) => {
    if (overlayRef.current) animate(overlayRef.current, getNearestSide(e), true);
  };

  const handleMouseLeave = (e: MouseEvent) => {
    if (overlayRef.current) animate(overlayRef.current, getNearestSide(e), false);
  };

  return (
    <a
      href={href}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="relative grid h-28 w-full place-content-center sm:h-36 md:h-48 bg-background text-foreground hover:bg-muted/50 transition-colors group"
    >
      <IconLink src={src} alt={alt} className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16" />
      <div
        ref={overlayRef}
        style={{ clipPath: BOTTOM_RIGHT_CLIP }}
        className="absolute inset-0 grid place-content-center bg-primary text-primary-foreground"
      >
        <IconLink src={src} alt={alt} className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 brightness-0 invert" />
      </div>
    </a>
  );
};

const ClipPathLinks = () => {
  const groupedLinks = [LINKS.slice(0, 2), LINKS.slice(2, 6), LINKS.slice(6, 9)];

  return (
    <div className="divide-y divide-border border border-border rounded-lg overflow-hidden shadow-lg">
      {groupedLinks.map((group, index) => (
        <div key={index} className={`grid grid-cols-${group[0].gridCols} divide-x divide-border`}>
          {group.map(({ src, alt }, idx) => (
            <LinkBox key={idx} src={src} alt={alt} href="#" />
          ))}
        </div>
      ))}
    </div>
  );
};

export function Component() {
  return (
    <div className="bg-background text-foreground p-8 w-full min-h-screen">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-center mb-8">Interactive Brand Links</h1>
        <ClipPathLinks />
      </div>
    </div>
  );
}