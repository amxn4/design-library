"use client";

// SPDX-License-Identifier: MIT — Copyright (c) 2026 Black Bambu Inc.
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent, ReactNode } from "react";

export interface ReviewImage {
  /** A stable unique id. Selection survives reordering by id. */
  id: string;
  src: string;
  alt: string;
  title: string;
  caption?: string;
  credit?: ReactNode;
  thumbnailSrc?: string;
  srcSet?: string;
  sizes?: string;
  objectPosition?: string;
}

export interface OpenSpaceGalleryProps {
  images: readonly ReviewImage[];
  ariaLabel?: string;
  /** Undefined uses local state; null explicitly leaves the reference unpinned. */
  referenceId?: string | null;
  defaultReferenceId?: string | null;
  onReferenceChange?: (id: string | null) => void;
  /** Browsing is independent of the pinned reference and shortlist. */
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  selectedIds?: readonly string[];
  defaultSelectedIds?: readonly string[];
  onSelectionChange?: (ids: string[]) => void;
  selectedOnly?: boolean;
  defaultSelectedOnly?: boolean;
  onSelectedOnlyChange?: (selectedOnly: boolean) => void;
  loop?: boolean;
  showThumbnails?: boolean;
  enableLightbox?: boolean;
  status?: "ready" | "loading" | "error";
  errorMessage?: string;
  onRetry?: () => void;
  className?: string;
}

const focus = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
const button = `inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-foreground hover:bg-muted disabled:cursor-default disabled:opacity-40 ${focus}`;
const iconButton = `${button} size-11 shrink-0 p-0`;
const pad = (value: number) => String(value).padStart(2, "0");

function Icon({ name }: { name: "left" | "right" | "pin" | "check" | "expand" | "close" }) {
  const paths = { left: "M19 12H5m6-6-6 6 6 6", right: "M5 12h14m-6-6 6 6-6 6", pin: "m16 3 5 5-4 1-3 5-4-4 5-3 1-4Zm-6 7-4 4m4 0-7 7", check: "m5 12 4 4L19 6", expand: "M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5", close: "m5 5 14 14M19 5 5 19" };
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}

function ReviewPicture({ image, sizes }: { image: ReviewImage; sizes: string }) {
  const [phase, setPhase] = useState<"loading" | "loaded" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  return <div className="relative h-full w-full bg-muted" aria-busy={phase === "loading"}>
    {phase !== "error" && <img key={attempt} src={image.src} srcSet={image.srcSet} sizes={image.sizes ?? sizes} alt={image.alt} width="1600" height="1000" draggable={false} decoding="async" className="block h-full w-full select-none object-contain" style={{ objectPosition: image.objectPosition }} onLoad={() => setPhase("loaded")} onError={() => setPhase("error")}/>}
    {phase !== "loaded" && <div className="absolute inset-0 grid place-content-center gap-2 overflow-auto bg-muted p-3 text-center text-xs text-muted-foreground" role="status"><p>{phase === "loading" ? "Loading image…" : "Image unavailable"}</p>{phase === "error" && <><p className="max-w-xs">{image.alt}</p><button type="button" className={`mx-auto min-h-11 px-3 underline underline-offset-4 ${focus}`} onClick={() => { setPhase("loading"); setAttempt((n) => n + 1); }}>Retry image</button></>}</div>}
  </div>;
}

/**
 * Pin a reference, browse independently, and review a shortlist without losing context.
 * React is the only imported runtime package. Requires host Tailwind/shadcn utilities.
 * Each state axis supports controlled or uncontrolled usage independently. Stale ids
 * are ignored; a hidden/missing active id resolves to the first visible candidate.
 */
