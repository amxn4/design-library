import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '../lib/utils';
import { Badge } from './badge';
import { Skeleton } from './skeleton';

export interface PagePreviewCardProps {
  /** The page to show: a same-origin preview URL. It renders at `viewport` px wide and is scaled down to the card. */
  src: string;
  /** One line; the card's link text. */
  title: ReactNode;
  /** Where the card goes (the editor, the live page). */
  href: string;
  /** A quiet line under the title: the address, when it was changed. */
  meta?: ReactNode;
  /** A string becomes a neutral Badge (Live, Draft); pass a Badge for another tone. */
  badge?: ReactNode;
  /** The width the page is laid out at before scaling. 1280 shows the desktop layout; 390 a phone. */
  viewport?: number;
  /** Iframe sandbox. The default runs no scripts, so a preview must be server-rendered HTML. */
  sandbox?: string;
  /** Renders the title link, for a router's Link (keeps app paths and client navigation). Default: a plain <a>. */
  link?: (props: { href: string; className: string; children: ReactNode }) => ReactNode;
  className?: string;
}

const plainLink: NonNullable<PagePreviewCardProps['link']> = ({ href, className, children }) => <a href={href} className={className}>{children}</a>;

/**
 * A page as a picture: the real page, scaled into a 16:10 card, with its title, an optional meta line and a badge.
 * The whole card is one link (a stretched title link, so the iframe is never inside an <a>). The preview is decorative:
 * hidden from assistive tech, not focusable, no pointer events. A skeleton holds the space until the page has loaded.
 */
export function PagePreviewCard({ src, title, href, meta, badge, viewport = 1280, sandbox = 'allow-same-origin', link = plainLink, className }: PagePreviewCardProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Size and scale are set from script, never as a style attribute: the server HTML stays CSP-clean (style-src 'self').
  useEffect(() => {
    const el = frame.current;
    const page = el?.querySelector('iframe');
    if (!el || !page) return;
    const measure = () => {
      const k = el.clientWidth / viewport;
      page.style.width = `${viewport}px`;
      page.style.height = `${viewport * 10 / 16}px`;
      page.style.transform = `scale(${k || 1})`;
      setScale(k);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [viewport]);

  // A server-rendered frame can finish loading before hydration attaches onLoad, so the event is missed and the skeleton
  // stays: listen natively, and count a same-origin document that is already complete as loaded.
  useEffect(() => {
    const page = frame.current?.querySelector('iframe');
    if (!page) return;
    const done = () => setLoaded(true);
    page.addEventListener('load', done);
    try {
      const doc = page.contentDocument;
      if (doc && doc.readyState === 'complete' && doc.location.href !== 'about:blank') done();
    } catch { /* not same-origin: wait for the load event */ }
    return () => page.removeEventListener('load', done);
  }, [src]);

  const ready = loaded && scale > 0;
  return (
    <article className={cn('group relative flex min-w-0 flex-col overflow-hidden rounded-kh-lg border border-kh-line bg-kh-surface transition-shadow hover:shadow-kh-2 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-(--kh-focus)', className)}>
      <div ref={frame} className="relative aspect-[16/10] overflow-hidden border-b border-kh-line bg-kh-surface-2">
        {!ready && <Skeleton className="absolute inset-0 rounded-none" />}
        <iframe
          src={src}
          title=""
          aria-hidden
          tabIndex={-1}
          loading="lazy"
          sandbox={sandbox}
          className={cn('pointer-events-none absolute left-0 top-0 origin-top-left border-0 bg-kh-canvas transition-opacity motion-reduce:transition-none', ready ? 'opacity-100' : 'opacity-0')}
        />
      </div>
      <div className="flex min-w-0 items-start gap-3 p-4">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-kh-body font-medium text-kh-ink">
            {link({ href, className: "outline-none after:absolute after:inset-0 after:content-['']", children: title })}
          </h3>
          {meta && <p className="mt-0.5 truncate text-kh-small text-kh-muted">{meta}</p>}
        </div>
        {badge && <div className="relative shrink-0">{typeof badge === 'string' ? <Badge>{badge}</Badge> : badge}</div>}
      </div>
    </article>
  );
}
