import * as React from "react"
import { gsap } from "gsap"
import { useGSAP } from "@gsap/react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

gsap.registerPlugin(useGSAP)

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export type NewsletterTheme = "light" | "dark"
export type NewsletterPlate = "hall" | "notebook" | "tiles" | "timetable" | "rays" | "dial"
export type NewsletterDiagram = "section" | "chart"

export interface NewsletterReferenceLink {
  title: string
  source: string
  href?: string
  /** Points at an archive issue instead of an external page. */
  issueId?: string
}

export interface NewsletterChart {
  x: string[]
  y: string[]
  legend: string
}

export interface NewsletterIssue {
  id: string
  number: string
  date: string
  title: string
  readTime: string
  kind?: string
  dek: string
  sectionLabel: string
  /** Paragraphs. "## " starts a subheading. Links: [label ↗](https://…) or [label ↗](#issue-id). */
  body: string[]
  notes: [string, string]
  practice: string
  plate?: NewsletterPlate
  plateCaption?: string
  diagram?: NewsletterDiagram
  diagramCaption?: string
  references?: NewsletterReferenceLink[]
  heroImageSrc?: string
  heroImageAlt?: string
}

export interface NewsletterSeries {
  id: string
  number: string
  title: string
  issueCount: number
  /** Newest first. The index shows the first four. */
  issues: NewsletterIssue[]
  plate: NewsletterPlate
  plateCaption: string
  diagram: NewsletterDiagram
  diagramCaption: string
  chart: NewsletterChart
  /** Three links; the archive link (R.03) is added from the series itself. */
  references: NewsletterReferenceLink[]
}

export interface NewwsLetterzProps {
  name?: string
  tagline?: string
  dispatchLabel?: string
  edition?: string
  totalIssues?: number
  nextIssue?: { number: string; date: string; short: string }
  handle?: string
  handleHref?: string
  rssHref?: string
  series?: NewsletterSeries[]
  defaultOpenSeriesId?: string | null
  defaultIssueId?: string
  theme?: NewsletterTheme
  defaultTheme?: NewsletterTheme
  onThemeChange?: (theme: NewsletterTheme) => void
  onSelectIssue?: (issue: NewsletterIssue, series: NewsletterSeries) => void
  onSubscribe?: (email: string) => Promise<void> | void
  emailPlaceholder?: string
  footnote?: string
  className?: string
}

const iss = (
  id: string, date: string, title: string, readTime: string, kind: string, dek: string, sectionLabel: string,
  body: string[], notes: [string, string], practice: string, extra: Partial<NewsletterIssue> = {},
): NewsletterIssue => ({ id, number: id, date, title, readTime, kind, dek, sectionLabel, body, notes, practice, ...extra })

