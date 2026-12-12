// DocPage: the one text-page view and editor (Felix 2026-10-21 14:50: "standardize this as the default text page view edit
// experience across all our projects going forward"). Moved here from apps/operations/workspace-screens/doc.tsx.
// Notion's interaction patterns, our tokens; Markdown in, Markdown out (doc-page.markdown.ts).
// - Always editable in place: no tabs, no fixed toolbar. Without onChange it is read-only.
// - A floating toolbar on a selection: text style, bold, italic, underline, strike, code, link, and Comment / Ask when given.
// - Block handles in the left margin (+ adds a block, the grip drags it); '/' opens a menu of blocks.
// - Links to other pages show a preview card on hover (DocHost.resolve); mod-click follows them.
// - A slim outline on the right edge from a 48rem container, from three headings and not when bare: one line per heading; hover lists them, click jumps.
// DocPanel wraps it in a side Sheet: close and full page on the left, copy link, star and more (…) on the right.
// It loads ProseMirror: import it lazily, on the page that shows a document.
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createEditor, union, type Editor, type NodeJSON } from 'prosekit/core';
import { defineBasicExtension } from 'prosekit/basic';
import { definePlaceholder } from 'prosekit/extensions/placeholder';
import { defineReadonly } from 'prosekit/extensions/readonly';
import { ProseKit, useDocChange, useEditor, useEditorDerivedValue } from 'prosekit/react';
import { InlinePopoverRoot, InlinePopoverPositioner, InlinePopoverPopup } from 'prosekit/react/inline-popover';
import { BlockHandleRoot, BlockHandlePositioner, BlockHandlePopup, BlockHandleAdd, BlockHandleDraggable } from 'prosekit/react/block-handle';
import { AutocompleteRoot, AutocompletePositioner, AutocompletePopup, AutocompleteItem, AutocompleteEmpty } from 'prosekit/react/autocomplete';
import 'prosekit/basic/style.css';
import { Bold, Italic, Underline, Strikethrough, Code, Link2, MessageSquare, Sparkles, Plus, GripVertical, ChevronsRight, Maximize2, Star, MoreHorizontal, Link as LinkIcon, Heading1, Heading2, Heading3, List, ListOrdered, ListChecks, Quote, Minus, Image as ImageIcon, FileText, Type, Table as TableIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { docToMarkdown, inlineToMarkdown, markdownToDoc, type DocJSON } from './doc-page.markdown';
import { Sheet } from './sheet';
import { Dialog } from './dialog';
import { Textarea } from './input';
import { toast } from './toast';

export { markdownToDoc, docToMarkdown } from './doc-page.markdown';

import { DocHostCtx, type DocHostValue } from './doc-host';
export { DocHost, type DocHostValue } from './doc-host';

export interface DocPageLabels {
  placeholder: string; style: string; text: string; h1: string; h2: string; h3: string; bold: string; italic: string; underline: string;
  strike: string; code: string; link: string; linkTo: string; comment: string; ask: string; addBlock: string; drag: string; nothing: string;
  bullets: string; numbers: string; checklist: string; quote: string; divider: string; table: string; image: string; pageLink: string; findPage: string;
  outline: string; open: string;
  close: string; fullPage: string; copyLink: string; copied: string; star: string; more: string; source: string; sourceNote: string;
  history: string; download: string;
}
const EN: DocPageLabels = {
  placeholder: "Write, or type '/' for headings, lists, pictures…", style: 'Text style', text: 'Text', h1: 'Heading 1', h2: 'Heading 2', h3: 'Heading 3',
  bold: 'Bold', italic: 'Italic', underline: 'Underline', strike: 'Strike', code: 'Code', link: 'Link', linkTo: 'Link to (a web address)', comment: 'Comment',
  ask: 'Ask', addBlock: 'Add a block', drag: 'Drag to move', nothing: 'Nothing matches', bullets: 'Bulleted list', numbers: 'Numbered list',
  checklist: 'Checklist', quote: 'Quote', divider: 'Divider', table: 'Table', image: 'An image', pageLink: 'Link to a page', findPage: 'Find a page', outline: 'On this page',
  open: 'Open', close: 'Close the panel', fullPage: 'Open as full page', copyLink: 'Copy link', copied: 'Copied', star: 'Star', more: 'More',
  source: 'Markdown source', sourceNote: 'What is stored. Edits here change the page.', history: 'Version history', download: 'Download as .md',
};

export interface DocPageProps {
  /** The page's name, shown large. */
  title: string;
  /** Markdown (storage). A new value from outside replaces the text. */
  value: string;
  /** Edits come back as Markdown. Absent: the page is read-only (no handles, '/' menu or selection toolbar). */
  onChange?: (markdown: string) => void;
  /** One quiet line under the title: path, version, saved. */
  meta?: string;
  /** Above the body, under the title (a description's goal and deliverables). */
  lead?: ReactNode;
  /** Shows Comment on a selection: the caller files the quoted words in its thread. */
  onComment?: (quote: string) => void;
  /** Shows Ask on a selection with these actions; the caller runs the assistant on the quoted words. */
  ask?: { actions: string[]; onAsk(action: string, quote: string): void };
  /** The caller draws the title (a task card): the page is the body only. */
  bare?: boolean;
  labels?: Partial<DocPageLabels>;
  className?: string;
}

// The basic extension includes tables; doc-page.markdown.ts reads and writes them as GFM (Klar Portal 10-25 09:27).
const makeExtension = (placeholder: string) => union(defineBasicExtension(), definePlaceholder({ placeholder }));
type DocExtension = ReturnType<typeof makeExtension>;
/** Read-only: the same document, no typing. */
const makeReadonly = () => union(defineBasicExtension(), defineReadonly()) as unknown as DocExtension;
type DocEditor = Editor<DocExtension>;

const tool = 'inline-flex size-8 pointer-coarse:size-11 items-center justify-center rounded-kh text-kh-ink-2 hover:bg-kh-surface-2 hover:text-kh-ink';
const row = 'flex min-h-9 pointer-coarse:min-h-11 w-full cursor-pointer items-center gap-2 rounded-kh px-2 text-left text-kh-small hover:bg-kh-surface-2';

function Tool({ label, on, onClick, children }: { label: string; on?: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" aria-label={label} title={label} aria-pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
    className={cn(tool, on && 'bg-kh-surface-2 text-kh-ink')}>{children}</button>;
}

/** The text page: a large title, the body at a reading width, editable in place. */
export function DocPage({ title, value, onChange, meta, lead, onComment, ask, bare, labels, className }: DocPageProps) {
  const w = { ...EN, ...labels };
  const host = useContext(DocHostCtx);
  // Shown picture addresses map back to their stored reference when the page is saved.
  const refs = useRef(new Map<string, string>());
  const pictureSrc = (ref: string) => { const src = host.pictureSrc(ref); refs.current.set(src, ref); return src; };
  const pictureRef = (src: string) => refs.current.get(src) ?? src;
  const readOnly = !onChange;
  const extension = useMemo(() => (readOnly ? makeReadonly() : makeExtension(w.placeholder)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const editor = useMemo(() => createEditor({ extension, defaultContent: markdownToDoc(value, pictureSrc) as NodeJSON }), [extension]); // eslint-disable-line react-hooks/exhaustive-deps
  const last = useRef(value);
  const [heads, setHeads] = useState<{ text: string; level: number; i: number }[]>([]);
  const readHeads = () => setHeads(((editor.getDocJSON() as DocJSON).content ?? []).flatMap((b, i) => (b.type === 'heading' ? [{ text: inlineToMarkdown(b.content).replace(/[*_~`]/g, ''), level: Number(b.attrs?.level ?? 1), i }] : [])));
  // In step when the caller's Markdown changes from elsewhere (a checkbox in a list, the Markdown source).
  useEffect(() => { if (value !== last.current) { last.current = value; editor.setContent(markdownToDoc(value, pictureSrc) as NodeJSON); readHeads(); } }, [value, editor]); // eslint-disable-line react-hooks/exhaustive-deps
  useDocChange(() => { const md = docToMarkdown(editor.getDocJSON() as DocJSON, pictureRef); last.current = md; onChange?.(md); readHeads(); }, { editor });
  useEffect(() => { readHeads(); }, [editor]); // eslint-disable-line react-hooks/exhaustive-deps

  const [preview, setPreview] = useState<{ href: string; x: number; y: number } | null>(null);
  const [picker, setPicker] = useState<null | 'image' | 'link'>(null);
  const body = useRef<HTMLDivElement>(null);

  // Hover a page link: its preview card. Mod-click or Open follows it.
  const onMove = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a'); const href = a?.getAttribute('href') ?? '';
    if (a && host.resolve(href)) { const r = a.getBoundingClientRect(); setPreview({ href, x: r.left, y: r.bottom + 6 }); }
  };
  const onClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a'); const href = a?.getAttribute('href') ?? '';
    if (a && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (host.resolve(href)) host.open(href); else window.open(href, '_blank', 'noopener'); }
  };
  // After a picker closes, typing goes on in the document (the dialog hands focus back to the page otherwise).
  const refocus = () => setTimeout(() => editor.focus(), 0);
  const jump = (i: number) => body.current?.querySelector('.ProseMirror')?.children[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const icon = 'size-4';
  const slash: { label: string; icon: ReactNode; run: () => void }[] = [
    { label: w.text, icon: <Type className={icon} />, run: () => editor.commands.setParagraph() },
    { label: w.h1, icon: <Heading1 className={icon} />, run: () => editor.commands.setHeading({ level: 1 }) },
    { label: w.h2, icon: <Heading2 className={icon} />, run: () => editor.commands.setHeading({ level: 2 }) },
    { label: w.h3, icon: <Heading3 className={icon} />, run: () => editor.commands.setHeading({ level: 3 }) },
    { label: w.bullets, icon: <List className={icon} />, run: () => editor.commands.wrapInList({ kind: 'bullet' }) },
    { label: w.numbers, icon: <ListOrdered className={icon} />, run: () => editor.commands.wrapInList({ kind: 'ordered' }) },
    { label: w.checklist, icon: <ListChecks className={icon} />, run: () => editor.commands.wrapInList({ kind: 'task' }) },
    { label: w.quote, icon: <Quote className={icon} />, run: () => editor.commands.setBlockquote() },
    { label: w.divider, icon: <Minus className={icon} />, run: () => editor.commands.insertHorizontalRule() },
    { label: w.table, icon: <TableIcon className={icon} />, run: () => editor.commands.insertTable({ row: 3, col: 3, header: true }) },
    ...(host.pictures.length ? [{ label: w.image, icon: <ImageIcon className={icon} />, run: () => setPicker('image') }] : []),
    ...(host.pages.length ? [{ label: w.pageLink, icon: <FileText className={icon} />, run: () => setPicker('link') }] : []),
  ];
  const card = preview && host.resolve(preview.href);

  return (
    <div className={cn('@container relative min-w-0', className)}>
      {!bare && <h1 className="font-kh-display text-[2rem] font-semibold leading-tight tracking-tight [overflow-wrap:anywhere]">{title}</h1>}
      {!bare && meta && <p className="mt-1 text-kh-caption text-kh-muted">{meta}</p>}
      {lead && <div className="mt-5">{lead}</div>}
      <ProseKit editor={editor}>
        <div ref={body} onMouseMove={onMove} onMouseLeave={() => setPreview(null)} onClick={onClick}
          className={cn('kh-doc relative max-w-[46rem] text-[1.0625rem] leading-[1.7] text-kh-ink', !bare && 'mt-4',
            '[&_.ProseMirror]:outline-none [&_.ProseMirror>*+*]:mt-3 [&_h1]:mt-8 [&_h1]:text-[1.6rem] [&_h1]:font-semibold [&_h2]:mt-7 [&_h2]:text-[1.3rem] [&_h2]:font-semibold [&_h3]:mt-5 [&_h3]:text-[1.1rem] [&_h3]:font-semibold',
            '[&_a]:text-kh-ink [&_a]:underline [&_a]:decoration-kh-line-strong [&_a]:underline-offset-4 [&_a:hover]:decoration-kh-ink [&_code]:rounded [&_code]:bg-kh-surface-2 [&_code]:px-1 [&_code]:text-[0.9em]',
            '[&_blockquote]:border-l-2 [&_blockquote]:border-kh-line-strong [&_blockquote]:pl-4 [&_blockquote]:text-kh-ink-2 [&_hr]:border-kh-line [&_img]:rounded-kh-lg [&_img]:border [&_img]:border-kh-line',
            '[&_table]:text-kh-small [&_td]:border-kh-line [&_th]:border-kh-line [&_th]:bg-kh-surface-2 [&_th]:text-left [&_th]:font-semibold [&_td]:py-2 [&_th]:py-2 [&_td>p]:m-0 [&_th>p]:m-0 [&_td]:[overflow-wrap:break-word] [&_th]:[overflow-wrap:break-word] [&_td]:px-2 [&_th]:px-2 @md:[&_td]:px-3 @md:[&_th]:px-3 [&_.tableWrapper]:rounded-kh [&_table]:min-w-0! [&_table]:w-full! [&_table]:table-auto!',
            '[&_.prosemirror-flat-list]:my-0.5 [&_.ProseMirror_.is-empty]:before:text-kh-muted')}>
          <div ref={editor.mount} aria-label={title} />
        </div>
        {!readOnly && <>
          <BlockHandleRoot><BlockHandlePositioner placement="left">
            <BlockHandlePopup className="flex items-center text-kh-muted">
              <BlockHandleAdd className="inline-flex size-6 cursor-pointer items-center justify-center rounded-kh hover:bg-kh-surface-2 hover:text-kh-ink" aria-label={w.addBlock}><Plus className={icon} /></BlockHandleAdd>
              <BlockHandleDraggable className="inline-flex size-6 cursor-grab items-center justify-center rounded-kh hover:bg-kh-surface-2 hover:text-kh-ink" aria-label={w.drag}><GripVertical className={icon} /></BlockHandleDraggable>
            </BlockHandlePopup>
          </BlockHandlePositioner></BlockHandleRoot>
          <InlinePopoverRoot><InlinePopoverPositioner placement="top">
            <InlinePopoverPopup className="z-50 flex items-center gap-0.5 rounded-kh-lg border border-kh-line bg-kh-surface p-1 shadow-kh-3">
              <SelectionTools w={w} onComment={onComment} ask={ask} />
            </InlinePopoverPopup>
          </InlinePopoverPositioner></InlinePopoverRoot>
          <AutocompleteRoot regex={/\/([\p{L}\p{N} ]*)$/u}><AutocompletePositioner placement="bottom-start">
            <AutocompletePopup className="z-50 flex max-h-80 w-64 flex-col overflow-y-auto rounded-kh-lg border border-kh-line bg-kh-surface p-1 shadow-kh-3">
              <AutocompleteEmpty className="px-2 py-1.5 text-kh-small text-kh-muted">{w.nothing}</AutocompleteEmpty>
              {slash.map((s) => (
                <AutocompleteItem key={s.label} onSelect={s.run} className={cn(row, 'hover:bg-transparent data-[highlighted]:bg-kh-surface-2')}>
                  <span className="text-kh-muted">{s.icon}</span>{s.label}
                </AutocompleteItem>
              ))}
            </AutocompletePopup>
          </AutocompletePositioner></AutocompleteRoot>
          <Picker kind={picker} w={w} onClose={() => setPicker(null)} pictures={host.pictures} pages={host.pages}
            onPicture={(ref) => { editor.commands.insertImage({ src: pictureSrc(ref) }); setPicker(null); refocus(); }}
            onPage={(p) => {
              // The title goes in already linked (addLink on an empty cursor links nothing).
              const { state } = editor.view; const { from, to } = state.selection; const link = state.schema.marks.link;
              if (link) editor.view.dispatch(state.tr.insertText(p.title, from, to).addMark(from, from + p.title.length, link.create({ href: p.href })));
              setPicker(null); refocus();
            }} />
        </>}
      </ProseKit>
      {/* Not when bare (a description inside another page) or short: two dashes beside a note read as a stray drag handle (Klar Portal 21:04). */}
      {!bare && heads.length > 2 && (
        <nav aria-label={w.outline} className="group/outline absolute right-0 top-24 hidden flex-col items-end @3xl:flex">
          <div aria-hidden className="flex flex-col items-end gap-1.5 py-2 group-hover/outline:hidden group-focus-within/outline:hidden">{heads.map((h) => <span key={h.i} className="block h-0.5 rounded-full bg-kh-line-strong" style={{ width: `${18 - h.level * 4}px` }} />)}</div>
          <ul className="sr-only w-52 flex-col rounded-kh-lg border border-kh-line bg-kh-surface p-1.5 shadow-kh-2 group-hover/outline:not-sr-only group-hover/outline:flex group-focus-within/outline:not-sr-only group-focus-within/outline:flex">
            {heads.map((h) => <li key={h.i}><button type="button" onClick={() => jump(h.i)} className="w-full truncate rounded-kh px-2 py-1 text-left text-kh-small text-kh-ink-2 hover:bg-kh-surface-2 hover:text-kh-ink" style={{ paddingLeft: `${0.5 + (h.level - 1) * 0.75}rem` }}>{h.text}</button></li>)}
          </ul>
        </nav>
      )}
      {preview && card && (
        <div className="fixed z-50 w-72 rounded-kh-lg border border-kh-line bg-kh-surface p-3 shadow-kh-3" style={{ left: preview.x, top: preview.y }} onMouseEnter={() => setPreview(preview)} onMouseLeave={() => setPreview(null)}>
          <p className="font-medium">{card.title}</p><p className="mt-0.5 line-clamp-2 text-kh-small text-kh-muted">{card.line}</p>
          <a href={card.href} onClick={(e) => { e.preventDefault(); host.open(preview.href); }} className="mt-2 inline-block text-kh-small underline underline-offset-4">{w.open}</a>
        </div>
      )}
    </div>
  );
}

function SelectionTools({ w, onComment, ask }: { w: DocPageLabels; onComment?: DocPageProps['onComment']; ask?: DocPageProps['ask'] }) {
  const [asking, setAsking] = useState(false);
  const [linking, setLinking] = useState<string | null>(null);
  // One stable string per state (an object per call would re-render forever: React error 185).
  const key = useEditorDerivedValue((editor: DocEditor) => [editor.marks.bold.isActive(), editor.marks.italic.isActive(), editor.marks.underline.isActive(),
    editor.marks.strike.isActive(), editor.marks.code.isActive(), editor.marks.link.isActive()].map(Number).join('') + ([1, 2, 3].find((l) => editor.nodes.heading.isActive({ level: l })) ?? 0));
  const ed = useEditor<DocExtension>();
  const s = { bold: key[0] === '1', italic: key[1] === '1', underline: key[2] === '1', strike: key[3] === '1', code: key[4] === '1', link: key[5] === '1', level: Number(key[6]) };
  const quote = () => { const { from, to } = ed.state.selection; return ed.state.doc.textBetween(from, to, ' '); };

  if (linking !== null) {
    const done = (href: string) => { if (href.trim()) ed.commands.addLink({ href: href.trim() }); setLinking(null); };
    return (
      <form className="flex items-center gap-1" onSubmit={(e) => { e.preventDefault(); done(linking); }}>
        <input autoFocus type="url" aria-label={w.linkTo} placeholder={w.linkTo} value={linking} onChange={(e) => setLinking(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); setLinking(null); ed.focus(); } }}
          className="h-8 w-60 rounded-kh bg-transparent px-2 text-kh-small outline-none" />
        <button type="submit" className="h-8 rounded-kh px-2 text-kh-small font-medium hover:bg-kh-surface-2">{w.link}</button>
      </form>
    );
  }
  return (
    <>
      <select aria-label={w.style} value={s.level} onMouseDown={(e) => e.stopPropagation()} onChange={(e) => { const l = Number(e.target.value); if (l) ed.commands.setHeading({ level: l }); else ed.commands.setParagraph(); }}
        className="h-8 rounded-kh bg-transparent px-1.5 text-kh-small text-kh-ink-2 hover:bg-kh-surface-2">
        <option value={0}>{w.text}</option><option value={1}>{w.h1}</option><option value={2}>{w.h2}</option><option value={3}>{w.h3}</option>
      </select>
      <span className="mx-0.5 h-5 w-px bg-kh-line" />
      <Tool label={w.bold} on={s.bold} onClick={() => ed.commands.toggleBold()}><Bold className="size-4" /></Tool>
      <Tool label={w.italic} on={s.italic} onClick={() => ed.commands.toggleItalic()}><Italic className="size-4" /></Tool>
      <Tool label={w.underline} on={s.underline} onClick={() => ed.commands.toggleUnderline()}><Underline className="size-4" /></Tool>
      <Tool label={w.strike} on={s.strike} onClick={() => ed.commands.toggleStrike()}><Strikethrough className="size-4" /></Tool>
      <Tool label={w.code} on={s.code} onClick={() => ed.commands.toggleCode()}><Code className="size-4" /></Tool>
      <Tool label={w.link} on={s.link} onClick={() => (s.link ? ed.commands.removeLink() : setLinking(''))}><Link2 className="size-4" /></Tool>
      {(onComment || ask) && <span className="mx-0.5 h-5 w-px bg-kh-line" />}
      {onComment && <Tool label={w.comment} onClick={() => onComment(quote())}><MessageSquare className="size-4" /></Tool>}
      {ask && (
        <div className="relative">
          <button type="button" aria-expanded={asking} onMouseDown={(e) => e.preventDefault()} onClick={() => setAsking(!asking)} className="inline-flex h-8 pointer-coarse:h-11 items-center gap-1 rounded-kh px-2 text-kh-small text-kh-accent-ink hover:bg-kh-surface-2"><Sparkles className="size-4" />{w.ask}</button>
          {asking && (
            <div className="absolute right-0 top-9 z-50 w-48 rounded-kh-lg border border-kh-line bg-kh-surface p-1 shadow-kh-3">
              {ask.actions.map((a) => <button key={a} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { setAsking(false); ask.onAsk(a, quote()); }} className={row}>{a}</button>)}
            </div>
          )}
        </div>
      )}
    </>
  );
}

function Picker({ kind, w, onClose, pictures, pages, onPicture, onPage }: { kind: null | 'image' | 'link'; w: DocPageLabels; onClose: () => void;
  pictures: DocHostValue['pictures']; pages: DocHostValue['pages']; onPicture: (ref: string) => void; onPage: (p: DocHostValue['pages'][number]) => void }) {
  const [q, setQ] = useState('');
  const list = pages.filter((p) => p.title.toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  return (
    <Dialog open={!!kind} onOpenChange={(o) => !o && onClose()} title={kind === 'image' ? w.image : w.pageLink} className="w-[min(36rem,calc(100vw-2rem))]">
      <div className="min-h-0 overflow-y-auto px-5 pb-5">
        {kind === 'image' ? (
          <ul className="grid grid-cols-3 gap-2">{pictures.map((p) => <li key={p.ref}><button type="button" onClick={() => onPicture(p.ref)} className="block w-full overflow-hidden rounded-kh border border-kh-line hover:border-kh-accent"><div className="aspect-[4/3] [&>*]:size-full">{p.thumb}</div><p className="truncate px-1.5 py-1 text-left text-kh-caption">{p.title}</p></button></li>)}</ul>
        ) : (
          <>
            <input autoFocus aria-label={w.findPage} value={q} onChange={(e) => setQ(e.target.value)} placeholder={w.findPage} className="mb-2 h-10 pointer-coarse:h-11 w-full rounded-kh border border-kh-line bg-kh-surface px-3 text-kh-small outline-none focus:border-kh-accent" />
            <ul className="flex flex-col">{list.map((p) => <li key={p.href}><button type="button" onClick={() => onPage(p)} className={cn(row, 'justify-between')}><span className="truncate">{p.title}</span><span className="shrink-0 text-kh-caption text-kh-muted">{p.line}</span></button></li>)}</ul>
          </>
        )}
      </div>
    </Dialog>
  );
}

export interface DocPanelProps extends DocPageProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Where the page opens full size: shows the full-page button. */
  fullHref?: string;
  /** What Copy link copies. Default: the address in the window. */
  link?: string;
  /** Shows Star; the caller keeps whether it is starred. */
  star?: { on: boolean; onChange(on: boolean): void };
  /** Extra lines at the top of the … menu (moving a file between folders). */
  menu?: { label: string; onSelect(): void }[];
  /** Shows Version history in the … menu. */
  versions?: { version: number; note: string; when: string }[];
  /** The whole stored file for Markdown source, when the page edits only part of it (under frontmatter). */
  source?: { value: string; onChange: (markdown: string) => void };
}

/** A DocPage in a side panel, with the page's own header. */
export function DocPanel({ open, onOpenChange, fullHref, link, star, versions, source: src, menu = [], ...page }: DocPanelProps) {
  const w = { ...EN, ...page.labels };
  const [more, setMore] = useState(false);
  const [source, setSource] = useState(false);
  const [history, setHistory] = useState(false);
  const download = () => {
    const url = URL.createObjectURL(new Blob([src ? src.value : page.value], { type: 'text/markdown' }));
    const a = document.createElement('a'); a.href = url; a.download = `${page.title.replace(/[\\/:*?"<>|]+/g, '-')}.md`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  };
  const header = (
    // One padding for the page (px-6, @md px-12); the bar's is 8 px less, the inset of its icon buttons, so the icons sit on
    // the text's left and right edges (Felix 2026-10-21 16:5x "Gap alignment issues").
    <div className="@container shrink-0"><div className="flex h-14 items-center justify-between px-4 @md:px-10">
      <div className="flex gap-0.5">
        <button type="button" aria-label={w.close} title={w.close} className={tool} onClick={() => onOpenChange(false)}><ChevronsRight className="size-4" /></button>
        {fullHref && <a aria-label={w.fullPage} title={w.fullPage} className={tool} href={fullHref}><Maximize2 className="size-4" /></a>}
      </div>
      <div className="relative flex gap-0.5">
        <button type="button" aria-label={w.copyLink} title={w.copyLink} className={tool} onClick={() => { void navigator.clipboard?.writeText(link ?? location.href); toast(w.copied); }}><LinkIcon className="size-4" /></button>
        {star && <button type="button" aria-label={w.star} title={w.star} aria-pressed={star.on} className={cn(tool, star.on && 'text-kh-ink [&_svg]:fill-current')} onClick={() => star.onChange(!star.on)}><Star className="size-4" /></button>}
        <button type="button" aria-label={w.more} title={w.more} aria-expanded={more} className={tool} onClick={() => setMore(!more)}><MoreHorizontal className="size-4" /></button>
        {more && (
          <div className="absolute right-0 top-9 z-30 w-52 rounded-kh-lg border border-kh-line bg-kh-surface p-1 shadow-kh-3">
            {menu.map((m) => <button key={m.label} type="button" className={row} onClick={() => { setMore(false); m.onSelect(); }}>{m.label}</button>)}
            <button type="button" className={row} onClick={() => { setMore(false); setSource(true); }}>{w.source}</button>
            {versions && versions.length > 0 && <button type="button" className={row} onClick={() => { setMore(false); setHistory(true); }}>{w.history}</button>}
            <button type="button" className={row} onClick={() => { setMore(false); download(); }}>{w.download}</button>
          </div>
        )}
      </div>
    </div></div>
  );
  return (
    <Sheet open={open} onOpenChange={onOpenChange} side="right" title={page.title} header={header} flush className="w-[min(52rem,100vw)]">
      <div className="@container"><div className="px-6 pb-10 pt-2 @md:px-12"><DocPage {...page} /></div></div>
      <Dialog open={source} onOpenChange={setSource} title={w.source} description={w.sourceNote} className="w-[min(48rem,calc(100vw-2rem))]">
        <div className="min-h-0 overflow-y-auto px-5 pb-5"><Textarea aria-label={w.source} rows={18} className="font-kh-mono text-kh-small" value={src ? src.value : page.value} readOnly={!src && !page.onChange} onChange={(e) => (src ? src.onChange(e.target.value) : page.onChange?.(e.target.value))} /></div>
      </Dialog>
      {versions && versions.length > 0 && (
        <Dialog open={history} onOpenChange={setHistory} title={w.history} className="w-[min(32rem,calc(100vw-2rem))]">
          <ul className="min-h-0 overflow-y-auto px-5 pb-5">
            {versions.map((v) => (
              <li key={v.version} className="flex items-baseline justify-between gap-3 py-2 text-kh-small"><span><span className="font-medium">v{v.version}</span> · {v.note}</span><span className="text-kh-caption text-kh-muted">{v.when}</span></li>
            ))}
          </ul>
        </Dialog>
      )}
    </Sheet>
  );
}

export default DocPage;
