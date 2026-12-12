// Wedding venue template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Ask about your date at your own availability calendar or enquiry form, and the rest at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own daylight photos of the barn set for dinner, the orchard, the lawn and the rooms, not stock weddings.
//  - Prices: the price list is by season, then day of the week, so a price changes in one place. The table below it separates what the hire includes from what you bring in, so a couple sees the real total before they call.
//  - Forms: the viewing form submits to `/replace-with-your-endpoint` until you set `action` to your own. Style: ivory and deep dusk blue with a soft indigo accent (pale periwinkle in dark mode), Geist throughout. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StatsRow, { spec as StatsRowSpec } from '../blocks/stats-row';
import GalleryFeatured, { spec as GalleryFeaturedSpec } from '../blocks/gallery-featured';
import StepsTimeline, { spec as StepsTimelineSpec } from '../blocks/steps-timeline';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import PricingComparison, { spec as PricingComparisonSpec } from '../blocks/pricing-comparison';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#f7f3ec",
    "surface": "#fffdf9",
    "ink": "#25263a",
    "muted": "#5c5d70",
    "line": "#e3dccf",
    "accent": "#4b5199",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#15162a",
    "surface": "#1e1f38",
    "ink": "#f3efe6",
    "muted": "#b4b5cb",
    "line": "#32345a",
    "accent": "#aab1f2",
    "accentFg": "#14152e"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function WeddingVenueTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Hollin Ridge Barn",
              "links": [
                {
                  "label": "The day",
                  "href": "#day"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "The spaces",
                  "href": "#spaces"
                },
                {
                  "label": "Getting here",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Ask about your date",
                "href": "#dates"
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
              "eyebrow": "Wedding barn near Rhinebeck, Hudson Valley",
              "title": "A restored barn on a quiet hill, for one wedding a day",
              "description": "Hollin Ridge is an 1890s dairy barn with an orchard, a lawn and a farmhouse you can add for the weekend. We host one wedding at a time, from ten in the morning to midnight, so the place is yours.",
              "primary": {
                "label": "Ask about your date",
                "href": "#dates"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-wed1.avif",
                "alt": "A timber barn hall dressed with white fabric and tables"
              },
              "note": "One wedding a day. No other guests on site.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="capacity" tone="muted">
        <StatsRow
          props={{
            ...StatsRowSpec.defaults,
            ...{
              "title": "How many it holds",
              "description": "Numbers for the barn itself. The orchard takes the ceremony and the lawn takes the drinks, so nobody is squeezed.",
              "items": [
                {
                  "value": "140",
                  "label": "Seated dinner in the barn"
                },
                {
                  "value": "180",
                  "label": "Standing reception"
                },
                {
                  "value": "22",
                  "label": "Beds in the farmhouse and cottage"
                },
                {
                  "value": "11:30",
                  "label": "Music off. Doors close at 12"
                }
              ]
            },
          } as typeof StatsRowSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="spaces">
        <GalleryFeatured
          props={{
            ...GalleryFeaturedSpec.defaults,
            ...{
              "eyebrow": "The spaces",
              "title": "Where the day happens",
              "description": "",
              "featured": {
                "media": {
                  "src": "https://ui.klarhimmel.com/pictures/photo-florist3.avif",
                  "alt": "Shelves and tables of cut flowers in a bright shop"
                },
                "caption": "The barn, set for 140"
              },
              "thumbs": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food3.avif",
                    "alt": "A table seen from above, set with several dishes"
                  },
                  "caption": "Ceremony in the orchard"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wed1.avif",
                    "alt": "A timber barn hall dressed with white fabric and tables"
                  },
                  "caption": "A farmhouse bedroom"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-florist3.avif",
                    "alt": "Shelves and tables of cut flowers in a bright shop"
                  },
                  "caption": "Drinks on the lawn"
                }
              ]
            },
          } as typeof GalleryFeaturedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="day" tone="muted">
        <StepsTimeline
          props={{
            ...StepsTimelineSpec.defaults,
            ...{
              "eyebrow": "The day",
              "title": "How a Saturday at Hollin Ridge runs",
              "description": "This is the usual shape. Ceremony and dinner times move to suit you, and we write the plan together at a visit.",
              "items": [
                {
                  "label": "10:00",
                  "title": "The barn is yours",
                  "description": "Your florist, caterer and photographer arrive, and the farmhouse dressing rooms are open for getting ready. Our crew has set tables and chairs the day before."
                },
                {
                  "label": "3:30 pm",
                  "title": "Ceremony in the orchard",
                  "description": "Up to 140 guests on benches under the apple trees. If it rains, the same ceremony moves into the barn."
                },
                {
                  "label": "4:15 pm",
                  "title": "Drinks on the lawn",
                  "description": "Guests walk up to the lawn while the barn is turned for dinner."
                },
                {
                  "label": "6:00 pm",
                  "title": "Dinner in the barn",
                  "description": "Long tables under the original beams, with room left for a dance floor."
                },
                {
                  "label": "8:30 pm",
                  "title": "Dancing, then goodnight",
                  "description": "First dance, then the band or DJ you have brought. Music stops at 11:30; at midnight the shuttle runs to the Rhinebeck inns and our crew locks up."
                }
              ]
            },
          } as typeof StepsTimelineSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Day hire, by season and day of the week",
              "description": "One price covers the barn, orchard and lawn from 10 am to midnight. There is no guest minimum and no required package.",
              "groups": [
                {
                  "title": "May to October",
                  "note": "Our busiest months",
                  "items": [
                    {
                      "name": "Saturday",
                      "description": "",
                      "price": "$9,800",
                      "tags": []
                    },
                    {
                      "name": "Friday or Sunday",
                      "description": "",
                      "price": "$7,400",
                      "tags": []
                    },
                    {
                      "name": "Monday to Thursday",
                      "description": "",
                      "price": "$5,200",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "April and November",
                  "note": "Bare branches or fresh leaves",
                  "items": [
                    {
                      "name": "Saturday",
                      "description": "",
                      "price": "$7,800",
                      "tags": []
                    },
                    {
                      "name": "Friday or Sunday",
                      "description": "",
                      "price": "$5,900",
                      "tags": []
                    },
                    {
                      "name": "Monday to Thursday",
                      "description": "",
                      "price": "$4,200",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "December to March",
                  "note": "Wood stove, candles, early dusk",
                  "items": [
                    {
                      "name": "Saturday",
                      "description": "",
                      "price": "$5,900",
                      "tags": []
                    },
                    {
                      "name": "Friday or Sunday",
                      "description": "",
                      "price": "$4,500",
                      "tags": []
                    },
                    {
                      "name": "Monday to Thursday",
                      "description": "",
                      "price": "$3,200",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars. Add the weekend to a Saturday booking for $2,400: Friday 3 pm to Sunday 11 am, with the farmhouse and cottage. A $1,500 deposit holds your date.",
              "link": {
                "label": "Ask about your date",
                "href": "#dates"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="included" tone="muted">
        <PricingComparison
          props={{
            ...PricingComparisonSpec.defaults,
            ...{
              "eyebrow": "Included and brought in",
              "title": "What the hire covers, and what you arrange",
              "description": "We keep this simple. The venue is the place and the furniture; the food, drink and flowers are yours to choose.",
              "featureLabel": "Item",
              "align": "start",
              "plans": [
                {
                  "name": "Day hire",
                  "featured": true
                },
                {
                  "name": "With the weekend",
                  "featured": false
                }
              ],
              "rows": [
                {
                  "feature": "Barn, orchard and lawn",
                  "values": [
                    "10 am to midnight",
                    "Fri 3 pm to Sun 11 am"
                  ]
                },
                {
                  "feature": "Tables, chairs, linen and candles",
                  "values": [
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Our crew for set-up and clear-down",
                  "values": [
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Dressing rooms in the farmhouse",
                  "values": [
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Friday rehearsal in the barn",
                  "values": [
                    "no",
                    "yes"
                  ]
                },
                {
                  "feature": "Sleeps 22 on site",
                  "values": [
                    "no",
                    "yes"
                  ]
                },
                {
                  "feature": "Sunday breakfast for the house",
                  "values": [
                    "no",
                    "yes"
                  ]
                },
                {
                  "feature": "Shuttle to the Rhinebeck inns at midnight",
                  "values": [
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Catering and bar",
                  "values": [
                    "Your caterer",
                    "Your caterer"
                  ]
                },
                {
                  "feature": "Flowers, music, photographer",
                  "values": [
                    "Yours",
                    "Yours"
                  ]
                },
                {
                  "feature": "Other guests' rooms",
                  "values": [
                    "Inns, 10 min away",
                    "Inns, 10 min away"
                  ]
                }
              ]
            },
          } as typeof PricingComparisonSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="dates">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Your date",
              "title": "Is your date free? Come and see the barn",
              "description": "Book a visit below, or email the date you have in mind and we answer within a day. A visit takes 45 minutes and ends with coffee in the farmhouse kitchen.",
              "options": [
                {
                  "label": "Check a date",
                  "description": "Send the date and a rough guest number to hello@hollinridge.example. We tell you if it is free.",
                  "link": {
                    "label": "Email us",
                    "href": "mailto:hello@hollinridge.example"
                  }
                },
                {
                  "label": "Call",
                  "description": "(845) 555-0147, Tuesday to Saturday, 9 am to 5 pm.",
                  "link": {
                    "label": "Call the barn",
                    "href": "tel:+18455550147"
                  }
                }
              ],
              "slotsTitle": "Pick a time to visit",
              "slots": [
                "Tue 10 am",
                "Tue 2 pm",
                "Thu 10 am",
                "Thu 2 pm",
                "Sun 11 am",
                "Sun 2 pm"
              ],
              "submit": "Ask for this time",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "nameLabel": "Your names",
              "emailLabel": "Email"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Getting here",
              "title": "Two hours from the city, ten minutes from Rhinebeck",
              "address": "Hollin Ridge Barn\n412 Quarry Hill Road\nRhinebeck, NY 12572",
              "hoursTitle": "Drive times",
              "hours": [
                {
                  "day": "Rhinebeck village",
                  "time": "10 minutes"
                },
                {
                  "day": "Rhinecliff train station",
                  "time": "15 minutes"
                },
                {
                  "day": "Albany",
                  "time": "55 minutes"
                },
                {
                  "day": "New York City",
                  "time": "1 hour 50 minutes"
                }
              ],
              "phone": "(845) 555-0147",
              "email": "hello@hollinridge.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-3.svg",
                "alt": "Map of the Hudson Valley with the barn marked on Quarry Hill Road, east of the river and north of Rhinebeck village",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-3-dark.svg"
              }
            },
          } as typeof ContactMapSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Hollin Ridge Barn",
              "links": [
                {
                  "label": "The day",
                  "href": "#day"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Ask about your date",
                  "href": "#dates"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Hollin Ridge Barn LLC, Rhinebeck, New York."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
