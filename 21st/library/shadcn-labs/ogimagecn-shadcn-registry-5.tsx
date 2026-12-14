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

// ---- inlined from registry/components/grid-lines.tsx ----
export interface GridLinesProps {
  /** Distance of each line from its edge of the canvas, in px. */
  inset?: number;
  color?: string;
  variant?: "solid" | "dashed";
}

/**
 * Four edge-to-edge guide lines framing the canvas. Place it first inside a
 * `position: "relative"` parent so later siblings paint above it.
 */
export const GridLines = ({
  inset = 64,
  color = "#44403c",
  variant = "dashed",
}: GridLinesProps) => {
  const border = `1px ${variant} ${color}`;

  return (
    // Satori lays out fragments as a zero-size box, so the lines need a real
    // wrapper that covers the parent.
    <div
      style={{
        bottom: 0,
        display: "flex",
        left: 0,
        position: "absolute",
        right: 0,
        top: 0,
      }}
    >
      <div
        style={{
          borderLeft: border,
          bottom: 0,
          left: inset,
          position: "absolute",
          top: 0,
          width: "1px",
        }}
      />
      <div
        style={{
          borderLeft: border,
          bottom: 0,
          position: "absolute",
          right: inset,
          top: 0,
          width: "1px",
        }}
      />
      <div
        style={{
          borderTop: border,
          height: "1px",
          left: 0,
          position: "absolute",
          right: 0,
          top: inset,
        }}
      />
      <div
        style={{
          borderTop: border,
          bottom: inset,
          height: "1px",
          left: 0,
          position: "absolute",
          right: 0,
        }}
      />
    </div>
  );
};

export interface ShadcnRegistry5Props {
  name: string;
  title: string;
  description?: string;
  logo?: string;
}

export const ShadcnRegistry5 = ({
  name,
  title,
  description = "",
  logo = "",
}: ShadcnRegistry5Props) => (
  <div
    style={{
      backgroundColor: "#fafafa",
      color: "#0a0a0a",
      display: "flex",
      height: "100%",
      position: "relative",
      width: "100%",
    }}
  >
    {/* Grid lines — matching grid/index.tsx */}
    <GridLines />

    {/* Main content — absolutely positioned in center */}
    <div
      style={{
        alignItems: "center",
        bottom: "128px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        left: "128px",
        position: "absolute",
        right: "128px",
        textAlign: "center",
        top: "128px",
        width: "896px",
      }}
    >
      {/* Logo + Name */}
      <div
        style={{
          alignItems: "center",
          display: "flex",
          gap: "12px",
          marginBottom: "32px",
        }}
      >
        <BrandMark background="rgba(0,0,0,0.3)" radius={12} src={logo} />
        <div style={{ color: "#18181b", fontSize: "28px", fontWeight: 600 }}>
          {name}
        </div>
      </div>

      {/* Title */}
      <div
        style={{
          display: "flex",
          fontSize: title.length > 30 ? 72 : 88,
          fontWeight: 800,
          letterSpacing: "-0.04em",
          lineHeight: 1,
          textWrap: "balance",
        }}
      >
        {title}
      </div>

      {/* Description */}
      {description ? (
        <div
          style={{
            color: "#71717a",
            display: "flex",
            fontSize: "28px",
            fontWeight: 400,
            lineHeight: 1.5,
            marginTop: "32px",
            textWrap: "balance",
          }}
        >
          {description}
        </div>
      ) : null}
    </div>
  </div>
);

export default ShadcnRegistry5
