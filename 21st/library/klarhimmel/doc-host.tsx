// DocHost on its own, without the editor: an app provides it around its screens while DocPage itself loads lazily (Klar Portal
// 10-23: the context living in doc-page.tsx pulled ProseKit, about 800 kB of source, into /ws's first script).
import { createContext, type ReactNode } from 'react';

/** What the page needs from the app around it. Without a host: pictures keep their stored address, no previews, no pickers. */
export interface DocHostValue {
  /** A stored picture reference (e.g. 'library/<id>') to an <img> src. */
  pictureSrc(ref: string): string;
  /** A link to another page to its preview card; null for an ordinary web link. */
  resolve(href: string): { title: string; line: string; href: string } | null;
  /** Follow a page link (mod-click, Open). */
  open(href: string): void;
  /** The '/' menu's 'Image' picker; the item shows only when there are pictures. `ref` is what the Markdown stores. */
  pictures: { ref: string; title: string; thumb: ReactNode }[];
  /** The '/' menu's 'Link to a page' picker; the item shows only when there are pages. */
  pages: { href: string; title: string; line: string }[];
}
export const DocHostCtx = createContext<DocHostValue>({ pictureSrc: (r) => r, resolve: () => null, open: () => {}, pictures: [], pages: [] });
/** Provide a DocHostValue to every DocPage below it. */
export const DocHost = DocHostCtx.Provider;
