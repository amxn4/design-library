import * as React from "react";

interface MacbookProps {
  children?: React.ReactNode;
  className?: string;

  /** Macbook variant/model */
  variant?: "macbook-air" | "macbook-pro" | "macbook-neo";

  /** Macbook size */
  size?: "sm" | "md" | "lg" | "xl";

  /** Frame color */
  color?: 
    | "sky-blue" 
    | "midnight" 
    | "starlight" 
    | "silver" 
    | "black" 
    | "indigo" 
    | "blush" 
    | "citrus";

  /** Custom Macbook frame image */
  image?: string;

  /** Image alt text */
  alt?: string;
}

type MacbookVariant = NonNullable<MacbookProps["variant"]>; 

const macbookImages: Record<
  MacbookVariant,
  Record<string, string>
> = {
  "macbook-air": {
    "sky-blue":
      "https://cdn.21st.dev/assets/localized/e23340ac4013058d418eb1fcf19152b7d17d845d7567c1b0be136dcac772d4d6.png",
    midnight:
      "https://cdn.21st.dev/assets/localized/5c6d84b8ab1675647a5e71bd2434372ef018b2026ae6dc6185ae15ee7a80a27c.png",
    starlight:
      "https://cdn.21st.dev/assets/localized/ac60a67fbaa61b953c40ed7aea86390eb20b83c51db61cfd6a814f24426cc928.png",
    silver:
      "https://cdn.21st.dev/assets/localized/a9138c9d04b1168dfed03f56c3d88c4da9a594e292b810b7001f62578ac52ccc.png",
  },

  "macbook-pro": {
    black:
      "https://cdn.21st.dev/assets/localized/ba2c4d19936aeb3587aab48b4c78c5c5622df34fead02385e094e799ae1622f0.png",
    silver:
      "https://cdn.21st.dev/assets/localized/a108e31b20b6208b57dfe54f0d7a1bcc3405959e50250073a5c42cd191131f8b.png",
  },

  "macbook-neo": {
    silver:
      "https://cdn.21st.dev/assets/localized/4650f834a2436e2251d56483b96ec6075e4496cc018792d38ba101508dd099ac.png",
    indigo:
      "https://cdn.21st.dev/assets/localized/5ab09b60c68a6947a3c7dc4372630673a04b3d717479c2240e49b8baf8fea97a.png",
    blush:
      "https://cdn.21st.dev/assets/localized/1b6deb6af43ff847312e790a95b2bdf71f0a5aa21a7c53c3aaf5fd7d5bd3712a.png",
    citrus:
      "https://cdn.21st.dev/assets/localized/44077f2ffd357f15a5e06897f9ea42204ed02e7d0a60b6e50ac39571167af958.png",
  },
};

const sizeClasses = {
  sm: "w-[24rem]",
  md: "w-[36rem]",
  lg: "w-[48rem]",
  xl: "w-[64rem]",
};

// Har Macbook model aur uske har size ke liye bilkul alag screen positions (left, right, top, bottom)
const screenPositionClasses: Record<MacbookVariant, Record<string, string>> = {
  "macbook-air": {
    sm: "left-[8%] right-[8%] top-[8%] bottom-[8%]",
    md: "left-[10%] right-[10%] top-[9.5%] bottom-[9%]",
    lg: "left-[12%] right-[12%] top-[11%] bottom-[10%]",
    xl: "left-[14%] right-[14%] top-[12.5%] bottom-[11%]",
  },
  "macbook-pro": {
    sm: "left-[7%] right-[7%] top-[7%] bottom-[7%]",
    md: "left-[12%] right-[12%] top-[11%] bottom-[10%]",
    lg: "left-[11%] right-[11%] top-[10%] bottom-[9%]",
    xl: "left-[13%] right-[13%] top-[11.5%] bottom-[10%]",
  },
  "macbook-neo": {
    sm: "left-[9%] right-[9%] top-[9%] bottom-[8%]",
    md: "left-[14%] right-[14%] top-[14%] bottom-[14%]",
    lg: "left-[13%] right-[13%] top-[12%] bottom-[11%]",
    xl: "left-[15%] right-[15%] top-[13.5%] bottom-[12%]",
  },
};

// Har Macbook model aur uske har size ke liye alag border-radius
const roundedClasses: Record<MacbookVariant, Record<string, string>> = {
  "macbook-air": {
    sm: "rounded-t-[6px]",
    md: "rounded-t-[10px]",
    lg: "rounded-t-[14px]",
    xl: "rounded-t-[18px]",
  },
  "macbook-pro": {
    sm: "rounded-t-[4px]",
    md: "rounded-t-[6px]",
    lg: "rounded-t-[16px]",
    xl: "rounded-t-[20px]",
  },
  "macbook-neo": {
    sm: "rounded-t-[4px]",
    md: "rounded-t-[8px]",
    lg: "rounded-t-[12px]",
    xl: "rounded-t-[16px]",
  },
};

export function Macbook({
  children,
  className = "",
  variant = "macbook-neo",
  size = "md",
  color = "citrus", 
}: MacbookProps) {
  const defaultImages = macbookImages[variant];
  const frameImage = defaultImages[color] ?? Object.values(defaultImages)[0];

  // Variant aur size ke hisaab se exact independent position aur rounded class lena
  const currentPosition = screenPositionClasses[variant]?.[size] || screenPositionClasses["macbook-air"].md;
  const currentRounded = roundedClasses[variant]?.[size] || roundedClasses["macbook-air"].md;

  return (
    <div
      className={`
        relative inline-block
        ${sizeClasses[size]}
        aspect-[16/10]
        ${className}
      `}
    >
      <img
        src={frameImage}
        alt={"Macbook"}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full select-none object-contain"
      />

      {children && (
        <div
          className={`
            absolute overflow-hidden bg-background
            ${currentPosition}
            ${currentRounded}
          `}
        >
          <div className="h-full w-full overflow-y-auto">
            {children}
          </div>
        </div>
      )}
    </div>
  );
}