export const DEMO_SERIES: NewsletterSeries[] = [
  {
    id: "field-notes", number: "01", title: "Field Notes", issueCount: 12,
    plate: "notebook", plateCaption: "FIELD NOTEBOOK — RULED SHEET, STEEL RULE AND PAPER CLAMP, RAKING LIGHT",
    diagram: "chart", diagramCaption: "People passing each site through one day, logged every hour. Each diagonal is one walk between sites; the bold line is the route in this issue.",
    chart: { x: ["06", "08", "10", "12", "14", "16", "18", "20", "22"], y: ["SITE A", "SITE B", "SITE C", "SITE D", "SITE E"], legend: "BOLD — THIS ISSUE'S ROUTE" },
    references: [
      { title: "How exposed concrete weathers", source: "CONCRETE.EXAMPLE · ESSAY", href: "https://concrete.example/weathering" },
      { title: "Cleaning glass facades: a cost log", source: "FACADES.EXAMPLE · GUIDE", href: "https://facades.example/cost-log" },
      { title: "Reading a station by its echo", source: "SOUND.EXAMPLE · FIELD NOTE", href: "https://sound.example/station-echo" },
    ],
    issues: [
      iss("048", "04 DEC 2026", "Why concrete halls age better than glass", "6 MIN", "ESSAY",
        "Weather, wear and echo: what a fifty-year-old transit hall teaches about buildings that are meant to last.", "THE HALL",
        [
          "Walk through an old concrete transit hall at rush hour and you notice what is missing: nothing has been replaced. The piers carry the marks of fifty winters, and the marks read as character rather than damage.",
          "## Surface that earns its age",
          "Board-formed concrete hides weather in its texture. Rain streaks, soot and hand-worn edges settle into the grain, so the hall looks lived in. Glass shows every smear on day one, and every smear is a cleaning bill. A short cost log is in [Weathering of exposed concrete ↗](https://concrete.example/weathering).",
          "Sound ages well too. The coffered ceiling breaks up echo, and announcements stay clear even when the hall is full. The archive issue [The long life of a bus shelter ↗](#issue-047) covers the same instinct at a smaller scale.",
        ],
        ["Hall A: poured 1974, never reclad. Surface cleaned twice.", "Glass terminal: panels replaced twice in 30 years."],
        "This week: visit one public building older than you are. Stand still for two minutes, listen, and note what has been patched and what has been left alone. Reply with the oddest repair you find.",
        { plate: "hall", plateCaption: "CONCRETE TRANSIT HALL — MORNING LIGHT THROUGH HIGH SLOT WINDOWS", diagram: "section", diagramCaption: "Section through the two buildings. Left: concrete piers and beam. Right: glass terminal. Spans shown at the base." }),
      iss("047", "27 NOV 2026", "The long life of a bus shelter", "5 MIN", "FIELD NOTE",
        "A steel frame, a bench and a roof: the smallest public building on the street, and often the oldest.", "THE SHELTER",
        [
          "The shelter on the corner was bolted down before most of the shops around it opened. Its roof has been repainted four times; the frame has never moved.",
          "## Built to be ignored",
          "Good shelters ask for nothing. The bench drains, the roof overhangs the kerb by a hand's width, and the timetable frame sits at eye level for a seated reader. The survey in [How exposed concrete weathers ↗](https://concrete.example/weathering) logs the same patience in larger works.",
          "When a shelter fails, it fails at the joints, not the panels. Read [A city heard through its bridges ↗](#issue-045) for the same lesson at the scale of a river crossing.",
        ],
        ["Frame: galvanised steel, 1981. Bench replaced once.", "Roof overhang: 180 mm past the kerb line."],
        "Find the oldest shelter on your route and count its repairs. Most of them will be paint.",
      ),
      iss("046", "20 NOV 2026", "Notes from a night market", "7 MIN", "REPORT",
        "Trestles at dusk, gone by midnight: how a car park becomes a street for six hours a week.", "THE MARKET",
        [
          "At five the car park is empty. By seven it holds forty stalls, two generators and a queue for dumplings that bends around the ticket machine.",
          "## A street that packs away",
          "The layout never changes because the traders draw it themselves, in chalk, every week. Aisles are three metres wide, enough for a pram and a pause. The method is close to [Reading a station by its echo ↗](https://sound.example/station-echo): watch where people slow down.",
          "By midnight the chalk is the only sign anything happened. The archive note [The long life of a bus shelter ↗](#issue-047) is the opposite case: a fixture that never leaves.",
        ],
        ["Stalls: 40 pitches, 3 m aisles, chalk marked weekly.", "Power: two shared generators, one quiet model."],
        "Visit a market in its last hour. Watch how it folds away, and note which stall leaves first.",
      ),
      iss("045", "13 NOV 2026", "A city heard through its bridges", "4 MIN", "ESSAY",
        "Every crossing has a sound: steel hums, stone thuds, timber knocks. A short walk across five of them.", "THE CROSSINGS",
        [
          "Stand under a bridge and the city arrives as rhythm. Trains on a steel span ring for seconds after they pass; buses on stone arrive as a single low thud.",
          "## Listening at the joints",
          "Expansion joints give each bridge its beat. Older crossings have fewer, so their rhythm is slower. The sound map in [Reading a station by its echo ↗](https://sound.example/station-echo) uses the same idea indoors.",
          "None of this is designed. It is a side effect of span, weight and weather, kept for a century. Compare [Notes from a night market ↗](#issue-046), where the sound is all people.",
        ],
        ["Five bridges walked in one hour, west to east.", "Loudest joint: the 1912 rail span, at 06:40."],
        "Walk one bridge at rush hour and once at night. Write down the sound that changes most.",
      ),
    ],
  },
  {
    id: "material-culture", number: "02", title: "Material Culture", issueCount: 9,
    plate: "tiles", plateCaption: "GLAZE TEST TILES — TWENTY-FOUR FIRINGS ON ONE BOARD, RAKING LIGHT",
    diagram: "chart", diagramCaption: "Hours in the process against stages of the work. Steep lines move fast; flat runs are the waits the material asks for.",
    chart: { x: ["0 H", "2 H", "4 H", "6 H", "8 H", "10 H", "12 H"], y: ["PREPARE", "SHAPE", "DRY", "FIRE", "FINISH"], legend: "BOLD — ONE BATCH, START TO FINISH" },
    references: [
      { title: "A glaze test tile journal", source: "KILN.EXAMPLE · GUIDE", href: "https://kiln.example/test-tiles" },
      { title: "Foundry words, plainly", source: "IRON.EXAMPLE · GLOSSARY", href: "https://iron.example/glossary" },
      { title: "Dye-bath calculator", source: "DYE.EXAMPLE · TOOL", href: "https://dye.example/calculator" },
    ],
    issues: [
      iss("044", "02 DEC 2026", "Ceramic glazes and the arithmetic of fire", "6 MIN", "ESSAY",
        "A glaze is a recipe that only finishes inside the kiln. Twenty-four test tiles show how small the margins are.", "THE KILN",
        ["Every glaze starts as a grey slurry that looks nothing like the result. The colour arrives at the very end, in the last hundred degrees.", "## Testing before trusting", "Potters fire small tiles before any real piece. One board can hold twenty-four variations of a single recipe, each a gram different. The method is in [A glaze test tile journal ↗](https://kiln.example/test-tiles).", "The board becomes a record of the kiln itself. The archive issue [Cast iron, poured once and kept for life ↗](#issue-043) follows another material decided by heat."],
        ["Firing: 1,240 °C peak, 12 hours door to door.", "Board: 24 tiles, one recipe, 1 g steps."],
        "Look closely at one glazed cup you own. Find the spot where the glaze pooled, and the spot where it thinned.",
      ),
      iss("043", "25 NOV 2026", "Cast iron, poured once and kept for life", "5 MIN", "PROFILE",
        "A small foundry still pours pans the old way: sand moulds, one pour, no second chances.", "THE FOUNDRY",
        ["The foundry pours twice a week. Everything else is preparation: packing sand, setting moulds and waiting for the furnace.", "## One pour, no edits", "Iron gives no second attempt. Once poured, a flaw stays in the pan for its whole life. The terms in [Foundry words, plainly ↗](https://iron.example/glossary) help with the jargon.", "The best pans last generations. See [Linen paper, made by the sheet ↗](#issue-041) for another craft that rewards patience."],
        ["Pours: two a week, 400 pans each.", "Moulds: green sand, reused for every pour."],
        "If you own a cast iron pan, check its base for a mark. It often names the foundry and the year.",
      ),
      iss("042", "18 NOV 2026", "Natural indigo and the slow vat", "7 MIN", "REPORT",
        "A dye that comes out green and turns blue in the air, one dip at a time.", "THE VAT",
        ["Cloth leaves an indigo vat yellow-green. In the air it turns blue in under a minute, and each dip adds another layer.", "## Depth by repetition", "Deep blues take twenty or more dips, each followed by a rest. The vat itself is alive and needs feeding. Proportions are in the [Dye-bath calculator ↗](https://dye.example/calculator).", "A well kept vat runs for years. The archive issue [Ceramic glazes and the arithmetic of fire ↗](#issue-044) shows the same patience with heat instead of air."],
        ["Pale blue: 3 dips. Deep navy: 20 or more.", "Vat age: fed weekly, running since spring."],
        "Hold a pair of old jeans to the light. The fading follows exactly where you sat and bent.",
      ),
      iss("041", "11 NOV 2026", "Linen paper, made by the sheet", "4 MIN", "FIELD NOTE",
        "Pulp, a mould and a felt: a small mill that still lifts every sheet by hand.", "THE MILL",
        ["Each sheet starts as a slurry of linen fibre. The maker dips a mould, lifts, shakes once and turns the sheet onto felt.", "## The shake decides", "That single shake sets how the fibres lie, and so how the sheet folds. A good maker lifts four hundred a day. The glossary in [Foundry words, plainly ↗](https://iron.example/glossary) has a paper section too.", "Read [Cast iron, poured once and kept for life ↗](#issue-043) for a material with even less room for error."],
        ["Output: about 400 sheets a day per maker.", "Fibre: linen offcuts from a local weaver."],
        "Hold a sheet of good paper to a window. Look for the faint lines left by the mould.",
      ),
    ],
  },
  {
    id: "urban-systems", number: "03", title: "Urban Systems", issueCount: 11,
    plate: "timetable", plateCaption: "WORKING TIMETABLE — NIGHT SERVICE, FIVE STATIONS, RULED PROOF",
    diagram: "chart", diagramCaption: "Time–distance chart, 20:00 to 08:00. Each diagonal is one train; steeper lines run faster. The bold sleeper flattens where it holds its path.",
    chart: { x: ["20", "22", "00", "02", "04", "06", "08"], y: ["NORTH YARD", "RIVER JN.", "HALT 4", "VALE", "COAST TERM."], legend: "BOLD — SLEEPER, HOLDING ITS PATH" },
    references: [
      { title: "Reading a working timetable", source: "RAIL.EXAMPLE · GUIDE", href: "https://rail.example/working-timetable" },
      { title: "A short history of railway time", source: "CLOCKS.EXAMPLE · ESSAY", href: "https://clocks.example/railway-time" },
      { title: "Night network map, annotated", source: "MAPS.EXAMPLE · TOOL", href: "https://maps.example/night-network" },
    ],
    issues: [
      iss("040", "26 NOV 2026", "Why night trains keep different clocks", "6 MIN", "ESSAY",
        "A sleeper leaves at 21:40 and arrives at 07:12, threading between freight and track work all night.", "THE NIGHT PATH",
        ["A night train runs while the rest of the network sleeps. Track crews claim the gaps, freight takes the fast lines, and the sleeper threads between them.", "## Slow on purpose", "Planners call it a path: a booked slot of track and time. Night paths are long and padded so the train can wait out works and still arrive on the minute. See [Reading a working timetable ↗](https://rail.example/working-timetable).", "That is why sleepers stop at stations nobody boards. The archive issue [The quiet geometry of subway wayfinding ↗](#issue-039) looks at patience from the platform."],
        ["Path: a booked slot of track and time.", "Night paths run 20 to 40 percent slower than day ones."],
        "On your next overnight trip, time the long halts. Each one is a gap left for someone else's work.",
      ),
      iss("039", "19 NOV 2026", "The quiet geometry of subway wayfinding", "5 MIN", "ESSAY",
        "Signs, colours and floor lines that move a million people a day without a word spoken.", "THE PLATFORM",
        ["A good station tells you where to go before you ask. The exit sign is visible from the train door, and the floor slopes gently toward it.", "## Signs at the decision", "Signs belong where a choice is made, not where there is wall space. Fewer, larger signs beat many small ones. The maps in [Night network map, annotated ↗](https://maps.example/night-network) follow the same rule.", "The archive issue [Ferry piers built for fifty-year tides ↗](#issue-038) shows wayfinding over water."],
        ["Exit signs read from 30 m at platform level.", "One sign per decision point, never two."],
        "Next time you change lines, notice the first sign you look for. Was it where you needed it?",
      ),
      iss("038", "12 NOV 2026", "Ferry piers built for fifty-year tides", "7 MIN", "REPORT",
        "Ramps that float, rails that never move: designing a landing for the highest water in half a century.", "THE PIER",
        ["A ferry pier has to work at the lowest tide and the highest storm. The fixed part sits above both; the moving part floats between.", "## Ramps that follow the water", "The link span hinges at the shore and floats at the boat. Its slope changes all day, so handrails run the full length. Tide clocks get a chapter in [A short history of railway time ↗](https://clocks.example/railway-time).", "Read [How signal boxes aged into software ↗](#issue-037) for another system built to outlast its parts."],
        ["Design water level: highest in 50 years, plus 0.5 m.", "Link span slope: never steeper than 1 in 12."],
        "Watch a ferry dock at low tide. Find the ramp, and see how steep it gets.",
      ),
      iss("037", "05 NOV 2026", "How signal boxes aged into software", "4 MIN", "PROFILE",
        "Levers became buttons, buttons became screens, and the rules stayed exactly the same.", "THE BOX",
        ["The old signal box at the junction still stands, empty. Its levers are painted in the colours the screens use today.", "## Rules outlive machines", "Interlocking means two conflicting routes can never be set at once. That rule was mechanical first, then electrical, now software. The background is in [Reading a working timetable ↗](https://rail.example/working-timetable).", "See [Ferry piers built for fifty-year tides ↗](#issue-038) for a structure with the same long view."],
        ["Junction box: 1932 levers, closed 1994.", "Same interlocking rules, three generations of hardware."],
        "If you pass an old signal box, look for the lever frame through the window.",
      ),
    ],
  },
  {
    id: "sound-acoustics", number: "04", title: "Sound & Acoustics", issueCount: 8,
    plate: "rays", plateCaption: "HALL LONG SECTION — SOUND PATHS FROM STAGE TO BALCONY, PENCIL PROOF",
    diagram: "chart", diagramCaption: "Milliseconds after a note against distance from the stage. The first line is the direct sound; later lines are reflections.",
    chart: { x: ["0", "25", "50", "75", "100", "125", "150 MS"], y: ["STAGE", "ROW 5", "ROW 15", "ROW 25", "BALCONY"], legend: "BOLD — DIRECT SOUND" },
    references: [
      { title: "A room acoustics primer", source: "HALL.EXAMPLE · GUIDE", href: "https://hall.example/primer" },
      { title: "Field recording checklist", source: "SOUND.EXAMPLE · CHECKLIST", href: "https://sound.example/checklist" },
      { title: "Reverb time estimator", source: "ROOM.EXAMPLE · TOOL", href: "https://room.example/reverb" },
    ],
    issues: [
      iss("036", "19 NOV 2026", "Concert halls lined in old timber", "6 MIN", "ESSAY",
        "Why some halls sound warmer every decade, and what the wood has to do with it.", "THE HALL",
        ["Musicians say an old hall plays itself. Part of that is the timber: dry, stable and cut into panels that scatter sound evenly.", "## Wood that settles", "Panels are not flat; their ridges break reflections into many small ones. The basics are in [A room acoustics primer ↗](https://hall.example/primer).", "The archive issue [Field recording before sunrise ↗](#issue-035) listens to the city instead of the hall."],
        ["Reverb: about 2.0 s full, 2.3 s empty.", "Panels: oak, ridged at 40 mm."],
        "At your next concert, clap once before it starts and listen to the hall answer.",
      ),
      iss("035", "12 NOV 2026", "Field recording before sunrise", "5 MIN", "FIELD NOTE",
        "The hour before dawn is the quietest a city gets. A recorder, a windshield and a park bench.", "THE HOUR",
        ["At five in the morning a city is mostly birds and distant trucks. The traffic floor drops by half.", "## Quiet is relative", "Even the quietest hour has a hum. Recording it honestly means leaving it in. The [Field recording checklist ↗](https://sound.example/checklist) covers the kit.", "Read [Radio masts on the edge of town ↗](#issue-034) for what that hum often is."],
        ["05:10, city park: 38 dB average.", "Same spot at 08:30: 61 dB."],
        "Set an alarm for the hour before sunrise once. Open a window and listen for ten minutes.",
      ),
      iss("034", "05 NOV 2026", "Radio masts on the edge of town", "4 MIN", "PROFILE",
        "Tall, thin and mostly ignored: the structures that carry voices across the county.", "THE MAST",
        ["The mast stands in a field past the last bus stop. Its guy wires reach further than its height.", "## Held by tension", "A guyed mast is mostly air; the cables do the work. Each one is checked twice a year. The [Reverb time estimator ↗](https://room.example/reverb) comes from the same habit of measuring twice.", "The archive issue [The engineering of a quiet room ↗](#issue-033) is about keeping signals out."],
        ["Height: 210 m. Guy anchors: 3 rings of 3.", "Inspection: spring and autumn."],
        "From the edge of town, look for the red light at night. Guess how far away it is.",
      ),
      iss("033", "29 OCT 2026", "The engineering of a quiet room", "7 MIN", "REPORT",
        "Floating floors, heavy doors and a ceiling hung on springs: how a recording booth keeps the world out.", "THE ROOM",
        ["A quiet room is a room inside a room. The inner box never touches the outer one.", "## Mass, gap, mass", "Sound crosses walls through solid contact. Two heavy layers with an air gap between them stop most of it. The numbers are in [A room acoustics primer ↗](https://hall.example/primer).", "Read [Radio masts on the edge of town ↗](#issue-034) for the opposite brief: carry sound as far as possible."],
        ["Inner box: on 48 rubber mounts.", "Door: 70 kg, double seal."],
        "Find the quietest room you use. Tap the wall and listen: hollow or solid?",
      ),
    ],
  },
  {
    id: "quiet-tech", number: "05", title: "Quiet Tech", issueCount: 8,
    plate: "dial", plateCaption: "PANEL METER — PRINTED SCALE, NEEDLE AND MOUNTING PLATE, RAKING LIGHT",
    diagram: "chart", diagramCaption: "Hours in use against power state. Most of the day the device sleeps; the bold line is one full day.",
    chart: { x: ["00", "04", "08", "12", "16", "20", "24"], y: ["OFF", "SLEEP", "IDLE", "ACTIVE", "PEAK"], legend: "BOLD — ONE DAY OF USE" },
    references: [
      { title: "Low-power displays explained", source: "SCREENS.EXAMPLE · GUIDE", href: "https://screens.example/low-power" },
      { title: "Physical controls, a short case", source: "CONTROLS.EXAMPLE · ESSAY", href: "https://controls.example/case" },
      { title: "Offline map packer", source: "MAPS.EXAMPLE · TOOL", href: "https://maps.example/offline" },
    ],
    issues: [
      iss("032", "12 NOV 2026", "E-ink timetables that sip power", "5 MIN", "REPORT",
        "A bus stop screen that runs a year on one battery, because it only changes when the bus does.", "THE SCREEN",
        ["The new stop screens look printed. They only draw when something changes, and then hold the image for free.", "## Power only for change", "An e-ink panel uses energy to switch, not to show. A screen updated once a minute sips almost nothing. See [Low-power displays explained ↗](https://screens.example/low-power).", "The archive issue [The case for a physical volume knob ↗](#issue-031) argues for the same restraint in controls."],
        ["Battery: one year per pack.", "Refresh: once a minute, or when a bus is due."],
        "Look at the next stop screen you pass. If it does not glow, it is probably e-ink.",
      ),
      iss("031", "05 NOV 2026", "The case for a physical volume knob", "4 MIN", "ESSAY",
        "A control you can find in the dark, set without looking, and read from across the room.", "THE KNOB",
        ["A knob tells you its state by position. You can reach for it without looking and know how far to turn.", "## State you can feel", "Touch sliders hide their state behind a screen. A knob shows it in the shape of the thing. The argument is in [Physical controls, a short case ↗](https://controls.example/case).", "Read [Meters you can read from across the room ↗](#issue-029) for the display side of the same idea."],
        ["Detents: 24 per turn.", "Travel: 300 degrees, end stops at both ends."],
        "Count the physical controls in your kitchen. Then count the touch ones.",
      ),
      iss("030", "29 OCT 2026", "Offline maps for a weekend without signal", "6 MIN", "FIELD NOTE",
        "Download before you go, print one sheet anyway, and leave the battery for photos.", "THE MAP",
        ["Signal fades two valleys in. A map saved the night before keeps working; a folded print keeps working longer.", "## Pack the area, not the route", "Save a box around the trip, not just the line. Detours happen. The [Offline map packer ↗](https://maps.example/offline) does this in one step.", "The archive issue [E-ink timetables that sip power ↗](#issue-032) shows the same thrift with batteries."],
        ["Saved area: 40 by 30 km, 180 MB.", "Printed backup: one A4 sheet, 1:50,000."],
        "Before your next trip, save the map and switch to flight mode. See how far it gets you.",
      ),
      iss("029", "22 OCT 2026", "Meters you can read from across the room", "5 MIN", "PROFILE",
        "A needle, a scale and a fixed light: instruments built to be read in a glance.", "THE METER",
        ["The old panel meter in the workshop is still the first thing people look at. Its needle is visible from the door.", "## A glance, not a stare", "Needles show change better than digits. You see the swing before you read the number. See [Low-power displays explained ↗](https://screens.example/low-power) for when digits win.", "Read [The case for a physical volume knob ↗](#issue-031) for the control that pairs with it."],
        ["Scale: 0 to 100, major tick every 10.", "Needle: 1 mm black, readable from 6 m."],
        "Find one needle gauge near you: a car, a kettle, a pressure meter. Read it from as far away as you can.",
      ),
    ],
  },
]

