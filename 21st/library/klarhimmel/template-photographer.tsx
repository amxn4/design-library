// Photographer template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every picture slot ships empty (`media.src` is "") and its `alt` names the photo that belongs there. Fill them with your own photographs.
//  - Forms: set `action` on the enquiry panel (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. Forms: the live demo never submits.
//  - Style: near-black canvas with one warm sand accent, Space Grotesk, square corners. The light palette is the alternate mode.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroMinimal, { spec as HeroMinimalSpec } from '../blocks/hero-minimal';
import GalleryMasonry, { spec as GalleryMasonrySpec } from '../blocks/gallery-masonry';
import CaseStudyStory, { spec as CaseStudyStorySpec } from '../blocks/case-study-story';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "dark",
  "colors": {
    "canvas": "#0e0e0f",
    "surface": "#18181a",
    "ink": "#f1efeb",
    "muted": "#a3a09a",
    "line": "#2c2c2f",
    "accent": "#d9b99b",
    "accentFg": "#14110e"
  },
  "altColors": {
    "canvas": "#f6f5f2",
    "surface": "#ffffff",
    "ink": "#121212",
    "muted": "#5f5d58",
    "line": "#dcdad5",
    "accent": "#8a5a34",
    "accentFg": "#ffffff"
  },
  "fonts": {
    "display": "Space Grotesk",
    "sans": "Space Grotesk",
    "mono": "JetBrains Mono"
  },
  "radius": 2,
  "size": 16
};

