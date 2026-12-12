// Hotel template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/hotel/). They are artwork, not photographs: replace the `media.src` values with your own photos.
//  - Forms: set `action` on the footer newsletter (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import BannerPromo, { spec as BannerPromoSpec } from '../blocks/banner-promo';
import NavbarCentered, { spec as NavbarCenteredSpec } from '../blocks/navbar-centered';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import FeaturesBento, { spec as FeaturesBentoSpec } from '../blocks/features-bento';
import GalleryFeatured, { spec as GalleryFeaturedSpec } from '../blocks/gallery-featured';
import TestimonialsWall, { spec as TestimonialsWallSpec } from '../blocks/testimonials-wall';
import PricingSingle, { spec as PricingSingleSpec } from '../blocks/pricing-single';
import FaqGrouped, { spec as FaqGroupedSpec } from '../blocks/faq-grouped';
import ContactOffices, { spec as ContactOfficesSpec } from '../blocks/contact-offices';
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

export default function HotelTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface>
        <BannerPromo
          props={{
            ...BannerPromoSpec.defaults,
            ...{
              "link": {
                "label": "See rooms",
                "href": "#rooms"
              },
              "text": "Two nights for the price of one, Sunday to Thursday."
            },
          } as typeof BannerPromoSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="top">
        <NavbarCentered
          props={{
            ...NavbarCenteredSpec.defaults,
            ...{
              "brand": "Exempelhotellet",
              "links": [
                {
                  "label": "Rooms",
                  "href": "#rooms"
                },
                {
                  "label": "Gallery",
                  "href": "#gallery"
                },
                {
                  "label": "Reviews",
                  "href": "#reviews"
                },
                {
                  "label": "Rates",
                  "href": "#book"
                }
              ],
              "secondary": {
                "label": "Manage booking",
                "href": "https://example.com/booking"
              },
              "cta": {
                "label": "Book a room",
                "href": "#book"
              }
            },
          } as typeof NavbarCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Göteborg, since 1926",
              "title": "Seven rooms above the harbour",
              "description": "A family-run hotel with a rooftop terrace, a long breakfast table and a front desk that remembers your name. Ten minutes on foot from the central station.",
              "primary": {
                "label": "Check dates",
                "href": "#book"
              },
              "secondary": {
                "label": "See the rooms",
                "href": "#rooms"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-hotelbed.avif",
                "alt": "A double bed with white linen under a wall light"
              },
              "command": "",
              "note": "Free cancellation until 48 hours before arrival."
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rooms">
        <FeaturesBento
          props={{
            ...FeaturesBentoSpec.defaults,
            ...{
              "eyebrow": "Rooms and rhythm",
              "title": "Everything a good night needs, nothing it does not",
              "description": "Quiet rooms, real beds and breakfast that is worth getting up for.",
              "tiles": [
                {
                  "layout": "md",
                  "icon": "leaf",
                  "title": "Garden rooms",
                  "description": "Three rooms open onto the garden. Wake to birdsong, not traffic.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-house1.avif",
                    "alt": "A red wooden house with white windows and a white door"
                  }
                },
                {
                  "layout": "md",
                  "icon": "compass",
                  "title": "The corner room",
                  "description": "Our largest, with harbour views on two sides and a bath under the window.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-terr1.avif",
                    "alt": "A terrace with seats at sunset above the sea"
                  }
                },
                {
                  "layout": "sm",
                  "icon": "clock",
                  "title": "Breakfast until 10:30",
                  "description": "Bread from the bakery on the corner.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-brk1.avif",
                    "alt": "A breakfast plate of fruit with orange juice"
                  }
                },
                {
                  "layout": "sm",
                  "icon": "lock",
                  "title": "Late check-in",
                  "description": "A code to the door, so you can arrive at midnight.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-terr2.avif",
                    "alt": "A roof terrace with chairs, tables and lights at night"
                  }
                },
                {
                  "layout": "sm",
                  "icon": "heart",
                  "title": "Dogs welcome",
                  "description": "In four rooms. Biscuits at the desk.",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-fire1.avif",
                    "alt": "A living room with a stone fireplace and a fire lit"
                  }
                }
              ]
            },
          } as typeof FeaturesBentoSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="gallery" tone="muted">
        <GalleryFeatured
          props={{
            ...GalleryFeaturedSpec.defaults,
            ...{
              "featured": {
                "media": {
                  "src": "https://ui.klarhimmel.com/pictures/photo-clean1.avif",
                  "alt": "A bright white kitchen with a marble island"
                },
                "caption": "The roof terrace, ten minutes before sunset"
              },
              "thumbs": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-hotelbed.avif",
                    "alt": "A double bed with white linen under a wall light"
                  },
                  "caption": "Breakfast, weather permitting"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-house1.avif",
                    "alt": "A red wooden house with white windows and a white door"
                  },
                  "caption": "Room 6, the corner"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-terr1.avif",
                    "alt": "A terrace with seats at sunset above the sea"
                  },
                  "caption": "The reading nook"
                }
              ],
              "description": "Seven rooms, one garden and a roof that looks out over the harbour."
            },
          } as typeof GalleryFeaturedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reviews">
        <TestimonialsWall
          props={{
            ...TestimonialsWallSpec.defaults,
            ...{
              "eyebrow": "Guests write",
              "title": "What people say after a night here",
              "items": [
                {
                  "emphasis": "featured",
                  "quote": "Asked for a quiet room and got one with the best view in the building. The breakfast alone is worth the trip.",
                  "name": "Karin Åberg",
                  "role": "Stayed in the corner room"
                },
                {
                  "emphasis": "normal",
                  "quote": "Check-in took ninety seconds and the owner had left a map with her favourite walks.",
                  "name": "Jonas Lind",
                  "role": "Two nights in October"
                },
                {
                  "emphasis": "normal",
                  "quote": "We brought the dog. They brought biscuits. We are coming back.",
                  "name": "Sara Holm",
                  "role": "Weekend with family"
                },
                {
                  "emphasis": "normal",
                  "quote": "Quiet, clean and exactly as photographed, which is rarer than it should be.",
                  "name": "Mikael Dahl",
                  "role": "Business trip"
                },
                {
                  "emphasis": "normal",
                  "quote": "Rooftop terrace at sunset. Say no more.",
                  "name": "Amanda Ek",
                  "role": "Anniversary"
                },
                {
                  "emphasis": "featured",
                  "quote": "I have stayed in a lot of hotels for work. This is the one I told my friends about.",
                  "name": "Henrik Vall",
                  "role": "Stayed four times"
                }
              ]
            },
          } as typeof TestimonialsWallSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <PricingSingle
          props={{
            ...PricingSingleSpec.defaults,
            ...{
              "eyebrow": "Rates",
              "title": "One honest price per night",
              "description": "No resort fee, no cleaning fee. What you see is what you pay, taxes included.",
              "name": "Double room",
              "price": "1 290 kr",
              "period": "per night, for two",
              "includesTitle": "Included in every stay",
              "features": [
                "Breakfast for two",
                "Fast wifi",
                "Late check-in by code",
                "Linen and towels",
                "Use of the roof terrace",
                "Free cancellation until 48 hours before"
              ],
              "cta": {
                "label": "Check availability",
                "href": "https://example.com/booking"
              },
              "note": "Single rooms from 990 kr. Corner room 1 790 kr."
            },
          } as typeof PricingSingleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqGrouped
          props={{
            ...FaqGroupedSpec.defaults,
            ...{
              "eyebrow": "Before you book",
              "title": "Questions guests ask us",
              "description": "Anything else? Call the front desk, we pick up.",
              "groups": [
                {
                  "name": "Arriving",
                  "summary": "Getting here and getting in.",
                  "items": [
                    {
                      "question": "Is there parking?",
                      "answer": "Six spaces behind the house, free for guests, first come first served. The public garage on Torggatan is a four minute walk."
                    },
                    {
                      "question": "What if I arrive late?",
                      "answer": "Check-in is from 15:00. After 22:00 you get a door code by text, and your key is in the box on the wall."
                    }
                  ]
                },
                {
                  "name": "Your stay",
                  "summary": "Rooms, breakfast and the rest.",
                  "items": [
                    {
                      "question": "Is breakfast included?",
                      "answer": "Yes, every morning from 07:30 to 10:30. We can pack a picnic breakfast if you leave early."
                    },
                    {
                      "question": "Do you take dogs?",
                      "answer": "In four of the seven rooms, for 150 kr a night. Please tell us when you book so we can pick the right room."
                    },
                    {
                      "question": "Can I use the roof terrace?",
                      "answer": "Always. It is open from breakfast until ten at night, and blankets live in the basket by the door."
                    }
                  ]
                },
                {
                  "name": "Booking",
                  "summary": "Changes and cancellations.",
                  "items": [
                    {
                      "question": "Can I cancel?",
                      "answer": "Free up to 48 hours before arrival. After that we charge the first night, unless we can rebook the room."
                    },
                    {
                      "question": "Do you take groups?",
                      "answer": "Yes, up to fourteen guests, which is the whole house. Write to us and we will make it work."
                    }
                  ]
                }
              ]
            },
          } as typeof FaqGroupedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="contact" tone="muted">
        <ContactOffices
          props={{
            ...ContactOfficesSpec.defaults,
            ...{
              "eyebrow": "Find us",
              "title": "Exempelgatan 12, Göteborg",
              "description": "Between the harbour and the old town. The green door.",
              "offices": [
                {
                  "city": "The hotel",
                  "address": "Exempelgatan 12\n411 01 Göteborg",
                  "hours": "Front desk 07:00 to 22:00",
                  "email": "hello@example.com",
                  "phone": "+46 31 000 00 00"
                }
              ],
              "note": "From Central Station: tram 3 or 9 to Exempelplatsen, then two minutes on foot."
            },
          } as typeof ContactOfficesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterColumns
          props={{
            ...FooterColumnsSpec.defaults,
            ...{
              "brand": "Exempelhotellet",
              "tagline": "A small hotel above the harbour, since 1926.",
              "columns": [
                {
                  "title": "Stay",
                  "links": [
                    {
                      "label": "Rooms",
                      "href": "#rooms"
                    },
                    {
                      "label": "Rates",
                      "href": "#book"
                    },
                    {
                      "label": "Questions",
                      "href": "#faq"
                    }
                  ]
                },
                {
                  "title": "The house",
                  "links": [
                    {
                      "label": "Gallery",
                      "href": "#gallery"
                    },
                    {
                      "label": "Reviews",
                      "href": "#reviews"
                    },
                    {
                      "label": "Find us",
                      "href": "#contact"
                    }
                  ]
                },
                {
                  "title": "Contact",
                  "links": [
                    {
                      "label": "Call us",
                      "href": "tel:+46310000000"
                    },
                    {
                      "label": "Write to us",
                      "href": "mailto:hello@example.com"
                    },
                    {
                      "label": "Press",
                      "href": "https://example.com/press"
                    }
                  ]
                }
              ],
              "legal": "© 2026 Exempelhotellet AB",
              "newsletter": {
                "title": "News from the house",
                "placeholder": "you@example.com",
                "submit": "Subscribe",
                "note": "Twice a year. No spam.",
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
