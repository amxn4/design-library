"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

interface Media {
  type: "image" | "video";
  src: string;
  alt: string;
}

interface Product {
  name: string;
  category: string;
  href: string;
  image: Media;
  /** Second photo, shown while the card is hovered. */
  hoverImage: string;
  badges: string[];
  price: string;
  /** Price before the sale, crossed out. */
  oldPrice?: string;
  rating: number;
  reviews: string;
}

interface Slide {
  title: string;
  description: string;
  cta: { label: string; href: string };
  media: Media;
  product: Product;
}

/** Time between slides, and length of the pixel cross fade, in milliseconds. */
const INTERVAL = 6000;
const FADE = 1000;

const slides: Slide[] = [
  {
    title: "Deep Hydration, Visible Glow",
    description:
      "A lightweight daily cream that replenishes moisture, smooths texture, and leaves skin naturally radiant.",
    cta: { label: "Shop Now", href: "#" },
    media: {
      type: "video",
      src: "https://cdn.21st.dev/assets/mirror/75/754028223610765244344e82fd7f05096475bf0cbd00d3833dae8b97cef0f8de.mp4",
      alt: "Woman smoothing cream over her shoulder",
    },
    product: {
      name: "LumaGlow Hydrating Cream",
      category: "Face Cream",
      href: "#",
      image: {
        type: "image",
        src: "https://cdn.21st.dev/assets/mirror/c2/c274811618187918048dae5703080262d2fd7b53b0efae72e261f4e95b5e257b.jpg",
        alt: "White tube of face cream on a peach block",
      },
      hoverImage:
        "https://cdn.21st.dev/assets/mirror/6d/6da44ab6561c2cf9c184cf1aedab7fb8eaa2135a0ce50d4105172c466bda5182.jpg",
      badges: ["Best Seller", "New"],
      price: "$49.00",
      rating: 4.5,
      reviews: "5.8k",
    },
  },
  {
    title: "Your Complete Glow Routine",
    description:
      "A curated skincare set designed to cleanse, hydrate, and restore for a balanced, luminous complexion.",
    cta: { label: "Shop Now", href: "#" },
    media: {
      type: "video",
      src: "https://cdn.21st.dev/assets/mirror/28/286f8aa36bf5923f88bb5b26b8da6afbf914ebc6bac3b02bec1ecaeaab6e308b.mp4",
      alt: "Woman in a white robe resting her hand on her cheek behind green glass bottles",
    },
    product: {
      name: "Radiance Ritual Set",
      category: "Skincare Set",
      href: "#",
      image: {
        type: "image",
        src: "https://cdn.21st.dev/assets/mirror/02/02ea20be634e3118c55a4e977eb8096a7f3eed02822e5254aed7556d3c7a2c48.jpg",
        alt: "Green glass skincare bottles and jars",
      },
      hoverImage:
        "https://cdn.21st.dev/assets/mirror/3b/3b786e46b94f8f5b6dc370efabedb6b36d729520dd1d2d51caa38712fed7ce2c.webp",
      badges: ["Best Seller", "New"],
      price: "$389.00",
      oldPrice: "$499.00",
      rating: 5,
      reviews: "5.8k",
    },
  },
  {
    title: "Lock In Radiance",
    description:
      "A refreshing mist that seals hydration, boosts glow, and keeps skin looking fresh all day.",
    cta: { label: "Shop Now", href: "#" },
    media: {
      type: "video",
      src: "https://cdn.21st.dev/assets/mirror/6b/6b83770a1e7ef70bbba127271ad10273d01fb56b0226cff26b98dd4f8fa6b438.mp4",
      alt: "Bubbles in a clear glass bottle with a polished gold collar",
    },
    product: {
      name: "Radiant Lock Mist",
      category: "Face Mist",
      href: "#",
      image: {
        type: "image",
        src: "https://cdn.21st.dev/assets/mirror/08/0842c08c9246a6acb7bdc3660e6bfc3644d06e9bb2ff66d9b0bd51dc9d4df278.jpg",
        alt: "Clear mist bottle with a gold collar",
      },
      hoverImage:
        "https://cdn.21st.dev/assets/mirror/eb/eb4bb05a411e9b2e8eb8c5847358c8f7d3fcbdb5c0c768da7f43f79300f9bfa7.jpg",
      badges: ["New"],
      price: "$69.00",
      rating: 5,
      reviews: "5.8k",
    },
  },
];

