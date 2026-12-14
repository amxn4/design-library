// Service Health Grid from Hirael <https://hirael.com/blocks/not-found/status-02>
// MIT · Mohammad Shehadeh · https://github.com/MohammadShehadeh/hirael

'use client';

import { Activity, Timer, type LucideIcon } from 'lucide-react';
import * as React from 'react';
import { Area, Bar, ComposedChart, Line, ReferenceDot, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';
import { cn } from '@/lib/utils';

export type SparklineVariant = 'line' | 'area' | 'bar';
export type SparklineTone =
  | 'neutral'
  | 'muted'
  | 'info'
  | 'success'
  | 'warning'
  | 'destructive'
  /** @deprecated Use `neutral`. */
  | 'default';

type ResolvedSparklineTone = Exclude<SparklineTone, 'default'>;

interface SparklineCtx {
  data: number[];
  curve: boolean;
}

const SparklineContext = React.createContext<SparklineCtx | null>(null);

const useSparkline = () => {
  const ctx = React.useContext(SparklineContext);
  if (!ctx) {
    throw new Error('Sparkline compound parts must be used inside <Sparkline>');
  }

  return ctx;
};

const TONE_CLASS: Record<ResolvedSparklineTone, string> = {
  neutral: 'text-foreground',
  info: 'text-[var(--info,oklch(0.6_0.2_260))]',
  success: 'text-[var(--success,oklch(0.62_0.16_155))]',
  warning: 'text-[var(--warning,oklch(0.7_0.17_60))]',
  destructive: 'text-destructive',
  muted: 'text-muted-foreground',
};

const numberFormat = new Intl.NumberFormat('en-US');

export interface SparklineProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  data: number[];
  variant?: SparklineVariant;
  tone?: SparklineTone;
  /** Smooth the line through the points. */
  curve?: boolean;
  /** Override the value range. Defaults to the data extent. */
  min?: number;
  max?: number;
  /** Vertical padding in px so strokes and dots are not clipped. */
  inset?: number;
  /** Accessible description. Defaults to a short summary of the data. */
  label?: string;
  children?: React.ReactNode;
}

const Sparkline = ({
  data,
  variant = 'line',
  tone = 'neutral',
  curve = false,
  min,
  max,
  inset = 3,
  label,
  className,
  children,
  ...props
}: SparklineProps) => {
  const resolvedTone: ResolvedSparklineTone = tone === 'default' ? 'neutral' : tone;
  const points = React.useMemo(() => data.map((value, index) => ({ index, value })), [data]);
  const ctx = React.useMemo<SparklineCtx>(() => ({ data, curve }), [data, curve]);

  const summary =
    label ??
    (data.length
      ? `Sparkline, ${data.length} points, latest ${numberFormat.format(data[data.length - 1])}`
      : 'Sparkline, no data');

  const content =
    children ??
    (variant === 'bar' ? (
      <SparklineBars />
    ) : variant === 'area' ? (
      <>
        <SparklineArea />
        <SparklineLine />
      </>
    ) : (
      <SparklineLine />
    ));

  return (
    <SparklineContext.Provider value={ctx}>
      <div
        role="img"
        aria-label={summary}
        data-slot="sparkline"
        data-variant={variant}
        data-tone={resolvedTone}
        className={cn(
          'relative inline-block h-8 w-24 align-middle [&_.recharts-surface]:overflow-visible',
          TONE_CLASS[resolvedTone],
          className,
        )}
        {...props}
      >
        <ComposedChart
          responsive
          data={points}
          margin={{ top: inset, right: 0, bottom: inset, left: 0 }}
          barCategoryGap={1}
          accessibilityLayer={false}
          style={{ width: '100%', height: '100%' }}
        >
          <XAxis
            dataKey="index"
            hide
            type={variant === 'bar' ? 'category' : 'number'}
            domain={['dataMin', 'dataMax']}
          />
          <YAxis
            hide
            domain={[min ?? (variant === 'bar' ? (lo: number) => Math.min(lo, 0) : 'dataMin'), max ?? 'dataMax']}
          />
          {content}
        </ComposedChart>
      </div>
    </SparklineContext.Provider>
  );
};

type SparklineLineProps = Omit<React.ComponentProps<typeof Line>, 'dataKey' | 'ref'>;

