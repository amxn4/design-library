"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { MeshGradient, Dithering } from "@paper-design/shaders-react";

/** ---- Data (all text & images rewritten) ---- */
const feed: Array<{
  title: string;
  badge: string;
  date: string;
  author: string;
  role: string;
  avatar: string;
  image: string;
  body: JSX.Element;
}> = [
  {
    title: "Unified Workspace Dashboard",
    badge: "New",
    date: "Apr 12, 2025",
    author: "Jordan Lee",
    role: "Product Architect",
    avatar: "https://cdn.21st.dev/assets/mirror/ea/ea956e5a7f22f5c2a47374a198a1eaed1fea16936c73df02159537662beafff2.svg",
    image: "https://cdn.21st.dev/assets/mirror/f7/f7360b2ebc443c02ccbac9ce8f0120a7b00474f766aa9c5b08ff2fca8adf74ee.svg",
    body: (
      <div className="prose dark:prose-invert">
        <p>
          A single home for projects, assets, and activity. Track progress,
          surface blockers, and jump into work without context-switching.
        </p>
        <ul>
          <li>Board overview with live status chips</li>
          <li>Quick filters for teams, tags, and milestones</li>
          <li>Presence indicators for real-time collaboration</li>
        </ul>
        <p>Start with prebuilt layouts or design your own dashboard presets.</p>
      </div>
    ),
  },
  {
    title: "Smart Sync Engine 2.0",
    badge: "Improvement",
    date: "Mar 29, 2025",
    author: "Lina Patel",
    role: "Systems Engineer",
    avatar: "https://cdn.21st.dev/assets/mirror/ec/ec38349c353db1578492fbdf58f7a7b05f1b73eccea867738dbccaad1eb6f39d.svg",
    image: "https://cdn.21st.dev/assets/mirror/80/80abb85a46fac9aecc0275b0061692e7ab3de73f2d1227c7c41ac837268d2b0d.svg",
    body: (
      <div className="prose dark:prose-invert">
        <p>
          Faster indexing, adaptive caching, and near-instant updates even under
          spotty connections.
        </p>
        <ul>
          <li>~60% lower latency on global networks</li>
          <li>Usage-aware local cache for large files</li>
          <li>Predictive conflict resolution</li>
        </ul>
        <p>Work uninterrupted across devices—changes follow you seamlessly.</p>
      </div>
    ),
  },
  {
    title: "AI Revision Companion",
    badge: "Enhancement",
    date: "Mar 18, 2025",
    author: "Felix Nguyen",
    role: "AI Lead",
    avatar: "https://cdn.21st.dev/assets/mirror/94/942395e4ab52501c621bb830c59afe8aac9a51e3f6a56248441041383d5ea782.svg",
    image: "https://cdn.21st.dev/assets/mirror/f7/f7174d45f21769addd8f335c5bbd66746df6496f43ecc1fce5ab87f82842ab8a.svg",
    body: (
      <div className="prose dark:prose-invert">
        <p>
          See what changed, why it matters, and where to merge—with suggestions
          grounded in your team’s patterns.
        </p>
        <ul>
          <li>Visual diffs for imagery, text, and components</li>
          <li>Summaries of meaningful edits</li>
          <li>Branching tips for multi-editor sessions</li>
        </ul>
      </div>
    ),
  },
  {
    title: "Huddle Mode",
    badge: "Collaboration",
    date: "Mar 10, 2025",
    author: "Iris Navarro",
    role: "Design Director",
    avatar: "https://cdn.21st.dev/assets/mirror/19/195781973308909329aea696d2b9eb149f62e1acc487b9dc9ff01ba7105b4776.svg",
    image: "https://cdn.21st.dev/assets/mirror/46/461a84ee743975a4d70021e5a8c127cc2fe06278373d4327f2a6e4a65c4cf499.svg",
    body: (
      <div className="prose dark:prose-invert">
        <p>
          Micro-meetings right on the canvas. Keep feedback in context with
          sketches, pins, and timestamped voice notes.
        </p>
        <ul>
          <li>On-canvas calls with pointer trails</li>
          <li>Color-coded sticky notes and tasks</li>
          <li>Instant recap export as a page snapshot</li>
        </ul>
      </div>
    ),
  },
  {
    title: "Performance Framework v5",
    badge: "System",
    date: "Feb 28, 2025",
    author: "Diego Campos",
    role: "Infra Engineer",
    avatar: "https://cdn.21st.dev/assets/mirror/b0/b003986a76284fa1d35152faef04e032d198deb98b05382905edbd8e9341e462.svg",
    image: "https://cdn.21st.dev/assets/mirror/0b/0b8a3141a7d21c361ab301c89951b0aff9f9b016c3d7f95335c8f438e85fea95.svg",
    body: (
      <div className="prose dark:prose-invert">
        <p>
          A lighter runtime with quicker start, smoother motion, and reduced
          memory footprint across modules.
        </p>
        <ul>
          <li>30% faster cold start</li>
          <li>Streamlined animation scheduler</li>
          <li>Lean dependency loader</li>
        </ul>
      </div>
    ),
  },
  {
    title: "Template Gallery Refresh",
    badge: "Content",
    date: "Feb 12, 2025",
    author: "Amira Solis",
    role: "Content Strategist",
    avatar: "https://cdn.21st.dev/assets/mirror/d4/d4db9702fb0ae57cedefd396b9ede6d4170f67b9a6b526a4e1d2f87d55161656.svg",
    image: "https://cdn.21st.dev/assets/mirror/76/764f27488b8caff8e633dec68d734b213158ea1b934e82004655b762f7e1b4c1.svg",
    body: (
      <div className="prose dark:prose-invert">
        <p>
          New starter templates curated for marketing sites, internal tools, and
          editorial hubs.
        </p>
        <ul>
          <li>Use-case tags for quicker discovery</li>
          <li>Opinionated typography & spacing presets</li>
          <li>Live examples for every layout</li>
        </ul>
      </div>
    ),
  },
  {
    title: "Accessibility Pass",
    badge: "Quality",
    date: "Jan 30, 2025",
    author: "Noah Briggs",
    role: "QA Lead",
    avatar: "https://cdn.21st.dev/assets/mirror/55/550307b73a934795a5f7b78e3c2eae15ccf8cbdb434522efb5034d5813990cf7.svg",
    image: "https://cdn.21st.dev/assets/mirror/3e/3ead8718219f55b2e9aa962cd6ba6902afb2c4479c7133e769147b589a26d2a5.svg",
    body: (
      <div className="prose dark:prose-invert">
        <p>
          A11y audits across the app: higher contrast defaults, keyboard loops,
          and improved screen reader flows.
        </p>
        <ul>
          <li>WCAG-aligned semantics & labels</li>
          <li>Focusable regions + skip links</li>
          <li>Reduced motion option for animations</li>
        </ul>
      </div>
    ),
  },
];