const buttonClass =
  "inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-secondary text-sm font-medium text-secondary-foreground transition-all outline-none hover:bg-secondary/90 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px";
const arrowClass =
  "absolute bottom-6.5 flex size-12 cursor-pointer items-center justify-center rounded-full text-white transition-colors outline-none hover:bg-white/15 focus-visible:ring-3 focus-visible:ring-white/50 lg:top-1/2 lg:bottom-auto lg:-mt-6";

const Icon = ({ d, className }: { d: string; className: string }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
    className={className}
  >
    <path d={d} />
  </svg>
);

const STARS = [0, 1, 2, 3, 4]
  .map(
    (star) =>
      `M${star * 24 + 12} 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2-6.2 3.2 1.2-6.8-5-4.9 6.9-1z`,
  )
  .join("");

export const Component = () => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const step = (by: number) =>
    setActive((index) => (index + by + slides.length) % slides.length);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () => setActive((active + 1) % slides.length),
      INTERVAL,
    );
    return () => window.clearTimeout(timer);
  }, [active, paused]);

  const textClass = (index: number) =>
    `col-start-1 row-start-1 transition-[opacity,visibility] motion-reduce:transition-none ${
      index === active
        ? "visible opacity-100 delay-400 duration-300"
        : "invisible opacity-0 delay-150 duration-250"
    }`;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured products"
      className="relative flex h-dvh min-h-170 w-screen max-w-full flex-col justify-end overflow-hidden px-4 py-25 lg:px-40"
      onFocus={(event) => setPaused(event.target.matches(":focus-visible"))}
      onBlur={() => setPaused(false)}
    >
      <PixelFade
        active={active}
        duration={FADE}
        media={slides.map((slide) => slide.media)}
        cellSize={48}
      />
      <div className="absolute inset-0 bg-black/20" />

      <div
        className="relative flex flex-col gap-8 md:flex-row-reverse md:items-end md:gap-13"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div className="grid flex-1 items-end text-white">
          {slides.map((slide, index) => (
            <div key={slide.title} className={textClass(index)}>
              <h1 className="font-serif text-5xl text-balance xl:text-7xl">
                {slide.title}
              </h1>
              <p className="mt-4 max-w-130 text-lg">{slide.description}</p>
              <a href={slide.cta.href} className={`mt-5 px-3 ${buttonClass}`}>
                {slide.cta.label}
              </a>
            </div>
          ))}
        </div>

        <div className="group flex bg-background text-foreground md:w-80 md:shrink-0 md:flex-col">
          <div className="relative w-30 shrink-0 overflow-hidden md:aspect-[0.8] md:w-full">
            <PixelFade
              active={active}
              duration={FADE}
              media={slides.map((slide) => slide.product.image)}
              cellSize={32}
            />
            {slides.map(({ title, product }, index) => (
              <img
                key={title}
                src={product.hoverImage}
                alt=""
                className={`absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 ${index === active ? "group-hover:opacity-100" : ""}`}
              />
            ))}
            <div className="absolute inset-x-0 top-0 grid p-4 max-md:hidden">
              {slides.map((slide, index) => (
                <ul
                  key={slide.title}
                  className={`flex flex-col gap-2 ${textClass(index)}`}
                >
                  {slide.product.badges.map((badge) => (
                    <li
                      key={badge}
                      className="w-fit rounded-full bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground uppercase"
                    >
                      {badge}
                    </li>
                  ))}
                </ul>
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-0 flex translate-y-full gap-2 p-4 transition-transform duration-350 group-focus-within:translate-y-0 group-hover:translate-y-0 max-md:hidden">
              <button
                type="button"
                aria-label="Add to bag"
                className={`w-9 ${buttonClass}`}
              >
                <Icon
                  className="size-4 stroke-2"
                  d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0"
                />
              </button>
              <button type="button" className={`flex-1 ${buttonClass}`}>
                Quick View
              </button>
              <button
                type="button"
                aria-label="Save for later"
                className={`w-9 ${buttonClass}`}
              >
                <Icon
                  className="size-4 stroke-2"
                  d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
                />
              </button>
            </div>
          </div>

          <div className="grid flex-1 p-4">
            {slides.map(({ title, product }, index) => (
              <div key={title} className={textClass(index)}>
                <p className="text-sm font-light uppercase">
                  {product.category}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-x-3 text-sm max-md:flex-col">
                  <a href={product.href} className="font-medium">
                    {product.name}
                  </a>
                  <p className="flex gap-2 whitespace-nowrap">
                    {product.price}
                    {product.oldPrice && (
                      <s className="text-muted-foreground">
                        {product.oldPrice}
                      </s>
                    )}
                  </p>
                </div>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <svg
                    viewBox="0 0 120 24"
                    role="img"
                    aria-label={`${product.rating} out of 5 stars`}
                    className="h-3.5"
                  >
                    <path d={STARS} className="fill-foreground/20" />
                    <path
                      d={STARS}
                      className="fill-foreground"
                      style={{
                        clipPath: `inset(0 ${100 - product.rating * 20}% 0 0)`,
                      }}
                    />
                  </svg>
                  <p className="text-xs text-muted-foreground uppercase">
                    {product.reviews} Reviews
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        aria-label="Previous slide"
        className={`left-2 lg:left-12 ${arrowClass}`}
        onClick={() => step(-1)}
      >
        <Icon className="size-11 stroke-1" d="m15 18-6-6 6-6" />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        className={`right-2 lg:right-12 ${arrowClass}`}
        onClick={() => step(1)}
      >
        <Icon className="size-11 stroke-1" d="m9 18 6-6-6-6" />
      </button>
      <div className="absolute bottom-10 left-1/2 flex -translate-x-1/2">
        {slides.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            aria-label={`Show slide ${index + 1}`}
            aria-current={index === active}
            className="group/dot cursor-pointer p-1.5"
            onClick={() => setActive(index)}
          >
            <span className="block size-2.5 rounded-full border border-white transition-colors group-aria-[current=true]/dot:bg-white" />
          </button>
        ))}
      </div>
    </section>
  );
};

interface PixelFadeProps {
  media: Media[];
  active: number;
  duration: number;
  /** Rough size of each square in pixels. */
  cellSize: number;
}

type MediaElement = HTMLImageElement | HTMLVideoElement;

/** Draws an image or video into a canvas the way object-cover would. */
const drawCover = (layer: HTMLCanvasElement, source: MediaElement) => {
  const { width, height } = layer;
  const isVideo = "videoWidth" in source;
  if (isVideo && source.readyState < 2) return false;
  const w = isVideo ? source.videoWidth : source.naturalWidth;
  const h = isVideo ? source.videoHeight : source.naturalHeight;
  if (!w || !h) return false;
  const scale = Math.max(width / w, height / h);
  layer
    .getContext("2d")
    ?.drawImage(
      source,
      (width - w * scale) / 2,
      (height - h * scale) / 2,
      w * scale,
      h * scale,
    );
  return true;
};

const createLayer = (width: number, height: number) => {
  const layer = document.createElement("canvas");
  layer.width = width;
  layer.height = height;
  return layer;
};

/** Stacked media that changes square by square: flat pixels first, then detail. */
const PixelFade = ({ media, active, duration, cellSize }: PixelFadeProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mediaRefs = useRef<(MediaElement | null)[]>([]);
  // The media under the canvas. A new object each time, so every finished fade
  // clears the canvas, even one that ends where it began.
  const [settled, setSettled] = useState({ index: active });
  const settledIndex = useRef(active);
  const fading = useRef(false);

  // The real element is in place by now, so the canvas can go.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    settledIndex.current = settled.index;
    fading.current = false;
  }, [settled]);

  // Only the videos on screen play.
  useEffect(() => {
    mediaRefs.current.forEach((element, index) => {
      if (!element || !("play" in element)) return;
      if (index === active || index === settled.index) {
        element.play().catch(() => {});
      } else {
        element.pause();
      }
    });
  }, [active, settled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const source = mediaRefs.current[active];
    const outgoing = mediaRefs.current[settledIndex.current];
    if (!canvas || !context || !source || !outgoing) return;
    if (active === settledIndex.current && !fading.current) return;
    if (
      !canvas.clientWidth ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setSettled({ index: active });
      return;
    }

    const ratio = Math.min(
      window.devicePixelRatio,
      2,
      Math.max(1600 / canvas.clientWidth, 0.75),
    );
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    const columns = Math.max(1, Math.round(canvas.clientWidth / cellSize));
    const rows = Math.max(1, Math.round(canvas.clientHeight / cellSize));

    // Picked during a fade: hold what is on screen and fade on from there.
    let held: HTMLCanvasElement | null = null;
    if (fading.current) {
      held = createLayer(width, height);
      drawCover(held, outgoing);
      held.getContext("2d")?.drawImage(canvas, 0, 0, width, height);
    }
    fading.current = true;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const sharp = createLayer(width, height);
    const pixels = createLayer(columns, rows);
    const pixelContext = pixels.getContext("2d");
    if (!pixelContext) return;
    pixelContext.imageSmoothingQuality = "high";

    const cells = Array.from({ length: columns * rows }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = Math.round((column * width) / columns);
      const y = Math.round((row * height) / rows);
      return {
        column,
        row,
        x,
        y,
        w: Math.round(((column + 1) * width) / columns) - x,
        h: Math.round(((row + 1) * height) / rows) - y,
        delay: Math.random() * 0.55,
      };
    });

    let frame = 0;
    let start = 0;
    let ready = false;
    const isVideo = "videoWidth" in source;
    const draw = (now: number) => {
      start ||= now;
      const progress = Math.min((now - start) / duration, 1);
      if (!ready || isVideo) {
        const drawn = drawCover(sharp, source);
        if (drawn && !ready) {
          ready = true;
          pixelContext.drawImage(sharp, 0, 0, columns, rows);
        }
      }
      context.clearRect(0, 0, width, height);
      context.imageSmoothingEnabled = false;
      if (held) context.drawImage(held, 0, 0);
      for (const { column, row, x, y, w, h, delay } of ready ? cells : []) {
        const local = (progress - delay) / 0.45;
        if (local <= 0) continue;
        const detail = Math.min(Math.max((local - 0.5) * 2, 0), 1);
        if (detail < 1) {
          context.globalAlpha = Math.min(local * 3, 1);
          context.drawImage(pixels, column, row, 1, 1, x, y, w, h);
        }
        if (detail > 0) {
          context.globalAlpha = detail;
          context.drawImage(sharp, x, y, w, h, x, y, w, h);
        }
      }
      context.globalAlpha = 1;
      if (progress < 1) frame = window.requestAnimationFrame(draw);
      else setSettled({ index: active });
    };
    frame = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(frame);
  }, [active, duration, cellSize]);

  return (
    <div className="absolute inset-0">
      {media.map(({ type, src, alt }, index) => {
        const mediaClass = `absolute inset-0 size-full object-cover ${index === settled.index ? "" : "opacity-0"}`;
        return type === "video" ? (
          <video
            key={src}
            ref={(node) => {
              mediaRefs.current[index] = node;
            }}
            src={src}
            aria-label={alt}
            aria-hidden={index !== active}
            className={mediaClass}
            autoPlay={index === active}
            preload="auto"
            loop
            muted
            playsInline
          />
        ) : (
          <img
            key={src}
            ref={(node) => {
              mediaRefs.current[index] = node;
            }}
            src={src}
            alt={alt}
            aria-hidden={index !== active}
            className={mediaClass}
          />
        );
      })}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
      />
    </div>
  );
};
