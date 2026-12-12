// Shared by the snapshot blocks. Everything here draws untrusted data (crawled pages, search results) as text only.
import { Text } from '../../editing';
import { useEditing } from './kit';
import { cn } from '../../lib/utils';
import { safeHref } from '../../ui/button';
import { linkClass } from '../../ui/text-link';

export { KIND_WORDS, SOURCE_KINDS, kindWordsSchema, sourceSchema, type Source, type SourceKind } from './snapshot-schema';
import type { Source, SourceKind } from './snapshot-schema';

/** Only http(s) addresses leave the page; everything else (javascript:, data:, a relative path) is '#'. */
export const externalHref = (url: string | undefined): string => {
  const h = safeHref(url);
  return /^https?:\/\//i.test(h) ? h : '#';
};
export const EXTERNAL = { target: '_blank', rel: 'noopener nofollow' } as const;

/** host and path of an address, the path cut to `max` characters; the whole string when it is not an address. */
export function hostPath(url: string, max = 48): string {
  let host = '';
  let path = '';
  try {
    const u = new URL(url);
    host = u.host;
    path = `${u.pathname === '/' ? '' : u.pathname}${u.search}`;
  } catch {
    return url.length > max ? `${url.slice(0, max - 1)}…` : url;
  }
  return path.length > max ? `${host}${path.slice(0, max - 1)}…` : `${host}${path}`;
}

/** YYYY-MM-DD from an ISO time, '' when it is not one. No locale and no clock: the same on the server and in the browser. */
export const dayOf = (iso: string | undefined): string => /^\d{4}-\d{2}-\d{2}/.test(iso ?? '') ? iso!.slice(0, 10) : '';
/** HH:MM from an ISO time (as written, UTC), '' when it is not one. */
export const clockOf = (iso: string | undefined): string => /T(\d{2}:\d{2})/.exec(iso ?? '')?.[1] ?? '';

export const WRAP = '[overflow-wrap:anywhere]';

/** The numbered list of sources. `idPrefix` makes the anchors (`${idPrefix}-s1`, ...) that item markers link to; unique per card. */
export function SourceRows({ sources, idPrefix, numbered, kindWords, base = ['sources'], className }: {
  sources: Source[]; idPrefix: string; numbered: boolean; kindWords: Record<SourceKind, string>; base?: (string | number)[]; className?: string;
}) {
  const List = numbered ? 'ol' : 'ul';
  const editing = useEditing();
  return (
    <List className={cn('divide-y divide-kh-line border-y border-kh-line', className)}>
      {sources.map((s, i) => (
        <li key={`${s.id}-${i}`} id={`${idPrefix}-s${i + 1}`} className="scroll-mt-20 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 py-3 text-kh-small @2xl:grid-cols-[2rem_1fr_auto]">
          <span aria-hidden className="tabular-nums text-kh-muted">{numbered ? `[${i + 1}]` : ''}</span>
          <a href={externalHref(s.url)} {...EXTERNAL} className={cn(linkClass(), 'min-w-0', WRAP)}>
            {editing ? <Text path={[...base, i, 'url']} value={s.url} as="span" /> : <span>{hostPath(s.url)}</span>}
          </a>
          <span className="col-start-2 flex flex-wrap gap-x-3 text-kh-caption text-kh-muted @2xl:col-start-3">
            <span className={cn("max-w-full", WRAP)}>{kindWords[s.kind]}</span>
            {dayOf(s.fetchedAt) && <time dateTime={dayOf(s.fetchedAt)}>{dayOf(s.fetchedAt)}</time>}
          </span>
        </li>
      ))}
    </List>
  );
}