const PALETTE: Record<NewsletterTheme, Record<string, string>> = {
  light: { "--nl-paper": "#F5F3E7", "--nl-ink": "#111111", "--nl-muted": "#4A4943", "--nl-recess": "#EBE8D8" },
  dark: { "--nl-paper": "#111111", "--nl-ink": "#F5F3E7", "--nl-muted": "#B5B2A3", "--nl-recess": "#1A1A18" },
}

const mono = "[font-family:var(--nl-mono)] text-[13px] uppercase tracking-[0.08em] tabular-nums"
const strong = "font-medium text-[var(--nl-ink)]"
const muted = "text-[var(--nl-muted)]"
const cell = "bg-[var(--nl-paper)]"
const rules = "gap-px bg-[var(--nl-ink)]"
const link = "underline underline-offset-4 decoration-[1px]"
const focus = "focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-current"
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

type Status = "idle" | "submitting" | "success"
type Found = { issue: NewsletterIssue; series: NewsletterSeries; index: number }

function ThemeSwitch({ theme, onToggle }: { theme: NewsletterTheme; onToggle: () => void }) {
  const dark = theme === "dark"
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      data-theme-switch
      onClick={onToggle}
      className={cn("flex h-full cursor-pointer items-center gap-3 border-0 bg-transparent px-6 text-inherit", mono, focus)}
    >
      <span className={dark ? muted : strong}>LIGHT</span>
      <span aria-hidden="true" className="relative block h-[22px] w-[42px] border border-[var(--nl-ink)]">
        <span
          className={cn(
            "absolute left-[3px] top-[3px] block size-[14px] bg-[var(--nl-ink)] transition-transform duration-150 ease-out motion-reduce:transition-none",
            dark && "translate-x-[20px]",
          )}
        />
      </span>
      <span className={dark ? strong : muted}>DARK</span>
    </button>
  )
}

function Rich({ text, onIssue }: { text: string; onIssue: (id: string) => void }) {
  const parts: React.ReactNode[] = []
  const re = /\[([^\]]+)\]\(([^)]+)\)/g
  let last = 0
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    const [, label, href] = m
    const archive = href.startsWith("#issue-") ? href.slice(7) : null
    parts.push(
      <a
        key={m.index}
        href={href}
        onClick={archive ? (e) => { e.preventDefault(); onIssue(archive) } : undefined}
        {...(archive ? {} : { target: "_blank", rel: "noreferrer" })}
        className={cn("font-medium text-[var(--nl-ink)]", link, "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current")}
      >
        {label}
      </a>,
    )
    last = m.index + m[0].length
  }
  parts.push(text.slice(last))
  return <>{parts}</>
}

