// Marquee Logo Cloud from Hirael <https://hirael.com/blocks/logo-cloud/logo-cloud-02>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael

import {
  Anchor,
  Aperture,
  Atom,
  Boxes,
  CircuitBoard,
  Cpu,
  Feather,
  Flame,
  Globe2,
  Layers,
  Orbit,
  Radar,
  Sailboat,
  Snowflake,
  type LucideIcon,
} from 'lucide-react';
import * as React from 'react';
import { cn } from '@/lib/utils';

export interface MarqueeProps extends React.ComponentProps<'div'> {
  /** Scroll the opposite direction. */
  reverse?: boolean;
  /** Pause while the pointer is over the track. Focus inside always pauses it. */
  pauseOnHover?: boolean;
  /** Scroll top-to-bottom instead of left-to-right. */
  vertical?: boolean;
  /** How many times the children are duplicated to fill the loop. */
  repeat?: number;
  /** Seconds for one full loop. Lower is faster. */
  duration?: number;
  /** Gap between items, any CSS length. */
  gap?: string;
}

// Inline keyframes need no globals.css edit. Flex reverses the tracks under RTL, so
// --marquee-x-dir flips the travel sign (-1 ltr, 1 rtl) so the loop never jumps.
const MARQUEE_KEYFRAMES = `
@keyframes hirael-marquee-x {
  from { transform: translateX(0); }
  to { transform: translateX(calc(var(--marquee-x-dir, -1) * (100% + var(--marquee-gap)))); }
}
@keyframes hirael-marquee-y {
  from { transform: translateY(0); }
  to { transform: translateY(calc(-100% - var(--marquee-gap))); }
}
[data-slot="marquee"][data-pause="true"]:hover [data-slot="marquee-track"],
[data-slot="marquee"]:focus-within [data-slot="marquee-track"] {
  animation-play-state: paused;
}
[dir="rtl"] [data-slot="marquee-track"] {
  --marquee-x-dir: 1;
}
`;

const Marquee = ({
  reverse = false,
  pauseOnHover = false,
  vertical = false,
  repeat = 4,
  duration = 40,
  gap = '1rem',
  className,
  style,
  children,
  ...props
}: MarqueeProps) => {
  const trackStyle: React.CSSProperties = {
    animationName: vertical ? 'hirael-marquee-y' : 'hirael-marquee-x',
    animationDuration: 'var(--marquee-duration)',
    animationTimingFunction: 'linear',
    animationIterationCount: 'infinite',
    animationDirection: reverse ? 'reverse' : 'normal',
    gap: 'var(--marquee-gap)',
  };

  return (
    <div
      data-slot="marquee"
      data-pause={pauseOnHover ? 'true' : undefined}
      style={
        {
          ...style,
          '--marquee-duration': `${duration}s`,
          '--marquee-gap': gap,
          gap: 'var(--marquee-gap)',
        } as React.CSSProperties
      }
      className={cn(
        'group flex w-full max-w-full min-w-0 overflow-hidden',
        vertical ? 'flex-col' : 'flex-row',
        className,
      )}
      {...props}
    >
      {/* href + precedence let React hoist one copy into <head>, however many marquees render. */}
      <style href="hirael-marquee" precedence="default">
        {MARQUEE_KEYFRAMES}
      </style>
      {Array.from({ length: Math.max(2, repeat) }).map((_, i) => (
        <div
          key={i}
          data-slot="marquee-track"
          aria-hidden={i > 0}
          // Clones are decorative; inert keeps their links and buttons out of the tab order.
          inert={i > 0 || undefined}
          style={trackStyle}
          className={cn(
            'flex shrink-0 justify-around motion-reduce:[animation-play-state:paused]',
            vertical ? 'flex-col' : 'flex-row',
          )}
        >
          {children}
        </div>
      ))}
    </div>
  );
};

export { Marquee };

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number): React.CSSProperties => ({ animationDelay: `${index * 60}ms` });

interface Logo {
  name: string;
  icon: LucideIcon;
}

const ROW_ONE: readonly Logo[] = [
  { name: 'Northwind', icon: Sailboat },
  { name: 'Halcyon', icon: Feather },
  { name: 'Meridian', icon: Globe2 },
  { name: 'Basalt', icon: Layers },
  { name: 'Corvus', icon: Radar },
  { name: 'Vantage', icon: Aperture },
  { name: 'Tessera', icon: Boxes },
];

const ROW_TWO: readonly Logo[] = [
  { name: 'Ember', icon: Flame },
  { name: 'Kelvin', icon: Snowflake },
  { name: 'Silica', icon: CircuitBoard },
  { name: 'Proton', icon: Atom },
  { name: 'Anchorage', icon: Anchor },
  { name: 'Foundry', icon: Cpu },
  { name: 'Perihelion', icon: Orbit },
];

interface LogoRowProps {
  logos: readonly Logo[];
  reverse?: boolean;
}

const LogoRow = ({ logos, reverse }: LogoRowProps) => (
  <Marquee reverse={reverse} pauseOnHover duration={reverse ? 34 : 28} gap="3rem">
    {logos.map((logo) => (
      <span
        key={logo.name}
        className="inline-flex items-center gap-2.5 text-base font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground"
      >
        <logo.icon aria-hidden className="size-5" />
        {logo.name}
      </span>
    ))}
  </Marquee>
);

const LogoCloud02 = () => {
  return (
    <section data-slot="logo-cloud" className="bg-background py-20 sm:py-28" aria-labelledby="logo-cloud-02-heading">
      <div className="mx-auto w-full max-w-[1480px] px-4">
        <div data-slot="logo-cloud-header" className="mx-auto max-w-2xl text-center">
          <p className={cn(ENTER, 'text-xs text-muted-foreground uppercase')}>In production at</p>
          <h2
            id="logo-cloud-02-heading"
            style={stagger(1)}
            className={cn(ENTER, 'mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl')}
          >
            Fourteen teams, one component layer
          </h2>
        </div>
      </div>

      <div
        data-slot="logo-cloud-rows"
        style={stagger(2)}
        className={cn(ENTER, 'relative mt-12 flex flex-col gap-6 overflow-hidden')}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 start-0 z-10 w-16 bg-linear-to-r from-background to-transparent sm:w-32 rtl:bg-linear-to-l"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 end-0 z-10 w-16 bg-linear-to-l from-background to-transparent sm:w-32 rtl:bg-linear-to-r"
        />
        <LogoRow logos={ROW_ONE} />
        <LogoRow logos={ROW_TWO} reverse />
      </div>

      <div className="mx-auto mt-12 w-full max-w-[1480px] px-4">
        <p style={stagger(3)} className={cn(ENTER, 'text-center text-sm text-muted-foreground')}>
          From two-person studios to platform teams, they build their product screens on the same components.
        </p>
      </div>
    </section>
  );
};

export default LogoCloud02;
