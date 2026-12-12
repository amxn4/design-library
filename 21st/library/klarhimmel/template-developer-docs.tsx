// Developer docs template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Forms: set `action` on the footer newsletter (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroCode, { spec as HeroCodeSpec } from '../blocks/hero-code';
import FeaturesTerminal, { spec as FeaturesTerminalSpec } from '../blocks/features-terminal';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import AboutTimeline, { spec as AboutTimelineSpec } from '../blocks/about-timeline';
import LogosStrip, { spec as LogosStripSpec } from '../blocks/logos-strip';
import CtaBand, { spec as CtaBandSpec } from '../blocks/cta-band';
import FooterColumns, { spec as FooterColumnsSpec } from '../blocks/footer-columns';

const style: Style = {
  "preset": "Klarhimmel",
  "mode": "light",
  "colors": {
    "canvas": "#faf9f7",
    "surface": "#ffffff",
    "ink": "#17171a",
    "muted": "#6b6b75",
    "line": "#e8e6e1",
    "accent": "#1c6ee0",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0b0b0d",
    "surface": "#1a1a1f",
    "ink": "#f2f1ee",
    "muted": "#8f8f9a",
    "line": "#383842",
    "accent": "#5b9bf5",
    "accentFg": "#0b1a2c"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "Geist Mono"
  },
  "radius": 8,
  "size": 16
};

