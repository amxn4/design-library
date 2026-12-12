// Vet clinic template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone links (`tel:`) call from a phone. Links to https://example.com are placeholders: point them at your own booking system and pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the waiting room, your team and the animals you treat (with the owner's permission), taken in daylight.
//  - Emergencies: the out-of-hours section and the top bar carry the emergency number and the name of the out-of-hours clinic you refer to. Write what you really do after closing, and keep both places in step.
//  - Forms: the booking request is a form; set `action` on it (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits.
//  - Style: cream and warm cocoa with a soft brown accent (honey in dark mode), DM Sans headlines and Inter text, very round corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarUtility, { spec as NavbarUtilitySpec } from '../blocks/navbar-utility';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#fbf3e6",
    "surface": "#fffaf2",
    "ink": "#34261d",
    "muted": "#6a584a",
    "line": "#ecdcc4",
    "accent": "#7a4a2b",
    "accentFg": "#fffaf2"
  },
  "altColors": {
    "canvas": "#1f1712",
    "surface": "#2a1f18",
    "ink": "#f8eee2",
    "muted": "#c4b3a2",
    "line": "#43342a",
    "accent": "#e8b98a",
    "accentFg": "#2a1a0d"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 18,
  "size": 16
};

export default function VetClinicTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Elmbrook Veterinary Clinic",
              "note": "",
              "utility": [
                {
                  "label": "Emergency 802-555-0166",
                  "href": "tel:+18025550166"
                },
                {
                  "label": "Clinic 802-555-0142",
                  "href": "tel:+18025550142"
                }
              ],
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "First visit",
                  "href": "#first-visit"
                },
                {
                  "label": "Our team",
                  "href": "#team"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a visit",
                "href": "#book"
              }
            },
          } as typeof NavbarUtilitySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Small-animal vets in Brattleboro, Vermont",
              "title": "Kind, unhurried care for your dog, cat or rabbit",
              "description": "Elmbrook is an independent clinic with two vets and a small nursing team. Visits are 30 minutes, so you can ask everything.",
              "primary": {
                "label": "Book a visit",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dog1.avif",
                "alt": "Two dogs sitting in front of yellow flowers"
              },
              "note": "Dogs, cats and rabbits. We do not treat birds or reptiles.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="emergency" tone="muted">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Is your pet unwell right now? Call 802-555-0166",
              "description": "Call at any hour. In opening hours a nurse tells you whether to come straight in. Outside them, the message tells you who to call next. If your pet is in pain or struggling to breathe, do not wait.",
              "primary": {
                "label": "Call 802-555-0166",
                "href": "tel:+18025550166"
              },
              "secondary": {
                "label": "Our opening hours",
                "href": "#visit"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dog2.avif",
                "alt": "A black and white dog looking at the camera"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "What common care costs, before you book",
              "description": "These are our usual prices. Anything bigger gets a written estimate first, and we do not start without your yes.",
              "groups": [
                {
                  "title": "Visits",
                  "note": "30 minutes, with a longer slot if needed",
                  "items": [
                    {
                      "name": "Consultation",
                      "description": "A full check and a plan, for any illness or worry.",
                      "price": "$68",
                      "tags": []
                    },
                    {
                      "name": "Nurse check",
                      "description": "Weight, nails or a wound dressing.",
                      "price": "$24",
                      "tags": [
                        "15 minutes"
                      ]
                    },
                    {
                      "name": "Senior pet check",
                      "description": "A longer exam for pets over eight, with a talk about comfort.",
                      "price": "$85",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Vaccinations and prevention",
                  "note": "Booked with a consultation",
                  "items": [
                    {
                      "name": "Dog vaccine",
                      "description": "Core vaccines, as the schedule for your dog calls for.",
                      "price": "$42",
                      "tags": []
                    },
                    {
                      "name": "Cat vaccine",
                      "description": "Core vaccines, as the schedule for your cat calls for.",
                      "price": "$40",
                      "tags": []
                    },
                    {
                      "name": "Flea and worm plan",
                      "description": "Monthly treatment, posted or collected.",
                      "price": "$19",
                      "tags": [
                        "Per month"
                      ]
                    },
                    {
                      "name": "Microchip",
                      "description": "Fitted and registered during a visit.",
                      "price": "$45",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Surgery and dental",
                  "note": "Includes the exam, anaesthetic, pain relief and check-up",
                  "items": [
                    {
                      "name": "Neutering, cat",
                      "description": "A written estimate before the day.",
                      "price": "from $195",
                      "tags": []
                    },
                    {
                      "name": "Neutering, dog",
                      "description": "Price depends on size. We estimate at the pre-op visit.",
                      "price": "from $340",
                      "tags": []
                    },
                    {
                      "name": "Dental scale and polish",
                      "description": "Under anaesthetic. Extractions are extra, and we ask first.",
                      "price": "from $285",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars and include the exam. Medicines are charged separately. A deposit is taken for surgery.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="first-visit" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "A first visit, or a new puppy or kitten",
              "title": "What happens in the first visit",
              "description": "Every new pet gets the same slow, thorough start. Puppies and kittens also get a plan for their first year.",
              "layout": "cards",
              "items": [
                {
                  "title": "We meet and talk",
                  "description": "Tell us about food, habits and anything that worries you. Bring any records and a stool sample if you can.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "A full check-up",
                  "description": "Eyes, ears, teeth, heart, skin and weight. We show you what we find as we go.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Vaccines and prevention",
                  "description": "We set out what your pet needs now and what can wait, with the cost of each.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Your written plan",
                  "description": "For puppies and kittens, the plan lists visits, vaccines, microchip, neutering age and training tips for the first year.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="team">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Our team",
              "title": "The vets and nurses you will meet",
              "description": "",
              "members": [
                {
                  "name": "Dr Ines Calloway",
                  "role": "Vet and owner",
                  "bio": "Opened Elmbrook in 2012. Soft tissue surgery, and a soft spot for anxious dogs.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Dr Ines Calloway",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                },
                {
                  "name": "Dr Samir Basu",
                  "role": "Vet",
                  "bio": "Cats, rabbits and dental work. Runs the puppy and kitten plans.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Dr Samir Basu",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Joanne Pettigrew",
                  "role": "Head nurse",
                  "bio": "Runs the nurse checks and the calm morning drop-offs for surgery.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Joanne Pettigrew",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book a visit",
              "title": "Pick a time and tell us who is coming",
              "description": "We confirm by text or phone within one working day. If your pet is in pain or struggling to breathe, do not wait for a reply: call 802-555-0166.",
              "options": [
                {
                  "label": "Call the clinic",
                  "description": "802-555-0142. A nurse answers during opening hours.",
                  "link": {
                    "label": "Call 802-555-0142",
                    "href": "tel:+18025550142"
                  }
                },
                {
                  "label": "Email",
                  "description": "hello@elmbrookvets.example. We reply within one working day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:hello@elmbrookvets.example"
                  }
                }
              ],
              "slotsTitle": "Pick a time",
              "slots": [
                "Mon 9:00 am",
                "Tue 2:30 pm",
                "Wed 11:00 am",
                "Thu 4:00 pm",
                "Fri 9:30 am",
                "Sat 10:00 am"
              ],
              "nameLabel": "Your name and your pet's name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile number",
              "submit": "Request this time",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Parking at the door, and a quiet corner for cats",
              "address": "Elmbrook Veterinary Clinic\n18 Canal Street\nBrattleboro, VT 05301",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday to Friday",
                  "time": "8:00 am to 6:00 pm"
                },
                {
                  "day": "Saturday",
                  "time": "9:00 am to 1:00 pm"
                },
                {
                  "day": "Sunday",
                  "time": "Closed, call 802-555-0166"
                }
              ],
              "phone": "802-555-0142",
              "email": "hello@elmbrookvets.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-1.svg",
                "alt": "Map of central Brattleboro with the clinic marked on Canal Street and the free car park behind it",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-1-dark.svg"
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
              "brand": "Elmbrook Veterinary Clinic",
              "links": [
                {
                  "label": "Out of hours",
                  "href": "#emergency"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Book a visit",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Elmbrook Veterinary Clinic, PLLC, Brattleboro, Vermont."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
