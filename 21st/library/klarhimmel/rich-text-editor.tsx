/// <reference path="../css.d.ts" />
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { createEditor, union, defineBaseCommands, defineBaseKeymap, defineHistory, definePlugin, type Editor } from 'prosekit/core';
import { defineDoc } from 'prosekit/extensions/doc';
import { defineText } from 'prosekit/extensions/text';
import { defineParagraph } from 'prosekit/extensions/paragraph';
import { defineBold } from 'prosekit/extensions/bold';
import { defineItalic } from 'prosekit/extensions/italic';
import { defineHeading } from 'prosekit/extensions/heading';
import { defineList, ListDOMSerializer } from 'prosekit/extensions/list';
import { defineLink } from 'prosekit/extensions/link';
import { defineHardBreak } from 'prosekit/extensions/hard-break';
import { Plugin } from 'prosekit/pm/state';
import { ProseKit, useDocChange, useEditorDerivedValue } from 'prosekit/react';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import rehypeRemark from 'rehype-remark';
import remarkStringify from 'remark-stringify';
import { fromDom } from 'hast-util-from-dom';
import { Bold, Heading, Italic, List, ListChecks, Redo2, Undo2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { IconButton } from './icon-button';
import 'prosekit/basic/style.css';

// A section editor for short formatted text: headings, bold, italic, bullet and task lists, links, line breaks. GFM task
// lists ('- [ ]', '- [x]') are real checkboxes a click ticks (workspace counts a task's checklist from them). Markdown in, Markdown out;
// saving, versions and recovery belong to the caller. Its own entry point (@klarhimmel/ui/rich-text-editor), not in the
// barrel, so only a page that edits loads ProseMirror and the Markdown pipeline. Moved from the portal (pm 10).

function safeHTML(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.querySelectorAll('img,script,style,iframe,object').forEach((el) => el.remove());
  doc.querySelectorAll('a').forEach((link) => {
    if (!/^(https?:|mailto:|\/|#)/i.test(link.getAttribute('href') ?? '')) link.removeAttribute('href');
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener noreferrer');
  });
  return doc.body.innerHTML;
}
export const markdownToHTML = (text: string) => safeHTML(String(unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(rehypeStringify).processSync(text)));
// HTML is read with the browser's own parser (DOMParser), not parse5, which would add 185 KB to the bundle.
// Bullets as '-', so a task reads '- [ ]' (workspace counts a task's checklist from that).
const toMarkdown = unified().use(rehypeRemark).use(remarkGfm).use(remarkStringify, { bullet: '-' });
export function htmlToMarkdown(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html;
  const hast = fromDom(template.content) as Parameters<typeof toMarkdown.runSync>[0];
  return String(toMarkdown.stringify(toMarkdown.runSync(hast))).trimEnd();
}

/** The flat-list serializer writes one <ul> for adjacent bullet and task items and marks a task only with data attributes.
 *  Give Markdown what GFM reads: a list per kind, a checkbox first in each task item, and a lone paragraph unwrapped so the
 *  list stays tight. */
function nativeLists(root: HTMLElement) {
  for (const list of [...root.querySelectorAll('ul')]) {
    let current = list;
    let kind: string | null = null;
    for (const item of [...list.children] as HTMLElement[]) {
      const k = item.dataset.listKind ?? 'bullet';
      if (kind !== null && k !== kind) {
        const next = document.createElement('ul');
        current.after(next);
        current = next;
      }
      kind = k;
      if (current !== list) current.append(item);
      if (item.children.length === 1 && item.firstElementChild!.tagName === 'P') item.firstElementChild!.replaceWith(...item.firstElementChild!.childNodes);
      if (k === 'task') {
        const box = document.createElement('input');
        box.type = 'checkbox';
        if (item.hasAttribute('data-list-checked')) box.setAttribute('checked', '');
        item.prepend(box, ' ');
      }
    }
  }
}

export interface RichTextEditorLabels {
  toolbar: string;
  heading: string;
  bold: string;
  italic: string;
  list: string;
  tasks: string;
  undo: string;
  redo: string;
}
const EN: RichTextEditorLabels = { toolbar: 'Formatting', heading: 'Heading', bold: 'Bold', italic: 'Italic', list: 'Bulleted list', tasks: 'Task list', undo: 'Undo', redo: 'Redo' };

export interface RichTextEditorProps {
  /** Markdown. A new value from outside replaces the text; the editor's own changes come back through onChange. */
  value: string;
  onChange: (value: string) => void;
  /** Required: names the text box (and, after the toolbar label, its toolbar). */
  label: string;
  /** Where the toolbar floats while the editor has focus. auto: above, or below when there is no room above it in the
   *  window (the top inset is the page's scroll-padding-top, so a sticky header counts). It never takes room in the page. */
  placement?: 'auto' | 'above' | 'below';
  /** The longest Markdown accepted, in characters; an edit past it is undone. 0 for no limit. */
  maxLength?: number;
  /** The toolbar's and the buttons' names. English by default: pass them translated. */
  labels?: Partial<RichTextEditorLabels>;
  className?: string;
}

function defineExtension(label: string) {
  return union(
    defineDoc(), defineText(), defineParagraph(), defineHeading(), defineBold(), defineItalic(), defineList(), defineLink(), defineHardBreak(),
    defineBaseCommands(), defineBaseKeymap(), defineHistory(),
    definePlugin(new Plugin({ props: { attributes: { role: 'textbox', 'aria-label': label, 'aria-multiline': 'true' }, transformPastedHTML: safeHTML } })),
  );
}
type TextEditor = Editor<ReturnType<typeof defineExtension>>;

const TOOLBAR_ROOM = 52; // the toolbar's height (44 px buttons, padding, border) and a gap

/** Short formatted text with a one-row floating toolbar above it (or below, see placement) while it has focus. */
export function RichTextEditor({ value, onChange, label, placement = 'auto', maxLength = 8000, labels, className }: RichTextEditorProps) {
  const editor = useMemo(() => createEditor({ extension: defineExtension(label) }), [label]);
  const applying = useRef(false);
  const last = useRef<string | null>(null);
  const previousEditor = useRef(editor);
  useEffect(() => {
    if (value === last.current && previousEditor.current === editor) return;
    previousEditor.current = editor;
    applying.current = true;
    editor.setContent(markdownToHTML(value));
    last.current = value;
    applying.current = false;
  }, [editor, value]);
  useDocChange(
    (doc) => {
      if (applying.current) return;
      const container = document.createElement('div');
      container.append(ListDOMSerializer.fromSchema(editor.schema).serializeFragment(doc.content));
      nativeLists(container);
      const next = htmlToMarkdown(container.innerHTML);
      if (next === last.current) return;
      if (maxLength > 0 && next.length > maxLength) {
        applying.current = true;
        editor.setContent(markdownToHTML(last.current ?? value), 'end');
        applying.current = false;
        return;
      }
      last.current = next;
      onChange(next);
    },
    { editor },
  );

  const [below, setBelow] = useState(placement === 'below');
  const place = useCallback(
    (el: HTMLElement) => {
      if (placement !== 'auto') return setBelow(placement === 'below');
      const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      setBelow(el.getBoundingClientRect().top - TOOLBAR_ROOM < inset);
    },
    [placement],
  );
  const words = { ...EN, ...labels };

  return (
    <ProseKit editor={editor}>
      <div
        className={cn('group relative flex min-w-0 flex-col', className)}
        onFocus={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) place(e.currentTarget);
        }}
      >
        <Toolbar editor={editor} words={words} name={`${words.toolbar}: ${label}`} below={below} />
        <div
          ref={editor.mount}
          className={cn(
            // ProseKit mounts the view on this element (it becomes .ProseMirror), so its padding and focus ring are set here, not on a child.
            // :focus, not :focus-visible: WebKit does not match focus-visible on a tapped contenteditable, as browsers do for a text input.
            'min-h-12 min-w-0 rounded-kh p-2 text-kh-body leading-relaxed text-kh-ink focus:outline-2 focus:outline-(--kh-focus)',
            '[&_h2]:mb-2 [&_h2]:text-kh-lead [&_input]:accent-(--kh-accent) [&_h2]:font-semibold [&_h3]:mb-2 [&_h3]:font-semibold [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:underline',
          )}
        />
      </div>
    </ProseKit>
  );
}

export default RichTextEditor;

type Run = (editor: TextEditor) => unknown;
const TOOLS: { key: keyof RichTextEditorLabels; icon: typeof Bold; run: Run; shortcut?: string }[] = [
  { key: 'heading', icon: Heading, run: (e) => e.commands.toggleHeading({ level: 2 }) },
  { key: 'bold', icon: Bold, run: (e) => e.commands.toggleBold(), shortcut: 'Mod+B' },
  { key: 'italic', icon: Italic, run: (e) => e.commands.toggleItalic(), shortcut: 'Mod+I' },
  { key: 'list', icon: List, run: (e) => e.commands.toggleList({ kind: 'bullet' }) },
  { key: 'tasks', icon: ListChecks, run: (e) => e.commands.toggleList({ kind: 'task' }) },
  { key: 'undo', icon: Undo2, run: (e) => e.commands.undo(), shortcut: 'Mod+Z' },
  { key: 'redo', icon: Redo2, run: (e) => e.commands.redo(), shortcut: 'Mod+Shift+Z' },
];

/** The WAI-ARIA toolbar: one tab stop, Left / Right / Home / End move between the buttons. */
function Toolbar({ editor, words, name, below }: { editor: TextEditor; words: RichTextEditorLabels; name: string; below: boolean }) {
  const pressed = useEditorDerivedValue(derivePressed);
  const [current, setCurrent] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const onKeyDown = (e: KeyboardEvent) => {
    const n = TOOLS.length;
    const to = { ArrowRight: current + 1, ArrowLeft: current - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setCurrent(to % n);
    buttons.current[to % n]?.focus();
  };
  return (
    <div
      role="toolbar"
      aria-label={name}
      onKeyDown={onKeyDown}
      className={cn(
        'pointer-events-none invisible absolute left-0 z-30 flex max-w-full flex-nowrap gap-0.5 overflow-x-auto rounded-kh-lg border border-kh-line bg-kh-surface p-0.5 shadow-kh-2',
        'group-focus-within:pointer-events-auto group-focus-within:visible',
        below ? 'top-full mt-1' : 'bottom-full mb-1',
      )}
    >
      {TOOLS.map(({ key, icon: Icon, run }, i) => (
        <IconButton
          key={key}
          ref={(el) => {
            buttons.current[i] = el;
          }}
          label={words[key]}
          noTooltip
          size="md"
          tabIndex={i === current ? 0 : -1}
          active={key in pressed ? pressed[key as keyof typeof pressed] : undefined}
          onMouseDown={(e) => e.preventDefault()}
          onFocus={() => setCurrent(i)}
          onClick={() => {
            run(editor);
            editor.focus();
          }}
        >
          <Icon aria-hidden className="size-4" />
        </IconButton>
      ))}
    </div>
  );
}

function derivePressed(editor: TextEditor) {
  return { heading: editor.nodes.heading.isActive(), bold: editor.marks.bold.isActive(), italic: editor.marks.italic.isActive(), list: editor.nodes.list.isActive({ kind: 'bullet' }), tasks: editor.nodes.list.isActive({ kind: 'task' }) };
}
