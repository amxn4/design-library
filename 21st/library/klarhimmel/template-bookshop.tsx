// Bookshop template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point the pick links at your own catalogue or order form and the rest at your own pages.
//  - Images: every `media.src` is empty. Each alt names the photo that belongs there: the shop, and a photo of the actual cover of each staff pick, laid flat in daylight. The book titles and authors here are invented; replace them with what your booksellers are reading.
//  - Events: the dates are a month of examples in a timeline. Swap them each month and keep the weekday with the date so nobody turns up on the wrong day.
//  - Style: warm paper cream with oxblood accents and near-black brown text, DM Sans headings and Inter text, small corners, light and dark (dark brown with a soft rose accent). Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsTimeline, { spec as StepsTimelineSpec } from '../blocks/steps-timeline';
import BlogCards, { spec as BlogCardsSpec } from '../blocks/blog-cards';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#f8f2e7",
    "surface": "#fffcf5",
    "ink": "#2a2321",
    "muted": "#5e5550",
    "line": "#e4d6c3",
    "accent": "#7d2e2a",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1d1817",
    "surface": "#262020",
    "ink": "#f3eadf",
    "muted": "#b8ada5",
    "line": "#40342f",
    "accent": "#e2a39a",
    "accentFg": "#2a110e"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 4,
  "size": 17
};

