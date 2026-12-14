"use client";

import * as React from "react";
import { useId, useRef, useState } from "react";
import {
  STRINGS,
  sift,
  parseSize,
  formatSize,
} from "./file-drop-utils/file-drop-core";

// Ported from susegad-ui's packages/components/file-drop/file-drop.js
// (MIT, (c) 2026 Sarat Chandra Gnanamgari, Asymmetrica). The native <input
// type="file"> stays the real control -- it is only visually stretched over
// the drop zone -- so dropping or choosing a file still works, and a form
// around this component still submits it. This ships the "warm" register's
// animated pillar-postbox skin; the quiet/playful skins and the design
// system's dynamic register/theme engine were not ported (see draft notes).

export interface FileDropProps {
  /** The field's label text (the native <label>). */
  label: React.ReactNode;
  /** A short hint shown after the label, inside its own <span>. */
  hint?: React.ReactNode;
  id?: string;
  name?: string;
  accept?: string;
  multiple?: boolean;
  required?: boolean;
  /** "10 MB", "500KB", a byte count, or omitted for no limit. */
  maxSize?: string | number;
  /** Skip the picked-files list and status note; just hand the files over. */
  handoff?: boolean;
  /** Fired with the files that stayed (and any messages) whenever the input changes. */
  onFiles?: (detail: { files: File[]; messages: string[] }) => void;
  className?: string;
}

type Last = "added" | "turned-away" | "cleared" | "removed" | null;

const reducedMotion = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const hasFiles = (e: React.DragEvent) =>
  Array.from(e.dataTransfer?.types ?? []).includes("Files");