export function OpenSpaceGallery({
  images, ariaLabel = "Reference review gallery", referenceId, defaultReferenceId,
  onReferenceChange, activeId, defaultActiveId, onActiveChange, selectedIds,
  defaultSelectedIds = [], onSelectionChange, selectedOnly, defaultSelectedOnly = false,
  onSelectedOnlyChange, loop = true, showThumbnails = true, enableLightbox = true,
  status = "ready", errorMessage = "The images could not be loaded.", onRetry, className = "",
}: OpenSpaceGalleryProps) {
  const initialReference = referenceId === undefined ? defaultReferenceId === undefined ? images[0]?.id ?? null : defaultReferenceId : referenceId;
  const [localReference, setLocalReference] = useState<string | null>(initialReference);
  const [localActive, setLocalActive] = useState(() => defaultActiveId ?? images.find((image) => image.id !== initialReference)?.id ?? images[0]?.id);
  const [localSelected, setLocalSelected] = useState<readonly string[]>(defaultSelectedIds);
  const [localSelectedOnly, setLocalSelectedOnly] = useState(defaultSelectedOnly);
  const [expanded, setExpanded] = useState(false);
  const [dragX, setDragX] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const rails = useRef<(HTMLElement | null)[]>([]);
  const gesture = useRef<{ x: number; y: number; id: number } | null>(null);
  const titleId = useId();
  const pinnedId = referenceId === undefined ? localReference : referenceId;
  const reference = images.find((image) => image.id === pinnedId);
  const imageIds = new Set(images.map((image) => image.id));
  const chosen = new Set((selectedIds ?? localSelected).filter((id) => imageIds.has(id)));
  const onlySelected = selectedOnly ?? localSelectedOnly;
  const candidates = onlySelected ? images.filter((image) => chosen.has(image.id)) : images;
  const requestedId = activeId ?? localActive;
  const candidate = candidates.find((image) => image.id === requestedId)
    ?? (requestedId === undefined ? candidates.find((image) => image.id !== reference?.id) : undefined)
    ?? candidates[0];
  const current = candidate ? candidates.findIndex((image) => image.id === candidate.id) : -1;
  const ready = status === "ready" && images.length > 0;
  const open = expanded && enableLightbox && ready;

  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = overflow;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    for (const rail of rails.current) {
      const selected = rail?.querySelector<HTMLElement>('[aria-current="true"]');
      if (rail && selected) rail.scrollTo({ left: Math.max(0, selected.offsetLeft - rail.offsetLeft - (rail.clientWidth - selected.clientWidth) / 2) });
    }
  }, [candidate?.id, open, showThumbnails, onlySelected]);

  function choose(id: string) {
    if (id === candidate?.id) return;
    if (activeId === undefined) setLocalActive(id);
    onActiveChange?.(id);
  }
  function move(next: number) {
    if (!candidates.length) return;
    const i = loop ? ((next % candidates.length) + candidates.length) % candidates.length : Math.max(0, Math.min(next, candidates.length - 1));
    choose(candidates[i].id);
  }
  function pin(id: string | null) {
    // Also stabilize an initially empty/async collection before changing its reference.
    if (activeId === undefined && localActive === undefined && candidate) setLocalActive(candidate.id);
    if (referenceId === undefined) setLocalReference(id);
    onReferenceChange?.(id);
  }
  function shortlist(id: string) {
    const next = new Set(chosen);
    if (next.has(id)) next.delete(id); else next.add(id);
    const value = Array.from(next);
    if (selectedIds === undefined) setLocalSelected(value);
    onSelectionChange?.(value);
    if (onlySelected && !next.has(id) && id === candidate?.id) {
      const remaining = candidates.filter((image) => next.has(image.id));
      if (remaining.length) choose(remaining[Math.min(current, remaining.length - 1)].id);
    }
  }
  function filter(value: boolean) {
    if (selectedOnly === undefined) setLocalSelectedOnly(value);
    onSelectedOnlyChange?.(value);
    if (value && candidate && !chosen.has(candidate.id)) {
      const first = images.find((image) => chosen.has(image.id));
      if (first) choose(first.id);
    }
  }
  function keyboard(event: KeyboardEvent<HTMLElement>, rail?: HTMLElement) {
    if (event.altKey || event.ctrlKey || event.metaKey || (event.target as HTMLElement).closest("input,textarea,select,[contenteditable=true]")) return;
    const keys: Record<string, number> = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: candidates.length - 1 };
    if (!(event.key in keys) || !candidates.length) return;
    event.preventDefault(); event.stopPropagation();
    const value = keys[event.key];
    const i = loop ? ((value % candidates.length) + candidates.length) % candidates.length : Math.max(0, Math.min(value, candidates.length - 1));
    move(i);
    rail?.querySelectorAll<HTMLButtonElement>("button")[i]?.focus({ preventScroll: true });
  }
  function modalKeyboard(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") { keyboard(event); return; }
    const nodes = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]),a[href],[tabindex="0"]')).filter((node) => node.getClientRects().length > 0);
    const first = nodes[0], last = nodes[nodes.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === event.currentTarget)) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || document.activeElement === event.currentTarget)) { event.preventDefault(); first?.focus(); }
  }
  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as HTMLElement).closest("button,a")) return;
    gesture.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function pointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    if (Math.abs(dx) > Math.abs(dy)) setDragX(Math.max(-24, Math.min(24, dx * 0.15)));
  }
  function cancelGesture() { gesture.current = null; setDragX(0); }
  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    cancelGesture();
    if (!start || start.id !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    const dx = event.clientX - start.x, dy = event.clientY - start.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) move(current + (dx < 0 ? 1 : -1));
  }

  function review(inDialog: boolean) {
    return <>
      <p className="sr-only" role="status" aria-atomic="true">{reference ? `${reference.title} pinned as reference.` : "No reference pinned."} {chosen.size} shortlisted.</p>
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2 sm:px-4">
        <div className="flex items-center gap-1" role="group" aria-label="Candidate filter">
          <button type="button" aria-pressed={!onlySelected} className={`${button} ${!onlySelected ? "bg-muted" : ""}`} onClick={() => filter(false)}>All images <span className="font-mono text-muted-foreground">{pad(images.length)}</span></button>
          <button type="button" aria-pressed={onlySelected} className={`${button} ${onlySelected ? "bg-muted" : ""}`} onClick={() => filter(true)}>Shortlist <span className="font-mono text-muted-foreground">{pad(chosen.size)}</span></button>
        </div>
        {inDialog ? <button type="button" className={iconButton} aria-label="Close review" onClick={() => setExpanded(false)}><Icon name="close"/></button> : enableLightbox && <button type="button" className={iconButton} aria-label="Expand review" onClick={() => setExpanded(true)}><Icon name="expand"/></button>}
      </div>
      <div className="grid min-w-0 md:grid-cols-2">
        <aside className="sticky top-0 z-10 min-w-0 self-start border-b border-border bg-background md:static md:border-b-0 md:border-r" aria-label="Pinned reference">
          <header className="flex min-h-11 items-center justify-between gap-2 border-b border-border px-3 sm:px-4"><span className="flex items-center gap-2 text-[10px] font-medium uppercase tracking-widest text-muted-foreground"><Icon name="pin"/>Reference</span>{reference && <button type="button" className={`min-h-11 px-2 text-xs text-muted-foreground underline underline-offset-4 ${focus}`} onClick={() => pin(null)}>Unpin</button>}</header>
          {reference ? <div className="grid grid-cols-[96px_minmax(0,1fr)] md:block">
            <div className="h-24 w-full min-w-0 md:aspect-[16/10] md:h-auto md:max-h-[44svh]"><ReviewPicture key={`${reference.id}:${reference.src}`} image={reference} sizes="(min-width:768px) 50vw, 96px"/></div>
            <div className="min-w-0 px-3 py-3 sm:px-4"><p className="break-words text-sm font-medium">{reference.title}</p>{reference.caption && <p className="mt-1 hidden text-xs leading-relaxed text-muted-foreground md:block">{reference.caption}</p>}<p className="mt-1 text-[10px] text-muted-foreground md:mt-3">Pinned while you browse</p>{reference.credit && <div className="mt-1 text-[10px] text-muted-foreground">{reference.credit}</div>}</div>
          </div> : <div className="grid min-h-24 place-content-center gap-1 bg-muted px-4 text-center text-xs text-muted-foreground md:aspect-[4/3] md:max-h-[60svh]"><p className="font-medium text-foreground">Choose your reference</p><p>Browse an image, then pin it here.</p></div>}
        </aside>
        <div className="min-w-0" aria-label="Candidate review">
          <header className="flex min-h-11 items-center justify-between gap-2 border-b border-border px-3 sm:px-4"><span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">Candidate</span><span className="font-mono text-[10px] text-muted-foreground">{current < 0 ? "00 / 00" : `${pad(current + 1)} / ${pad(candidates.length)}`}</span></header>
          {candidate ? <>
            <div className={`relative isolate aspect-[4/3] w-full max-h-[60svh] touch-pan-y md:aspect-[16/10] md:max-h-[44svh] overflow-hidden bg-muted ${focus}`} role="group" aria-roledescription="slide" aria-label={`${current + 1} of ${candidates.length}: ${candidate.title}`} tabIndex={0} onKeyDown={(event) => keyboard(event)} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={cancelGesture} onLostPointerCapture={cancelGesture}>
              <div className="h-full w-full" style={{ transform: `translateX(${dragX}px)` }}><ReviewPicture key={`${candidate.id}:${candidate.src}`} image={candidate} sizes="(min-width:768px) 50vw, 100vw"/></div>
              {chosen.has(candidate.id) && <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[10px]"><Icon name="check"/>Shortlisted</span>}
            </div>
            <div className="min-w-0 px-3 py-3 sm:px-4" aria-live="polite" aria-atomic="true"><p className="break-words text-sm font-medium">{candidate.title}{reference?.id === candidate.id && <span className="ml-2 text-[10px] font-normal text-muted-foreground">Current reference</span>}</p>{candidate.caption && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{candidate.caption}</p>}{candidate.credit && <div className="mt-1 text-[10px] text-muted-foreground">{candidate.credit}</div>}</div>
          </> : <div className="grid aspect-[4/3] max-h-[60svh] place-content-center gap-2 bg-muted p-6 text-center text-xs text-muted-foreground" role="status"><p className="text-sm font-medium text-foreground">Your shortlist is empty</p><p>Your reference stays pinned. Browse all images to add candidates.</p><button type="button" className={`${button} mx-auto mt-2`} onClick={() => filter(false)}>Browse all images</button></div>}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-3 py-3 sm:px-4">
        <div className="flex gap-1"><button type="button" className={iconButton} aria-label="Previous candidate" disabled={candidates.length < 2 || (!loop && current === 0)} onClick={() => move(current - 1)}><Icon name="left"/></button><button type="button" className={iconButton} aria-label="Next candidate" disabled={candidates.length < 2 || (!loop && current === candidates.length - 1)} onClick={() => move(current + 1)}><Icon name="right"/></button></div>
        <div className="flex flex-wrap gap-2"><button type="button" className={button} disabled={!candidate || candidate.id === reference?.id} onClick={() => candidate && pin(candidate.id)}><Icon name="pin"/>Pin reference</button><button type="button" className={`${button} ${candidate && chosen.has(candidate.id) ? "bg-muted" : ""}`} aria-pressed={Boolean(candidate && chosen.has(candidate.id))} disabled={!candidate} onClick={() => candidate && shortlist(candidate.id)}><Icon name="check"/>{candidate && chosen.has(candidate.id) ? "Remove" : "Shortlist"}</button></div>
      </div>
      {showThumbnails && candidates.length > 0 && <nav ref={(element) => { rails.current[inDialog ? 1 : 0] = element; }} className="relative flex min-w-0 gap-2 overflow-x-auto overscroll-x-contain border-t border-border p-3 sm:px-4" aria-label="Choose a candidate">
        {candidates.map((image, i) => <button key={image.id} type="button" aria-label={`View ${image.title}${chosen.has(image.id) ? ", shortlisted" : ""}`} aria-current={image.id === candidate?.id ? "true" : undefined} className={`relative w-20 shrink-0 rounded-md border-2 bg-muted p-0.5 text-left sm:w-24 ${image.id === candidate?.id ? "border-primary" : "border-transparent"} ${focus}`} onClick={() => choose(image.id)} onKeyDown={(event) => keyboard(event, event.currentTarget.parentElement ?? undefined)}>
          <img src={image.thumbnailSrc ?? image.src} alt="" width="160" height="100" loading="lazy" draggable={false} className="aspect-[8/5] w-full rounded-sm object-cover" onLoad={(event) => { event.currentTarget.style.visibility = ""; }} onError={(event) => { event.currentTarget.style.visibility = "hidden"; }}/><span className="absolute bottom-1 left-1 rounded-sm bg-background px-1 font-mono text-[10px] text-foreground">{pad(i + 1)}</span>{chosen.has(image.id) && <span className="absolute right-1 top-1 rounded-sm bg-background p-0.5 text-foreground"><Icon name="check"/></span>}
        </button>)}
      </nav>}
    </>;
  }

  return <section aria-label={ariaLabel} className={`w-full min-w-0 rounded-lg border border-border bg-background text-foreground ${className}`}>
    {ready ? review(false) : <div className="grid min-h-64 place-content-center gap-3 p-6 text-center text-sm text-muted-foreground" role="status" aria-busy={status === "loading"}><p className="font-medium text-foreground">{status === "loading" ? "Loading review…" : status === "error" ? "Review unavailable" : "No images to review"}</p><p>{status === "error" ? errorMessage : status === "ready" ? "Add images to pin a reference and compare candidates." : "Your images will appear here."}</p>{status === "error" && onRetry && <button type="button" className={`${button} mx-auto`} onClick={onRetry}>Retry collection</button>}</div>}
    <dialog ref={dialog} aria-labelledby={titleId} className="fixed inset-0 m-0 h-dvh max-h-dvh w-full max-w-none overflow-auto border-0 bg-background p-0 text-foreground backdrop:bg-black/80 sm:p-4" onCancel={() => setExpanded(false)} onClose={() => setExpanded(false)} onKeyDown={modalKeyboard}><h2 id={titleId} className="sr-only">Reference review</h2>{open && <div className="mx-auto min-h-full w-full max-w-7xl rounded-lg border border-border bg-background">{review(true)}</div>}</dialog>
  </section>;
}
