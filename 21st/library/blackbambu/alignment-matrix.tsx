"use client";

/**
 * SPDX-License-Identifier: MIT
 * MIT License
 * 
 * Copyright (c) 2026 Black Bambu Inc.
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";

export type AlignmentItem = {
  id: string;
  name: string;
  position: { x: number; y: number } | null;
  /** Local PNG/JPEG/WebP data URL; no remote image fetch is performed. */
  imageDataUrl?: string;
};

export type AlignmentMatrixProps = {
  items: AlignmentItem[];
  onItemsChange: (items: AlignmentItem[]) => void;
  title?: string;
  leftLabel?: string;
  rightLabel?: string;
  topLabel?: string;
  bottomLabel?: string;
  allowImages?: boolean;
  showGrid?: boolean;
  readOnly?: boolean;
  maxItems?: number;
  className?: string;
};

const limit = (value: number) => Math.round(Math.max(0, Math.min(100, Number.isFinite(value) ? value : 50)));
const validImage = (value?: string) => value && /^data:image\/(png|jpeg|webp);base64,/i.test(value) ? value : undefined;

function Icon({ kind }: { kind: "plus" | "close" | "image" | "trash" }) {
  const paths = {
    plus: "M12 5v14M5 12h14",
    close: "m6 6 12 12M6 18 18 6",
    image: "M4 4h16v16H4zM4 16l5-5 4 4 3-3 4 4M15 8h.01",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7",
  };
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[kind]} /></svg>;
}

type Drag = { id: string; pointerId: number; startX: number; startY: number; moved: boolean; point: { x: number; y: number } | null };

