// Subject: Your receipt from {_productName}

import * as React from "react";

/**
 * jsx-email ships components designed to be compiled server-side into
 * email-safe HTML (it depends on Node builtins and can't be bundled for the
 * browser). For in-app preview we swap them for lightweight DOM equivalents
 * with the same names/props so the rest of the template is unchanged.
 */
type DivProps = React.HTMLAttributes<HTMLDivElement>;

const Html = ({ children, ...rest }: DivProps) => (
  <div {...rest}>{children}</div>
);
const Head = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
const Preview = (_props: { children?: React.ReactNode }) => null;
const Font = (_props: Record<string, unknown>) => null;
const Tailwind = ({ children }: { children?: React.ReactNode }) => (
  <>{children}</>
);
const Body = ({ children, ...rest }: DivProps) => (
  <div {...rest}>{children}</div>
);
const Container = ({ children, ...rest }: DivProps) => (
  <div {...rest}>{children}</div>
);
const Section = ({ children, ...rest }: DivProps) => (
  <div {...rest}>{children}</div>
);
const Row = ({ children, style, ...rest }: DivProps) => (
  <div style={{ display: "flex", width: "100%", ...style }} {...rest}>
    {children}
  </div>
);
const Column = ({ children, ...rest }: DivProps) => (
  <div {...rest}>{children}</div>
);
const Text = ({
  children,
  style,
  ...rest
}: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p style={{ margin: 0, ...style }} {...rest}>
    {children}
  </p>
);
const Img = (props: React.ImgHTMLAttributes<HTMLImageElement>) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img {...props} />
);
const Hr = (props: React.HTMLAttributes<HTMLHRElement>) => <hr {...props} />;
const Link = ({
  children,
  ...rest
}: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
  <a {...rest}>{children}</a>
);

const DefaultFonts = () => (
  <>
    <style
      dangerouslySetInnerHTML={{
        __html: `@import url('https://rsms.me/inter/inter.css');`,
      }}
    />
    <Font
      fontFamily="Inter"
      fallbackFontFamily={["Arial", "sans-serif"]}
      webFont={{
        format: "truetype",
        url: "https://cdn.21st.dev/assets/mirror/d0/d0f4bc7faca468376e3db9b5e57afcdc2192134c9ac82a9511f32767b56853a4.ttf",
      }}
      fontWeight={400}
      fontStyle="normal"
    />
    <Font
      fontFamily="Inter"
      fallbackFontFamily={["Arial", "sans-serif"]}
      webFont={{
        format: "truetype",
        url: "https://cdn.21st.dev/assets/mirror/8c/8c883f63b2c4157d997319f2c8bc6995ed4357ef371940d31ca159004a4aae63.ttf",
      }}
      fontWeight={500}
      fontStyle="normal"
    />
    <Font
      fontFamily="Inter"
      fallbackFontFamily={["Arial", "sans-serif"]}
      webFont={{
        format: "truetype",
        url: "https://cdn.21st.dev/assets/mirror/e7/e7a1aaf7eda9f2fad4131725fa556265ec75ca7b2d756260173a040363e8d4f7.ttf",
      }}
      fontWeight={600}
      fontStyle="normal"
    />
  </>
);

const defaultTheme = {
  borderRadius: "6px",
  borderRadiusLg: "12px",
  button: {
    primary: {
      backgroundColor: "#111827",
      borderRadius: "6px",
      color: "#ffffff",
      fontSize: "14px",
      fontWeight: "500",
      paddingX: "24px",
      paddingY: "12px",
    },
    secondary: {
      backgroundColor: "transparent",
      border: "1px solid #e5e7eb",
      borderRadius: "6px",
      color: "#111827",
      fontSize: "14px",
      fontWeight: "500",
      paddingX: "24px",
      paddingY: "12px",
    },
  },
  colorBackground: "#ffffff",
  colorBackgroundMuted: "#f9fafb",
  colorBackgroundSubtle: "#f3f4f6",
  colorBorder: "#e5e7eb",
  colorBorderSubtle: "#f3f4f6",
  colorDanger: "#ef4444",
  colorPrimary: "#111827",
  colorPrimaryForeground: "#ffffff",
  colorPrimaryHover: "#374151",
  colorSuccess: "#10b981",
  colorText: "#111827",
  colorTextMuted: "#6b7280",
  colorTextSubtle: "#9ca3af",
  colorWarning: "#f59e0b",
  containerWidth: "600px",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontFamilyMono: '"Menlo", "Monaco", "Courier New", monospace',
  fontSizeBase: "14px",
  fontSizeHeading: "28px",
  fontSizeLg: "16px",
  fontSizeSm: "12px",
  fontSizeXl: "20px",
  fontWeightBold: "600",
  fontWeightMedium: "500",
  fontWeightNormal: "400",
  lineHeightBase: "1.6",
  spacingBase: "24px",
  spacingLg: "32px",
  spacingXl: "48px",
};

