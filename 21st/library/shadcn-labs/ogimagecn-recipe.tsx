import { type CSSProperties, type ReactNode } from "react"

// ---- inlined from registry/components/badge.tsx ----
export interface BadgeProps {
  children: ReactNode;
  color?: string;
  background?: string;
  /** Draws a 1px solid border in this color. */
  borderColor?: string;
  uppercase?: boolean;
  style?: CSSProperties;
}

/**
 * Pill label. Column parents stretch it to full width; pass
 * `style={{ alignSelf: "flex-start" }}` to keep it hugging its content.
 */
export const Badge = ({
  children,
  color,
  background,
  borderColor,
  uppercase = false,
  style,
}: BadgeProps) => (
  <div
    style={{
      alignItems: "center",
      borderRadius: "999px",
      display: "flex",
      fontSize: "26px",
      fontWeight: 600,
      gap: "12px",
      padding: "10px 22px",
      // Satori throws on `undefined` style values, so optional ones are spread in.
      ...(background && { backgroundColor: background }),
      ...(borderColor && { border: `1px solid ${borderColor}` }),
      ...(color && { color }),
      ...(uppercase && { letterSpacing: "0.04em", textTransform: "uppercase" }),
      ...style,
    }}
  >
    {children}
  </div>
);

// ---- inlined from registry/components/brand-mark.tsx ----
export interface BrandMarkProps {
  /** Logo URL or data URI. Satori decodes PNG, JPEG, and GIF only. */
  src?: string;
  size?: number;
  radius?: number | string;
  /** Placeholder tile background when `src` is empty. Accepts colors and gradients. */
  background?: string;
  fit?: "contain" | "cover";
  /** Placeholder tile content when `src` is empty, such as a monogram or icon. */
  children?: ReactNode;
  style?: CSSProperties;
}

export const BrandMark = ({
  src,
  size = 40,
  radius = 8,
  background,
  fit = "contain",
  children,
  style,
}: BrandMarkProps) =>
  src ? (
    // Satori can paint `alt` text onto the image, so it stays empty.
    <img
      alt=""
      height={size}
      src={src}
      width={size}
      style={{ borderRadius: radius, flexShrink: 0, objectFit: fit, ...style }}
    />
  ) : (
    <div
      style={{
        alignItems: "center",
        // Satori throws on `undefined` style values.
        ...(background && { background }),
        borderRadius: radius,
        display: "flex",
        flexShrink: 0,
        height: size,
        justifyContent: "center",
        width: size,
        ...style,
      }}
    >
      {children}
    </div>
  );

export interface RecipeProps {
  title: string;
  description: string;
  duration: string;
  servings: string;
  brand: string;
  logo?: string;
}

export const Recipe = ({
  title,
  description,
  duration,
  servings,
  brand,
  logo,
}: RecipeProps) => (
  <div
    style={{
      backgroundColor: "#fffbf5",
      color: "#1c1917",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      justifyContent: "space-between",
      padding: "80px",
      width: "100%",
    }}
  >
    <div style={{ alignItems: "center", display: "flex", gap: "12px" }}>
      <BrandMark background="#ea580c" src={logo} />
      <div style={{ display: "flex", fontSize: "32px", fontWeight: 700 }}>
        {brand}
      </div>
    </div>

    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          display: "block",
          fontSize: title.length > 40 ? 68 : 84,
          fontWeight: 700,
          letterSpacing: "-0.03em",
          lineClamp: 3,
          lineHeight: 1.05,
          maxWidth: "1000px",
          wordBreak: "break-word",
        }}
      >
        {title}
      </div>
      <div
        style={{
          color: "#57534e",
          display: "block",
          fontSize: "34px",
          lineClamp: 2,
          lineHeight: 1.4,
          marginTop: "28px",
          maxWidth: "920px",
          wordBreak: "break-word",
        }}
      >
        {description}
      </div>
    </div>

    <div style={{ display: "flex", gap: "16px" }}>
      <Badge background="rgba(234,88,12,0.12)" color="#c2410c">
        {duration}
      </Badge>
      <Badge background="rgba(234,88,12,0.12)" color="#c2410c">
        {servings}
      </Badge>
    </div>
  </div>
);

export default Recipe