function Grain({ id }: { id: string }) {
  return (
    <filter id={id} x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" />
      <feColorMatrix values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.16 0" />
      <feComposite in2="SourceGraphic" operator="in" />
    </filter>
  )
}

const VX = 640, VY = 300
const pp = (X: number, Y: number, z: number) => `${VX + X / z},${VY + Y / z}`
const quad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) =>
  [a, b, c, d].map(([X, Y, z]) => pp(X, Y, z)).join(" ")

function HallPlate({ uid }: { uid: string }) {
  const piers = [7.2, 4.9, 3.3, 2.2, 1.45]
  const depths = [1, 1.3, 1.7, 2.2, 2.8, 3.6, 4.6, 5.9, 7.5, 9.5]
  const pier = (X: number, z: number) => {
    const w = 250, d = 0.3
    const left = VX + (X - w / 2) / z, right = VX + (X + w / 2) / z, top = VY - 330 / z, bottom = VY + 380 / z
    const inner = X < 0 ? X + w / 2 : X - w / 2
    const lit = X > 0 ? (z < 5 ? "#B3B1A8" : "#9A988F") : z < 3 ? "#8F8D86" : "#7E7C76"
    return (
      <g key={`${X}-${z}`}>
        <polygon points={quad([inner, -330, z], [inner, 380, z], [inner, 380, z + d], [inner, -330, z + d])} fill={X < 0 ? "#575652" : "#686761"} />
        <rect x={left} y={top} width={right - left} height={bottom - top} fill={lit} />
        <rect x={left} y={top} width={right - left} height={bottom - top} fill={`url(#${uid}-pier)`} />
        {Array.from({ length: 9 }, (_, i) => left + ((right - left) * (i + 1)) / 10).map((x) => (
          <line key={x} x1={x} y1={top} x2={x} y2={bottom} stroke="#000" strokeOpacity="0.1" strokeWidth={Math.max(0.5, 1.6 / z)} />
        ))}
      </g>
    )
  }
  const people: [number, number][] = [[-70, 2.7], [40, 5.4], [110, 6.6], [140, 6.7], [-160, 7.6], [230, 3.9], [-10, 8.6]]
  return (
    <svg viewBox="0 0 1280 640" preserveAspectRatio="xMidYMid slice" className="block size-full" role="img" aria-label="Drawing of a concrete transit hall: massive piers, a coffered ceiling and morning light falling through high slot windows">
      <defs>
        <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C4C2B9" /><stop offset="0.3" stopColor="#77756F" /><stop offset="1" stopColor="#2A2A28" /></linearGradient>
        <linearGradient id={`${uid}-ceil`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#55544F" /><stop offset="1" stopColor="#1C1C1B" /></linearGradient>
        <linearGradient id={`${uid}-pier`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.5" /><stop offset="0.55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.3" /></linearGradient>
        <linearGradient id={`${uid}-beam`} x1="1" y1="0" x2="0.2" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" /><stop offset="1" stopColor="#FFFFFF" stopOpacity="0.05" /></linearGradient>
        <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="14" /></filter>
        <Grain id={`${uid}-grain`} />
      </defs>
      <rect width="1280" height="640" fill={`url(#${uid}-ceil)`} />
      {[-900, 900].map((X) => (
        <g key={X}>
          <polygon points={quad([X, -330, 0.6], [X, -330, 9.5], [X, 380, 9.5], [X, 380, 0.6])} fill="#2C2B29" />
          <polygon points={quad([X, -40, 0.6], [X, -40, 9.5], [X, 40, 9.5], [X, 40, 0.6])} fill="#474642" />
          <polygon points={quad([X, 150, 0.6], [X, 150, 9.5], [X, 170, 9.5], [X, 170, 0.6])} fill="#474642" />
          {[-120, 120].map((Y) => <polygon key={Y} points={quad([X, Y, 0.7], [X, Y, 9], [X, Y + 6, 9], [X, Y + 6, 0.7])} fill="#ECEAE1" opacity="0.75" />)}
        </g>
      ))}
      <polygon points={quad([-900, 380, 0.6], [900, 380, 0.6], [900, 380, 9.5], [-900, 380, 9.5])} fill={`url(#${uid}-floor)`} />
      {depths.map((z) => <polygon key={z} points={quad([-900, -330, z], [900, -330, z], [900, -300, z], [-900, -300, z])} fill="#121211" />)}
      {[-450, -180, 90, 360].map((X) => <polygon key={X} points={quad([X, -330, 0.8], [X + 22, -330, 0.8], [X + 22, -330, 9.5], [X, -330, 9.5])} fill="#121211" />)}
      <polygon points={quad([-260, -60, 9.5], [260, -60, 9.5], [260, 380, 9.5], [-260, 380, 9.5])} fill="#EEECE3" />
      <polygon points={quad([-260, -60, 9.5], [260, -60, 9.5], [260, 40, 9.5], [-260, 40, 9.5])} fill="#5C5B56" />
      {piers.map((z) => pier(-540, z))}
      {piers.map((z) => pier(540, z))}
      {[1.5, 1.8, 2.15, 2.6, 3.1, 3.7].map((z) => <polygon key={z} points={quad([900, -320, z], [900, -320, z + 0.18], [900, -250, z + 0.18], [900, -250, z])} fill="#F7F5EE" />)}
      <polygon points={quad([900, -320, 1.5], [900, -320, 3.9], [430, 380, 4.4], [140, 380, 2.1])} fill={`url(#${uid}-beam)`} filter={`url(#${uid}-soft)`} opacity="0.75" />
      <polygon points={quad([520, 380, 2.0], [140, 380, 2.1], [430, 380, 4.4], [700, 380, 4.2])} fill="#F2F0E8" opacity="0.35" filter={`url(#${uid}-soft)`} />
      {people.map(([X, z]) => {
        const x = VX + X / z, y = VY + 380 / z, h = 175 / z
        return (
          <g key={`${X}-${z}`} fill="#0C0C0B">
            <rect x={x - h * 0.11} y={y - h * 0.8} width={h * 0.22} height={h * 0.8} />
            <circle cx={x} cy={y - h * 0.89} r={h * 0.085} />
          </g>
        )
      })}
      <rect width="1280" height="640" filter={`url(#${uid}-grain)`} fill="#fff" />
    </svg>
  )
}

function SheetPlate({ uid, kind }: { uid: string; kind: Exclude<NewsletterPlate, "hall"> }) {
  const ink = "#1C1C1A"
  const sx = 230, sy = 44, sw = 960, sh = 552
  let drawing: React.ReactNode
  if (kind === "notebook") {
    drawing = (
      <g stroke={ink}>
        {Array.from({ length: 19 }, (_, i) => <line key={i} x1={sx + 60} y1={sy + 50 + i * 26} x2={sx + sw - 40} y2={sy + 50 + i * 26} strokeWidth="1" opacity="0.7" />)}
        {[sx + 60, sx + 600, sx + 760].map((x) => <line key={x} x1={x} y1={sy + 24} x2={x} y2={sy + sh - 24} strokeWidth="1.2" />)}
        <rect x={sx - 52} y={sy + 70} width="34" height="380" fill="#4B4A46" stroke="none" />
        {Array.from({ length: 30 }, (_, i) => <rect key={i} x={sx - 52} y={sy + 82 + i * 12} width="10" height="2" fill="#151514" stroke="none" />)}
      </g>
    )
  } else if (kind === "tiles") {
    drawing = (
      <g>
        {Array.from({ length: 24 }, (_, i) => {
          const c = i % 6, r = Math.floor(i / 6), x = sx + 70 + c * 140, y = sy + 50 + r * 120, d = 4 + (i % 5) * 3
          return (
            <g key={i}>
              <rect x={x} y={y} width="110" height="96" fill={["#D7D4C8", "#A8A69D", "#6E6C66", "#3A3936"][(i + r) % 4]} stroke={ink} />
              {Array.from({ length: Math.floor(96 / d) }, (_, k) => <line key={k} x1={x} y1={y + k * d} x2={x + 110} y2={y + k * d} stroke={ink} opacity="0.18" />)}
            </g>
          )
        })}
      </g>
    )
  } else if (kind === "timetable") {
    const rows = [0, 1, 2, 3, 4].map((i) => sy + 90 + i * 100)
    drawing = (
      <g stroke={ink}>
        {rows.map((y) => <line key={y} x1={sx + 60} y1={y} x2={sx + sw - 50} y2={y} strokeWidth="1" />)}
        {Array.from({ length: 13 }, (_, i) => <line key={i} x1={sx + 60 + i * 70} y1={sy + 60} x2={sx + 60 + i * 70} y2={sy + 520} strokeWidth="0.6" opacity="0.5" />)}
        {[0, 210, 420, 640].map((o) => <line key={o} x1={sx + 70 + o} y1={rows[0]} x2={sx + 230 + o} y2={rows[4]} strokeWidth="1.5" />)}
        <polyline fill="none" strokeWidth="5" points={`${sx + 120},${rows[0]} ${sx + 260},${rows[1]} ${sx + 380},${rows[1]} ${sx + 520},${rows[2]} ${sx + 640},${rows[2]} ${sx + 760},${rows[3]} ${sx + 880},${rows[4]}`} />
      </g>
    )
  } else if (kind === "rays") {
    const src = [sx + 140, sy + 400] as const
    drawing = (
      <g stroke={ink} fill="none">
        <polyline strokeWidth="3" points={`${sx + 60},${sy + 440} ${sx + 260},${sy + 440} ${sx + 820},${sy + 330} ${sx + 900},${sy + 330}`} />
        <polyline strokeWidth="3" points={`${sx + 60},${sy + 440} ${sx + 60},${sy + 80} ${sx + 900},${sy + 60} ${sx + 900},${sy + 330}`} />
        <polyline strokeWidth="2" points={`${sx + 620},${sy + 230} ${sx + 900},${sy + 210}`} />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={src[0]} y1={src[1]} x2={sx + 300 + i * 80} y2={sy + 70 - i * 1.5} strokeWidth="1" opacity="0.7" />)}
        {Array.from({ length: 6 }, (_, i) => <line key={`r${i}`} x1={sx + 300 + i * 100} y1={sy + 68} x2={sx + 380 + i * 90} y2={sy + 420 - i * 20} strokeWidth="1" strokeDasharray="6 6" opacity="0.7" />)}
        <circle cx={src[0]} cy={src[1]} r="9" fill={ink} />
      </g>
    )
  } else {
    const cx = sx + sw / 2, cy = sy + 420, r = 300
    const pt = (a: number, rr: number) => `${cx + Math.sin(a) * rr} ${cy - Math.cos(a) * rr}`
    drawing = (
      <g stroke={ink}>
        <rect x={sx + 120} y={sy + 40} width={sw - 240} height="470" fill="none" strokeWidth="2" />
        {Array.from({ length: 51 }, (_, i) => {
          const a = (-60 + (i * 120) / 50) * (Math.PI / 180), l = i % 5 === 0 ? 34 : 16
          return <path key={i} d={`M ${pt(a, r)} L ${pt(a, r - l)}`} strokeWidth={i % 5 === 0 ? 3 : 1.2} />
        })}
        <path d={`M ${pt(-1.05, r + 10)} A ${r + 10} ${r + 10} 0 0 1 ${pt(1.05, r + 10)}`} fill="none" strokeWidth="1.5" />
        <path d={`M ${pt(0, 0)} L ${pt(0.42, r - 20)}`} strokeWidth="3" />
        <circle cx={cx} cy={cy} r="14" fill={ink} />
      </g>
    )
  }
  return (
    <svg viewBox="0 0 1280 640" preserveAspectRatio="xMidYMid slice" className="block size-full" role="img" aria-label="Monochrome drawing on a ruled sheet, lit from the side on a dark table">
      <defs>
        <linearGradient id={`${uid}-rake`} x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stopColor="#000" stopOpacity="0.22" /><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity="0.1" /></linearGradient>
        <filter id={`${uid}-shadow`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="12" /></filter>
        <Grain id={`${uid}-grain`} />
      </defs>
      <rect width="1280" height="640" fill="#161614" />
      {[[40, 90, 160, 60], [1210, 120, 1260, 300], [60, 520, 130, 610], [1220, 470, 1250, 560]].map(([a, b, c, d]) => <line key={a} x1={a} y1={b} x2={c} y2={d} stroke="#3A3936" strokeWidth="1" />)}
      <rect x={sx + 10} y={sy + 16} width={sw} height={sh} fill="#000" opacity="0.6" filter={`url(#${uid}-shadow)`} />
      <rect x={sx} y={sy} width={sw} height={sh} fill="#E8E5D9" />
      {drawing}
      <rect x={sx} y={sy} width={sw} height={sh} fill={`url(#${uid}-rake)`} />
      <rect x="132" y="34" width="56" height="572" fill="#5A5955" />
      {Array.from({ length: 56 }, (_, i) => <line key={i} x1="132" y1={44 + i * 10} x2={i % 5 === 0 ? 156 : 144} y2={44 + i * 10} stroke="#1A1A19" strokeWidth="1" />)}
      <circle cx="160" cy="54" r="7" fill="#161614" />
      <rect width="1280" height="640" filter={`url(#${uid}-grain)`} fill="#fff" />
    </svg>
  )
}

function SectionDiagram() {
  const ink = "var(--nl-ink)", paper = "var(--nl-paper)"
  const piers = [60, 160, 260, 360, 460]
  return (
    <svg width="958" height="380" viewBox="0 0 958 380" fill="none" className="block shrink-0" role="img" aria-label="Section through two buildings: concrete piers and beam on the left, a glass terminal on the right">
      <rect width="958" height="380" fill={paper} />
      <rect x="24" y="320" width="910" height="3" fill={ink} />
      <rect x="48" y="60" width="470" height="34" fill={ink} />
      {piers.map((x) => (
        <g key={x}>
          <rect x={x} y="94" width="40" height="226" fill={ink} />
          {Array.from({ length: 13 }, (_, i) => <rect key={i} x={x + 6} y={110 + i * 16} width="28" height="1" fill={paper} />)}
        </g>
      ))}
      {piers.slice(0, 4).map((x) => <rect key={x} x={x + 44} y="98" width="52" height="20" stroke={ink} strokeWidth="1.5" />)}
      <rect x="590" y="110" width="320" height="210" stroke={ink} strokeWidth="2" />
      {[670, 750, 830].map((x) => <line key={x} x1={x} y1="110" x2={x} y2="320" stroke={ink} strokeWidth="1.5" />)}
      {[610, 690, 770].map((x) => <line key={x} x1={x} y1="320" x2={x + 70} y2="150" stroke={ink} strokeWidth="1" />)}
      <rect x="580" y="96" width="340" height="14" fill={ink} />
      <path d="M48 352 H518 M48 345 V359 M518 345 V359" stroke={ink} strokeWidth="1.5" />
      <path d="M580 352 H920 M580 345 V359 M920 345 V359" stroke={ink} strokeWidth="1.5" />
      {[540, 554, 568, 582].map((x) => <line key={x} x1={x} y1="20" x2={x - 60} y2="58" stroke={ink} strokeWidth="1" />)}
      <circle cx="560" cy="24" r="10" fill={ink} />
      {[48, 518, 580, 920].map((x) => <path key={x} d={`M${x} 28 V40 M${x - 6} 34 H${x + 6}`} stroke={ink} strokeWidth="1" />)}
    </svg>
  )
}

function ChartDiagram({ chart, seed }: { chart: NewsletterChart; seed: number }) {
  const ink = "var(--nl-ink)", paper = "var(--nl-paper)", recess = "var(--nl-recess)", mutedC = "var(--nl-muted)"
  const x0 = 150, x1 = 910, y0 = 92, y1 = 312
  const X = (t: number) => x0 + t * (x1 - x0)
  const n = chart.y.length - 1
  const Y = (i: number) => y0 + (i * (y1 - y0)) / n
  const shift = (seed % 5) * 0.025
  const thin = [0.02, 0.27, 0.52, 0.74].map((s, k) => (k % 2 ? [[s + shift, n], [s + shift + 0.2, 0]] : [[s + shift, 0], [s + shift + 0.18, n]]))
  const bold = [[0.1 + shift, 0], [0.22 + shift, 1], [0.32 + shift, 1], [0.46 + shift, 2], [0.56 + shift, 2], [0.72 + shift, 3], [0.86, n]]
  const cols = chart.x.length - 1
  return (
    <svg width="958" height="380" viewBox="0 0 958 380" fill="none" className="block shrink-0" role="img" aria-label={`Chart. ${chart.legend.toLowerCase()}`}>
      <rect width="958" height="380" fill={paper} />
      {Array.from({ length: cols }, (_, i) => (i % 2 === 0 ? <rect key={i} x={X(i / cols)} y={y0 - 24} width={(x1 - x0) / cols} height={y1 - y0 + 48} fill={recess} /> : null))}
      {chart.y.map((label, i) => (
        <g key={label}>
          <line x1={x0} y1={Y(i)} x2={x1} y2={Y(i)} stroke={mutedC} strokeWidth="0.75" />
          <text x="24" y={Y(i) + 4.5} fill={ink} fontSize="13" fontFamily="var(--nl-mono)" letterSpacing="1">{label}</text>
        </g>
      ))}
      {chart.x.map((label, i) => (
        <g key={label}>
          <path d={`M${X(i / cols)} 30 V42 M${X(i / cols) - 6} 36 H${X(i / cols) + 6}`} stroke={ink} strokeWidth="1" />
          <text x={X(i / cols)} y="362" fill={mutedC} fontSize="13" fontFamily="var(--nl-mono)" textAnchor="middle" letterSpacing="1">{label}</text>
        </g>
      ))}
      {thin.map((pts, k) => <polyline key={k} points={pts.map(([t, i]) => `${X(t)},${Y(i)}`).join(" ")} stroke={ink} strokeWidth="1.5" />)}
      <polyline points={bold.map(([t, i]) => `${X(t)},${Y(i)}`).join(" ")} stroke={ink} strokeWidth="5" />
      <path d={`M${X(bold[0][0]) - 34} ${Y(0) - 6} L${X(bold[0][0]) - 24} ${Y(0)} L${X(bold[0][0]) - 34} ${Y(0) + 6}`} stroke={ink} strokeWidth="1.5" />
      <rect x="590" y="50" width="320" height="28" fill={ink} />
      <text x="604" y="69" fill={paper} fontSize="13" fontFamily="var(--nl-mono)" letterSpacing="1">{chart.legend}</text>
    </svg>
  )
}

export function NewwsLetterz({
  name = "NewwsLetterz",
  tagline = "Field notes on cities, materials, sound and quiet technology. Five series, one issue every Thursday.",
  dispatchLabel = "NEWWSLETTERZ — WEEKLY DISPATCH",
  edition = "EDITION 2026.49",
  totalIssues = 48,
  nextIssue = { number: "049", date: "11 DEC 2026", short: "11 DEC" },
  handle = "@BARELYDESIGNER",
  handleHref = "https://21st.dev/@barely-designer",
  rssHref = "#rss",
  series = DEMO_SERIES,
  defaultOpenSeriesId,
  defaultIssueId,
  theme: themeProp,
  defaultTheme = "light",
  onThemeChange,
  onSelectIssue,
  onSubscribe,
  emailPlaceholder = "reader@newwsletterz.example",
  footnote = "Demo UI, dummy data",
  className,
}: NewwsLetterzProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "")
  const root = React.useRef<HTMLDivElement>(null)
  const backRef = React.useRef<HTMLButtonElement>(null)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [themeState, setThemeState] = React.useState<NewsletterTheme>(defaultTheme)
  const theme = themeProp ?? themeState
  const [openId, setOpenId] = React.useState<string | null>(defaultOpenSeriesId === undefined ? series[0]?.id ?? null : defaultOpenSeriesId)
  const [issueId, setIssueId] = React.useState<string | null>(defaultIssueId ?? null)
  const [email, setEmail] = React.useState("")
  const [error, setError] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<Status>("idle")
  const prevOpen = React.useRef(openId)
  const lastIssue = React.useRef<string | null>(null)
  const firstView = React.useRef(true)

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light"
    setThemeState(next)
    onThemeChange?.(next)
  }

  const find = React.useCallback((id: string): Found | null => {
    for (const s of series) {
      const index = s.issues.findIndex((i) => i.id === id)
      if (index >= 0) return { issue: s.issues[index], series: s, index }
    }
    return null
  }, [series])

  const latestNumber = React.useMemo(() => Math.max(0, ...series.flatMap((s) => s.issues.map((i) => Number(i.number) || 0))), [series])

  const openIssue = (id: string) => {
    const f = find(id)
    if (!f) return
    lastIssue.current = id
    setIssueId(id)
    onSelectIssue?.(f.issue, f.series)
    if ((root.current?.getBoundingClientRect().top ?? 0) < 0) root.current?.scrollIntoView({ block: "start" })
  }
  const backToIndex = () => {
    const f = issueId ? find(issueId) : null
    if (f) setOpenId(f.series.id)
    setIssueId(null)
    if ((root.current?.getBoundingClientRect().top ?? 0) < 0) root.current?.scrollIntoView({ block: "start" })
  }

  useGSAP(() => {
    const was = prevOpen.current
    prevOpen.current = openId
    if (was === openId) return
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      for (const el of gsap.utils.toArray<HTMLElement>("[data-panel]")) {
        const id = el.dataset.panel
        if (id === openId) gsap.fromTo(el, { height: 0 }, { height: "auto", duration: 0.32, ease: "power3.out", overwrite: true })
        else if (id === was) gsap.fromTo(el, { height: el.scrollHeight }, { height: 0, duration: 0.24, ease: "power3.out", overwrite: true })
      }
    })
  }, { dependencies: [openId], scope: root })

  const viewKey = issueId ?? "index"
  useGSAP(() => {
    if (firstView.current) { firstView.current = false; return }
    const mm = gsap.matchMedia()
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-view]", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.28, ease: "power3.out", clearProps: "transform,opacity" })
    })
    if (issueId) backRef.current?.focus({ preventScroll: true })
    else if (lastIssue.current) root.current?.querySelector<HTMLElement>(`[data-issue-row="${lastIssue.current}"]`)?.focus({ preventScroll: true })
  }, { dependencies: [viewKey], scope: root })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === "submitting") return
    const v = email.trim()
    if (!v) { setError("ENTER AN EMAIL ADDRESS TO SUBSCRIBE"); inputRef.current?.focus(); return }
    if (!EMAIL.test(v)) { setError("THAT IS NOT A VALID EMAIL ADDRESS · CHECK THE @ AND THE DOMAIN"); inputRef.current?.focus(); return }
    setError(null)
    setStatus("submitting")
    try {
      await onSubscribe?.(v)
      setStatus("success")
    } catch {
      setStatus("idle")
      setError("COULD NOT SUBSCRIBE · TRY AGAIN IN A MOMENT")
    }
  }
  const reset = () => { setStatus("idle"); setEmail(""); requestAnimationFrame(() => inputRef.current?.focus()) }

  const barCell = cn(cell, "flex h-12 shrink-0 items-center px-6 xl:whitespace-nowrap", mono)
  const handleLink = (
    <a href={handleHref} target="_blank" rel="noreferrer" className={cn(barCell, "text-[var(--nl-ink)]", link, focus)}>{handle}</a>
  )
  const themeSwitch = <ThemeSwitch theme={theme} onToggle={toggleTheme} />
  const footer = (
    <div className={cn("flex flex-wrap", rules)}>
      <span className={cn(barCell, "h-14 min-w-0 flex-1 normal-case tracking-normal")}>{footnote}</span>
      <span className={cn(barCell, "hidden h-14 md:flex")}>{name.toUpperCase()} © 2026</span>
      <a href={rssHref} className={cn(barCell, "h-14", link, focus)}>RSS ↗</a>
      <a href={handleHref} target="_blank" rel="noreferrer" className={cn(barCell, "h-14", link, focus)}>{handle}</a>
    </div>
  )
  const found = issueId ? find(issueId) : null
  const hoverInk = "group-hover:bg-[var(--nl-ink)] group-hover:text-[var(--nl-paper)] group-focus-visible:bg-[var(--nl-ink)] group-focus-visible:text-[var(--nl-paper)]"
  const hoverText = "group-hover:text-[var(--nl-paper)] group-focus-visible:text-[var(--nl-paper)]"

  return (
    <div
      ref={root}
      data-theme={theme}
      style={{ ...PALETTE[theme], "--nl-sans": "Roboto, 'Helvetica Neue', Arial, sans-serif", "--nl-mono": "'Roboto Mono', 'SF Mono', Menlo, Consolas, monospace", colorScheme: theme } as React.CSSProperties}
      className={cn(
        "w-full bg-[var(--nl-paper)] px-4 py-6 text-[var(--nl-ink)] antialiased [font-family:var(--nl-sans)] selection:bg-[var(--nl-ink)] selection:text-[var(--nl-paper)] md:px-10 md:py-10 xl:px-20 xl:py-16",
        className,
      )}
    >
      <div data-view className={cn("mx-auto flex w-full max-w-7xl flex-col border border-[var(--nl-ink)]", rules)}>
        {found ? (
          <IssueView uid={uid} found={found} latestNumber={latestNumber} nextIssue={nextIssue} backRef={backRef} barCell={barCell} handleLink={handleLink} themeSwitch={themeSwitch} footer={footer} onIssue={openIssue} onBack={backToIndex} find={find} />
        ) : (
          <>
            <div className={cn("flex", rules)}>
              <span className={barCell}>INDEX / {String(series.length).padStart(2, "0")}</span>
              <span className={cn(barCell, "hidden min-w-0 flex-1 overflow-hidden md:flex")}>{dispatchLabel}</span>
              <span className={cn(barCell, "hidden lg:flex")}>{edition}</span>
              <span className={cn(barCell, "hidden min-[1400px]:flex")}>{totalIssues} ISSUES</span>
              <span className={cn(cell, "hidden sm:flex")}>{handleLink}</span>
              <span className={cn(cell, "ml-auto flex h-12 md:ml-0")}>{themeSwitch}</span>
            </div>
            <div className={cn(cell, "overflow-hidden px-6 pb-8 pt-10 [container-type:inline-size] md:px-10 md:pb-10 md:pt-12")}>
              <h1 className="m-0 whitespace-nowrap text-[16.2cqw] font-bold leading-[0.95] tracking-[-0.045em]">{name}</h1>
            </div>
            <div className={cn("grid md:grid-cols-[minmax(0,1fr)_repeat(3,220px)]", rules)}>
              <p className={cn(cell, "m-0 flex items-center px-6 py-6 text-[20px] leading-[30px] text-pretty md:px-10 [&>span]:max-w-[30rem] md:text-[24px] md:leading-[34px]")}><span>{tagline}</span></p>
              <div className={cn("grid grid-cols-3 md:contents", rules)}>
                {[["SERIES", String(series.length).padStart(2, "0")], ["ISSUES", String(totalIssues)], ["NEXT ISSUE", nextIssue.short]].map(([k, v]) => (
                  <div key={k} className={cn(cell, "flex flex-col justify-between gap-6 p-6")}>
                    <span className={cn(mono, muted)}>{k}</span>
                    <span className="text-[26px] font-bold leading-none tracking-[-0.02em] tabular-nums md:text-[32px]">{v}</span>
                  </div>
                ))}
              </div>
            </div>
            <div aria-hidden="true" className={cn("hidden h-11 md:grid md:grid-cols-[96px_minmax(0,1fr)_168px_220px_96px]", rules)}>
              {["Nº", "SERIES — SELECT TO OPEN THE LAST FOUR ISSUES", "ISSUES", "LATEST", "OPEN"].map((h, i) => (
                <span key={h} className={cn(cell, mono, muted, "flex items-center px-6", i === 4 && "justify-center px-0")}>{h}</span>
              ))}
            </div>
            {series.map((s) => {
              const open = s.id === openId
              const panelId = `${uid}-panel-${s.id}`
              const cells = [
                <span key="n" className={cn(mono, muted)}>{s.number}</span>,
                <span key="t" className="py-5 text-[24px] font-semibold leading-tight tracking-[-0.02em] md:text-[28px]">{s.title}</span>,
                <span key="c" className={cn(mono, muted)}>{String(s.issueCount).padStart(2, "0")} ISSUES</span>,
                <span key="l" className={cn(mono, strong)}>{s.issues[0]?.date}</span>,
                <span key="o" aria-hidden="true" className="text-[20px] leading-none">{open ? "−" : "+"}</span>,
              ]
              return (
                <div key={s.id} className="flex flex-col">
                  <h2 className="m-0 text-[length:inherit] font-[inherit]">
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-controls={panelId}
                      data-series={s.id}
                      onClick={() => setOpenId(open ? null : s.id)}
                      className={cn("group grid w-full cursor-pointer grid-cols-[56px_minmax(0,1fr)_56px] border-0 p-0 text-left text-inherit md:h-24 md:grid-cols-[96px_minmax(0,1fr)_168px_220px_96px]", rules, focus)}
                    >
                      {cells.map((node, i) => (
                        <span key={i} className={cn("flex items-center px-4 transition-colors duration-150 motion-reduce:transition-none md:px-6", i === 4 && "justify-center px-0 md:px-0", (i === 2 || i === 3) && "hidden md:flex", open ? "bg-[var(--nl-recess)]" : "bg-[var(--nl-paper)] group-hover:bg-[var(--nl-recess)]")}>{node}</span>
                      ))}
                    </button>
                  </h2>
                  <div id={panelId} data-panel={s.id} inert={!open} style={{ height: open ? "auto" : 0 }} className="overflow-hidden">
                    <ul className={cn("m-0 flex list-none flex-col p-0 pt-px", rules)}>
                      {s.issues.slice(0, 4).map((it) => {
                        const row = [
                          <span key="n" className={cn(mono, muted, hoverText)}>Nº {it.number}</span>,
                          <span key="d" className={cn(mono, "font-medium")}>{it.date}</span>,
                          <span key="t" className="flex flex-col gap-1 py-4 md:py-0">
                            <span className={cn(mono, muted, hoverText, "md:hidden")}>Nº {it.number} · {it.date}</span>
                            <span className={cn("text-[18px] font-semibold leading-snug tracking-[-0.01em] md:text-[20px]", link)}>{it.title}</span>
                          </span>,
                          <span key="r" className={cn(mono, muted, hoverText)}>{it.readTime}</span>,
                          <span key="a" aria-hidden="true" className="text-[18px] transition-transform duration-150 ease-out group-hover:translate-x-1 motion-reduce:transition-none">→</span>,
                        ]
                        return (
                          <li key={it.id} className={cn("grid grid-cols-[48px_minmax(0,1fr)] md:grid-cols-[96px_minmax(0,1fr)]", rules)}>
                            <span aria-hidden="true" className={cn(muted, "flex items-center justify-center bg-[var(--nl-recess)] text-[16px]")}>↳</span>
                            <button
                              type="button"
                              data-issue-row={it.id}
                              onClick={() => openIssue(it.id)}
                              className={cn("group grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_56px] border-0 p-0 text-left text-inherit md:h-[72px] md:grid-cols-[128px_192px_minmax(0,1fr)_220px_96px]", rules, focus)}
                            >
                              {row.map((node, i) => (
                                <span key={i} className={cn("flex items-center bg-[var(--nl-paper)] px-4 transition-colors duration-100 motion-reduce:transition-none md:px-6", hoverInk, (i === 0 || i === 1 || i === 3) && "hidden md:flex", i === 4 && "justify-center px-0 md:px-0")}>{node}</span>
                              ))}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                </div>
              )
            })}
            <form noValidate onSubmit={submit} className={cn("flex flex-col", rules)}>
              <div className={cn("grid md:h-[72px] md:grid-cols-[220px_minmax(0,1fr)_316px]", rules)}>
                <label htmlFor={`${uid}-email`} className={cn(cell, mono, muted, "flex items-center px-6 py-4 md:py-0")}>EMAIL ADDRESS</label>
                {status === "success" ? (
                  <p role="status" className={cn(cell, mono, strong, "m-0 flex items-center px-6 py-4 md:py-0")}>SUBSCRIBED · NEXT ISSUE {nextIssue.short}</p>
                ) : (
                  <input
                    ref={inputRef}
                    id={`${uid}-email`}
                    type="email"
                    name="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder={emailPlaceholder}
                    value={email}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${uid}-error` : undefined}
                    onChange={(e) => { setEmail(e.target.value); if (error) setError(null) }}
                    className={cn(cell, "h-14 w-full min-w-0 rounded-none border-0 px-6 text-[17px] text-[var(--nl-ink)] caret-[var(--nl-ink)] placeholder:text-[var(--nl-muted)] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--nl-ink)] md:h-full")}
                  />
                )}
                {status === "success" ? (
                  <button type="button" onClick={reset} className={cn("flex h-14 cursor-pointer items-center justify-center border-0 bg-[var(--nl-ink)] text-[var(--nl-paper)] md:h-full", mono, "font-medium", focus)}><span className={link}>CHANGE EMAIL</span></button>
                ) : (
                  <button type="submit" aria-busy={status === "submitting"} className={cn("flex h-14 cursor-pointer items-center justify-center gap-3 border-0 bg-[var(--nl-ink)] text-[var(--nl-paper)] transition-transform duration-100 ease-out active:scale-[0.98] motion-reduce:transition-none md:h-full", mono, "font-medium", focus)}>
                    {status === "submitting" ? "SUBSCRIBING..." : <><span className={link}>SUBSCRIBE</span><span aria-hidden="true">→</span></>}
                  </button>
                )}
              </div>
              {error ? (
                <p id={`${uid}-error`} role="alert" className={cn(mono, "m-0 flex min-h-12 items-center bg-[var(--nl-ink)] px-6 py-3 text-[var(--nl-paper)]")}>{error}</p>
              ) : null}
            </form>
            {footer}
          </>
        )}
      </div>
    </div>
  )
}

function IssueView({
  uid, found, latestNumber, nextIssue, backRef, barCell, handleLink, themeSwitch, footer, onIssue, onBack, find,
}: {
  uid: string
  found: Found
  latestNumber: number
  nextIssue: { number: string; date: string }
  backRef: React.RefObject<HTMLButtonElement | null>
  barCell: string
  handleLink: React.ReactNode
  themeSwitch: React.ReactNode
  footer: React.ReactNode
  onIssue: (id: string) => void
  onBack: () => void
  find: (id: string) => Found | null
}) {
  const { issue, series: s, index } = found
  const older = s.issues[index + 1]
  const newer = index > 0 ? s.issues[index - 1] : undefined
  const isLatest = !newer && Number(issue.number) === latestNumber
  const archive = older ?? newer
  const refs: NewsletterReferenceLink[] = issue.references ?? [
    s.references[0],
    s.references[1],
    ...(archive ? [{ title: `Nº ${archive.number} — ${archive.title}`, source: "NEWWSLETTERZ · ARCHIVE", issueId: archive.id }] : []),
    s.references[2],
  ].filter(Boolean)
  const plate = issue.plate ?? s.plate
  const diagram = issue.diagram ?? s.diagram
  const rail = cn(cell, "flex flex-col gap-3 p-6 md:p-10")
  const pad = "px-6 py-8 md:pb-12 md:pl-12 md:pr-10 md:pt-10"
  const meta: [string, string][] = [["ISSUE", `Nº ${issue.number}`], ["PUBLISHED", issue.date], ["SERIES", `${s.number} — ${s.title.toUpperCase()}`], ["READ TIME", issue.readTime]]
  const pager = "flex h-full min-h-16 w-full items-center gap-4 border-0 bg-[var(--nl-paper)] px-6 text-left text-inherit"
  const capCell = cn(barCell, "h-auto min-h-12 py-3 md:py-0")
  return (
    <>
      <div className={cn("flex", rules)}>
        <span className={cn(cell, "flex h-12 shrink-0 md:w-[320px]")}>
          <button ref={backRef} type="button" onClick={onBack} data-back-top className={cn("flex h-full w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-6 text-left text-inherit", mono, focus)}>
            <span className={cn(strong, link)}>← INDEX</span>
            <span className={cn(muted, "hidden sm:inline")}>/</span>
            <span className={cn(strong, link, "hidden sm:inline")}>{issue.date}</span>
          </button>
        </span>
        <span className={cn(barCell, "hidden min-w-0 flex-1 overflow-hidden md:flex")}>SERIES {s.number} — {s.title.toUpperCase()}</span>
        <span className={cn(barCell, "hidden lg:flex")}>Nº {issue.number}</span>
        <span className={cn(barCell, "hidden lg:flex")}>{issue.readTime} READ</span>
        <span className={cn(cell, "hidden min-[1400px]:flex")}>{handleLink}</span>
        <span className={cn(cell, "ml-auto flex h-12 md:ml-0")}>{themeSwitch}</span>
      </div>

      <article aria-labelledby={`${uid}-title`} className={cn("flex flex-col", rules)}>
        <div className={cn("grid md:grid-cols-[320px_minmax(0,1fr)]", rules)}>
          <dl className={cn(cell, "m-0 grid grid-cols-2 gap-6 p-6 md:flex md:flex-col md:p-10")}>
            {meta.map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1">
                <dt className={cn(mono, muted)}>{k}</dt>
                <dd className={cn(mono, strong, "m-0")}>{v}</dd>
              </div>
            ))}
          </dl>
          <div className={cn(cell, "flex flex-col gap-8 px-6 pb-10 pt-8 md:pb-12 md:pl-10 md:pr-16 md:pt-10")}>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {[issue.kind ?? "ESSAY", s.title.toUpperCase(), `Nº ${issue.number} / ${String(latestNumber).padStart(3, "0")}`].map((t) => (
                <li key={t} className={cn(mono, "flex h-7 items-center border border-[var(--nl-ink)] px-2")}>{t}</li>
              ))}
            </ul>
            <h2 id={`${uid}-title`} className="m-0 max-w-[54rem] text-[44px] font-bold leading-[0.98] tracking-[-0.035em] md:text-[72px]">{issue.title}</h2>
            <p className={cn("m-0 max-w-[47.5rem] text-[20px] leading-[30px] md:text-[24px] md:leading-[34px] text-pretty", muted)}>{issue.dek}</p>
          </div>
        </div>

        <figure className={cn("m-0 flex flex-col", rules)}>
          <div data-fig="01" className="aspect-[2/1] w-full overflow-hidden bg-[#161614] md:aspect-auto md:h-[640px]">
            {issue.heroImageSrc ? (
              <img src={issue.heroImageSrc} alt={issue.heroImageAlt ?? ""} className="block size-full object-cover grayscale" />
            ) : plate === "hall" ? <HallPlate uid={`${uid}h`} /> : <SheetPlate uid={`${uid}s`} kind={plate} />}
          </div>
          <figcaption className={cn("grid md:grid-cols-[320px_minmax(0,1fr)_auto]", rules)}>
            <span className={cn(capCell, "font-medium")}>FIG. 01</span>
            <span className={capCell}>{issue.plateCaption ?? s.plateCaption}</span>
            <span className={cn(capCell, muted)}>{issue.heroImageSrc ? "PHOTO" : "PHOTO · DEMO ASSET"}</span>
          </figcaption>
        </figure>

        <section aria-label={`§ 01, ${issue.sectionLabel.toLowerCase()}`} className={cn("grid md:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_300px]", rules)}>
          <div className={rail}><span className={cn(mono, "font-medium")}>§ 01</span><span className={cn(mono, muted)}>{issue.sectionLabel}</span></div>
          <div className={cn(cell, pad, "flex flex-col gap-6")}>
            {issue.body.map((p) => p.startsWith("## ") ? (
              <h3 key={p} className="m-0 pt-2 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-balance md:text-[28px]">{p.slice(3)}</h3>
            ) : (
              <p key={p.slice(0, 32)} className="m-0 max-w-[40rem] text-[17px] leading-[29px] text-pretty"><Rich text={p} onIssue={onIssue} /></p>
            ))}
          </div>
          <aside className={cn(cell, "flex flex-col gap-6 p-6 md:col-span-2 md:p-10 xl:col-span-1")}>
            {issue.notes.map((n, i) => (
              <div key={n} className="flex flex-col gap-2">
                <span className={cn(mono, "font-medium")}>NOTE {i + 1}</span>
                <span className={cn("[font-family:var(--nl-mono)] text-[13px] leading-[20px]", muted)}>{n}</span>
              </div>
            ))}
          </aside>
        </section>

        <figure className={cn("m-0 grid md:h-[380px] md:grid-cols-[320px_minmax(0,1fr)]", rules)}>
          <figcaption className={cn(cell, "flex flex-col justify-between gap-6 p-6 md:p-10")}>
            <span className={cn(mono, "font-medium")}>FIG. 02</span>
            <span className={cn("[font-family:var(--nl-mono)] text-[13px] leading-[20px]", muted)}>{issue.diagramCaption ?? s.diagramCaption}</span>
          </figcaption>
          <div data-fig="02" className={cn(cell, "flex items-center justify-start overflow-x-auto lg:justify-center")}>
            {diagram === "section" ? <SectionDiagram /> : <ChartDiagram chart={s.chart} seed={Number(issue.number) || 0} />}
          </div>
        </figure>

        <section aria-label="§ 02, in practice" className={cn("grid md:grid-cols-[320px_minmax(0,1fr)]", rules)}>
          <div className={rail}><span className={cn(mono, "font-medium")}>§ 02</span><span className={cn(mono, muted)}>IN PRACTICE</span></div>
          <div className={cn(cell, pad)}><p className="m-0 max-w-[35.5rem] text-[17px] leading-[29px] text-pretty">{issue.practice}</p></div>
        </section>
      </article>

      <nav aria-label="Reference links" className={cn("flex flex-col", rules)}>
        <div className={cn("flex", rules)}>
          <h3 className={cn(barCell, "m-0 min-w-0 flex-1 font-medium")}>REFERENCE LINKS / RELATED READING</h3>
          <span className={cn(barCell, muted)}>{String(refs.length).padStart(2, "0")} LINKS</span>
        </div>
        <ul className={cn("m-0 grid list-none p-0 sm:grid-cols-2 lg:h-[216px] lg:grid-cols-4", rules)}>
          {refs.map((r, i) => {
            const target = r.issueId ? find(r.issueId) : null
            const label = `R.${String(i + 1).padStart(2, "0")}`
            const body = (
              <>
                <span className="flex items-center justify-between"><span className={cn(mono, muted)}>{label}</span><span aria-hidden="true" className="text-[18px]">↗</span></span>
                <span className="mt-auto flex flex-col gap-3">
                  <span className={cn("text-[20px] font-semibold leading-[1.2] tracking-[-0.01em]", link)}>{r.title}</span>
                  <span className={cn(mono, muted)}>{r.source}</span>
                </span>
              </>
            )
            const cls = cn("flex size-full min-h-[200px] cursor-pointer flex-col gap-6 bg-[var(--nl-paper)] p-6 text-inherit no-underline transition-colors duration-100 hover:bg-[var(--nl-recess)] motion-reduce:transition-none", focus)
            return (
              <li key={r.title} className={cn(cell, "flex")}>
                {target ? (
                  <a href={`#issue-${target.issue.id}`} data-ref={label} onClick={(e) => { e.preventDefault(); onIssue(target.issue.id) }} className={cls}>{body}</a>
                ) : (
                  <a href={r.href} data-ref={label} target="_blank" rel="noreferrer" className={cls}>{body}</a>
                )}
              </li>
            )
          })}
        </ul>
      </nav>

      <nav aria-label="Issue pagination" className={cn("grid grid-cols-1 md:h-20 md:grid-cols-[minmax(0,1fr)_316px_minmax(0,1fr)]", rules)}>
        {older ? (
          <button type="button" data-pager="prev" onClick={() => onIssue(older.id)} className={cn(pager, "cursor-pointer", focus)}>
            <span aria-hidden="true" className="text-[18px]">←</span>
            <span className={cn(mono, muted, link)}>Nº {older.number}</span>
            <span className={cn("min-w-0 truncate text-[20px] font-semibold tracking-[-0.01em]", link)}>{older.title}</span>
          </button>
        ) : (
          <span className={cn(pager, mono, muted)}>FIRST IN THIS LIST</span>
        )}
        <button type="button" data-back-bottom onClick={onBack} className={cn("flex min-h-16 cursor-pointer items-center justify-center border-0 bg-[var(--nl-ink)] text-[var(--nl-paper)]", mono, "font-medium", focus)}><span className={link}>BACK TO INDEX</span></button>
        {newer ? (
          <button type="button" data-pager="next" onClick={() => onIssue(newer.id)} className={cn(pager, "cursor-pointer justify-end text-right", mono, focus)}>
            <span className={link}>NEXT · Nº {newer.number} · {newer.date}</span><span aria-hidden="true" className="text-[18px]">→</span>
          </button>
        ) : (
          <button type="button" data-pager="next" disabled className={cn(pager, "cursor-not-allowed justify-end text-right", mono, muted)}>
            <span className={link}>{isLatest ? `NEXT · Nº ${nextIssue.number} · ${nextIssue.date}` : "LATEST IN SERIES"}</span><span aria-hidden="true" className="text-[18px]">→</span>
          </button>
        )}
      </nav>
      {footer}
    </>
  )
}

export default NewwsLetterz
