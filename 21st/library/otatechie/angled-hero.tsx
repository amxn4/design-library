"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

export type NavLink = { label: string; href: string };
export type NavMenu = { label: string; links: NavLink[] };

export type AngledHeroProps = {
    brand?: string;
    brandHref?: string;
    menus?: NavMenu[];
    /** Quiet secondary action in the header. Pass null to hide it. */
    headerAction?: NavLink | null;
    eyebrow?: string;
    title?: string;
    /** One line that says what it is. Keep it under about 70 characters. */
    description?: string;
    image?: { src: string; srcSet?: string; alt: string; position?: string; credit?: { name: string; href: string } };
    /** In-page links for the sticky bar, e.g. "#specs". The current one follows the scroll.
        Give each target a scroll-margin-top about the bar's height (scroll-mt-16). */
    sections?: NavLink[];
    cta?: NavLink;
    /** Colour of the one primary action. It carries dark text, so pick a mid-to-light colour. */
    accent?: string;
    /** Page content. The section bar stays pinned at the top while it scrolls. */
    children?: ReactNode;
};

// Scoped by the ah- prefix. Masks and motion live here rather than in utility
// classes, so the component renders the same on Tailwind v3 and v4.
const STYLES = `
.ah-stage {
  container-type: inline-size;
  --ah-h: 26rem;
  --ah-pb: calc(var(--ah-h) * .1 + max(var(--ah-h) * .245, 16.3cqw) + 1.5rem);
}
.ah-cut { width: clamp(96px, 12cqw, 180px); }
/* The words sit 1.5rem above the car at every width. Tuned for the default photo at
   object-position 62% 90%, where the roofline is 65.5% down the image: the bottom padding
   is the stage height minus that line. The image covers the stage, so it is at least
   H tall or 2/3 of the width (100cqw) tall. Wide stages grow with the width, so the
   whole car stays in frame. */
.ah-body { min-height: var(--ah-h); padding-bottom: var(--ah-pb); }
@media (min-width: 640px) { .ah-stage { --ah-h: 34rem; } }
@media (min-width: 1024px) { .ah-stage { --ah-h: max(40rem, calc(20rem + 18cqw)); } }
/* Shade behind the words only: it fades out at the roofline, so the car keeps its full colour.
   The default wall passes 4.5:1 without it; the shade is margin for lighter photos. */
.ah-shade {
  position: absolute; left: 0; right: 0; top: 0;
  height: calc(100% - var(--ah-pb) + 1.5rem);
  background: linear-gradient(to bottom, rgb(0 0 0 / .5), rgb(0 0 0 / .3) 70%, transparent);
}
.ah-tabs { scrollbar-width: none; overscroll-behavior-x: contain; -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 2rem), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 2rem), transparent); }
.ah-tabs::-webkit-scrollbar { display: none; }
@media (prefers-reduced-motion: no-preference) {
  .ah-pop { animation: ah-pop 140ms cubic-bezier(.2, 0, 0, 1); transform-origin: top left; }
}
@keyframes ah-pop { from { opacity: 0; transform: translateY(-4px) scale(.98); } }
`;

const toLinks = (base: string, labels: string[]): NavLink[] =>
    labels.map((label) => ({ label, href: `${base}/${label.toLowerCase().replace(/\s+/g, "-")}` }));

const DEFAULT_MENUS: NavMenu[] = [
    { label: "Products", links: toLinks("/products", ["One", "One Pro", "Accessories", "Compare"]) },
    { label: "Support", links: toLinks("/support", ["Servicing", "Warranty", "Contact"]) },
    { label: "Company", links: toLinks("/company", ["About", "Careers", "Press"]) },
];

const DEFAULT_SECTIONS: NavLink[] = ["Overview", "Design", "Performance", "Specs", "Gallery"].map((label) => ({
    label,
    href: `#${label.toLowerCase()}`,
}));

const PHOTO = "https://cdn.21st.dev/assets/mirror/b3/b362ae2ce6d6a35c6ed18d5a19ba22c4ef3d4527d69bbaf4d8cdd7dee026ebfb.jpg";

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground";
const coarse = "[@media(pointer:coarse)]:min-h-11";
const press = "transition active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100";

