// Kids' party venue template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own daylight photos of the rooms, the soft play area and the craft table, with no children's faces unless you have written permission.
//  - Forms: the date request posts to `/replace-with-your-endpoint` with `method: 'post'`; set `action` to your own endpoint. It asks for a name, an email and an optional phone number, so reply by email unless a number is given. The live demo never submits.
//  - Style: soft periwinkle on a pale lilac page, DM Sans throughout, rounded corners, light and dark. Packages, deposit and cancellation are the venue's own rules: change them to yours. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import FeaturesList, { spec as FeaturesListSpec } from '../blocks/features-list';
import StepsTimeline, { spec as StepsTimelineSpec } from '../blocks/steps-timeline';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f7f6fd",
    "surface": "#ffffff",
    "ink": "#1f1d3a",
    "muted": "#55536f",
    "line": "#e2e0f2",
    "accent": "#675fc0",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#14132a",
    "surface": "#1d1c38",
    "ink": "#efeefb",
    "muted": "#b0aed0",
    "line": "#33315a",
    "accent": "#9b8fe8",
    "accentFg": "#14122e"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 16,
  "size": 16
};

export default function KidsPartyVenueTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Little Lantern Party House",
              "links": [
                {
                  "label": "Packages",
                  "href": "#packages"
                },
                {
                  "label": "Included",
                  "href": "#included"
                },
                {
                  "label": "The party",
                  "href": "#timeline"
                },
                {
                  "label": "Rules",
                  "href": "#rules"
                }
              ],
              "cta": {
                "label": "Book a date",
                "href": "#book"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Indoor kids' parties in Dallas, ages 2 to 10",
              "title": "A birthday party for the kids, and nothing left for you to carry",
              "description": "Two party rooms, a soft play area and a craft table. A host runs the party, the food is ordered, and we clean up. Parties from $295.",
              "primary": {
                "label": "See packages",
                "href": "#packages"
              },
              "secondary": {
                "label": "Request a date",
                "href": "#book"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-party1.avif",
                "alt": "A party table with a cake and balloons"
              },
              "note": "Adults stay for the whole party. Socks for everyone.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="packages" tone="muted">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Packages",
              "title": "Three party sizes, each with a set time and guest count",
              "description": "Prices are for the party room, the host, food and cleanup. Each child over the limit is $12 if the room has space; ask when you book.",
              "label": "",
              "packages": [
                {
                  "name": "Mini",
                  "summary": "One party room. Up to 10 children, pizza and fruit, play time and the cake.",
                  "duration": "1 hour 30 minutes",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$295",
                  "badge": "",
                  "cta": {
                    "label": "Ask about Mini",
                    "href": "#book"
                  }
                },
                {
                  "name": "Classic",
                  "summary": "One party room. Up to 16 children, pizza, fruit and juice, the soft play area and a craft.",
                  "duration": "2 hours",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$425",
                  "badge": "",
                  "cta": {
                    "label": "Ask about Classic",
                    "href": "#book"
                  }
                },
                {
                  "name": "Big room",
                  "summary": "Both party rooms. Up to 24 children, pizza, fruit and juice, a second host and a craft table session.",
                  "duration": "2 hours",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$595",
                  "badge": "",
                  "cta": {
                    "label": "Ask about Big room",
                    "href": "#book"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Time",
              "keep": {
                "label": "",
                "text": ""
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rooms" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "The space",
              "title": "Two party rooms, soft play and a craft table",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-party2.avif",
                    "alt": "Party decorations with balloons and a cake"
                  },
                  "caption": "Party room one"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-party1.avif",
                    "alt": "A party table with a cake and balloons"
                  },
                  "caption": "Soft play area"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-party2.avif",
                    "alt": "Party decorations with balloons and a cake"
                  },
                  "caption": "Craft table"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="included">
        <FeaturesList
          props={{
            ...FeaturesListSpec.defaults,
            ...{
              "eyebrow": "Included",
              "title": "What you do not have to organize",
              "description": "Every package covers these four things. The size, the time and the extras change.",
              "link": {
                "label": "Request a date",
                "href": "#book"
              },
              "items": [
                {
                  "icon": "users",
                  "title": "A host in the room",
                  "description": "One of our staff runs the games, the cake and the goodbye. They stay in the party room for the whole party; you stay too."
                },
                {
                  "icon": "heart",
                  "title": "Food options",
                  "description": "Cheese or pepperoni pizza, a fruit and veg tray and juice boxes. Pick at booking and tell us the day before if anything changes."
                },
                {
                  "icon": "mail",
                  "title": "Invitations",
                  "description": "A printable invitation with your date, time and address, sent to your email a week after you book."
                },
                {
                  "icon": "check",
                  "title": "Setup and cleanup",
                  "description": "We set the table before you arrive and clear it when you leave. Leave the plates and the mess to us."
                }
              ]
            },
          } as typeof FeaturesListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="timeline">
        <StepsTimeline
          props={{
            ...StepsTimelineSpec.defaults,
            ...{
              "eyebrow": "The party",
              "title": "How a two-hour party runs",
              "description": "The Classic party, in the order it happens. Mini keeps the same order in less time.",
              "items": [
                {
                  "label": "First 10 minutes",
                  "title": "Arrive and take off shoes",
                  "description": "Guests come in, put on socks and drop coats. Your host says hello and shows the rooms."
                },
                {
                  "label": "Until minute 55",
                  "title": "Play",
                  "description": "Soft play and games led by your host. The craft table is open for anyone who wants a quieter turn."
                },
                {
                  "label": "Until minute 85",
                  "title": "Food",
                  "description": "Everyone sits at the long table for pizza, fruit and juice. We sort out allergies before the plates go down."
                },
                {
                  "label": "Until minute 105",
                  "title": "Cake",
                  "description": "Your cake comes out, candles go in and we sing. We cut and plate it so you can take photos."
                },
                {
                  "label": "Last 15 minutes",
                  "title": "Goodbye",
                  "description": "Children collect their coats and shoes, and we start clearing while you say goodbye."
                }
              ]
            },
          } as typeof StepsTimelineSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rules">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "House rules",
              "title": "Food, allergies, safety and the deposit",
              "description": "The rules below are ours. If something does not fit your family, ask before you book.",
              "items": [
                {
                  "question": "Can I bring my own cake?",
                  "answer": "Yes. Bring a cake or cupcakes, and we provide plates, forks, candle holders and a knife. Cakes must be sealed or boxed and handed to your host when you arrive."
                },
                {
                  "question": "What about nuts and other allergies?",
                  "answer": "Our kitchen is nut-free, and we ask that nothing with nuts comes in with the cake or treats. Tell us other allergies when you book and again on the day, and your host will go through the food with you before it is served. We cannot promise any food is free of every allergen."
                },
                {
                  "question": "What do the staff do, and what do adults do?",
                  "answer": "A host stays in the party room, runs the games and watches the schedule. Adults stay for the whole party and are responsible for their own children, including at the soft play area."
                },
                {
                  "question": "Why socks?",
                  "answer": "Everyone, adults too, wears socks in the play areas. Bring a pair, or buy a pair at the desk for $3."
                },
                {
                  "question": "How much is the deposit?",
                  "answer": "$100 holds your date and comes off the final price. It is due within three days of us confirming your date, and the rest is paid on the day."
                },
                {
                  "question": "What if I need to cancel or move the date?",
                  "answer": "Cancel 14 days or more before and the deposit is returned. Inside 14 days the deposit is kept. You can move the date once for free if you tell us at least 7 days before and we have the new date open."
                },
                {
                  "question": "When do you need the final number of children?",
                  "answer": "Three days before the party. You can go down in numbers up to then; going up depends on the room limit."
                },
                {
                  "question": "Which ages is it for?",
                  "answer": "Children from 2 to 10. Tell us the ages when you book, and we plan the games and the food for them."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book a date",
              "title": "Ask for your party date",
              "description": "Pick a package and a start time. We reply by email within one day to confirm the date and send the deposit details. The $100 deposit is due within three days of our reply. Nothing is charged on this form.",
              "options": [
                {
                  "label": "Call",
                  "description": "214-555-0142 during party hours.",
                  "link": {
                    "label": "Call 214-555-0142",
                    "href": "tel:2145550142"
                  }
                },
                {
                  "label": "Email",
                  "description": "parties@littlelantern.example. We reply within one day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:parties@littlelantern.example"
                  }
                },
                {
                  "label": "Visit",
                  "description": "Skillman Street, Lake Highlands, Dallas. Party hours: Friday 3:00 pm to 7:00 pm, Saturday and Sunday 9:00 am to 6:00 pm.",
                  "link": {
                    "label": "Get directions",
                    "href": "https://example.com/directions"
                  }
                }
              ],
              "choiceLabel": "Package",
              "choices": [
                "Mini, up to 10 children",
                "Classic, up to 16 children",
                "Big room, up to 24 children"
              ],
              "slotsTitle": "Pick a start time",
              "slots": [
                "Fri 4:00 pm",
                "Sat 10:00 am",
                "Sat 1:00 pm",
                "Sat 3:30 pm",
                "Sun 10:00 am",
                "Sun 1:00 pm"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (optional)",
              "submit": "Request this date",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Little Lantern Party House",
              "links": [
                {
                  "label": "Packages",
                  "href": "#packages"
                },
                {
                  "label": "The party",
                  "href": "#timeline"
                },
                {
                  "label": "Rules",
                  "href": "#rules"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Little Lantern Party House LLC, Dallas, Texas."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