export default function PhotographerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="dark">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ search: _search, secondary: _secondary, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Halflight",
              "links": [
                {
                  "label": "Work",
                  "href": "#work"
                },
                {
                  "label": "Packages",
                  "href": "#packages"
                },
                {
                  "label": "A wedding",
                  "href": "#story"
                }
              ],
              "cta": {
                "label": "Check a date",
                "href": "#enquire"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroMinimal
          props={{
            ...HeroMinimalSpec.defaults,
            ...{
              "eyebrow": "Wedding and portrait photography, Cape Town",
              "title": "Your day, kept the way it felt.",
              "description": "Quiet, unposed photographs of weddings and families, shot by one person across the Western Cape. Half a day or the whole weekend.",
              "primary": {
                "label": "Check a date",
                "href": "#enquire"
              },
              "align": "start"
            },
          } as typeof HeroMinimalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work">
        <GalleryMasonry
          props={{
            ...GalleryMasonrySpec.defaults,
            ...{
              "eyebrow": "Recent work",
              "title": "Nine days, as they happened",
              "description": "Winelands, the Atlantic coast, the Karoo and the city. No presets, no staged poses.",
              "columns": "3",
              "items": [
                {
                  "shape": "tall",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-cam1.avif",
                    "alt": "A camera resting in a field"
                  },
                  "caption": "Vows under the oaks, Franschhoek"
                },
                {
                  "shape": "wide",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-cam2.avif",
                    "alt": "A camera lens on a tree stump outdoors"
                  },
                  "caption": "The first dance, Stellenbosch barn"
                },
                {
                  "shape": "square",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dune1.avif",
                    "alt": "Dune grass above a beach and the sea"
                  },
                  "caption": "Hands, a minute before"
                },
                {
                  "shape": "wide",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dune2.avif",
                    "alt": "Coastal dunes with sparse grass"
                  },
                  "caption": "Clifton, after the ceremony"
                },
                {
                  "shape": "tall",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tree2.avif",
                    "alt": "Spreading oak branches against the sky"
                  },
                  "caption": "Mother and daughter, Constantia"
                },
                {
                  "shape": "square",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                    "alt": "A stone path lined with ferns and flowers"
                  },
                  "caption": "The long table"
                },
                {
                  "shape": "tall",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-cam1.avif",
                    "alt": "A camera resting in a field"
                  },
                  "caption": "Karoo elopement"
                },
                {
                  "shape": "wide",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-cam2.avif",
                    "alt": "A camera lens on a tree stump outdoors"
                  },
                  "caption": "Family portrait, Kalk Bay"
                },
                {
                  "shape": "square",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dune1.avif",
                    "alt": "Dune grass above a beach and the sea"
                  },
                  "caption": "Last dance, 11:40 pm"
                }
              ]
            },
          } as typeof GalleryMasonrySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="story" tone="muted">
        <CaseStudyStory
          props={{
            ...CaseStudyStorySpec.defaults,
            ...{
              "eyebrow": "A wedding",
              "client": "Naledi and Ruan",
              "title": "Ninety guests, one farm in the Swartland, and a thunderstorm at four",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dune2.avif",
                "alt": "Coastal dunes with sparse grass"
              },
              "chapters": [
                {
                  "label": "The plan",
                  "title": "An outdoor ceremony in October",
                  "text": "They booked the whole weekend for a ceremony in the wheat fields. We walked the farm in August and chose three places for the vows, depending on the sky."
                },
                {
                  "label": "The day",
                  "title": "The storm came at four",
                  "text": "The ceremony moved into the barn with twenty minutes' notice. The rain on the tin roof turned out to be the best sound of the day, and the portraits afterwards were taken in the wet field."
                },
                {
                  "label": "After",
                  "title": "A gallery they still open",
                  "text": "Naledi and Ruan had 740 photographs six weeks later and a printed album at Christmas. The shared jacket picture is now on their mantelpiece."
                }
              ],
              "link": {
                "label": "See the full wedding",
                "href": "https://example.com/weddings/naledi-and-ruan"
              }
            },
          } as typeof CaseStudyStorySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="packages">
        <PricingPackages
          props={{
            ...(({ keep: _keep, ...rest }) => rest)(PricingPackagesSpec.defaults),
            ...{
              "eyebrow": "Packages",
              "title": "Choose the length of the day, not the number of photos",
              "description": "Every package includes a second look at every frame, a private online gallery for a year, and travel within 60 km of Cape Town.",
              "label": "2027 rates",
              "packages": [
                {
                  "name": "Half day",
                  "summary": "Four hours: getting ready, the ceremony and the family portraits. Good for small and city weddings.",
                  "duration": "Gallery in 3 weeks",
                  "priceState": "shown",
                  "pricePrefix": "from",
                  "price": "R 14 500",
                  "cta": {
                    "label": "Ask about the half day",
                    "href": "#enquire"
                  }
                },
                {
                  "name": "Full day",
                  "summary": "Eight hours from the first preparations to the first dance, with 600 edited photographs.",
                  "duration": "Gallery in 4 weeks",
                  "priceState": "shown",
                  "pricePrefix": "from",
                  "price": "R 26 000",
                  "cta": {
                    "label": "Ask about the full day",
                    "href": "#enquire"
                  }
                },
                {
                  "name": "Whole weekend",
                  "summary": "Friday welcome drinks, the wedding day and Sunday brunch. A printed 30 x 30 cm album is included.",
                  "duration": "Gallery in 6 weeks",
                  "priceState": "shown",
                  "pricePrefix": "from",
                  "price": "R 48 000",
                  "cta": {
                    "label": "Ask about the whole weekend",
                    "href": "#enquire"
                  }
                },
                {
                  "name": "Portrait session",
                  "summary": "Ninety minutes for a couple, a family or a new baby, at a place that matters to you.",
                  "duration": "Gallery in 1 week",
                  "priceState": "shown",
                  "pricePrefix": "from",
                  "price": "R 3 800",
                  "cta": {
                    "label": "Ask about the portrait session",
                    "href": "#enquire"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": ""
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Good to know",
              "title": "Before you ask",
              "description": "The questions that come in most often.",
              "items": [
                {
                  "question": "Do you shoot alone?",
                  "answer": "Yes, for half and full days. It keeps the day quiet and the guests at ease. Whole weekends include a second photographer for the ceremony and the dancing."
                },
                {
                  "question": "What if it rains?",
                  "answer": "We plan for it. I scout a covered spot at every venue, and rain pictures are often the ones couples love most."
                },
                {
                  "question": "Can you travel for our wedding?",
                  "answer": "Anywhere in the Western Cape. Within 60 km of Cape Town travel is included; further out I add R 6.50 per kilometre and one night's stay."
                },
                {
                  "question": "How many photographs do we get?",
                  "answer": "Around 75 per hour of coverage, all edited by hand. You can download them at full size and print freely."
                },
                {
                  "question": "How do I book?",
                  "answer": "Ask about your date. If it is free, a one-page agreement and a 30% deposit hold it; the rest is due two weeks before."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="enquire">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Enquire",
              "title": "Pick your date and I will tell you if it is free",
              "description": "Open Saturdays this season are listed here. If yours is not, write anyway: weekdays and Sundays often work.",
              "options": [
                {
                  "label": "Write",
                  "description": "Tell me the date, the place and roughly how many guests.",
                  "link": {
                    "label": "Email me",
                    "href": "mailto:hello@halflight.example"
                  }
                }
              ],
              "slotsTitle": "Open Saturdays, 2027",
              "slots": [
                "Sat 13 Feb",
                "Sat 6 Mar",
                "Sat 27 Mar",
                "Sat 17 Apr",
                "Sat 8 May",
                "Sat 5 Jun"
              ],
              "submit": "Ask about this date",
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
              "brand": "Halflight",
              "links": [
                {
                  "label": "Work",
                  "href": "#work"
                },
                {
                  "label": "Packages",
                  "href": "#packages"
                },
                {
                  "label": "Enquire",
                  "href": "#enquire"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/halflight"
                }
              ],
              "legal": "© 2026 Halflight Photography. Western Cape, South Africa."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