const Chevron = ({ open }: { open: boolean }) => (
    <svg
        className={`h-3.5 w-3.5 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true"
    >
        <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
);

export default function AngledHero({
    brand = "Acme",
    brandHref = "/",
    menus = DEFAULT_MENUS,
    headerAction = { label: "Find a store", href: "/stores" },
    eyebrow = "Now shipping",
    title = "Acme One",
    description = "Lighter, quieter and faster to charge. From $1,299.",
    image = {
        src: `${PHOTO}&w=2400`,
        srcSet: [800, 1200, 1600, 2400].map((w) => `${PHOTO}&w=${w} ${w}w`).join(", "),
        alt: "",
        position: "62% 90%",
    },
    sections = DEFAULT_SECTIONS,
    cta = { label: "Order now", href: "/order" },
    accent = "#ff8000",
    children,
}: AngledHeroProps) {
    const uid = useId().replace(/[^\w-]/g, "");
    const mainId = `ah-main-${uid}`;
    const [openMenu, setOpenMenu] = useState<number | null>(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileSection, setMobileSection] = useState<number | null>(null);
    const [active, setActive] = useState(0);
    const header = useRef<HTMLElement>(null);
    const bar = useRef<HTMLDivElement>(null);
    const clicked = useRef<number | null>(null);
    const tabs = useRef<HTMLElement>(null);
    const sectionKey = sections.map((s) => s.href).join(" ");

    // Menus close on Escape (focus goes back to the button that opened them) and on a click anywhere else.
    useEffect(() => {
        if (openMenu === null && !mobileOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return;
            const trigger = openMenu !== null ? `[data-ah-menu="${openMenu}"]` : "[data-ah-burger]";
            header.current?.querySelector<HTMLElement>(trigger)?.focus();
            setOpenMenu(null);
            setMobileOpen(false);
        };
        const onDown = (e: PointerEvent) => {
            if (header.current?.contains(e.target as Node)) return;
            setOpenMenu(null);
            setMobileOpen(false);
        };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onDown);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onDown);
        };
    }, [openMenu, mobileOpen]);

    // The current section is the last one whose top has passed a line a quarter of the way
    // down the space under the bar. At the very bottom of the page, it is the last section.
    // A clicked tab stays current until the reader scrolls by hand, even if its section
    // is too near the end of the page to reach the top.
    useEffect(() => {
        const targets = sections.map((s) => (s.href.startsWith("#") ? document.getElementById(decodeURIComponent(s.href.slice(1))) : null));
        if (!targets.some(Boolean)) return;
        let frame = 0;
        const update = () => {
            if (clicked.current !== null) return setActive(clicked.current);
            const top = bar.current?.getBoundingClientRect().bottom ?? 0;
            const line = top + (window.innerHeight - top) / 4;
            let next = 0;
            targets.forEach((t, i) => {
                if (t && t.getBoundingClientRect().top <= line) next = i;
            });
            if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
                next = targets.reduce((last, t, i) => (t ? i : last), next);
            }
            setActive(next);
        };
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(update);
        };
        const release = () => {
            clicked.current = null;
        };
        const input = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        input.forEach((type) => window.addEventListener(type, release, { passive: true }));
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
            input.forEach((type) => window.removeEventListener(type, release));
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sectionKey]);

    // On narrow screens only some tabs fit, so the strip slides to keep the current one in view.
    useEffect(() => {
        const nav = tabs.current;
        const tab = nav?.querySelector<HTMLElement>("[aria-current]");
        if (!nav || !tab || nav.scrollWidth <= nav.clientWidth) return;
        const n = nav.getBoundingClientRect(), t = tab.getBoundingClientRect();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        nav.scrollTo({ left: nav.scrollLeft + t.left - n.left - (n.width - t.width) / 2, behavior: reduce ? "auto" : "smooth" });
    }, [active]);

    // Glide to the section so the direction of travel is visible; jump when motion is reduced.
    // Focus moves with it, as a native anchor jump would, so the next Tab starts from there.
    const goTo = (e: MouseEvent<HTMLAnchorElement>, href: string, i: number) => {
        const target = href.startsWith("#") ? document.getElementById(decodeURIComponent(href.slice(1))) : null;
        if (!target) return;
        e.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        history.replaceState(null, "", href);
        clicked.current = i;
        setActive(i);
    };

    return (
        <div className="w-full bg-background text-foreground" style={{ "--ah-accent": accent } as CSSProperties}>
            <style>{STYLES}</style>
            <a
                href={`#${mainId}`}
                className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
            >
                Skip to content
            </a>

            <header ref={header} className="relative z-40">
                <div className="mx-auto flex max-w-7xl items-center gap-3 px-6 py-3 sm:gap-10 sm:px-10 sm:py-5">
                    <a href={brandHref} className={`inline-flex items-center rounded-sm text-2xl font-bold italic tracking-tighter ${focus} ${coarse}`}>
                        {brand}
                    </a>

                    <nav className="hidden lg:block" aria-label="Main">
                        <ul className="flex items-center gap-8">
                            {menus.map((menu, i) => (
                                <li key={menu.label} className="relative">
                                    <button
                                        type="button"
                                        data-ah-menu={i}
                                        aria-expanded={openMenu === i}
                                        aria-controls={`ah-menu-${uid}-${i}`}
                                        onClick={() => setOpenMenu(openMenu === i ? null : i)}
                                        className={`inline-flex items-center gap-1.5 rounded-sm py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-expanded:text-foreground ${focus}`}
                                    >
                                        {menu.label}
                                        <Chevron open={openMenu === i} />
                                    </button>
                                    {openMenu === i && (
                                        <ul id={`ah-menu-${uid}-${i}`} className="ah-pop absolute left-0 top-full mt-1 w-52 rounded-lg border border-border bg-card p-1.5 text-card-foreground shadow-lg">
                                            {menu.links.map((link) => (
                                                <li key={link.label}>
                                                    <a
                                                        href={link.href}
                                                        onClick={() => setOpenMenu(null)}
                                                        className={`flex rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${focus}`}
                                                    >
                                                        {link.label}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </nav>

                    {headerAction && (
                        <a
                            href={headerAction.href}
                            className={`ml-auto inline-flex shrink-0 items-center gap-2 border border-transparent px-2 py-2 sm:border-border sm:px-3.5 text-sm font-medium hover:bg-muted ${press} ${focus} ${coarse}`}
                        >
                            <svg className="h-4 w-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" />
                                <circle cx="12" cy="10" r="2.5" />
                            </svg>
                            {headerAction.label}
                        </a>
                    )}

                    <button
                        type="button"
                        data-ah-burger
                        aria-expanded={mobileOpen}
                        aria-controls={`ah-mobile-${uid}`}
                        onClick={() => setMobileOpen(!mobileOpen)}
                        className={`-mr-2 inline-flex items-center gap-1.5 rounded-md px-2 py-2 text-sm font-medium lg:hidden ${headerAction ? "" : "ml-auto"} ${focus} ${coarse}`}
                    >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
                            <path strokeLinecap="round" d={mobileOpen ? "M6 6l12 12M6 18 18 6" : "M4 7h16M4 12h16M4 17h16"} />
                        </svg>
                        <span className="sr-only min-[380px]:not-sr-only">{mobileOpen ? "Close" : "Menu"}</span>
                    </button>
                </div>

                {mobileOpen && (
                    <nav id={`ah-mobile-${uid}`} aria-label="Main" className="ah-pop absolute inset-x-0 top-full min-h-[100dvh] border-t border-border bg-background px-6 pb-8 sm:px-10 lg:hidden">
                        {menus.map((menu, i) => (
                            <div key={menu.label} className="border-b border-border">
                                <button
                                    type="button"
                                    aria-expanded={mobileSection === i}
                                    aria-controls={`ah-msec-${uid}-${i}`}
                                    onClick={() => setMobileSection(mobileSection === i ? null : i)}
                                    className={`flex w-full items-center justify-between rounded-sm py-3 text-sm font-medium ${focus} ${coarse}`}
                                >
                                    {menu.label}
                                    <Chevron open={mobileSection === i} />
                                </button>
                                {mobileSection === i && (
                                    <ul id={`ah-msec-${uid}-${i}`} className="pb-2">
                                        {menu.links.map((link) => (
                                            <li key={link.label}>
                                                <a
                                                    href={link.href}
                                                    onClick={() => setMobileOpen(false)}
                                                    className={`flex items-center rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${focus} ${coarse}`}
                                                >
                                                    {link.label}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        ))}
                    </nav>
                )}
            </header>

            <section id={mainId} aria-labelledby={`${mainId}-title`} className="ah-stage relative isolate overflow-hidden bg-neutral-900">
                <img
                    src={image.src}
                    srcSet={image.srcSet}
                    sizes="100vw"
                    alt={image.alt}
                    fetchPriority="high"
                    decoding="async"
                    width={2400}
                    height={1600}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: image.position }}
                />
                <div aria-hidden="true" className="ah-shade" />
                {/* Hairline along the header's edge. It's what keeps the cut visible in dark mode, where the header meets a dark photo. */}
                <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-border" />

                {/* The header's corner reaching into the photo. Background colour, so it follows light and dark. */}
                <svg aria-hidden="true" className="ah-cut absolute left-0 top-0 aspect-[300/187] text-background" viewBox="0 0 300 187" preserveAspectRatio="none">
                    <path fill="currentColor" d="M0 0H300C244 0 224 6 196 30L0 187Z" />
                    <path fill="none" className="stroke-border" strokeWidth={1} vectorEffect="non-scaling-stroke" d="M300 0C244 0 224 6 196 30L0 187" />
                </svg>

                {/* Text sits on the empty wall above the subject. Retune .ah-body in STYLES and the image position when you change the photo. */}
                <div className="ah-body relative mx-auto flex max-w-7xl flex-col justify-end px-6 sm:px-10">
                    <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-white/75">{eyebrow}</p>
                    <h1 id={`${mainId}-title`} className="mt-3 max-w-4xl text-balance text-5xl font-light tracking-tight text-white sm:text-7xl lg:text-8xl">
                        {title}
                    </h1>
                    {description && <p className="mt-4 max-w-md text-pretty text-base text-white/75 sm:text-lg">{description}</p>}
                </div>

                {image.credit && (
                    <p className="absolute bottom-3 right-6 text-xs text-white/75 sm:right-10">
                        Photo by{" "}
                        <a href={image.credit.href} className="rounded-sm underline underline-offset-2 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            {image.credit.name}
                        </a>{" "}
                        on Unsplash
                    </p>
                )}
            </section>

            <div ref={bar} className="sticky top-0 z-30 border-b border-border bg-background">
                <div className="mx-auto flex max-w-7xl items-center gap-4 px-6 sm:gap-6 sm:px-10">
                    <nav ref={tabs} aria-label="Sections" className="ah-tabs flex min-w-0 flex-1 items-center gap-6 overflow-x-auto pr-8 sm:gap-8">
                        {sections.map((s, i) => (
                            <a
                                key={s.label}
                                href={s.href}
                                aria-current={active === i ? "true" : undefined}
                                onClick={(e) => goTo(e, s.href, i)}
                                className={`inline-flex items-center whitespace-nowrap border-b-2 py-4 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-foreground ${coarse} ${
                                    active === i ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:border-border hover:text-foreground"
                                }`}
                            >
                                {s.label}
                            </a>
                        ))}
                    </nav>
                    <a
                        href={cta.href}
                        className={`inline-flex shrink-0 items-center bg-[var(--ah-accent)] px-4 py-2.5 text-sm font-semibold text-black hover:brightness-110 sm:px-5 ${press} ${focus} ${coarse}`}
                    >
                        {cta.label}
                    </a>
                </div>
            </div>

            {children}
        </div>
    );
}

export { AngledHero };
