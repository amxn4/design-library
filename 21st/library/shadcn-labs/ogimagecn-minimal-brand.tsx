import { type CSSProperties, type ReactNode } from "react"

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

export interface MinimalBrandProps {
  brand: string;
  tagline: string;
  logo?: string;
}

export const MinimalBrand = ({ brand, tagline, logo }: MinimalBrandProps) => (
  <div
    style={{
      alignItems: "center",
      backgroundColor: "#fafafa",
      color: "#18181b",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      justifyContent: "center",
      padding: "80px",
      width: "100%",
    }}
  >
    <BrandMark
      background="#18181b"
      radius={20}
      size={88}
      src={logo}
      style={
        logo
          ? undefined
          : { color: "#fafafa", fontSize: "44px", fontWeight: 600 }
      }
    >
      {([...brand][0] ?? "").toUpperCase()}
    </BrandMark>

    <div
      style={{
        display: "flex",
        fontSize: "88px",
        fontWeight: 600,
        letterSpacing: "-0.04em",
        marginTop: "40px",
      }}
    >
      {brand}
    </div>

    <div
      style={{
        color: "#71717a",
        display: "flex",
        fontSize: "32px",
        lineHeight: 1.4,
        marginTop: "16px",
        maxWidth: "860px",
        textAlign: "center",
      }}
    >
      {tagline}
    </div>
  </div>
);

export default MinimalBrand