const stripeTheme = {
  borderRadius: "6px",
  borderRadiusLg: "12px",
  button: {
    primary: {
      backgroundColor: "#635bff",
      borderRadius: "6px",
      color: "#ffffff",
      fontSize: "14px",
      fontWeight: "500",
      paddingX: "24px",
      paddingY: "12px",
    },
    secondary: {
      backgroundColor: "transparent",
      border: "1px solid #e6ebf1",
      borderRadius: "6px",
      color: "#635bff",
      fontSize: "14px",
      fontWeight: "500",
      paddingX: "24px",
      paddingY: "12px",
    },
  },
  colorBackground: "#ffffff",
  colorBackgroundMuted: "#f6f9fc",
  colorBackgroundSubtle: "#f3f4f6",
  colorBorder: "#e6ebf1",
  colorBorderSubtle: "#f3f4f6",
  colorDanger: "#ef4444",
  colorPrimary: "#635bff",
  colorPrimaryForeground: "#ffffff",
  colorPrimaryHover: "#5851db",
  colorSuccess: "#10b981",
  colorText: "#111827",
  colorTextMuted: "#6b7280",
  colorTextSubtle: "#9ca3af",
  colorWarning: "#f59e0b",
  containerWidth: "600px",
  fontFamily: '"Söhne", "ui-sans-serif", system-ui, sans-serif',
  fontFamilyMono: '"Menlo", "Monaco", "Courier New", monospace',
  fontSizeBase: "14px",
  fontSizeHeading: "28px",
  fontSizeLg: "16px",
  fontSizeSm: "12px",
  fontSizeXl: "20px",
  fontWeightBold: "600",
  fontWeightMedium: "500",
  fontWeightNormal: "400",
  lineHeightBase: "1.6",
  spacingBase: "24px",
  spacingLg: "32px",
  spacingXl: "48px",
};

interface ProductCardProps {
  imageUrl?: string;
  name?: string;
  price?: string;
  quantity?: number;
  ctaLabel?: string;
  ctaHref?: string;
}

const ProductCardSection = ({
  imageUrl,
  name = "Product Name",
  price = "$99.00",
  quantity = 1,
  ctaLabel = "View Details",
  ctaHref = "#",
}: Omit<ProductCardProps, "theme">) => (
  <Section
    style={{
      backgroundColor: defaultTheme.colorBackground,
      border: `1px solid ${defaultTheme.colorBorder}`,
      borderRadius: "8px",
      padding: "24px",
    }}
  >
    <Row>
      <Column style={{ verticalAlign: "top", width: "100px" }}>
        {imageUrl ? (
          <Img
            src={imageUrl}
            alt={name}
            width={100}
            style={{
              borderRadius: "8px",
              height: "auto",
              maxWidth: "100%",
              objectFit: "cover",
            }}
          />
        ) : null}
      </Column>
      <Column style={{ paddingLeft: "24px", verticalAlign: "top" }}>
        <Text
          style={{
            color: defaultTheme.colorText,
            fontSize: defaultTheme.fontSizeBase,
            fontWeight: defaultTheme.fontWeightMedium,
            marginBottom: "8px",
          }}
        >
          {name}
        </Text>
        <Text
          style={{
            color: defaultTheme.colorText,
            fontSize: defaultTheme.fontSizeLg,
            fontWeight: defaultTheme.fontWeightBold,
          }}
        >
          {price}
          {quantity > 1 ? (
            <span
              style={{
                color: defaultTheme.colorTextMuted,
                fontSize: defaultTheme.fontSizeSm,
                marginLeft: "8px",
              }}
            >
              {" "}
              x {quantity}
            </span>
          ) : null}
        </Text>
        {ctaLabel ? (
          <Text style={{ marginTop: "8px" }}>
            <Link
              href={ctaHref}
              style={{
                color: defaultTheme.colorPrimary,
                display: "inline-block",
                fontSize: defaultTheme.fontSizeSm,
                textDecoration: "none",
              }}
            >
              {ctaLabel}
            </Link>
          </Text>
        ) : null}
      </Column>
    </Row>
  </Section>
);

