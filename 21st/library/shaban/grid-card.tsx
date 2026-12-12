import type { ReactNode } from 'react';
import { Folder } from 'lucide-react';
import { cn } from '../lib/utils';
import { Badge } from './badge';

/** What fills the square: a picture (cover), an icon (centred on a quiet surface), or any node (a mockup thumbnail). */
/** folder: what is inside, up to 4 of its pictures as a mosaic (1 fills, 2 split, 3 = one large and two small, 4 = 2x2); with none, a
 *  folder icon. count is for the app's meta line ("11 files"), never drawn on the picture. */
export type GridCardMedia = { image: { src: string; alt: string } } | { icon: ReactNode } | { node: ReactNode } | { folder: { previews: { src: string; alt: string }[]; count?: number } };

export interface GridCardProps {
  /** One or two lines; the card's link (or button) text. */
  title: ReactNode;
  /** A sentence or two under the title, clamped to three lines. */
  description?: ReactNode;
  /** One quiet line pinned to the foot of the card: a kind, a date, a count. */
  meta?: ReactNode;
  /** The square at the top (beside the text on a narrow grid). Omitted: text only. */
  media?: GridCardMedia;
  /** A string becomes a neutral Badge over the media; pass a Badge for another tone. */
  badge?: ReactNode;
  /** A short label floating over the picture's top left, such as a date. Shown only with media. */
  pill?: ReactNode;
  /** card: framed, a row beside its square below @md. tile: frameless, always the square over the text, for dense grids of
   *  files and folders (a CardGrid size small or large); the description, or else the meta, is the line under the title. */
  look?: 'card' | 'tile';
  /** Where the card goes. Give `href` or `onClick`, not both. */
  href?: string;
  /** For a card that opens something in place (a side panel, a sheet). */
  onClick?: () => void;
  /** Renders the title link, for a router's Link. Default: a plain <a>. */
  link?: (props: { href: string; className: string; children: ReactNode }) => ReactNode;
  className?: string;
}

const plainLink: NonNullable<GridCardProps['link']> = ({ href, className, children }) => <a href={href} className={className}>{children}</a>;
// The title link or button stretches over the whole card, so the card is one target and nothing interactive nests in it.
const STRETCH = "text-left outline-none after:absolute after:inset-0 after:rounded-kh-lg after:content-['']";

const MOSAIC = ['', 'grid-cols-1', 'grid-cols-2', 'grid-cols-2 grid-rows-2 [&>:first-child]:row-span-2', 'grid-cols-2 grid-rows-2'];

/** The card's square on its own, for an app tile that draws its own frame (a /ws DocTile): picture, icon, node or folder mosaic. */
export function GridCardSquare({ media }: { media: GridCardMedia }) {
  return <Square media={media} />;
}

function Square({ media }: { media: GridCardMedia }) {
  if ('folder' in media) {
    const shown = media.folder.previews.filter((x) => x.src).slice(0, 4);
    if (shown.length === 0) return <Square media={{ icon: <Folder aria-hidden strokeWidth={1.5} /> }} />;
    return (
      <span className={cn('grid size-full gap-0.5 bg-(--kh-bubble)', MOSAIC[shown.length])}>
        {shown.map((x, i) => <img key={i} src={x.src} alt={x.alt} loading="lazy" decoding="async" className="size-full min-h-0 object-cover" />)}
      </span>
    );
  }
  if ('image' in media) return <img src={media.image.src} alt={media.image.alt} loading="lazy" decoding="async" className="size-full object-cover" />;
  if ('icon' in media) return <span className="flex size-full items-center justify-center bg-(--kh-bubble) text-kh-ink-2 in-data-[kh-mode=dark]:text-kh-muted [&_svg]:size-10 @md:[&_svg]:size-[38%]">{media.icon}</span>;
  // The node is sized to the square (a thumbnail must scale to fit, at 4.5rem in a row as at full width).
  return <span aria-hidden className="pointer-events-none block size-full overflow-hidden [&>*]:size-full">{media.node}</span>;
}

/**
 * One card for every grid of things (projects, tasks, library items, templates): a square media slot, title, description and a
 * meta line pinned to the foot. In a CardGrid every card in a row has the same height, so the gaps stay even. Below @md (the
 * grid's width) it lays out as a row: a small square beside the text. The whole card is one link or button, with hover, press
 * and focus states.
 */
const PILL = 'absolute left-2 top-2 rounded-kh-pill bg-kh-surface/90 px-2 py-0.5 text-kh-caption font-medium tabular-nums text-kh-ink-2 shadow-kh-1 backdrop-blur';
const badgeOf = (badge: ReactNode) => (typeof badge === 'string' ? <Badge>{badge}</Badge> : badge);