export function AlignmentMatrix({
  items, onItemsChange, title = "Alignment matrix", leftLabel = "Familiar", rightLabel = "Unexpected",
  topLabel = "Expressive", bottomLabel = "Practical", allowImages = true, showGrid = true,
  readOnly = false, maxItems = 12, className = "",
}: AlignmentMatrixProps) {
  const uid = useId(), plot = useRef<HTMLDivElement>(null), entry = useRef<HTMLInputElement>(null);
  const drag = useRef<Drag | null>(null), suppressClick = useRef(false), reader = useRef<FileReader | null>(null);
  const latest = useRef({ items, onItemsChange, readOnly });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState(""), [status, setStatus] = useState(""), [imageError, setImageError] = useState("");
  const [preview, setPreview] = useState<{ id: string; point: { x: number; y: number } } | null>(null);
  const selected = items.find(item => item.id === selectedId);
  const capacity = Math.max(1, Math.min(50, Math.floor(maxItems) || 12));
  useEffect(() => { latest.current = { items, onItemsChange, readOnly }; }, [items, onItemsChange, readOnly]);
  useEffect(() => () => { const pending = reader.current; reader.current = null; pending?.abort(); }, []);
  useEffect(() => { if (readOnly) { drag.current = null; setPreview(null); } }, [readOnly]);

  function update(id: string, changes: Partial<AlignmentItem>) {
    if (readOnly) return;
    onItemsChange(items.map(item => item.id === id ? { ...item, ...changes } : item));
  }
  function cancelImageRead() { const pending = reader.current; reader.current = null; pending?.abort(); }
  function select(id: string | null) { cancelImageRead(); setSelectedId(id); setImageError(""); }
  function add() {
    const clean = name.trim();
    if (!clean || readOnly || items.length >= capacity) return;
    const id = crypto.randomUUID();
    onItemsChange([...items, { id, name: clean, position: null }]);
    select(id); setName(""); setStatus(clean + " added. Tap the matrix or set coordinates to place it."); entry.current?.focus();
  }
  function coordinates(clientX: number, clientY: number) {
    const rect = plot.current!.getBoundingClientRect();
    return { x: limit((clientX - rect.left) / rect.width * 100), y: limit((1 - (clientY - rect.top) / rect.height) * 100) };
  }
  function place(id: string, point: { x: number; y: number }) {
    update(id, { position: point }); select(id);
    setStatus((items.find(item => item.id === id)?.name || "Item") + " positioned at X " + point.x + ", Y " + point.y + ".");
  }
  function cancelDrag() { drag.current = null; setPreview(null); suppressClick.current = true; }
  function beginDrag(event: ReactPointerEvent<HTMLButtonElement>, item: AlignmentItem) {
    if (readOnly || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { id: item.id, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false, point: item.position };
    suppressClick.current = false;
  }
  function moveDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    if (!active.moved && Math.hypot(event.clientX - active.startX, event.clientY - active.startY) < 6) return;
    active.moved = true; active.point = coordinates(event.clientX, event.clientY);
    setPreview({ id: active.id, point: active.point });
  }
  function endDrag(event: ReactPointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (!active || active.pointerId !== event.pointerId) return;
    drag.current = null; setPreview(null);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (active.moved && active.point) { place(active.id, active.point); suppressClick.current = true; }
  }
  function upload(file?: File) {
    cancelImageRead(); setImageError("");
    if (!file || !selected || readOnly) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 2 * 1024 * 1024) {
      setImageError("Choose a PNG, JPEG or WebP under 2 MB."); return;
    }
    const id = selected.id, nextReader = new FileReader(); reader.current = nextReader;
    nextReader.onerror = () => { if (reader.current === nextReader) setImageError("That image could not be read. Try another file."); };
    nextReader.onload = () => {
      if (reader.current !== nextReader) return;
      const data = String(nextReader.result), image = new Image();
      image.onerror = () => { if (reader.current === nextReader) setImageError("That file is not a readable image."); };
      image.onload = () => {
        if (reader.current !== nextReader || latest.current.readOnly) return;
        if (image.width > 4096 || image.height > 4096) { setImageError("Choose an image no larger than 4096 pixels on either side."); return; }
        const current = latest.current;
        if (!current.items.some(item => item.id === id)) return;
        current.onItemsChange(current.items.map(item => item.id === id ? { ...item, imageDataUrl: data } : item));
        setStatus("Image added locally. No upload was sent.");
      };
      image.src = data;
    };
    nextReader.readAsDataURL(file);
  }
  function dot(item: AlignmentItem) {
    const image = validImage(item.imageDataUrl);
    return <span className="am-avatar">{image ? <img src={image} alt="" draggable={false} /> : <span aria-hidden="true">{item.name.slice(0, 1).toUpperCase()}</span>}</span>;
  }

  return <section className={("am-root " + className).trim()} aria-labelledby={uid + "-title"} data-readonly={readOnly || undefined}>
    <style>{styles}</style>
    <header className="am-header"><div><p className="am-eyebrow">Map the relationship</p><h2 id={uid + "-title"}>{title}</h2></div><span className="am-count">{items.length} {items.length === 1 ? "item" : "items"}</span></header>
    {!readOnly && <div className="am-add">
      <label className="am-sr" htmlFor={uid + "-name"}>New item name</label>
      <input ref={entry} id={uid + "-name"} value={name} maxLength={80} placeholder="Name an idea, product or direction" onChange={event => setName(event.target.value)} onKeyDown={event => { if (event.key === "Enter") { event.preventDefault(); add(); } }} />
      <button className="am-primary am-icon" type="button" aria-label="Add item" title="Add item" disabled={!name.trim() || items.length >= capacity} onClick={add}><Icon kind="plus" /></button>
    </div>}
    <div className="am-items" aria-label="Matrix items">
      {items.map(item => <button type="button" className="am-chip" key={item.id} aria-pressed={selectedId === item.id} title={item.name} onClick={() => select(item.id)}>{dot(item)}<span className="am-chip-name">{item.name}</span>{!item.position && <span className="am-unplaced">Unplaced</span>}</button>)}
      {!items.length && <p className="am-help">Start with one idea. Add a name, then choose its place.</p>}
    </div>
    <p className="am-help" id={uid + "-help"}>{readOnly ? "Select an item to inspect its position." : "Select a name and tap the matrix, or drag a dot. Arrow keys move by 1; Shift moves by 10."}</p>
    <div className="am-frame">
      <span className="am-axis am-axis-top">{topLabel}</span><span className="am-axis am-axis-bottom">{bottomLabel}</span>
      <span className="am-axis am-axis-left">{leftLabel}</span><span className="am-axis am-axis-right">{rightLabel}</span>
      <div ref={plot} className="am-plot" data-grid={showGrid} role="group" aria-label="Alignment plot" aria-describedby={uid + "-help"} onClick={event => {
        if (readOnly || !selected || (event.target as Element).closest("button")) return;
        place(selected.id, coordinates(event.clientX, event.clientY));
      }}>
        <span className="am-center" aria-hidden="true">+</span>
        {items.map(item => {
          const point = preview?.id === item.id ? preview.point : item.position;
          if (!point) return null;
          const x = limit(point.x), y = limit(point.y);
          return <button key={item.id} type="button" className="am-point" data-dragging={preview?.id === item.id || undefined} aria-pressed={selectedId === item.id} aria-label={item.name + ", X " + x + ", Y " + y} style={{ left: x + "%", top: (100 - y) + "%", "--label-shift": x < 18 ? "0%" : x > 82 ? "-100%" : "-50%", "--label-left": x < 18 ? "0%" : x > 82 ? "100%" : "50%" } as CSSProperties}
            onPointerDown={event => beginDrag(event, item)} onPointerMove={moveDrag} onPointerUp={endDrag}
            onPointerCancel={cancelDrag} onLostPointerCapture={() => { if (drag.current?.id === item.id) cancelDrag(); }}
            onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } select(item.id); }}
            onKeyDown={event => {
              if (event.key === "Escape" && drag.current) { event.preventDefault(); cancelDrag(); return; }
              if (readOnly || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
              event.preventDefault();
              const step = event.shiftKey ? 10 : 1;
              place(item.id, { x: limit(x + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0)), y: limit(y + (event.key === "ArrowDown" ? -step : event.key === "ArrowUp" ? step : 0)) });
            }}>{dot(item)}<span className="am-point-name" data-above={y < 14 || undefined}>{item.name}</span></button>;
        })}
      </div>
    </div>
    {selected && <div className="am-editor" aria-label="Selected item">
      <div className="am-editor-top"><span className="am-eyebrow">Selected item</span><button type="button" className="am-icon am-quiet" aria-label="Close item details" onClick={() => select(null)}><Icon kind="close" /></button></div>
      <div className="am-edit-fields">
        <label className="am-field am-name-field"><span>Name</span><input value={selected.name} maxLength={80} readOnly={readOnly} onChange={event => { if (event.target.value.trim()) update(selected.id, { name: event.target.value }); }} /></label>
        {(["x", "y"] as const).map(axis => <label className="am-field" key={axis}><span>{axis.toUpperCase()} · 0–100</span><input type="number" min={0} max={100} step={1} readOnly={readOnly} placeholder="—" value={selected.position?.[axis] ?? ""} onChange={event => {
          if (event.target.value === "" || !Number.isFinite(event.target.valueAsNumber)) return;
          update(selected.id, { position: { x: selected.position?.x ?? 50, y: selected.position?.y ?? 50, [axis]: limit(event.target.valueAsNumber) } });
        }} /></label>)}
      </div>
      {!readOnly && <div className="am-editor-actions">
        {allowImages && <label className="am-file am-button"><Icon kind="image" /><span>{selected.imageDataUrl ? "Replace image" : "Add image"}</span><input type="file" accept="image/png,image/jpeg,image/webp" aria-label="Choose item image" onChange={event => { upload(event.target.files?.[0]); event.target.value = ""; }} /></label>}
        {selected.imageDataUrl && allowImages && <button type="button" className="am-quiet am-button" onClick={() => { cancelImageRead(); update(selected.id, { imageDataUrl: undefined }); }}>Remove image</button>}
        {selected.position && <button type="button" className="am-quiet am-button" onClick={() => update(selected.id, { position: null })}>Unplace</button>}
        <button type="button" className="am-quiet am-icon am-remove" aria-label={"Remove " + selected.name} title="Remove item" onClick={() => {
          cancelImageRead(); onItemsChange(items.filter(item => item.id !== selected.id)); select(null); setStatus(selected.name + " removed."); entry.current?.focus();
        }}><Icon kind="trash" /></button>
      </div>}
      {imageError && <p className="am-error" role="alert">{imageError}</p>}
      {allowImages && !readOnly && <p className="am-help am-image-note">Images are read locally. PNG, JPEG or WebP · up to 2 MB.</p>}
    </div>}
    <p className="am-sr" role="status" aria-live="polite">{status}</p>
  </section>;
}