/** ---- Custom avatar (no shadcn) ---- */
const Avatar = ({ src, alt }: { src: string; alt: string }) => (
  <div className="size-10 rounded-full overflow-hidden ring-1 ring-border bg-muted/30">
    <img src={src} alt={alt} className="h-full w-full object-cover" />
  </div>
);

/** ---- Component ---- */
export const Component = () => {
  // abstracted names to avoid grep collisions
  const [at, setAt] = useState<string | null>(null);
  const anchors = useRef<Record<string, HTMLElement>>({});

  useEffect(() => {
    const ids = Object.keys(anchors.current);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => e.isIntersecting && setAt(e.target.id));
      },
      { threshold: 0.5 }
    );
    ids.forEach((k) => anchors.current[k] && io.observe(anchors.current[k]));
    return () => io.disconnect();
  }, []);

  const bind = (id: string) => (node: HTMLElement | null) => {
    if (node) anchors.current[id] = node;
  };

  return (
    <section className="w-full h-full">
      {/* Header: shader background + top->bottom transparent->black overlay */}
      <div className="relative overflow-hidden py-20 lg:py-28 px-6 lg:px-10">
        <MeshGradient
          colors={["#5b00ff", "#00ffa3", "#ff9a00", "#ea00ff"]}
          swirl={0.55}
          distortion={0.85}
          speed={0.16}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        />
        <Dithering
          colors={["#ffffff", "#f2f2f2", "#e9e9e9"]}
          intensity={0.22}
          shape="simplex"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
        />
        {/* global overlay: transparent at top → black at bottom */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black" />

        <div className="relative z-10 container">
          <div className="flex flex-col items-start gap-4 lg:flex-row">
            <span className="flex w-[16%] items-center gap-3 pt-1 text-sm">
              <span className="bg-primary size-2 shrink-0 rounded-full" />
              Updates
            </span>
            <div>
              <h2 className="text-4xl">
                Recent releases & platform polish <br />
                <span className="text-muted-foreground">Cycle 2025</span>
              </h2>
              <div className="mt-8 flex items-center gap-4 text-sm">
                <a href="#" className="group flex items-center gap-1 underline">
                  Subscribe
                  <ArrowUpRight className="size-4 transition-all group-hover:rotate-45" />
                </a>
                <a href="#" className="group flex items-center gap-1 underline">
                  Follow updates
                  <ArrowUpRight className="size-4 transition-all group-hover:rotate-45" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body: EXACT original layout pattern (sticky timeline inside container) */}
      <div className="container p-10">
        <div className="relative flex">
          {/* Left: sticky timeline that never scrolls past its own container (matches original) */}
          <div className="sticky top-10 hidden h-fit w-[16%] text-sm lg:block">
            <p className="mb-2">Timeline</p>
            <ul className="flex flex-col gap-2">
              {feed.map((item, i) => {
                const id = `section-${i + 1}`;
                return (
                  <li key={item.title}>
                    <a
                      href={`#${id}`}
                      className={cn(
                        "transition-colors duration-200",
                        at === id
                          ? "text-primary font-medium"
                          : "text-muted-foreground hover:text-primary"
                      )}
                    >
                      {item.date}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <Separator
            orientation="vertical"
            className="hidden h-auto data-[orientation=vertical]:h-auto lg:block"
          />

          {/* Right: entries */}
          <div className="mx-auto flex max-w-prose flex-col gap-16 lg:gap-24">
            {feed.map((item, i) => {
              const id = `section-${i + 1}`;
              return (
                <div
                  key={id}
                  id={id}
                  ref={bind(id)}
                  className="scroll-m-20"
                >
                  {/* media with per-card overlay (transparent -> black) */}
                  <div className="relative mb-8 aspect-video w-full overflow-hidden rounded-2xl">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/70" />
                  </div>

                  <span className="flex items-center gap-2">
                    <span className="border-muted-foreground size-2 shrink-0 rounded-full border" />
                    <p className="text-muted-foreground text-sm">{item.badge}</p>
                  </span>

                  <h3 className="mb-6 mt-2 text-3xl">{item.title}</h3>

                  {item.body}

                  <div className="border-border mt-6 flex items-end justify-between border-b pb-4">
                    <div className="flex items-center gap-4">
                      <Avatar src={item.avatar} alt={item.author} />
                      <div className="flex flex-col">
                        <p className="text-sm font-medium">{item.author}</p>
                        <p className="text-muted-foreground text-sm">{item.role}</p>
                      </div>
                    </div>
                    <time className="text-muted-foreground text-sm">{item.date}</time>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