function FileDrop({
  label,
  hint,
  id,
  name,
  accept,
  multiple = false,
  required,
  maxSize,
  handoff = false,
  onFiles,
  className,
}: FileDropProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const clipId = `sg-file-drop-clip-${autoId.replace(/[:]/g, "")}`;

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const letterRef = useRef<SVGGElement>(null);
  const depthRef = useRef(0);

  const [hover, setHover] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [messages, setMessages] = useState<string[]>([]);

  const replaceInputFiles = (list: File[]) => {
    const input = inputRef.current;
    if (!input) return;
    const dt = new DataTransfer();
    list.forEach((f) => dt.items.add(f));
    input.files = dt.files;
  };

  const setHoverState = (v: boolean) => {
    if (v === hover) return;
    setHover(v);
    if (letterRef.current && !reducedMotion()) {
      letterRef.current.animate(
        v
          ? [
              { transform: "none" },
              { transform: "translateY(36px) rotate(-6deg)" },
            ]
          : [
              { transform: "translateY(36px) rotate(-6deg)" },
              { transform: "none" },
            ],
        {
          duration: 220,
          easing: "cubic-bezier(0.2, 0.8, 0.3, 1)",
          fill: "forwards",
        },
      );
    }
  };

  const playOutcome = (outcome: Last, wasHover: boolean) => {
    const letter = letterRef.current;
    if (!letter || reducedMotion()) return;
    if (outcome === "added") {
      letter.animate(
        [
          {
            transform: wasHover ? "translateY(36px) rotate(-6deg)" : "none",
            opacity: 1,
            offset: 0,
          },
          {
            transform: "translateY(80px) rotate(0deg)",
            opacity: 1,
            offset: 0.6,
          },
          { transform: "translateY(80px)", opacity: 0, offset: 0.62 },
          { transform: "none", opacity: 0, offset: 0.8 },
          { transform: "none", opacity: 1, offset: 1 },
        ],
        { duration: 900, easing: "ease-in-out", fill: "forwards" },
      );
    } else if (outcome === "turned-away") {
      letter.animate(
        [
          { transform: "none" },
          { transform: "translateX(-4px) rotate(-4deg)" },
          { transform: "translateX(4px) rotate(4deg)" },
          { transform: "translateX(-2px)" },
          { transform: "none" },
        ],
        { duration: 420, fill: "none" },
      );
    }
  };

  const take = () => {
    const input = inputRef.current;
    if (!input) return;
    const current = Array.from(input.files ?? []);
    if (handoff) {
      if (!current.length) return;
      setFiles(current);
      setMessages([]);
      playOutcome("added", hover);
      onFiles?.({ files: current, messages: [] });
      return;
    }
    const { kept, messages: msgs } = sift(current, {
      accept: input.accept,
      maxSize: parseSize(maxSize),
      multiple: input.multiple,
    });
    const keptFiles = kept.map((i) => current[i]);
    if (kept.length !== current.length) replaceInputFiles(keptFiles);
    const outcome: Last = kept.length
      ? "added"
      : msgs.length
        ? "turned-away"
        : "cleared";
    setFiles(keptFiles);
    setMessages(msgs);
    playOutcome(outcome, hover);
    onFiles?.({
      files: Array.from(inputRef.current?.files ?? []),
      messages: msgs,
    });
  };

  const remove = (i: number) => {
    const input = inputRef.current;
    if (!input) return;
    const current = Array.from(input.files ?? []);
    const gone = current[i];
    if (!gone) return;
    const next = current.filter((_, k) => k !== i);
    replaceInputFiles(next);
    setFiles(next);
    setMessages([STRINGS.removed(gone.name)]);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    onFiles?.({ files: next, messages: [] });
    requestAnimationFrame(() => {
      const buttons = listRef.current?.querySelectorAll("button");
      const target = buttons?.[Math.min(i, next.length - 1)] as
        HTMLButtonElement | undefined;
      (target ?? inputRef.current)?.focus();
    });
  };

  const onDragEnter = (e: React.DragEvent) => {
    if (hasFiles(e)) {
      depthRef.current++;
      setHoverState(true);
    }
  };
  const onDragLeave = () => {
    depthRef.current = Math.max(0, depthRef.current - 1);
    if (depthRef.current <= 0) {
      depthRef.current = 0;
      setHoverState(false);
    }
  };
  const onDragOver = (e: React.DragEvent) => {
    if (hasFiles(e)) e.preventDefault();
  };
  const onDrop = (e: React.DragEvent) => {
    depthRef.current = 0;
    setHoverState(false);
    const input = inputRef.current;
    if (!input || e.target === input || !e.dataTransfer?.files.length) return;
    e.preventDefault();
    input.files = e.dataTransfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };

  const onListClick = (e: React.MouseEvent<HTMLUListElement>) => {
    const target = e.target as HTMLElement;
    const button = target.closest(
      "button[data-index]",
    ) as HTMLButtonElement | null;
    if (button) remove(Number(button.dataset.index));
  };

  const note = [STRINGS.chosen(files.length), ...messages].join(" ");

  return (
    <div
      className={["sg-file-drop", className].filter(Boolean).join(" ")}
      data-enhanced=""
      data-skin="warm"
      data-hover={hover ? "" : undefined}
    >
      <div
        className="sg-file-drop-zone"
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
      >
        <svg
          className={["sg-file-drop-art sg-post", hover ? "sg-post-open" : ""]
            .filter(Boolean)
            .join(" ")}
          viewBox="0 0 120 140"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x="0" y="0" width="120" height="74" />
            </clipPath>
          </defs>
          <g className="sg-post-box">
            <path className="sg-post-base" d="M26,128h68v8h-68z" />
            <path className="sg-post-body" d="M34,58v70h52v-70" />
            <path
              className="sg-post-cap"
              d="M30,58c0-22 13-34 30-34s30,12 30,34z"
            />
            <path className="sg-post-band" d="M30,58h60v7h-60z" />
            <rect
              className="sg-post-slot"
              x="44"
              y="72"
              width="32"
              height="4.5"
              rx="1.5"
            />
            <path className="sg-post-shade" d="M74,66v62h12v-62z" />
            <path className="sg-post-plate" d="M47,92h26v18h-26z" />
            <path className="sg-post-rules" d="M51,98h18M51,104h12" />
          </g>
          <g clipPath={`url(#${clipId})`}>
            <g className="sg-post-letter" transform="translate(60 13)">
              <g className="sg-post-lift" ref={letterRef}>
                <rect
                  className="sg-post-paper"
                  x="-17"
                  y="-11"
                  width="34"
                  height="22"
                  rx="1.5"
                />
                <path className="sg-post-flap" d="M-17,-10L0,2L17,-10" />
                <rect
                  className="sg-post-stamp"
                  x="9"
                  y="-8"
                  width="6"
                  height="7"
                />
              </g>
            </g>
          </g>
        </svg>
        <label htmlFor={inputId}>
          {label} {hint ? <span>{hint}</span> : null}
        </label>
        <input
          ref={inputRef}
          type="file"
          id={inputId}
          name={name}
          accept={accept}
          multiple={multiple}
          required={required}
          onChange={take}
        />
        <span className="sg-file-drop-cue" aria-hidden="true">
          {STRINGS.cue(multiple)}
        </span>
      </div>
      {!handoff && (
        <>
          <ul className="sg-file-drop-list" ref={listRef} onClick={onListClick}>
            {files.map((f, i) => (
              <li
                className="sg-file-drop-file"
                key={`${f.name}-${f.size}-${i}`}
              >
                <span className="sg-file-drop-name">{f.name}</span>
                <span className="sg-file-drop-size">{formatSize(f.size)}</span>
                <button
                  type="button"
                  className="sg-file-drop-remove"
                  data-index={i}
                  aria-label={STRINGS.remove(f.name)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
          <p className="sg-file-drop-note" role="status">
            {note}
          </p>
        </>
      )}
    </div>
  );
}

export default FileDrop;