const styles = `
.am-root{box-sizing:border-box;--am-bg:var(--color-background,#fff);--am-ink:var(--color-foreground,#17202d);--am-muted:var(--color-muted-foreground,#657184);--am-border:var(--color-border,#d9dfe7);--am-primary:var(--color-primary,#295edc);--am-on-primary:var(--color-primary-foreground,#fff);--am-soft:var(--color-muted,#f3f5f8);font:14px/1.5 ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:var(--am-ink);background:var(--am-bg);border:1px solid var(--am-border);border-radius:22px;padding:28px;width:100%;min-width:0;isolation:isolate}
.am-root *{box-sizing:border-box}.am-root button,.am-root input{font:inherit}.am-root button{cursor:pointer}.am-root button:disabled{cursor:not-allowed;opacity:.45}.am-root button:focus-visible,.am-root input:focus-visible,.am-file:focus-within{outline:2px solid var(--am-primary);outline-offset:4px}.am-header{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:22px}.am-eyebrow{font-size:10px;text-transform:uppercase;letter-spacing:.15em;color:var(--am-muted);margin:0 0 6px}.am-root h2{font-size:25px;line-height:1.2;letter-spacing:-.045em;font-weight:600;margin:0}.am-count{white-space:nowrap;color:var(--am-muted);font-size:12px}.am-add{display:flex;gap:8px}.am-root input{min-width:0;border:1px solid var(--am-border);border-radius:10px;background:var(--am-bg);color:var(--am-ink);padding:10px 12px;height:44px;line-height:1.3}.am-root input::placeholder{color:var(--am-muted);opacity:1}.am-add input{flex:1}.am-icon{width:44px;min-width:44px;height:44px;padding:0;border-radius:10px;display:inline-flex;justify-content:center;align-items:center;border:1px solid var(--am-border);background:var(--am-bg);color:var(--am-ink)}.am-primary{background:var(--am-primary);border-color:var(--am-primary);color:var(--am-on-primary)}.am-items{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 10px}.am-chip{max-width:100%;border:1px solid var(--am-border);background:var(--am-bg);color:var(--am-ink);border-radius:100px;min-height:44px;padding:5px 12px 5px 6px;display:flex;align-items:center;gap:8px;font-size:12px}.am-chip[aria-pressed=true]{border-color:var(--am-primary);box-shadow:inset 0 0 0 1px var(--am-primary);background:color-mix(in srgb,var(--am-primary) 7%,var(--am-bg))}.am-chip-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:160px}.am-avatar{width:30px;height:30px;flex:none;border-radius:50%;display:grid;place-items:center;background:var(--am-primary);color:var(--am-on-primary);font-size:11px;font-weight:600;overflow:hidden}.am-avatar img{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}.am-unplaced{font-size:10px;color:var(--am-muted)}.am-help{font-size:12px;line-height:1.65;color:var(--am-muted);margin:10px 0 0}.am-frame{width:100%;min-width:0;position:relative;margin-top:20px;background:var(--am-soft);border:1px solid var(--am-border);border-radius:14px;aspect-ratio:1.45;min-height:280px}.am-plot{position:absolute;inset:44px;cursor:crosshair;--am-grid:color-mix(in srgb,var(--am-border) 60%,transparent);background-image:linear-gradient(var(--am-grid) 1px,transparent 1px),linear-gradient(90deg,var(--am-grid) 1px,transparent 1px);background-size:10% 10%;border:1px solid var(--am-grid)}.am-plot[data-grid=false]{background-image:none}.am-plot:before,.am-plot:after{content:"";position:absolute;background:var(--am-border);pointer-events:none}.am-plot:before{height:1px;top:50%;left:0;right:0}.am-plot:after{width:1px;left:50%;top:0;bottom:0}.am-center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:1;line-height:1;color:var(--am-muted);font-size:18px;background:var(--am-soft)}.am-axis{position:absolute;z-index:2;font-size:10px;font-weight:500;letter-spacing:.04em;max-width:44%;text-align:center;line-height:1.2;color:var(--am-muted);overflow-wrap:anywhere;pointer-events:none}.am-axis-top{top:14px;left:50%;transform:translateX(-50%)}.am-axis-bottom{bottom:14px;left:50%;transform:translateX(-50%)}.am-axis-left{left:12px;top:50%;writing-mode:vertical-rl;transform:translateY(-50%) rotate(180deg)}.am-axis-right{right:12px;top:50%;writing-mode:vertical-rl;transform:translateY(-50%)}.am-point{position:absolute;z-index:3;width:44px;height:44px;transform:translate(-50%,-50%);padding:5px;border:0;border-radius:50%;display:grid;place-items:center;background:transparent;touch-action:none;cursor:grab!important}.am-point .am-avatar{width:32px;height:32px;box-shadow:0 0 0 4px var(--am-soft),0 2px 6px #0001;transition:transform .16s ease}.am-point[aria-pressed=true] .am-avatar{outline:2px solid var(--am-primary);outline-offset:4px;transform:scale(1.08)}.am-point[data-dragging]{z-index:5;cursor:grabbing!important}.am-point-name{position:absolute;top:48px;left:var(--label-left,50%);transform:translateX(var(--label-shift,-50%));font-size:11px;font-weight:500;line-height:1.25;white-space:normal;overflow-wrap:anywhere;text-align:center;width:max-content;max-width:92px;background:var(--am-soft);color:var(--am-ink);padding:2px 4px;border-radius:4px;pointer-events:none}.am-point-name[data-above]{top:auto;bottom:48px}.am-editor{margin-top:20px;border-top:1px solid var(--am-border);padding-top:12px}.am-editor-top{display:flex;align-items:center;justify-content:space-between}.am-editor-top .am-eyebrow{margin:0}.am-quiet{border-color:transparent;background:transparent;color:var(--am-muted)}.am-quiet:hover{background:var(--am-soft);color:var(--am-ink)}.am-edit-fields{display:grid;grid-template-columns:minmax(0,1fr) 90px 90px;gap:10px}.am-field{display:grid;gap:6px;font-size:11px;color:var(--am-muted)}.am-field input{width:100%;color:var(--am-ink)}.am-editor-actions{display:flex;flex-wrap:wrap;align-items:center;gap:4px;margin-top:10px}.am-button{min-height:44px;padding:8px 10px;font-size:12px;border:1px solid transparent;border-radius:8px;display:inline-flex;align-items:center;gap:7px}.am-file{position:relative;cursor:pointer;color:var(--am-ink);border-color:var(--am-border);overflow:hidden}.am-file input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.am-remove{margin-left:auto}.am-image-note{font-size:10px}.am-error{font-size:12px;color:var(--color-destructive,#b42318);margin:10px 0}.am-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.am-root[data-readonly] .am-plot{cursor:default}.am-root[data-readonly] .am-point{touch-action:auto;cursor:pointer!important}
@media(max-width:600px){.am-root{padding:18px;border-radius:18px}.am-root h2{font-size:22px}.am-frame{aspect-ratio:1;min-height:260px}.am-plot{inset:36px}.am-axis-top{top:10px}.am-axis-bottom{bottom:10px}.am-axis-left{left:9px}.am-axis-right{right:9px}.am-chip-name{max-width:126px}.am-edit-fields{grid-template-columns:1fr 1fr}.am-name-field{grid-column:1 / -1}.am-point-name{max-width:72px;font-size:10px}}
@media(prefers-reduced-motion:reduce){.am-point .am-avatar{transition:none}}
`;

