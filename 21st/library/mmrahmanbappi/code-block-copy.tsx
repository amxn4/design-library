"use client";

import * as React from "react";

export interface CodeBlockCopyProps {
  /** Chat role controlling bubble alignment/style: "ai" (left) or "me" (right) */
  role?: "ai" | "me";
  /** Avatar content (icon/initials) */
  avatar?: React.ReactNode;
  /** Message text shown above the code block */
  message?: React.ReactNode;
  /** Language label shown in the code block header */
  language?: string;
  /** Code content rendered inside <pre><code>. Can include highlight <span>s (classes k/s/c/f). */
  code?: React.ReactNode;
  /** Start with "wrap long lines" enabled */
  defaultWrap?: boolean;
  className?: string;
}

const DefaultAvatar = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
  </svg>
);

const CopyIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15V5a2 2 0 012-2h10" />
  </svg>
);

const DefaultCode = () => (
  <>
    <span className="c">{"// Count the words in a piece of text"}</span>
    {"\n"}
    <span className="k">function</span> <span className="f">countWords</span>
    {"(text) {"}
    {"\n  "}
    <span className="k">const</span>
    {" words = text.trim().split("}
    <span className="s">{"/\\s+/"}</span>
    {").filter(Boolean);"}
    {"\n  "}
    <span className="k">return</span>
    {" words.length;"}
    {"\n}"}
    {"\n\n"}
    {"console."}
    <span className="f">log</span>
    {"("}
    <span className="f">countWords</span>
    {"("}
    <span className="s">
      {'"The quick brown fox jumps over the lazy dog and keeps running"'}
    </span>
    {")); "}
    <span className="c">{"// 12"}</span>
  </>
);

function copyText(text: string) {
  function fallback() {
    const t = document.createElement("textarea");
    t.value = text;
    t.setAttribute("readonly", "");
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    try {
      document.execCommand("copy");
    } catch (e) {
      /* no-op */
    }
    document.body.removeChild(t);
  }
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(fallback);
  }
  return Promise.resolve(fallback());
}

export default function CodeBlockCopy({
  role = "ai",
  avatar,
  message = "Here is a small function that counts words in a text:",
  language = "javascript",
  code,
  defaultWrap = false,
  className,
}: CodeBlockCopyProps) {
  const codeRef = React.useRef<HTMLPreElement>(null);
  const [wrap, setWrap] = React.useState(defaultWrap);
  const [copyLabel, setCopyLabel] = React.useState("Copy");
  const copyTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCopy = () => {
    const text = codeRef.current?.innerText ?? "";
    copyText(text).then(() => {
      setCopyLabel("Copied");
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
      copyTimeout.current = setTimeout(() => setCopyLabel("Copy"), 1500);
    });
  };

  React.useEffect(() => {
    return () => {
      if (copyTimeout.current) clearTimeout(copyTimeout.current);
    };
  }, []);

  return (
    <div className={`wrap${className ? ` ${className}` : ""}`}>
      <div className={role}>
        <div className="av" aria-hidden="true">
          {avatar ?? <DefaultAvatar />}
        </div>
        <div className="col" style={{ flex: 1 }}>
          <div className="bubble">
            {message}
            <div className={`cb${wrap ? " wrapl" : ""}`}>
              <div className="cbh">
                <span className="lang">{language}</span>
                <div className="tb">
                  <button
                    type="button"
                    aria-pressed={wrap}
                    onClick={() => setWrap((w) => !w)}
                  >
                    <span>Wrap</span>
                  </button>
                  <button type="button" onClick={handleCopy} aria-live="polite">
                    <CopyIcon />
                    <span>{copyLabel}</span>
                  </button>
                </div>
              </div>
              <pre ref={codeRef}>
                <code>{code ?? <DefaultCode />}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
