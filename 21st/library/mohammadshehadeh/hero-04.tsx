// Hero 4 from Hirael <https://hirael.com/blocks/hero/hero-04>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael
//
// NOTE: the original registry file renders the background photo with next/image
// (an external absolute URL). Replaced with a plain <img> using equivalent
// absolute-fill classes to avoid Next.js remote-image domain restrictions in
// preview sandboxes; markup, classes, copy and behaviour are otherwise verbatim.

import * as React from "react";
import { ArrowRight, Orbit } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const ENTER =
  "animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none";

const stagger = (
  index: number,
  step = 70,
  offset = 0,
): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const Hero04 = () => {
  return (
    <section
      data-slot="hero"
      className="dark relative isolate flex min-h-[640px] w-full flex-col overflow-hidden bg-background text-foreground"
    >
      <img
        src="https://cdn.21st.dev/assets/localized/807d5302541d4b8c996c8704b834ca2e922751fd26ffeb8257150c4e60c0f734.jpg"
        alt="Earth seen from orbit against deep space"
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/80 to-background/20"
      />

      <header
        data-slot="hero-nav"
        className={cn(ENTER, "relative z-10 px-4 py-4 md:px-6")}
      >
        <nav className="mx-auto flex max-w-5xl items-center justify-between gap-4 rounded-full border border-border bg-card/70 py-2 pe-2 ps-5 backdrop-blur-md">
          <span className="flex items-center gap-2 text-base font-medium tracking-tight text-foreground">
            <Orbit aria-hidden className="size-5 text-primary" />
            Orbit
          </span>
          <Button asChild size="sm" className="rounded-full">
            <a href="#">Get started</a>
          </Button>
        </nav>
      </header>

      <div
        data-slot="hero-content"
        className="relative z-10 flex flex-1 items-end px-6 pb-16 md:px-10 lg:pb-24"
      >
        <div className="mx-auto flex w-full max-w-5xl flex-col items-start text-start">
          <span
            data-slot="hero-eyebrow"
            style={stagger(1)}
            className={cn(
              ENTER,
              "inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-3.5 py-1.5 text-xs uppercase text-muted-foreground backdrop-blur-sm",
            )}
          >
            Mission control
          </span>

          <h1
            style={stagger(2)}
            className={cn(
              ENTER,
              "mt-6 max-w-2xl font-serif text-5xl font-medium leading-[1.03] tracking-tight text-foreground sm:text-6xl md:text-7xl",
            )}
          >
            Launch with confidence.
          </h1>

          <p
            style={stagger(3)}
            className={cn(
              ENTER,
              "mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground",
            )}
          >
            Watch every deploy, error rate, and rollback on one screen, and
            catch a bad release before most of your users see it.
          </p>

          <div
            data-slot="hero-actions"
            style={stagger(4)}
            className={cn(
              ENTER,
              "mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center",
            )}
          >
            <Button
              asChild
              size="lg"
              className="group h-12 rounded-full px-7 text-base"
            >
              <a href="#">
                Start your trial
                <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="h-12 rounded-full px-7 text-base"
            >
              <a href="#">Talk to sales</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero04;
