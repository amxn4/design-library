import * as React from "react";

interface IPhoneDuoProps {
  children?: React.ReactNode;
  className?: string;

  /** Phone size */
  size?: "sm" | "md" | "lg" | "xl";

  /** Phone orientation (Ignored when side is "frontback") */
  orientation?: "portrait" | "landscape";

  /** Phone view side (front, back, or frontback) */
  side?: "front" | "back" | "frontback";

  /** Frame color */
  color?: "night-sky" | "star-white";

  /** Custom phone frame image */
  image?: string;

  /** Image alt text */
  alt?: string;
}

type PhoneColor = NonNullable<IPhoneDuoProps["color"]>;

interface SideImageSet {
  portrait: string;
  landscape: string;
}

interface OrientationImageSet {
  front: SideImageSet;
  back: SideImageSet;
  frontback: string; // Single image without orientation
}

const phoneImages: Record<PhoneColor, OrientationImageSet> = {
  "night-sky": {
    front: {
      portrait:
        "https://cdn.21st.dev/assets/localized/1c7d543f4eb14730580a0321476d3cfed7b28d5f1b4f46507e3867f70537cb5e.png",
      landscape:
        "https://cdn.21st.dev/assets/localized/bd684d4cd2b68756ca008c158b9c0cbfeeb134bf3b5e481b3d0dd02d783211f1.png",
    },
    back: {
      portrait:
        "https://cdn.21st.dev/assets/localized/15caf3aa2d5a9be996567bcb7fa847cd173cc6d38b5f66b01bf887af35bab490.png",
      landscape:
        "https://cdn.21st.dev/assets/localized/d9c0ec9714c41da22c86e7fda54349beda597cfb79f25c5d5fe565086feecfb7.png",
    },
    frontback:
      "https://cdn.21st.dev/assets/localized/d9742bee1955cfb021237eb76627600aca1cf276fca53773a37872f7063a107c.png",
  },

  "star-white": {
    front: {
      portrait:
        "https://cdn.21st.dev/assets/localized/fb37b8002e055fd10b397bc3b0cd96ab79ad75cf643f50e1839e3c59d8f33714.png",
      landscape:
        "https://cdn.21st.dev/assets/localized/7a5eb3f52238b68d53d887bd77667a21374cf781b7d18baebb3f69436fca65c0.png",
    },
    back: {
      portrait:
        "https://cdn.21st.dev/assets/localized/fb37b8002e055fd10b397bc3b0cd96ab79ad75cf643f50e1839e3c59d8f33714.png",
      landscape:
        "https://cdn.21st.dev/assets/localized/7a5eb3f52238b68d53d887bd77667a21374cf781b7d18baebb3f69436fca65c0.png",
    },
    frontback:
      "https://cdn.21st.dev/assets/localized/a2edb3754f074200135243aea4d23e6410f96d70b3628c75fedcd376487d1219.png",
  },
};

const sizeClasses = {
  sm: "h-[20rem]",
  md: "h-[28rem]",
  lg: "h-[32rem]",
  xl: "h-[48rem]",
};

const landscapeSizeClasses = {
  sm: "h-[14rem]",
  md: "h-[20rem]",
  lg: "h-[24rem]",
  xl: "h-[32rem]",
};

// Portrait rounded classes (Standard vs FrontBack)
const roundedClasses = {
  standardView: {
    sm: "rounded-[6px]",
    md: "rounded-[10px]",
    lg: "rounded-[16px]",
    xl: "rounded-[20px]",
  },
  frontBackView: {
    sm: "rounded-[8px]",
    md: "rounded-[12px]",
    lg: "rounded-[18px]",
    xl: "rounded-l-[6px] rounded-r-[20px]", // Yahan xl ke liye frontback ka alag rounded diya hai
  },
};

