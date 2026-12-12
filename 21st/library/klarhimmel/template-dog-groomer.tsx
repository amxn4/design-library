// Dog groomer template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone number is a placeholder. Links to https://example.com are placeholders for your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Before and after photos are the same dog, same table, same light, taken with the owner's permission. They sit in pairs, left before and right after, so keep them in that order.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now), method post. The form asks for a phone number because we call or text when the dog is ready. The live demo never submits.
//  - Style: butter-yellow page with a deep sky-blue accent (bright sky blue in dark mode), Geist headlines and DM Sans text, round corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroCentered, { spec as HeroCenteredSpec } from '../blocks/hero-centered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#fbf1cf",
    "surface": "#fffbea",
    "ink": "#1b2a33",
    "muted": "#4f5f69",
    "line": "#eadbaa",
    "accent": "#00769a",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0e1a20",
    "surface": "#15262e",
    "ink": "#eef6f9",
    "muted": "#a3b6bf",
    "line": "#24404b",
    "accent": "#6cd0ee",
    "accentFg": "#05202a"
  },
  "fonts": {
    "display": "Geist",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 18,
  "size": 16
};

export default function DogGroomerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Hartley Dog Grooming",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "The day",
                  "href": "#day"
                },
                {
                  "label": "Before and after",
                  "href": "#work"
                },
                {
                  "label": "Visit",
                  "href": "#book"
                }
              ],
              "cta": {
                "label": "Book a groom",
                "href": "#book"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroCentered
          props={{
            ...HeroCenteredSpec.defaults,
            ...{
              "eyebrow": "Dog grooming in Chorlton, Manchester",
              "title": "A clean, tidy dog, ready to collect the same day",
              "description": "Three groomers, a dog each at a time, and a call or text when yours is ready. Baths, tidy-ups and full grooms for small, medium and large dogs.",
              "primary": {
                "label": "Book a groom",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "note": "Open Tuesday to Saturday.",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dog2.avif",
                "alt": "A black and white dog looking at the camera"
              }
            },
          } as typeof HeroCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Priced by size and coat, with the time it takes",
              "description": "Small is up to 10 kg, medium 10 to 25 kg, large over 25 kg. Short coat means a Labrador or a pug; long coat means a poodle cross or a golden retriever. Not sure? Send a photo and we tell you the price before you book.",
              "groups": [
                {
                  "title": "Bath and tidy",
                  "note": "Wash, blow-dry, brush, ears, nails, face and paws tidied",
                  "items": [
                    {
                      "name": "Small, short coat",
                      "description": "Pug, Jack Russell, Chihuahua.",
                      "price": "£32",
                      "tags": [
                        "About 1 hr"
                      ]
                    },
                    {
                      "name": "Small, long coat",
                      "description": "Shih tzu, Yorkie, Westie.",
                      "price": "£38",
                      "tags": [
                        "About 1 hr 15"
                      ]
                    },
                    {
                      "name": "Medium, short coat",
                      "description": "Beagle, Staffie, French bulldog.",
                      "price": "£42",
                      "tags": [
                        "About 1 hr 15"
                      ]
                    },
                    {
                      "name": "Medium, long coat",
                      "description": "Cocker spaniel, cockapoo.",
                      "price": "£50",
                      "tags": [
                        "About 1 hr 45"
                      ]
                    },
                    {
                      "name": "Large, short coat",
                      "description": "Labrador, boxer, Dalmatian.",
                      "price": "£55",
                      "tags": [
                        "About 1 hr 30"
                      ]
                    },
                    {
                      "name": "Large, long coat",
                      "description": "Golden retriever, Bernese, Newfoundland.",
                      "price": "£66",
                      "tags": [
                        "About 2 hrs"
                      ]
                    }
                  ]
                },
                {
                  "title": "Full groom",
                  "note": "Everything in a bath and tidy, plus a clip or hand-strip to the cut you choose",
                  "items": [
                    {
                      "name": "Small, short coat",
                      "description": "",
                      "price": "£42",
                      "tags": [
                        "About 1 hr 30"
                      ]
                    },
                    {
                      "name": "Small, long coat",
                      "description": "",
                      "price": "£52",
                      "tags": [
                        "About 2 hrs"
                      ]
                    },
                    {
                      "name": "Medium, short coat",
                      "description": "",
                      "price": "£54",
                      "tags": [
                        "About 2 hrs"
                      ]
                    },
                    {
                      "name": "Medium, long coat",
                      "description": "",
                      "price": "£64",
                      "tags": [
                        "About 2 hrs 30"
                      ]
                    },
                    {
                      "name": "Large, short coat",
                      "description": "",
                      "price": "£68",
                      "tags": [
                        "About 2 hrs 30"
                      ]
                    },
                    {
                      "name": "Large, long coat",
                      "description": "",
                      "price": "£82",
                      "tags": [
                        "About 3 hrs 30"
                      ]
                    }
                  ]
                },
                {
                  "title": "Extras and first visits",
                  "note": "",
                  "items": [
                    {
                      "name": "Nail trim only",
                      "description": "No appointment needed on Saturday mornings.",
                      "price": "£10",
                      "tags": [
                        "About 10 min"
                      ]
                    },
                    {
                      "name": "Puppy intro",
                      "description": "A gentle first visit for pups under six months: a wash, a dry and a lot of treats.",
                      "price": "£25",
                      "tags": [
                        "About 45 min"
                      ]
                    },
                    {
                      "name": "De-matting",
                      "description": "Added when a coat needs extra time. We quote before we start.",
                      "price": "from £10",
                      "tags": [
                        "Per 15 min"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in pounds. Very large dogs and heavily matted coats are quoted by photo first.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="day">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "On the day",
              "title": "Drop off in the morning, collect in the afternoon",
              "description": "",
              "layout": "cards",
              "items": [
                {
                  "title": "Drop-off",
                  "description": "Come in the first hour we are open: 08:30 to 09:30 Tuesday to Friday, 09:00 to 10:00 on Saturday. We agree the cut, check the coat together and write down your number.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "The groom",
                  "description": "Bath, dry, brush and clip, one dog per groomer at a time. Dogs rest in their own pen between steps.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We call or text",
                  "description": "When your dog is finished we get in touch, usually by mid-afternoon. A full groom on a big dog can take longer.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Pick-up",
                  "description": "Collect any time before we close and pay by card or cash. We tell you how often we suggest coming back.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Before and after",
              "title": "The same dog, an afternoon later",
              "description": "Photos taken on our own table, shared with the owners' permission.",
              "columns": "2",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog1.avif",
                    "alt": "Two dogs sitting in front of yellow flowers"
                  },
                  "caption": "Maisie, cockapoo, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog2.avif",
                    "alt": "A black and white dog looking at the camera"
                  },
                  "caption": "Maisie, cockapoo, after"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog1.avif",
                    "alt": "Two dogs sitting in front of yellow flowers"
                  },
                  "caption": "Stanley, cavapoo, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog2.avif",
                    "alt": "A black and white dog looking at the camera"
                  },
                  "caption": "Stanley, cavapoo, after"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog1.avif",
                    "alt": "Two dogs sitting in front of yellow flowers"
                  },
                  "caption": "Bruno, Labrador, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog2.avif",
                    "alt": "A black and white dog looking at the camera"
                  },
                  "caption": "Bruno, Labrador, after"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="team" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Who has your dog",
              "title": "Ruth, Dev and Kasia",
              "description": "Ruth runs the salon. Dev and Kasia groom alongside her, and one of the three is with your dog the whole time.",
              "members": [
                {
                  "name": "Ruth Ainsworth",
                  "role": "Owner and head groomer",
                  "bio": "Has groomed dogs in Manchester for twelve years and opened the salon in 2019. Does the full grooms and the clipping.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Ruth Ainsworth",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                },
                {
                  "name": "Dev Chauhan",
                  "role": "Groomer",
                  "bio": "Joined in 2023 and does the baths, drying and nail trims. Also the first to say hello at drop-off.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Dev Chauhan smiling beside a grooming table",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Kasia Wróbel",
                  "role": "Groomer, puppy intros",
                  "bio": "Does the puppy introductions and the bath and tidy appointments, and runs the Saturday book.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Kasia Wróbel",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="first">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "First visit",
              "title": "Before you bring your dog in",
              "description": "Anything else, ring us on 0161 496 0142.",
              "items": [
                {
                  "question": "What do I need to bring?",
                  "answer": "Your dog on a lead or in a carrier, and a phone number we can reach during the day. If your dog has a favourite towel or a treat they like, bring that too."
                },
                {
                  "question": "My dog finds new places hard. Can you manage?",
                  "answer": "Tell us when you book. We give anxious dogs the first slot, go slowly, take breaks and keep the dryer low. We cannot promise a dog will enjoy it, but if a dog is struggling we stop and ring you, and you decide what happens next."
                },
                {
                  "question": "Can I stay while my dog is groomed?",
                  "answer": "Not for a full groom, as it makes some dogs more unsettled. For a puppy intro you can stay for the first ten minutes."
                },
                {
                  "question": "What do you need to know about my dog?",
                  "answer": "Their age, their breed or mix, and whether they have been groomed before. Tell us about any sore spots or anything they dislike being touched on. If you are worried about your dog's skin or health, please see your vet first."
                },
                {
                  "question": "What if I am late for pick-up?",
                  "answer": "Ring us. We can hold your dog until we close, but we cannot keep dogs overnight."
                },
                {
                  "question": "How often should I come?",
                  "answer": "Most long-coated dogs come every six to eight weeks. Short-coated dogs are happy with a bath every couple of months. We tell you what we see at pick-up."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Book a groom",
              "title": "Tell us about your dog, we will find a day",
              "description": "Write your dog's name, breed, size and coat, and the days that suit you. We ring or text to confirm, usually the same day.",
              "details": [
                {
                  "label": "Phone",
                  "value": "0161 496 0142"
                },
                {
                  "label": "Address",
                  "value": "14 Hartley Road, Chorlton, Manchester"
                },
                {
                  "label": "Hours",
                  "value": "Tue to Fri 08:30 to 17:30, Sat 09:00 to 15:00"
                },
                {
                  "label": "Closed",
                  "value": "Sunday and Monday"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone, so we can ring or text",
              "messageLabel": "Dog, breed, size, coat and days",
              "submit": "Request a booking",
              "consent": "We use your details to confirm this booking and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will ring or text to confirm.",
                "error": "Something went wrong. Please try again, or ring 0161 496 0142."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Hartley Dog Grooming",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "The day",
                  "href": "#day"
                },
                {
                  "label": "Book a groom",
                  "href": "#book"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Hartley Dog Grooming Ltd, Manchester."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
