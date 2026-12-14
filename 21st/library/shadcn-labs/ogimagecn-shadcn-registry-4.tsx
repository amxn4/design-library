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

export interface ShadcnRegistry4Props {
  name: string;
  title: string;
  url?: string;
  logo?: string;
}

export const ShadcnRegistry4 = ({
  name,
  title,
  url = "",
  logo = "",
}: ShadcnRegistry4Props) => (
  <div
    style={{
      alignItems: "center",
      backgroundColor: "#0a0a0a",
      backgroundImage:
        "radial-gradient(ellipse at 50% 100%, rgba(255,255,255,0.1), transparent 70%)",
      backgroundSize: "100% 100%",
      color: "#fafafa",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      justifyContent: "center",
      padding: "80px",
      position: "relative",
      width: "100%",
    }}
  >
    {/* Logo + Name */}
    <div
      style={{
        alignItems: "center",
        display: "flex",
        gap: "16px",
        marginBottom: "48px",
      }}
    >
      <BrandMark
        background="rgba(255,255,255,0.3)"
        radius={12}
        size={56}
        src={logo}
      />
      <div
        style={{ fontSize: "40px", fontWeight: 600, letterSpacing: "-0.02em" }}
      >
        {name}
      </div>
    </div>

    {/* Title with alternating word colors */}
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        fontSize: title.length > 60 ? 52 : 64,
        fontWeight: 700,
        justifyContent: "center",
        letterSpacing: "-0.03em",
        lineHeight: 1.15,
        maxWidth: "900px",
        textAlign: "center",
        textWrap: "balance",
      }}
    >
      {title.split(" ").map((word, i) => (
        <span
          key={i}
          style={{
            color: i % 2 === 0 ? "#71717a" : "#fafafa",
            marginRight: "0.3em",
          }}
        >
          {word}
        </span>
      ))}
    </div>

    {/* URL */}
    {url ? (
      <div
        style={{
          color: "#52525b",
          fontSize: "24px",
          fontWeight: 500,
          letterSpacing: "0.02em",
          marginTop: "48px",
        }}
      >
        {url}
      </div>
    ) : null}
  </div>
);

export default ShadcnRegistry4
