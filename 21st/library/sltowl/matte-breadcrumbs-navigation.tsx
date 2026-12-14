"use client";

import { useEffect, useRef, useState } from "react";

const icons = {
  file: (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="M7 4h10l6 6v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm10 0v6h6" />
    </svg>
  ),
  folder: (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="M4.5 9a2 2 0 0 1 2-2h5l2.5 3h7.5a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2Z" />
    </svg>
  ),
  chevron: (
    <svg
      viewBox="0 0 28 28"
      xmlns="http://www.w3.org/2000/svg"
      focusable="false"
      aria-hidden="true"
    >
      <path d="m8 11 6 6 6-6" />
    </svg>
  ),
} as const;

function Glyph({ name }: { name: keyof typeof icons }) {
  return (
    <i className="menu-glyph" data-icon={name} aria-hidden="true">
      {icons[name]}
    </i>
  );
}

function DocumentRow({ name, sub }: { name: string; sub: string }) {
  return (
    <div className="document-row">
      <Glyph name="file" />
      <div>
        <strong>{name}</strong>
        <small>{sub}</small>
      </div>
    </div>
  );
}

const paths = ["Studio", "Projects", "Design"];

export default function MatteBreadcrumbsNavigation() {
  const [depth, setDepth] = useState(1);
  const bodyRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLOListElement>(null);
  const focusPending = useRef(false);
  const animationRef = useRef<Animation | null>(null);

  useEffect(() => {
    const node = bodyRef.current;
    animationRef.current?.cancel();
    const motion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (node && !motion) {
      const animation = node.animate(
        [
          { opacity: 0.5, transform: "translateY(4px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: 180, easing: "cubic-bezier(.22,.61,.36,1)" },
      );
      animationRef.current = animation;
      animation.onfinish = () => {
        if (animationRef.current === animation) animationRef.current = null;
      };
    }
    if (focusPending.current) {
      focusPending.current = false;
      const target =
        bodyRef.current?.querySelector<HTMLElement>("button") ||
        Array.from(
          trailRef.current?.querySelectorAll<HTMLElement>("button") ?? [],
        ).at(-1);
      target?.focus({ preventScroll: true });
    }
  }, [depth]);

  function goTo(i: number) {
    focusPending.current = true;
    setDepth(i);
  }

  function drill() {
    focusPending.current = true;
    setDepth((d) => Math.min(2, d + 1));
  }

  const note =
    depth === 2 ? "Two files in Design." : "Open a folder to explore.";

  return (
    <div className="nav-demo" data-navigation="breadcrumbs" data-ready="true">
      <div className="nav-surface trail-surface">
        <nav aria-label="Folder location">
          <ol className="folder-trail" ref={trailRef}>
            {paths.slice(0, depth + 1).map((name, i) => (
              <li key={name}>
                {i > 0 && <Glyph name="chevron" />}
                {i === depth ? (
                  <span aria-current="page">{name}</span>
                ) : (
                  <button type="button" data-depth={i} onClick={() => goTo(i)}>
                    {name}
                  </button>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="trail-body" ref={bodyRef}>
          {depth === 0 && (
            <button
              type="button"
              className="trail-folder"
              data-drill
              onClick={drill}
            >
              <Glyph name="folder" />
              <span>Projects</span>
              <Glyph name="chevron" />
            </button>
          )}
          {depth === 1 && (
            <>
              <button
                type="button"
                className="trail-folder"
                data-drill
                onClick={drill}
              >
                <Glyph name="folder" />
                <span>Design</span>
                <Glyph name="chevron" />
              </button>
              <DocumentRow name="Project brief" sub="Document" />
            </>
          )}
          {depth === 2 && (
            <>
              <DocumentRow name="Color palette" sub="Design document" />
              <DocumentRow name="Components" sub="Design document" />
            </>
          )}
        </div>
        <p className="trail-note" role="status">
          {note}
        </p>
      </div>
    </div>
  );
}
