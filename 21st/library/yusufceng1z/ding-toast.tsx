"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Toaster, toast } from "@yusufceng1z/ding-react";

export default function DingToast() {
  const id = useId();
  const [filled, setFilled] = useState(false);
  const upload = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => {
    toast.success("Changes saved", { id, duration: 0 });
    return () => {
      clearInterval(upload.current);
      toast.dismiss(id, { immediate: true });
    };
  }, [id]);

  function selectStyle(nextFilled: boolean) {
    setFilled(nextFilled);
    const isShowing = toast.getState().toasts.some(
      (item) => item.id === id && (item.phase === "enter" || item.phase === "open"),
    );
    if (!isShowing) toast.success("Changes saved", { id });
  }

  function startUpload() {
    clearInterval(upload.current);
    toast.loading("Uploading file…", { id, progress: 0 });
    let step = 0;
    upload.current = setInterval(() => {
      step += 1;
      if (step === 10) {
        clearInterval(upload.current);
        toast.update(id, { type: "success", title: "File uploaded", progress: null });
      } else {
        toast.update(id, { progress: step / 10 });
      }
    }, 180);
  }

  return (
    <div className="ding-21st">
      <style>{styles}</style>
      <section className="ding-21st-card" aria-labelledby={`${id}-title`}>
        <header className="ding-21st-header">
          <div>
            <h2 id={`${id}-title`}>Ding Toast</h2>
            <p>Spring-powered notifications</p>
          </div>
          <div className="ding-21st-styles" role="group" aria-label="Toast style">
            <button type="button" aria-pressed={!filled} onClick={() => selectStyle(false)}>Solid</button>
            <button type="button" aria-pressed={filled} onClick={() => selectStyle(true)}>Filled</button>
          </div>
        </header>

        <div className="ding-21st-stage" data-filled={filled}>
          <Toaster position="top-center" theme="system" labels={{ region: "Ding toast preview" }} />
        </div>

        <div className="ding-21st-actions">
          <button type="button" data-slot="demo-save" onClick={() => {
            clearInterval(upload.current);
            toast.success("Changes saved", { id });
          }}>Save</button>
          <button type="button" onClick={() => {
            clearInterval(upload.current);
            toast.info("File removed", {
              id,
              action: { label: "Undo", onClick: () => ({ type: "success", title: "File restored" }) },
            });
          }}>Remove</button>
          <button type="button" onClick={startUpload}>Upload</button>
        </div>
      </section>
    </div>
  );
}

const styles = `
  .ding-21st {
    box-sizing: border-box;
    color-scheme: light dark;
    display: grid;
    place-items: center;
    min-height: 300px;
    width: 100%;
    padding: 20px;
    font: 500 14px/1.4 ui-sans-serif, system-ui, sans-serif;
  }
  .light .ding-21st, [data-theme="light"] .ding-21st { color-scheme: light; }
  .dark .ding-21st, [data-theme="dark"] .ding-21st { color-scheme: dark; }
  .ding-21st-card {
    width: min(100%, 420px);
    overflow: hidden;
    border: 1px solid var(--color-border, light-dark(#e4e4e7, #303035));
    border-radius: 20px;
    background: var(--color-card, light-dark(#fff, #18181b));
    color: var(--color-card-foreground, light-dark(#18181b, #fafafa));
  }
  .ding-21st-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 16px;
  }
  .ding-21st-header h2 { margin: 0; font-size: 16px; font-weight: 650; }
  .ding-21st-header p {
    margin: 2px 0 0;
    font-size: 13px;
    color: var(--color-muted-foreground, light-dark(#52525b, #a1a1aa));
  }
  .ding-21st-styles {
    display: inline-flex;
    padding: 3px;
    gap: 2px;
    border-radius: 11px;
    background: var(--color-muted, light-dark(#f4f4f5, #27272a));
  }
  .ding-21st button:not(.tst-action, .tst-close) {
    min-height: 36px;
    padding: 0 12px;
    border: 1px solid transparent;
    border-radius: 8px;
    background: transparent;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .ding-21st .ding-21st-styles button { min-height: 32px; font-size: 13px; }
  .ding-21st .ding-21st-styles button[aria-pressed="true"] {
    border-color: var(--color-border, light-dark(#e4e4e7, #3f3f46));
    background: var(--color-card, light-dark(#fff, #18181b));
  }
  .ding-21st-stage {
    position: relative;
    height: 100px;
    overflow: hidden;
    border-block: 1px solid var(--color-border, light-dark(#e4e4e7, #303035));
    background: var(--color-muted, light-dark(#f4f4f5, #27272a));
  }
  .ding-21st-stage .tst-viewport { position: absolute; color-scheme: inherit; --tst-pad: 27px; }
  .ding-21st-stage[data-filled="true"] .tst {
    --fill: var(--ding-fill, #374151);
    --on: #fff;
    --c: #fff;
  }
  .ding-21st-stage .tst[data-type="success"] { --ding-fill: #15803d; }
  .ding-21st-stage .tst[data-type="info"] { --ding-fill: #1d4ed8; }
  .ding-21st-actions { display: flex; flex-wrap: wrap; gap: 8px; padding: 12px 16px; }
  .ding-21st .ding-21st-actions button { border-color: var(--color-border, light-dark(#e4e4e7, #3f3f46)); }
  .ding-21st-actions button:first-child {
    background: var(--color-primary, light-dark(#18181b, #fafafa));
    color: var(--color-primary-foreground, light-dark(#fff, #18181b));
  }
  .ding-21st button:focus-visible {
    outline: 2px solid var(--color-ring, light-dark(#52525b, #a1a1aa));
    outline-offset: 2px;
  }
  @media (hover: hover) {
    .ding-21st-actions button:hover { box-shadow: inset 0 0 0 1px currentColor; }
  }
`;