// Landscape rounded classes (Standard vs FrontBack)
const landscapeRoundedClasses = {
  standardView: {
    sm: "rounded-[32px]",
    md: "rounded-[48px]",
    lg: "rounded-[52px]",
    xl: "rounded-b-[6px] rounded-t-[30px]",
  },
  frontBackView: {
    sm: "rounded-[20px]",
    md: "rounded-[32px]",
    lg: "rounded-[42px]",
    xl: "rounded-[52px]", // Yahan bhi landscape frontback ke liye alag rounded hai
  },
};

// Front, Back aur Frontback (Open view) ke liye alag-alag screen position mappings
const screenPositionClasses = {
  frontBackView: {
    portrait: {
      sm: "left-[8%] right-[8%] top-[12%] bottom-[12%]",
      md: "left-[8.5%] right-[8.5%] top-[13%] bottom-[13%]",
      lg: "left-[9%] right-[9%] top-[14%] bottom-[14%]",
      xl: "left-[51%] right-[2%] top-[34.5%] bottom-[34.5%]",
    },
    landscape: {
      sm: "left-[12%] right-[12%] top-[8%] bottom-[8%]",
      md: "left-[13%] right-[13%] top-[8.5%] bottom-[8.5%]",
      lg: "left-[14%] right-[14%] top-[9%] bottom-[9%]",
      xl: "left-[40%] right-[14%] top-[9%] bottom-[9%]",
    },
  },
  standardView: {
    portrait: {
      sm: "left-[4%] right-[4%] top-[18%] bottom-[18%]",
      md: "left-[4.5%] right-[4.5%] top-[19%] bottom-[19%]",
      lg: "left-[5%] right-[5%] top-[20%] bottom-[20%]",
      xl: "left-[5%] right-[5%] top-[20%] bottom-[20%]",
    },
    landscape: {
      sm: "left-[18%] right-[18%] top-[4%] bottom-[4%]",
      md: "left-[19%] right-[19%] top-[4.5%] bottom-[4.5%]",
      lg: "left-[20%] right-[20%] top-[5%] bottom-[5%]",
      xl: "left-[20%] right-[20%] top-[5%] bottom-[5%]",
    },
  },
};

export function IPhoneDuo({
  children,
  className = "",
  size = "xl",
  orientation = "portrait",
  side = "frontback",
  color = "night-sky",
  image,
  alt = "iPhone Duo",
}: IPhoneDuoProps) {
  const isLandscape = orientation === "landscape";
  const colorImages = phoneImages[color] || phoneImages["night-sky"];

  let frameImage = image;
  if (!frameImage) {
    if (side === "frontback") {
      frameImage = colorImages.frontback;
    } else {
      const sideImages = colorImages[side] as SideImageSet;
      frameImage = isLandscape ? sideImages.landscape : sideImages.portrait;
    }
  }

  const isFrontBack = side === "frontback";

  // Side ke mutabiq sahi position aur rounded classes choose karna
  const positionGroup = isFrontBack
    ? screenPositionClasses.frontBackView
    : screenPositionClasses.standardView;

  const currentPositionClass = isLandscape
    ? positionGroup.landscape[size]
    : positionGroup.portrait[size];

  const roundedGroup = isLandscape
    ? isFrontBack
      ? landscapeRoundedClasses.frontBackView
      : landscapeRoundedClasses.standardView
    : isFrontBack
      ? roundedClasses.frontBackView
      : roundedClasses.standardView;

  const currentRoundedClass = roundedGroup[size];

  return (
    <div
      className={`
        relative inline-block
        ${isLandscape ? landscapeSizeClasses[size] : sizeClasses[size]}
        ${isLandscape ? "aspect-[19.5/9]" : "aspect-[9/19.5]"}
        ${className}
      `}
    >
      <img
        src={frameImage}
        alt={alt}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full select-none object-contain"
      />

      {children && (
        <div
          className={`
            absolute overflow-hidden bg-background
            ${currentPositionClass}
            ${currentRoundedClass}
          `}
        >
          <div className="h-full w-full overflow-y-auto">{children}</div>
        </div>
      )}
    </div>
  );
}
export default IPhoneDuo;