export default function BookshopTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Larch & Lantern Books",
              "links": [
                {
                  "label": "What's on",
                  "href": "#events"
                },
                {
                  "label": "Staff picks",
                  "href": "#picks"
                },
                {
                  "label": "Order a book",
                  "href": "#order"
                },
                {
                  "label": "Gifts",
                  "href": "#gifts"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Order a book",
                "href": "#order"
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
              "eyebrow": "Independent bookshop and café corner, Missoula",
              "title": "Books you can hold, and a coffee while you decide",
              "description": "Four events this month, a table of staff picks and a café corner at the back. If we do not have the book, we order it in.",
              "primary": {
                "label": "See what's on",
                "href": "#events"
              },
              "secondary": {
                "label": "Order a book",
                "href": "#order"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-book1.avif",
                "alt": "Books displayed face out on white wall shelves"
              },
              "note": "Open every day.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="events" tone="muted">
        <StepsTimeline
          props={{
            ...StepsTimelineSpec.defaults,
            ...{
              "eyebrow": "On this month",
              "title": "Four events, all at the back of the shop",
              "description": "Events are free and you do not need to book. Chairs go fast, so come ten minutes early. Doors open 30 minutes before the start.",
              "items": [
                {
                  "label": "Thu 5 Nov, 7pm",
                  "title": "Imogen Vale reads from The Salt Ledger",
                  "description": "The author of a quiet novel about a ferry clerk talks with our bookseller Nadia, then signs copies."
                },
                {
                  "label": "Tue 10 Nov, 6:30pm",
                  "title": "Reading group: Houses We Left Open",
                  "description": "This month's book is a short story collection by Teodor Marsh. Come having read two stories or all of them."
                },
                {
                  "label": "Sat 21 Nov, 4pm",
                  "title": "Dara Okonkwo-Reid on writing the Bitterroot",
                  "description": "A local nature writer shares photographs and passages from his new field journal, A Year Along the River."
                },
                {
                  "label": "Wed 25 Nov, 7pm",
                  "title": "Open pages: an evening of short readings",
                  "description": "Bring five minutes of something you wrote or something you love. Sign up at the counter on the night."
                }
              ]
            },
          } as typeof StepsTimelineSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="picks">
        <BlogCards
          props={{
            ...BlogCardsSpec.defaults,
            ...{
              "showHeader": true,
              "eyebrow": "Staff picks",
              "title": "Six books we have been pressing into hands",
              "description": "Each is a book one of us finished and then bought a second copy of. The line under the title is from the bookseller who picked it.",
              "posts": [
                {
                  "category": "Novel",
                  "title": "The Salt Ledger",
                  "excerpt": "Nadia: \"Slow and exact. I read the last forty pages standing up in the stockroom.\"",
                  "meta": "Imogen Vale · Paperback",
                  "href": "https://example.com/books",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-book2.avif",
                    "alt": "A bookshop front lit at dusk"
                  }
                },
                {
                  "category": "Short stories",
                  "title": "Houses We Left Open",
                  "excerpt": "Wren: \"Eleven stories, and I would hand you the third one first. It is only nine pages.\"",
                  "meta": "Teodor Marsh · Paperback",
                  "href": "https://example.com/books",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-book3.avif",
                    "alt": "A wooden shelf of books"
                  }
                },
                {
                  "category": "Nature",
                  "title": "A Year Along the River",
                  "excerpt": "Joss: \"Written by someone who walks the same bank every week. You can tell.\"",
                  "meta": "Dara Okonkwo-Reid · Hardback",
                  "href": "https://example.com/books",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-book1.avif",
                    "alt": "Books displayed face out on white wall shelves"
                  }
                },
                {
                  "category": "Crime",
                  "title": "The Quiet Auction",
                  "excerpt": "Wren: \"A proper puzzle with no gore. Good for the plane, or a sick day.\"",
                  "meta": "Harriet Lowe · Paperback",
                  "href": "https://example.com/books",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-book2.avif",
                    "alt": "A bookshop front lit at dusk"
                  }
                },
                {
                  "category": "Children, 7 to 10",
                  "title": "Nell and the Night Bus",
                  "excerpt": "Joss: \"Read it aloud twice and my nephew still asks for the bus voice.\"",
                  "meta": "Fenna Aldous · Paperback",
                  "href": "https://example.com/books",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-book3.avif",
                    "alt": "A wooden shelf of books"
                  }
                },
                {
                  "category": "History",
                  "title": "The Cartographer's Daughter",
                  "excerpt": "Nadia: \"Long, and worth it. I was slow on purpose to make it last.\"",
                  "meta": "Albrecht Soren · Hardback",
                  "href": "https://example.com/books",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-book1.avif",
                    "alt": "Books displayed face out on white wall shelves"
                  }
                }
              ],
              "more": {
                "label": "Ask a bookseller",
                "href": "#visit"
              }
            },
          } as typeof BlogCardsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="order">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Order any book",
              "title": "If it is in print, we can get it",
              "description": "Tell us the title or the author, or describe the cover. Most orders reach the shop in two or three days. We charge the shelf price.",
              "layout": "cards",
              "items": [
                {
                  "title": "Ask us",
                  "description": "At the counter, by phone or by email. A title, an ISBN or \"the blue one about bees\" all work.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We order it in",
                  "description": "We text you when it is on the shelf with your name on it.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Collect or post",
                  "description": "Collect it at the shop and pay then, or pay by phone and we post it for $5 inside the US.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="gifts" tone="muted">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Gifts",
              "title": "For someone who reads",
              "description": "A gift card works in the shop and at the café. A subscription is a book chosen by one of us each month, wrapped, with a note on why.",
              "packages": [
                {
                  "name": "Gift card",
                  "summary": "Any amount from $10, in the shop or in an envelope in the post.",
                  "duration": "Never expires",
                  "priceState": "shown",
                  "pricePrefix": "from",
                  "price": "$10",
                  "cta": {
                    "label": "Buy a gift card",
                    "href": "https://example.com/gift-card"
                  }
                },
                {
                  "name": "Book of the month, 3 months",
                  "summary": "One new paperback a month, picked for the person you tell us about.",
                  "duration": "3 books",
                  "priceState": "shown",
                  "price": "$60",
                  "cta": {
                    "label": "Start a subscription",
                    "href": "https://example.com/subscribe"
                  }
                },
                {
                  "name": "Book of the month, 6 months",
                  "summary": "The same, for half a year. Hardbacks on request, with a small extra charge.",
                  "duration": "6 books",
                  "priceState": "shown",
                  "price": "$115",
                  "cta": {
                    "label": "Start a subscription",
                    "href": "https://example.com/subscribe"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Includes",
              "keep": {
                "label": "Posting",
                "text": "Subscription books are posted free inside the US. Gift cards can be posted for $2."
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Come in, the kettle is on",
              "address": "Larch & Lantern Books\n214 Front Street\nMissoula, MT 59802",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday to Friday",
                  "time": "9am to 7pm, until 9pm on event nights"
                },
                {
                  "day": "Saturday",
                  "time": "9am to 6pm"
                },
                {
                  "day": "Sunday",
                  "time": "11am to 4pm"
                }
              ],
              "phone": "406-555-0148",
              "email": "books@larchandlantern.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-3.svg",
                "alt": "Map of downtown Missoula with the shop marked on Front Street, one block from the river path",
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
              "brand": "Larch & Lantern Books",
              "links": [
                {
                  "label": "What's on",
                  "href": "#events"
                },
                {
                  "label": "Staff picks",
                  "href": "#picks"
                },
                {
                  "label": "Order a book",
                  "href": "#order"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Larch & Lantern Books LLC, Missoula."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
