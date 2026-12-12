// Consultancy template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/consultancy/). They are artwork, not photographs: replace the `media.src` values with your own.
//  - Forms: set `action` on the contact form (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarCentered, { spec as NavbarCenteredSpec } from '../blocks/navbar-centered';
import HeroMinimal, { spec as HeroMinimalSpec } from '../blocks/hero-minimal';
import FeaturesList, { spec as FeaturesListSpec } from '../blocks/features-list';
import CaseStudyBeforeAfter, { spec as CaseStudyBeforeAfterSpec } from '../blocks/case-study-before-after';
import StepsTimeline, { spec as StepsTimelineSpec } from '../blocks/steps-timeline';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../blocks/testimonial-quote';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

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

export default function ConsultancyTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarCentered
          props={{
            ...NavbarCenteredSpec.defaults,
            ...{
              "brand": "Northlight Studio",
              "links": [
                {
                  "label": "Services",
                  "href": "#services"
                },
                {
                  "label": "Case study",
                  "href": "#story"
                },
                {
                  "label": "Process",
                  "href": "#process"
                },
                {
                  "label": "Contact",
                  "href": "#contact"
                }
              ],
              "secondary": {
                "label": "Journal",
                "href": "https://example.com/journal"
              },
              "cta": {
                "label": "Start a project",
                "href": "#contact"
              }
            },
          } as typeof NavbarCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroMinimal
          props={{
            ...HeroMinimalSpec.defaults,
            ...{
              "primary": {
                "label": "See our work",
                "href": "#story"
              }
            },
          } as typeof HeroMinimalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="services" tone="muted">
        <FeaturesList
          props={{
            ...FeaturesListSpec.defaults,
            ...{
              "link": {
                "label": "See how a project runs",
                "href": "#process"
              }
            },
          } as typeof FeaturesListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="story">
        <CaseStudyBeforeAfter
          props={{
            ...CaseStudyBeforeAfterSpec.defaults,
            ...{
              "link": {
                "label": "Read the full case study",
                "href": "https://example.com/work/fjordworks"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/scr-shell.avif",
                "alt": "Klarhimmel UI app shell: a sidebar of sections beside a bookings overview with four figures",
                "srcDark": "https://ui.klarhimmel.com/pictures/scr-shell-dark.avif"
              }
            },
          } as typeof CaseStudyBeforeAfterSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="process" tone="muted"><StepsTimeline props={StepsTimelineSpec.defaults} /></BlockSurface>
      <BlockSurface id="proof">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                "alt": "Portrait of Ingrid Solberg",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="contact" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="footer">
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "links": [
                {
                  "label": "Services",
                  "href": "#services"
                },
                {
                  "label": "Process",
                  "href": "#process"
                },
                {
                  "label": "Case study",
                  "href": "#story"
                },
                {
                  "label": "Contact",
                  "href": "#contact"
                }
              ]
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
