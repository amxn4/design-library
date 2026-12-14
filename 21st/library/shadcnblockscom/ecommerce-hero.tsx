"use client";

import type { CSSProperties } from "react";
import { useState } from "react";

const PHOTO =
  "https://cdn.21st.dev/assets/mirror/2c/2c94dc24167820931469edf61a61aea0acb44d4cbce9008cc28c99e30cb65bff.png";

/** Outline of the people and field, in photo pixels (1200 x 791). */
const FOREGROUND =
  "M0 791V445L1 445 139 445 146 420 151 412 155 409 198 389 262 365 274 359 279 355 285 353 307 337 310 331 310 296 307 291 305 273 300 265 291 263 284 255 282 251 282 247 279 242 279 236 277 234 277 223 282 217 289 216 291 214 291 204 289 201 289 182 291 179 291 168 298 153 306 144 318 136 326 133 333 128 348 124 363 124 374 127 379 127 397 136 412 148 419 156 426 169 426 173 428 175 429 183 431 186 431 215 436 221 438 226 438 232 436 235 436 245 431 259 431 273 426 281 426 285 419 299 419 302 412 313 412 322 410 325 410 335 412 338 412 345 419 353 426 357 432 363 443 367 448 366 450 362 450 358 442 353 437 348 439 338 448 332 450 325 450 320 446 309 446 291 443 284 446 275 457 254 457 249 460 242 460 238 465 227 465 222 473 216 474 211 482 201 482 197 492 188 499 178 503 169 516 152 525 145 539 129 544 127 556 116 567 110 580 107 608 109 613 111 627 113 633 116 647 127 665 136 676 147 681 151 692 174 712 198 717 210 728 224 728 242 731 247 731 252 733 255 733 260 735 263 736 272 738 275 738 283 740 285 740 291 743 296 743 304 745 306 745 325 743 328 742 340 743 343 747 344 756 343 757 345 757 348 749 357 744 360 738 361 731 366 735 370 736 378 735 380 725 386 719 392 710 397 693 410 693 412 700 418 708 423 721 428 725 431 740 436 744 439 752 441 759 445 815 445 816 444 816 440 819 434 823 429 825 423 832 414 832 396 830 394 828 381 825 376 802 356 795 344 795 340 793 338 793 334 790 327 781 321 774 310 770 287 770 284 774 277 774 269 772 267 771 262 771 230 772 225 774 223 774 219 784 203 791 194 803 184 828 173 848 172 871 178 883 184 904 205 907 215 909 217 909 221 911 223 911 229 914 233 916 256 927 261 930 266 930 278 932 281 930 287 930 295 928 300 923 308 916 314 916 340 918 343 918 351 948 379 976 388 981 388 990 391 996 391 1000 393 1009 394 1012 396 1017 396 1030 402 1033 402 1037 405 1040 405 1063 417 1073 428 1085 445 1200 445L1200 445V791Z";

/**
 * x is where the person stands in the photo. pan is how far the photo slides
 * to favour them, and panNarrow is the same for tall, narrow screens.
 */
const looks = [
  {
    word: "Linen",
    color: "#f7f3e8",
    name: "Three-piece linen suit",
    price: "$620",
    href: "#",
    x: 360,
    pan: 55,
    panNarrow: 240,
  },
  {
    word: "Stripe",
    color: "#d9431e",
    name: "Pinstripe cotton blazer",
    price: "$380",
    href: "#",
    x: 600,
    pan: 0,
    panNarrow: 0,
  },
  {
    word: "Flax",
    color: "#20409a",
    name: "Double-layer flax suit",
    price: "$540",
    href: "#",
    x: 864,
    pan: -55,
    panNarrow: -264,
  },
];

// Both photo layers share this frame: 80px of mirrored sky above the photo, and
// 55px spare on each side to pan into. "slice" makes it cover the section.
const frame = {
  viewBox: "55 -80 1090 871",
  preserveAspectRatio: "xMidYMin slice",
  className: "absolute inset-0 h-full w-full",
};
const panClass =
  "[transform:translateX(var(--pan))] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(max-aspect-ratio:3/4)]:[transform:translateX(var(--pan-narrow))]";

