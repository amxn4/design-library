import { type CSSProperties, type ReactNode } from "react"

// ---- inlined from registry/components/avatar.tsx ----
export interface AvatarProps {
  /** Person's name. Its initials fill the circle when `src` is empty. */
  name: string;
  /** Image URL or data URI. Satori decodes PNG, JPEG, and GIF only. */
  src?: string;
  size?: number;
  background?: string;
  color?: string;
  style?: CSSProperties;
}

export const Avatar = ({
  name,
  src,
  size = 72,
  background = "#7c3aed",
  color = "#ffffff",
  style,
}: AvatarProps) =>
  src ? (
    // Satori can paint `alt` text onto the image, so it stays empty.
    <img
      alt=""
      height={size}
      src={src}
      width={size}
      style={{
        borderRadius: "999px",
        flexShrink: 0,
        objectFit: "cover",
        ...style,
      }}
    />
  ) : (
    <div
      style={{
        alignItems: "center",
        backgroundColor: background,
        borderRadius: "999px",
        color,
        display: "flex",
        flexShrink: 0,
        fontSize: Math.round(size * 0.42),
        fontWeight: 700,
        height: size,
        justifyContent: "center",
        width: size,
        ...style,
      }}
    >
      {name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part.charAt(0))
        .join("")
        .toUpperCase()}
    </div>
  );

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

export interface BlogProps {
  category: string;
  title: string;
  excerpt: string;
  author: string;
  meta: string;
  avatar?: string;
  brand: string;
  logo?: string;
}

export const Blog = ({
  category,
  title,
  excerpt,
  author,
  meta,
  avatar,
  brand,
  logo,
}: BlogProps) => (
  <div
    style={{
      backgroundColor: "#ffffff",
      color: "#0a0a0a",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      justifyContent: "space-between",
      padding: "80px",
      position: "relative",
      width: "100%",
    }}
  >
    <Badge
      background="rgba(124,58,237,0.15)"
      color="#7c3aed"
      style={{ alignSelf: "flex-start", letterSpacing: "0.02em" }}
      uppercase
    >
      {category}
    </Badge>

    <div style={{ display: "flex", flexDirection: "column" }}>
      <div
        style={{
          display: "block",
          fontSize: title.length > 48 ? 64 : 78,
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
          color: "#52525b",
          display: "block",
          fontSize: "34px",
          lineClamp: 2,
          lineHeight: 1.4,
          marginTop: "28px",
          maxWidth: "920px",
          wordBreak: "break-word",
        }}
      >
        {excerpt}
      </div>
    </div>

    <div style={{ alignItems: "center", display: "flex", gap: "20px" }}>
      <Avatar name={author} src={avatar} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: "30px", fontWeight: 600 }}>
          {author}
        </div>
        <div style={{ color: "#71717a", display: "flex", fontSize: "24px" }}>
          {meta}
        </div>
      </div>
    </div>

    <div
      style={{
        alignItems: "center",
        display: "flex",
        gap: "12px",
        position: "absolute",
        right: "80px",
        top: "80px",
      }}
    >
      <BrandMark background="#7c3aed" src={logo} />
      <div
        style={{
          fontSize: "32px",
          fontWeight: 700,
        }}
      >
        {brand}
      </div>
    </div>
  </div>
);

export default Blog