export function GridCard({ title, description, meta, media, badge, pill, look = 'card', href, onClick, link = plainLink, className }: GridCardProps) {
  const label = href
    ? link({ href, className: STRETCH, children: title })
    : <button type="button" onClick={onClick} className={STRETCH}>{title}</button>;
  if (look === 'tile') {
    const line = description ?? meta;
    return (
      <article
        className={cn(
          // A container, so a tile narrower than 9rem (three on a phone) sets its text a step smaller instead of breaking words.
          '@container/tile group relative flex h-full w-full min-w-0 flex-col rounded-kh-lg p-1.5 pb-2.5 hover:bg-kh-surface',
          'transition-[transform,box-shadow,background-color] duration-(--kh-dur) ease-out hover:-translate-y-0.5 hover:shadow-kh-2 active:translate-y-0 active:shadow-kh-1 motion-reduce:transform-none',
          'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--kh-focus)',
          className,
        )}
      >
        {media && (
          <div className="relative aspect-square overflow-hidden rounded-kh bg-kh-surface-2">
            <Square media={media} />
            {pill && <span className={PILL}>{pill}</span>}
            {badge && <span className="absolute right-2 top-2">{badgeOf(badge)}</span>}
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-1 px-0.5 pt-2.5">
          <h3 className="line-clamp-2 text-kh-small font-semibold leading-snug text-kh-ink hyphens-auto break-words @[9rem]/tile:text-kh-body">{label}</h3>
          {line && <p className="line-clamp-2 text-kh-caption leading-snug text-kh-muted @[9rem]/tile:text-kh-small">{line}</p>}
          {!media && badge && <span className="pt-1">{badgeOf(badge)}</span>}
        </div>
      </article>
    );
  }
  return (
    <article
      className={cn(
        'group relative flex h-full w-full min-w-0 flex-row gap-3 overflow-hidden rounded-kh-lg border border-kh-line bg-kh-surface p-3 @md:flex-col @md:gap-0 @md:p-0',
        'transition-[transform,box-shadow] duration-(--kh-dur) ease-out hover:-translate-y-0.5 hover:shadow-kh-2 active:translate-y-0 active:shadow-kh-1 motion-reduce:transform-none',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--kh-focus)',
        className,
      )}
    >
      {media && (
        <div className="relative aspect-square w-18 shrink-0 overflow-hidden rounded-kh bg-kh-surface-2 @md:w-full @md:rounded-none @md:border-b @md:border-kh-line">
          <Square media={media} />
          {pill && <span className={cn(PILL, 'hidden @md:inline')}>{pill}</span>}
          {badge && <div className="absolute right-2 top-2 hidden @md:block">{badgeOf(badge)}</div>}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1 @md:p-4">
        <h3 className="line-clamp-2 text-kh-body font-medium text-kh-ink [overflow-wrap:anywhere]">{label}</h3>
        {description && <p className="line-clamp-3 text-kh-small text-kh-muted">{description}</p>}
        {(meta || badge) && (
          <div className={cn('mt-auto flex min-w-0 items-center gap-2 pt-1 text-kh-caption text-kh-muted', !meta && media && '@md:hidden')}>
            {meta && <span className="min-w-0 truncate">{meta}</span>}
            {badge && <span className={cn('ml-auto shrink-0', media && '@md:hidden')}>{badgeOf(badge)}</span>}
          </div>
        )}
      </div>
    </article>
  );
}

const GRID = {
  // One column of rows on a phone, then 2, 3 and 4 columns (from @5xl, so an app's content beside a sidebar at 1440 gets 4).
  default: 'gap-3 @md:grid-cols-2 @md:gap-4 @3xl:grid-cols-3 @5xl:grid-cols-4',
  // Tiles of files: three on a phone, about seven beside a sidebar at 1440.
  small: 'grid-cols-3 gap-2.5 @md:grid-cols-[repeat(auto-fill,minmax(9.25rem,1fr))] @md:gap-3',
  // Tiles of folders and pictures (Felix on /ws: "Make these bigger, less total per row"): two on a phone, about five at 1440.
  large: 'grid-cols-2 gap-2.5 @md:grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] @md:gap-4',
};

/** The grid for GridCards; rows share a height. size small and large are for tiles (GridCard look="tile"). */
export function CardGrid({ children, label, size = 'default', className }: { children: ReactNode; label?: string; size?: keyof typeof GRID; className?: string }) {
  return (
    <div className="@container min-w-0">
      <ul aria-label={label} className={cn('grid', GRID[size], className)}>
        {children}
      </ul>
    </div>
  );
}

/** One cell of a CardGrid; it stretches, so the card inside fills the row's height. */
export const CardGridItem = ({ children }: { children: ReactNode }) => <li className="flex min-w-0">{children}</li>;