export const Component = () => {
  const [active, setActive] = useState(1);

  const look = looks[active];
  const pan = {
    "--pan": `${look.pan}px`,
    "--pan-narrow": `${look.panNarrow}px`,
  } as CSSProperties;

  return (
    <section className="relative h-svh min-h-[640px] w-screen max-w-full overflow-hidden bg-[#a3aaa7]">
      <svg
        {...frame}
        role="img"
        aria-label="Three people in pale summer suits and sunglasses standing in a field"
      >
        <g className={panClass} style={pan}>
          <image
            href={PHOTO}
            width="1200"
            height="791"
            transform="scale(1 -1)"
          />
          <image href={PHOTO} width="1200" height="791" />
        </g>
      </svg>

      {looks.map((item, index) => (
        <div
          key={item.word}
          aria-hidden
          className={`pointer-events-none absolute inset-0 transition-[transform,visibility] motion-reduce:transition-none ${
            index === active
              ? "visible [transform:translateY(0)] delay-[380ms] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "invisible [transform:translateY(100%)] duration-[400ms] ease-in"
          }`}
        >
          {/* This box ends level with the tallest head, and the word hangs just below it. */}
          <div className="absolute inset-x-0 top-0 min-h-[21.5%] pt-[17.2%]">
            <svg
              viewBox="0 0 100 20"
              className="absolute bottom-0 left-0 w-full overflow-visible"
            >
              <text
                x="50"
                y="26.5"
                textAnchor="middle"
                fill={item.color}
                fontSize="27"
                fontWeight="700"
                letterSpacing="-1.2"
              >
                {item.word.toUpperCase()}
              </text>
            </svg>
          </div>
        </div>
      ))}

      <svg {...frame} aria-hidden>
        <defs>
          <filter id="hero30-soften">
            <feGaussianBlur stdDeviation="0.7" />
          </filter>
          <mask
            id="hero30-foreground"
            maskUnits="userSpaceOnUse"
            width="1200"
            height="791"
          >
            <path d={FOREGROUND} fill="white" filter="url(#hero30-soften)" />
          </mask>
        </defs>
        <g className={panClass} style={pan}>
          <image
            href={PHOTO}
            width="1200"
            height="791"
            mask="url(#hero30-foreground)"
          />
          {looks.map((item, index) => (
            <rect
              key={item.word}
              x={item.x - 144}
              y="80"
              width="288"
              height="711"
              fill="transparent"
              className="cursor-pointer"
              onClick={() => setActive(index)}
            />
          ))}
        </g>
      </svg>

      <div className="absolute inset-x-4 bottom-4 grid gap-5 bg-background p-5 text-foreground lg:inset-x-6 lg:bottom-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:px-7">
        <h1 className="text-2xl leading-tight font-medium tracking-tight text-balance">
          Summer suits, cut three ways
        </h1>
        <div className="flex gap-6 lg:gap-8">
          {looks.map((item, index) => (
            <button
              key={item.word}
              type="button"
              data-look
              aria-pressed={index === active}
              onClick={() => setActive(index)}
              className={`cursor-pointer border-b-2 py-1 text-lg font-medium transition-colors duration-300 ${
                index === active
                  ? "border-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.word}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between gap-6 lg:justify-end">
          <div className="grid text-sm" aria-live="polite">
            {looks.map((item, index) => (
              <p
                key={item.word}
                aria-hidden={index !== active}
                className={`col-start-1 row-start-1 transition-opacity duration-[250ms] motion-reduce:transition-none ${
                  index === active ? "delay-[380ms]" : "opacity-0"
                }`}
              >
                <span className="block font-medium">{item.name}</span>
                <span className="text-muted-foreground">{item.price}</span>
              </p>
            ))}
          </div>
          <a
            href={look.href}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-md bg-primary px-2.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-all outline-none select-none hover:bg-primary/80 focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px"
          >
            Shop the look
          </a>
        </div>
      </div>
    </section>
  );
};
