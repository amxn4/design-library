import * as React from "react";

interface ImacProps {
  children: React.ReactNode;
  className?: string;

  /** iMac size */
  size?: "sm" | "md" | "lg" | "xl";

  /** Frame color */
  color?: "blue" | "green" | "pink" | "silver" | "yellow" | "orange" | "purple";
}

type ImacColor = ImacProps["color"];

const imacImages: Record<NonNullable<ImacColor>, string> = {
  blue: "https://cdn.21st.dev/assets/localized/de388330f83ed7156b8389d0fe4a4271f5d39acc324781e317fe19bba1f0fb4e.png",
  green:
    "https://cdn.21st.dev/assets/localized/fb2040cd1d12782b6d260c3170a4bbdb4109d50a378a542b24d171918009926e.png",
  pink: "https://cdn.21st.dev/assets/localized/bf65767d50f075626b4810a00c235d93c02d336beab65b128c192bb923f56069.png",
  silver:
    "https://cdn.21st.dev/assets/localized/f9e0a1af248e200599b978665fba40a9ea955f9a0ec9a623afd6c0e1af20634c.png",
  yellow:
    "https://cdn.21st.dev/assets/localized/276c5928ad834407fc593ee94262f29fcb42f6063faac9d69142302775073b9a.png",
  orange:
    "https://cdn.21st.dev/assets/localized/f3c3030e98a4294e0d5a83cc73419e550595d31e0da8c5e52fa96972698db434.png",
  purple:
    "https://cdn.21st.dev/assets/localized/3731fdad711ae278ea6b14d48d235f6bcc55955cfdd9141be893e55024f3a71b.png",
};

const sizeClasses = {
  sm: "w-[24rem]",
  md: "w-[32rem]",
  lg: "w-[40rem]",
  xl: "w-[52rem]",
};

export function IMac({
  children,
  className = "",
  size = "md",
  color = "silver",
}: ImacProps) {
  const frameImage = imacImages[color] ?? imacImages.silver;

  return (
    <div
      className={`
        relative inline-block
        ${sizeClasses[size]}
        aspect-[16/11]
        ${className}
      `}
    >
      <img
        src={frameImage}
        alt={"iMac"}
        className="pointer-events-none absolute inset-0 z-10 h-full w-full select-none object-contain"
      />

      <div
        className={`
          absolute left-[12%] right-[12%] top-[3.8%] bottom-[32%] overflow-hidden bg-background
          ${[size]}
        `}
      >
        <div className="h-full w-full overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
export default IMac;