interface ReceiptItem {
  name: string;
  imageUrl?: string;
  price: string;
  quantity?: number;
}

interface Props {
  orderNumber?: string;
  customerName?: string;
  items?: ReceiptItem[];
  subtotal?: string;
  tax?: string;
  total?: string;
  supportHref?: string;
  _productName?: string;
}

export const ReceiptStripe = ({
  orderNumber = "INV-123",
  customerName = "John",
  items = [{ name: "Product 1", price: "$99.00", quantity: 1 }],
  subtotal = "$99.00",
  tax = "$7.92",
  total = "$106.92",
  supportHref = "#",
  _productName = "Stripe",
}: Props) => {
  void _productName;

  const t = stripeTheme;

  return (
    <Html>
      <Head>
        <DefaultFonts />
      </Head>
      <Preview>Your receipt</Preview>
      <Tailwind>
        <Body
          style={{
            backgroundColor: t.colorBackground,
            fontFamily: t.fontFamily,
            margin: 0,
          }}
        >
          <Container style={{ maxWidth: t.containerWidth, padding: "32px" }}>
            <Section style={{ paddingTop: t.spacingXl }}>
              <Text
                style={{
                  color: t.colorText,
                  fontSize: "28px",
                  fontWeight: t.fontWeightBold,
                  letterSpacing: "-0.025em",
                  marginBottom: "4px",
                }}
              >
                Invoice
              </Text>
              <Text
                style={{
                  color: t.colorTextMuted,
                  fontSize: t.fontSizeBase,
                  marginBottom: "32px",
                }}
              >
                {orderNumber} • {customerName}
              </Text>
            </Section>

            <Section>
              {items.map((item, index) => (
                <ProductCardSection
                  key={index}
                  imageUrl={item.imageUrl}
                  name={item.name}
                  price={item.price}
                  quantity={item.quantity}
                />
              ))}
            </Section>

            <Section style={{ marginTop: "16px" }}>
              <Row>
                <Column>
                  <Text
                    style={{
                      color: t.colorTextMuted,
                      fontSize: t.fontSizeBase,
                    }}
                  >
                    Subtotal
                  </Text>
                </Column>
                <Column style={{ textAlign: "right" }}>
                  <Text
                    style={{
                      color: t.colorText,
                      fontSize: t.fontSizeBase,
                      fontWeight: t.fontWeightMedium,
                      textAlign: "right",
                    }}
                  >
                    {subtotal}
                  </Text>
                </Column>
              </Row>
              <Row>
                <Column>
                  <Text
                    style={{
                      color: t.colorTextMuted,
                      fontSize: t.fontSizeBase,
                    }}
                  >
                    Tax
                  </Text>
                </Column>
                <Column style={{ textAlign: "right" }}>
                  <Text
                    style={{
                      color: t.colorText,
                      fontSize: t.fontSizeBase,
                      fontWeight: t.fontWeightMedium,
                      textAlign: "right",
                    }}
                  >
                    {tax}
                  </Text>
                </Column>
              </Row>
              <Hr
                style={{
                  borderColor: t.colorBorder,
                  marginBottom: "16px",
                  marginTop: "16px",
                }}
              />
              <Row>
                <Column>
                  <Text
                    style={{
                      color: t.colorText,
                      fontSize: t.fontSizeLg,
                      fontWeight: t.fontWeightBold,
                    }}
                  >
                    Total
                  </Text>
                </Column>
                <Column style={{ textAlign: "right" }}>
                  <Text
                    style={{
                      color: t.colorText,
                      fontSize: t.fontSizeLg,
                      fontWeight: t.fontWeightBold,
                      textAlign: "right",
                    }}
                  >
                    {total}
                  </Text>
                </Column>
              </Row>
            </Section>

            <Text
              style={{
                color: t.colorTextMuted,
                fontSize: t.fontSizeSm,
                marginTop: "32px",
              }}
            >
              Need help?{" "}
              <Link
                href={supportHref}
                style={{ color: t.colorText, textDecoration: "underline" }}
              >
                Contact support
              </Link>
            </Text>
          </Container>
        </Body>
      </Tailwind>
    </Html>
  );
};

ReceiptStripe.PreviewProps = {
  _productName: "Stripe",
  customerName: "John Doe",
  items: [{ name: "Subscription", price: "$99.00", quantity: 1 }],
  orderNumber: "INV-12345",
  subtotal: "$99.00",
  supportHref: "https://example.com/support",
  tax: "$7.92",
  total: "$106.92",
} satisfies Props;

export default ReceiptStripe;
