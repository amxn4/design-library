// App launch template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/app-launch/). They are artwork, not photographs: replace the `media.src` values with your own photos.
//  - Forms: set `action` on the waitlist card (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroPrompt, { spec as HeroPromptSpec } from '../blocks/hero-prompt';
import FeaturesBento, { spec as FeaturesBentoSpec } from '../blocks/features-bento';
import StepsMedia, { spec as StepsMediaSpec } from '../blocks/steps-media';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../blocks/testimonial-quote';
import NewsletterCard, { spec as NewsletterCardSpec } from '../blocks/newsletter-card';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import FooterWordmark, { spec as FooterWordmarkSpec } from '../blocks/footer-wordmark';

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

export default function AppLaunchTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...NavbarSimpleSpec.defaults,
            ...{
              "brand": "Lumo",
              "links": [
                {
                  "label": "Features",
                  "href": "#features"
                },
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Join the waitlist",
                "href": "#waitlist"
              },
              "secondary": {
                "label": "Journal",
                "href": "https://example.com/journal"
              },
              "themeToggle": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroPrompt
          props={{
            ...HeroPromptSpec.defaults,
            ...{
              "eyebrow": "Opening to 500 readers in November",
              "title": "Remember every book you have ever meant to finish",
              "description": "Lumo keeps your reading life in one calm place: what you are on, what is next, and the sentences you did not want to lose.",
              "placeholder": "Tell Lumo what you are reading…",
              "submit": "Try it",
              "suggestions": [
                "I just finished Piranesi",
                "Add a book about the sea",
                "What was that quote about libraries?"
              ],
              "note": "Free during the beta. iOS and web."
            },
          } as typeof HeroPromptSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="features" tone="muted">
        <FeaturesBento
          props={{
            ...FeaturesBentoSpec.defaults,
            ...{
              "eyebrow": "What it does",
              "title": "A shelf that remembers for you",
              "description": "Three small ideas, done carefully.",
              "tiles": [
                {
                  "layout": "lg",
                  "icon": "book",
                  "title": "Highlights that find their way back",
                  "description": "Photograph a page and Lumo keeps the sentence, the book and the date. Search them years later.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-desk1.avif",
                    "alt": "An open notebook with a pen and pencils on a desk"
                  }
                },
                {
                  "layout": "sm",
                  "icon": "clock",
                  "title": "A pace, not a streak",
                  "description": "See how you actually read, without guilt.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/scr-dashboard.avif",
                    "alt": "A hotel dashboard with a sidebar, summary cards and a revenue chart",
                    "srcDark": "https://ui.klarhimmel.com/pictures/scr-dashboard-dark.avif"
                  }
                },
                {
                  "layout": "sm",
                  "icon": "heart",
                  "title": "Lend and borrow",
                  "description": "Know who has your copy of Piranesi.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/scr-table.avif",
                    "alt": "A sortable table of arrivals with guest, nights and arrival date",
                    "srcDark": "https://ui.klarhimmel.com/pictures/scr-table-dark.avif"
                  }
                },
                {
                  "layout": "lg",
                  "icon": "sparkles",
                  "title": "Ask your shelf",
                  "description": "\"What was that book about the lighthouse?\" Lumo finds the book, the page and the sentence, and keeps your library private by default.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-book3.avif",
                    "alt": "A wooden shelf of books"
                  }
                }
              ]
            },
          } as typeof FeaturesBentoSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how">
        <StepsMedia
          props={{
            ...StepsMediaSpec.defaults,
            ...{
              "eyebrow": "How it works",
              "title": "From book to remembered in a minute",
              "description": "Nothing to set up, nothing to learn.",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-phone2.avif",
                "alt": "A smartphone on a wooden table"
              },
              "steps": [
                {
                  "title": "Add what you are reading",
                  "description": "Scan the barcode or type the title. Lumo fills in the rest."
                },
                {
                  "title": "Save the sentences that matter",
                  "description": "Point your camera at a page and tap. The text is saved, not just the photo."
                },
                {
                  "title": "Ask for them later",
                  "description": "Search in your own words and Lumo finds the page."
                }
              ],
              "cta": {
                "label": "Join the waitlist",
                "href": "#waitlist"
              }
            },
          } as typeof StepsMediaSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="proof" tone="muted">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "quote": "I have kept a reading diary for twenty years and Lumo is the first thing that feels like it was built by someone who has one.",
              "name": "Karin Åberg",
              "role": "Beta reader",
              "company": "Reads 60 books a year",
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                "alt": "Portrait of Karin Åberg",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="waitlist">
        <NewsletterCard
          props={{
            ...NewsletterCardSpec.defaults,
            ...{
              "eyebrow": "The waitlist",
              "title": "Be one of the first 500",
              "description": "We are letting people in a few at a time so we can listen. Leave your email and we write when your place is ready.",
              "placeholder": "you@example.com",
              "submit": "Join the waitlist",
              "consent": "One email when it is your turn. Nothing else.",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-desk2.avif",
                "alt": "A laptop and open notebooks on a wooden desk"
              },
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof NewsletterCardSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Before you sign up",
              "description": "Still curious? Write to hello@lumo.example.",
              "items": [
                {
                  "question": "When can I get in?",
                  "answer": "We open to the first 500 in November and add about a hundred a week after that."
                },
                {
                  "question": "Will it be free?",
                  "answer": "The beta is free. When we charge, it will be a small yearly price, and everything you saved stays yours either way."
                },
                {
                  "question": "Is Android coming?",
                  "answer": "The web version works on Android today. A native app is next year."
                },
                {
                  "question": "Can I import from another app?",
                  "answer": "Yes, from Goodreads and a plain CSV. Highlights from e-readers come in December."
                },
                {
                  "question": "Who can see my library?",
                  "answer": "Only you. There is no public profile and nothing is shared unless you send it."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterWordmark
          props={{
            ...FooterWordmarkSpec.defaults,
            ...{
              "brand": "Lumo",
              "tagline": "A calm place for your reading life.",
              "columns": [
                {
                  "title": "Lumo",
                  "links": [
                    {
                      "label": "Features",
                      "href": "#features"
                    },
                    {
                      "label": "How it works",
                      "href": "#how"
                    },
                    {
                      "label": "Waitlist",
                      "href": "#waitlist"
                    }
                  ]
                },
                {
                  "title": "Help",
                  "links": [
                    {
                      "label": "Questions",
                      "href": "#faq"
                    },
                    {
                      "label": "Press",
                      "href": "https://example.com/press"
                    }
                  ]
                }
              ],
              "legal": "© 2026 Lumo AB",
              "legalLinks": [
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ]
            },
          } as typeof FooterWordmarkSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