export default function DeveloperDocsTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...NavbarSimpleSpec.defaults,
            ...{
              "brand": "Lodestar",
              "links": [
                {
                  "label": "Quickstart",
                  "href": "#quickstart"
                },
                {
                  "label": "Guides",
                  "href": "#guides"
                },
                {
                  "label": "Changelog",
                  "href": "#changelog"
                },
                {
                  "label": "Reference",
                  "href": "https://example.com/reference"
                }
              ],
              "cta": {
                "label": "Get an API key",
                "href": "#start"
              },
              "secondary": {
                "label": "GitHub",
                "href": "https://example.com/github"
              },
              "themeToggle": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroCode
          props={{
            ...HeroCodeSpec.defaults,
            ...{
              "eyebrow": "Lodestar API 2.4",
              "title": "Maps, routes and places in one API",
              "description": "Geocoding, routing and tiles with one key and one client library. Typed, documented, and fast from the first request.",
              "command": "npm install @lodestar/sdk",
              "primary": {
                "label": "Read the quickstart",
                "href": "#quickstart"
              },
              "secondary": {
                "label": "API reference",
                "href": "https://example.com/reference"
              }
            },
          } as typeof HeroCodeSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="demo" tone="muted">
        <FeaturesTerminal
          props={{
            ...FeaturesTerminalSpec.defaults,
            ...{
              "eyebrow": "See it work",
              "title": "From install to a route in one terminal",
              "description": "Every call is a typed function, and every response is documented down to the field.",
              "link": {
                "label": "Open the playground",
                "href": "https://example.com/playground"
              },
              "terminal": {
                "command": "npx lodestar route Göteborg Malmö",
                "output": "Route found in 41 ms: 283 km, 2 h 52 min, via E6"
              },
              "prompt": {
                "label": "Ask the docs",
                "text": "How do I avoid tolls on a route?"
              }
            },
          } as typeof FeaturesTerminalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quickstart">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Quickstart",
              "title": "Your first request in three steps",
              "description": "Takes about five minutes. You need Node 20 or later.",
              "layout": "list",
              "items": [
                {
                  "title": "Install the SDK",
                  "description": "One package, no peer dependencies.",
                  "meta": "Terminal",
                  "code": "npm install @lodestar/sdk"
                },
                {
                  "title": "Create a client with your key",
                  "description": "Keys are scoped per project. Keep yours out of the browser.",
                  "meta": "client.ts",
                  "code": "import { Lodestar } from \"@lodestar/sdk\";\nconst lodestar = new Lodestar({ key: process.env.LODESTAR_KEY });"
                },
                {
                  "title": "Ask for a route",
                  "description": "Distances are in metres, durations in seconds.",
                  "meta": "route.ts",
                  "code": "const route = await lodestar.route({ from: \"Göteborg\", to: \"Malmö\" });"
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="guides" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "columns": "3",
              "eyebrow": "Guides",
              "title": "Learn the parts you need",
              "description": "Short guides, each with a runnable example.",
              "items": [
                {
                  "icon": "compass",
                  "title": "Geocoding",
                  "description": "Turn an address into coordinates and back, in forty languages."
                },
                {
                  "icon": "zap",
                  "title": "Routing",
                  "description": "Fastest, shortest and avoiding tolls, with alternatives."
                },
                {
                  "icon": "globe",
                  "title": "Map tiles",
                  "description": "Vector tiles for any client, styled in one JSON file."
                },
                {
                  "icon": "lock",
                  "title": "Authentication",
                  "description": "Keys, scopes, rotation and signed requests."
                },
                {
                  "icon": "gauge",
                  "title": "Rate limits",
                  "description": "Quotas, retries and how to stay under them."
                },
                {
                  "icon": "code",
                  "title": "Webhooks",
                  "description": "Get told when a long job finishes, with signed payloads."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="changelog">
        <AboutTimeline
          props={{
            ...AboutTimelineSpec.defaults,
            ...{
              "eyebrow": "Changelog",
              "title": "What shipped lately",
              "lead": "Every release, with the breaking changes called out first. Subscribe below to get them by email.",
              "items": [
                {
                  "year": "v2.4",
                  "title": "Alternative routes",
                  "description": "Ask for up to three alternatives, each with its own duration and distance."
                },
                {
                  "year": "v2.3",
                  "title": "Faster geocoding",
                  "description": "Median latency down from 90 to 41 milliseconds. No code changes needed."
                },
                {
                  "year": "v2.2",
                  "title": "Signed webhooks",
                  "description": "Verify every payload with a shared secret. Unsigned webhooks are deprecated."
                },
                {
                  "year": "v2.1",
                  "title": "Vector tiles",
                  "description": "Tile styles in JSON, with a live editor in the dashboard."
                }
              ]
            },
          } as typeof AboutTimelineSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="used-by" tone="muted">
        <LogosStrip
          props={{
            ...LogosStripSpec.defaults,
            ...{
              "title": "Built on Lodestar",
              "description": "Teams that ship maps with it.",
              "logos": [
                {
                  "name": "Fraktia"
                },
                {
                  "name": "Cykelkollen"
                },
                {
                  "name": "Vägvisaren"
                },
                {
                  "name": "Rutten"
                },
                {
                  "name": "Kartlabbet"
                },
                {
                  "name": "Hamnguiden"
                }
              ]
            },
          } as typeof LogosStripSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="start" tone="inverse">
        <CtaBand
          props={{
            ...CtaBandSpec.defaults,
            ...{
              "title": "Get a key and make your first call",
              "description": "Free up to 50,000 requests a month. No card.",
              "primary": {
                "label": "Get an API key",
                "href": "#start"
              },
              "secondary": {
                "label": "Read the reference",
                "href": "https://example.com/reference"
              }
            },
          } as typeof CtaBandSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="footer" tone="muted">
        <FooterColumns
          props={{
            ...FooterColumnsSpec.defaults,
            ...{
              "brand": "Lodestar",
              "tagline": "Maps, routes and places in one API.",
              "columns": [
                {
                  "title": "Docs",
                  "links": [
                    {
                      "label": "Quickstart",
                      "href": "#quickstart"
                    },
                    {
                      "label": "Guides",
                      "href": "#guides"
                    },
                    {
                      "label": "Changelog",
                      "href": "#changelog"
                    }
                  ]
                },
                {
                  "title": "Developers",
                  "links": [
                    {
                      "label": "Reference",
                      "href": "https://example.com/reference"
                    },
                    {
                      "label": "SDKs",
                      "href": "https://example.com/sdks"
                    },
                    {
                      "label": "Status",
                      "href": "https://example.com/status"
                    }
                  ]
                },
                {
                  "title": "Company",
                  "links": [
                    {
                      "label": "About",
                      "href": "https://example.com/about"
                    },
                    {
                      "label": "Security",
                      "href": "https://example.com/security"
                    },
                    {
                      "label": "Contact",
                      "href": "https://example.com/contact"
                    }
                  ]
                }
              ],
              "legal": "© 2026 Lodestar AB",
              "newsletter": {
                "title": "Release notes by email",
                "placeholder": "you@example.com",
                "submit": "Subscribe",
                "note": "Only releases, about twice a month.",
                "action": "/replace-with-your-endpoint",
                "method": "post"
              },
              "legalLinks": [
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                },
                {
                  "label": "Terms",
                  "href": "https://example.com/terms"
                }
              ]
            },
          } as typeof FooterColumnsSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