const SparklineLine = ({ strokeWidth = 1.5, ...props }: SparklineLineProps) => {
  const { curve } = useSparkline();

  return (
    <Line
      data-slot="sparkline-line"
      dataKey="value"
      type={curve ? 'monotone' : 'linear'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      dot={false}
      activeDot={{ r: 2.5, fill: 'currentColor', stroke: 'var(--background)', strokeWidth: 1.5 }}
      isAnimationActive={false}
      {...props}
    />
  );
};

type SparklineAreaProps = Omit<React.ComponentProps<typeof Area>, 'dataKey' | 'ref'>;

const SparklineArea = ({ fillOpacity = 0.15, ...props }: SparklineAreaProps) => {
  const { curve } = useSparkline();

  return (
    <Area
      data-slot="sparkline-area"
      dataKey="value"
      type={curve ? 'monotone' : 'linear'}
      fill="currentColor"
      fillOpacity={fillOpacity}
      stroke="none"
      activeDot={false}
      isAnimationActive={false}
      {...props}
    />
  );
};

type SparklineBarsProps = Omit<React.ComponentProps<typeof Bar>, 'dataKey' | 'ref'>;

const SparklineBars = ({ radius = 1, ...props }: SparklineBarsProps) => {
  return (
    <Bar
      data-slot="sparkline-bars"
      dataKey="value"
      fill="currentColor"
      fillOpacity={0.85}
      radius={radius}
      minPointSize={1}
      activeBar={{ fillOpacity: 1 }}
      isAnimationActive={false}
      {...props}
    />
  );
};

export interface SparklineDotProps extends Omit<React.ComponentProps<typeof ReferenceDot>, 'x' | 'y' | 'ref'> {
  /** Point to mark. Defaults to the last one. */
  index?: number;
}

const SparklineDot = ({ index, r = 2.5, ...props }: SparklineDotProps) => {
  const { data } = useSparkline();
  const i = index ?? data.length - 1;
  if (i < 0 || i >= data.length) return null;

  return (
    <ReferenceDot
      data-slot="sparkline-dot"
      x={i}
      y={data[i]}
      r={r}
      fill="currentColor"
      stroke="var(--background)"
      strokeWidth={1.5}
      {...props}
    />
  );
};

export interface SparklineReferenceProps extends Omit<React.ComponentProps<typeof ReferenceLine>, 'y' | 'ref'> {
  /** Value on the y axis to draw the line at. */
  value: number;
}

const SparklineReference = ({ value, className, ...props }: SparklineReferenceProps) => {
  return (
    <ReferenceLine
      data-slot="sparkline-reference"
      y={value}
      stroke="currentColor"
      strokeDasharray="3 3"
      className={cn('text-muted-foreground', className)}
      {...props}
    />
  );
};

export interface SparklineTooltipProps {
  /** Format the hovered value. Defaults to an `en-US` number format. */
  format?: (value: number, index: number) => React.ReactNode;
  children?: (value: number, index: number) => React.ReactNode;
  className?: string;
}

const SparklineTooltip = ({ format, children, className }: SparklineTooltipProps) => {
  const render = children ?? format ?? ((v: number) => numberFormat.format(v));

  return (
    <Tooltip
      cursor={{ stroke: 'currentColor', strokeOpacity: 0.4 }}
      isAnimationActive={false}
      allowEscapeViewBox={{ y: true }}
      position={{ y: 0 }}
      content={({ active, payload }) => {
        const point = payload?.[0]?.payload as { index: number; value: number } | undefined;
        if (!active || !point) return null;

        return (
          <div
            data-slot="sparkline-tooltip"
            className={cn(
              '-mt-1 w-max -translate-y-full rounded-sm border border-border bg-card px-1.5 py-0.5 text-[11px] leading-tight text-card-foreground tabular-nums shadow-sm',
              className,
            )}
          >
            {render(point.value, point.index)}
          </div>
        );
      }}
    />
  );
};

export {
  Sparkline,
  SparklineLine,
  SparklineArea,
  SparklineBars,
  SparklineDot,
  SparklineReference,
  SparklineTooltip,
  useSparkline,
};

type ServiceStatus = 'operational' | 'degraded' | 'outage';

const ENTER =
  'animate-in fade-in slide-in-from-bottom-4 duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] fill-mode-both motion-reduce:animate-none';

const stagger = (index: number, step = 60, offset = 0): React.CSSProperties => ({
  animationDelay: `${offset + index * step}ms`,
});

const STATUS_LABEL: Record<ServiceStatus, string> = {
  operational: 'Operational',
  degraded: 'Degraded',
  outage: 'Outage',
};

const STATUS_TONE: Record<ServiceStatus, SparklineTone> = {
  operational: 'success',
  degraded: 'warning',
  outage: 'destructive',
};

const STATUS_DOT: Record<ServiceStatus, string> = {
  operational: 'bg-[var(--success,oklch(0.62_0.16_155))]',
  degraded: 'bg-[var(--warning,oklch(0.7_0.17_60))]',
  outage: 'bg-destructive',
};

const STATUS_BORDER: Record<ServiceStatus, string> = {
  operational: 'border-border',
  degraded: 'border-[var(--warning,oklch(0.7_0.17_60))]/40',
  outage: 'border-destructive/40',
};

const STATUS_TEXT: Record<ServiceStatus, string> = {
  operational: 'text-[var(--success,oklch(0.62_0.16_155))]',
  degraded: 'text-[var(--warning,oklch(0.7_0.17_60))]',
  outage: 'text-destructive',
};

interface Service {
  name: string;
  status: ServiceStatus;
  uptime: string;
  response: string;
  /** Response time in ms, oldest first. */
  history: number[];
}

const SERVICES: readonly Service[] = [
  {
    name: 'API',
    status: 'operational',
    uptime: '99.98%',
    response: '142ms',
    history: [148, 141, 144, 139, 146, 143, 138, 142, 147, 140, 143, 141, 145, 139, 142, 144, 140, 142],
  },
  {
    name: 'Web app',
    status: 'operational',
    uptime: '100%',
    response: '88ms',
    history: [92, 88, 90, 86, 89, 91, 87, 90, 88, 86, 89, 92, 88, 87, 90, 88, 89, 88],
  },
  {
    name: 'Authentication',
    status: 'degraded',
    uptime: '99.62%',
    response: '410ms',
    history: [180, 190, 205, 220, 240, 262, 280, 300, 318, 340, 352, 366, 380, 388, 396, 402, 408, 410],
  },
  {
    name: 'Webhooks',
    status: 'operational',
    uptime: '99.91%',
    response: '165ms',
    history: [170, 164, 168, 162, 166, 171, 163, 165, 169, 161, 166, 168, 164, 170, 165, 163, 167, 165],
  },
  {
    name: 'CDN',
    status: 'operational',
    uptime: '100%',
    response: '24ms',
    history: [30, 27, 25, 28, 24, 26, 23, 25, 27, 24, 22, 25, 26, 23, 24, 25, 23, 24],
  },
  {
    name: 'Database',
    status: 'operational',
    uptime: '99.99%',
    response: '51ms',
    history: [54, 50, 52, 49, 53, 51, 50, 52, 55, 50, 51, 49, 52, 53, 50, 51, 52, 51],
  },
];

const Status02 = () => {
  return (
    <section data-slot="status" className="bg-background py-20 sm:py-28" aria-labelledby="status-02-heading">
      <div className="mx-auto w-full max-w-5xl px-4">
        <div data-slot="status-header" className="max-w-xl">
          <p className={cn(ENTER, 'text-sm text-muted-foreground')}>Health checks every 30 seconds</p>
          <h2
            id="status-02-heading"
            style={stagger(1)}
            className={cn(ENTER, 'mt-3 font-serif text-3xl font-medium tracking-tight text-balance sm:text-4xl')}
          >
            Service health at a glance
          </h2>
          <p style={stagger(2)} className={cn(ENTER, 'mt-4 text-pretty text-muted-foreground')}>
            Response time, uptime and live status for every service, side by side, so a regression never hides.
          </p>
        </div>

        <ul data-slot="status-list" className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((service, index) => (
            <li
              key={service.name}
              data-slot="status-card"
              data-status={service.status}
              style={stagger(index, 60, 160)}
              className={cn(
                ENTER,
                'flex flex-col gap-4 rounded-xl border bg-card p-4 text-card-foreground',
                STATUS_BORDER[service.status],
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium">{service.name}</h3>
                <span aria-hidden className={cn('size-2 rounded-full', STATUS_DOT[service.status])} />
              </div>

              <div className="flex flex-col gap-2">
                <Sparkline
                  data={service.history}
                  variant="area"
                  curve
                  min={0}
                  max={Math.max(...service.history) * 1.4}
                  tone={STATUS_TONE[service.status]}
                  label={`${service.name} response time, last ${service.history.length} checks`}
                  className="h-12 w-full"
                />
                <p className={cn('text-xs font-medium', STATUS_TEXT[service.status])}>{STATUS_LABEL[service.status]}</p>
              </div>

              <dl className="grid grid-cols-2 divide-x divide-border rounded-lg border border-border rtl:divide-x-reverse">
                <Metric icon={Activity} label="Uptime" value={service.uptime} />
                <Metric icon={Timer} label="Response" value={service.response} />
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

interface MetricProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

const Metric = ({ icon: Icon, label, value }: MetricProps) => {
  return (
    <div className="flex flex-col gap-1.5 p-3">
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon aria-hidden className="size-3" />
        {label}
      </dt>
      <dd className="text-lg font-semibold tabular-nums">{value}</dd>
    </div>
  );
};

export default Status02;
