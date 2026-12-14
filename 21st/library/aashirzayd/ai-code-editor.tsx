"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/* ──────────────────────────────────────────────────────────────────────────
   AI Code Editor — an agent-first IDE in one component.

   Real editing with syntax highlighting, Tab autocomplete (ghost text),
   ⌘K inline edits, an agent panel that reads files, streams edits into the
   editor as live diffs you accept or reject, and runs commands in the
   terminal. Explorer, search, source control, command palette (⌘P / ⇧⌘P),
   minimap and status bar included.
   ────────────────────────────────────────────────────────────────────────── */

export type CodeFiles = { [path: string]: string };

export type AICodeEditorProps = {
  files?: CodeFiles;
  defaultFile?: string;
  project?: string;
  mode?: "system" | "light" | "dark";
  className?: string;
  style?: React.CSSProperties;
};

/* ── sample project ─────────────────────────────────────────────────────── */

const PAGE = `"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/button";
import { fetchUsers, type User } from "@/lib/api";

export ${"default"} function Home() {
  const [users, setUsers] = useState([] as User[]);
  const [count, setCount] = useState(0);

  useEffect(() => {
    fetchUsers().then(setUsers);
  }, []);

  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-semibold">Team</h1>
      <ul className="mt-6 space-y-2">
        {users.map((user) => (
          <li key={user.id}>{user.name}</li>
        ))}
      </ul>
      <Button onClick={() => setCount(count + 1)}>
        Clicked {count} times
      </Button>
    </main>
  );
}
`;

const BUTTON = `import * as React from "react";
import { cn } from "@/lib/utils";

type ButtonProps = {
  variant?: "primary" | "ghost";
  onClick?: () => void;
  children: React.ReactNode;
};

const styles = {
  primary: "bg-black text-white hover:bg-neutral-800",
  ghost: "bg-transparent hover:bg-neutral-100",
};

export function Button({ variant = "primary", onClick, children }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn("rounded-lg px-4 py-2 text-sm font-medium", styles[variant])}
    >
      {children}
    </button>
  );
}
`;

const API = `export type User = {
  id: string;
  name: string;
  role: "admin" | "member";
};

export async function fetchUsers() {
  const res = await fetch("/api/users");
  return (await res.json()) as User[];
}
`;

const UTILS = `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
`;

const PKG = `{
  "name": "acme-web",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "test": "vitest run",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "clsx": "^2.1.1",
    "react": "^19.0.0",
    "tailwind-merge": "^2.5.4"
  }
}
`;

const README = `# acme-web

The Acme team directory.

## Getting started

- Install with \`npm install\`
- Run \`npm run dev\` and open localhost:3000
- Press ⌘K in any file to edit with AI
`;

export const SAMPLE_FILES: CodeFiles = {
  "src/app/page.tsx": PAGE,
  "src/components/button.tsx": BUTTON,
  "src/lib/api.ts": API,
  "src/lib/utils.ts": UTILS,
  "package.json": PKG,
  "README.md": README,
};

/* ── agent edits ────────────────────────────────────────────────────────── */

const BUTTON_LOADING = (src: string) =>
  src
    .replace(`  variant?: "primary" | "ghost";\n`, `  variant?: "primary" | "ghost";\n  loading?: boolean;\n`)
    .replace(
      `export function Button({ variant = "primary", onClick, children }: ButtonProps) {`,
      `export function Button({ variant = "primary", loading = false, onClick, children }: ButtonProps) {`,
    )
    .replace(
      `      onClick={onClick}\n      className={cn("rounded-lg px-4 py-2 text-sm font-medium", styles[variant])}\n    >\n      {children}`,
      `      onClick={onClick}\n      disabled={loading}\n      aria-busy={loading}\n      className={cn(\n        "inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium",\n        "disabled:cursor-not-allowed disabled:opacity-60",\n        styles[variant],\n      )}\n    >\n      {loading && <Spinner />}\n      {children}`,
    )
    .concat(`\nfunction Spinner() {\n  return (\n    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />\n  );\n}\n`);

const PAGE_LOADING = (src: string) =>
  src.replace(`<Button onClick={() => setCount(count + 1)}>`, `<Button loading={users.length === 0} onClick={() => setCount(count + 1)}>`);

const API_RETRY = (src: string) =>
  src.replace(
    `export async function fetchUsers() {\n  const res = await fetch("/api/users");\n  return (await res.json()) as User[];\n}\n`,
    `export async function fetchUsers(retries = 3) {\n  for (let attempt = 1; attempt <= retries; attempt++) {\n    try {\n      const res = await fetch("/api/users");\n      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n      return (await res.json()) as User[];\n    } catch (err) {\n      if (attempt === retries) throw err;\n      await sleep(2 ** attempt * 100);\n    }\n  }\n  return [];\n}\n\nconst sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));\n`,
  );

const API_TEST = `import { describe, expect, it, vi } from "vitest";
import { fetchUsers } from "./api";

describe("fetchUsers", () => {
  it("returns the users from the API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [{ id: "1", name: "Ada", role: "admin" }],
    }));
    const users = await fetchUsers();
    expect(users).toHaveLength(1);
    expect(users[0].name).toBe("Ada");
  });

  it("throws after the last retry", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    await expect(fetchUsers(1)).rejects.toThrow("HTTP 500");
  });
});
`;

type Step =
  | { k: "think"; ms: number }
  | { k: "tool"; icon: "read" | "search" | "list"; label: string; detail: string }
  | { k: "text"; text: string }
  | { k: "edit"; path: string; make: (src: string) => string }
  | { k: "cmd"; cmd: string; out: string[] };

function plan(prompt: string, active: string, files: CodeFiles, ask: boolean): Step[] {
  const p = prompt.toLowerCase();
  const base = active.split("/").pop() || active;
  const question = ask || /^(what|how|why|explain|where|does|is|can)\b/.test(p) || p.trim().endsWith("?");
  if (question) {
    const src = files[active] || "";
    const exps = Array.from(src.matchAll(/export (?:default )?(?:async )?(?:function|const|type) (\w+)/g)).map((m) => "`" + m[1] + "`");
    const imps = Array.from(src.matchAll(/from "([^"]+)"/g)).map((m) => "`" + m[1] + "`");
    return [
      { k: "think", ms: 900 },
      { k: "tool", icon: "read", label: "Read", detail: base },
      {
        k: "text",
        text:
          `\`${base}\` is ${src.split("\n").length} lines. ` +
          (exps.length ? `It exports ${exps.join(", ")}. ` : "") +
          (imps.length ? `It depends on ${imps.slice(0, 3).join(", ")}.` : "") +
          `\n\nThe main flow: data comes in through \`fetchUsers\`, is held in component state, and the UI re-renders from it. Ask me to change something and I'll edit it directly.`,
      },
    ];
  }
  if (/test|spec|vitest|coverage/.test(p))
    return [
      { k: "think", ms: 1100 },
      { k: "tool", icon: "read", label: "Read", detail: "api.ts" },
      { k: "tool", icon: "list", label: "Listed", detail: "src/lib" },
      { k: "text", text: "I'll add a Vitest suite for `fetchUsers` covering the happy path and the failure case." },
      { k: "edit", path: "src/lib/api.test.ts", make: () => API_TEST },
      { k: "cmd", cmd: "npx vitest run", out: [" RUN  v2.1.4 ~/acme-web", "", " ✓ src/lib/api.test.ts (2 tests) 14ms", "", " Test Files  1 passed (1)", "      Tests  2 passed (2)", "   Duration  412ms"] },
      { k: "text", text: "Both tests pass. The suite stubs `fetch`, so it runs offline in ~400ms." },
    ];
  if (/retry|error|fail|resilien|robust|fetch|api/.test(p))
    return [
      { k: "think", ms: 1000 },
      { k: "tool", icon: "search", label: "Searched", detail: "fetchUsers(  ·  2 results" },
      { k: "tool", icon: "read", label: "Read", detail: "api.ts" },
      { k: "text", text: "`fetchUsers` ignores failed responses. I'll retry up to 3 times with exponential backoff and throw on non-2xx." },
      { k: "edit", path: "src/lib/api.ts", make: API_RETRY },
      { k: "cmd", cmd: "npm run typecheck", out: ["> acme-web@0.1.0 typecheck", "> tsc --noEmit", "", "✓ No type errors"] },
      { k: "text", text: "Done. Callers don't change — `fetchUsers()` still works, and `fetchUsers(5)` raises the retry budget." },
    ];
  if (/load|spinner|pending|busy|button|disable/.test(p))
    return [
      { k: "think", ms: 1200 },
      { k: "tool", icon: "search", label: "Searched", detail: "<Button  ·  1 result" },
      { k: "tool", icon: "read", label: "Read", detail: "button.tsx" },
      { k: "text", text: "I'll add a `loading` prop to `Button` that disables it, sets `aria-busy`, and shows an inline spinner — then use it on the home page." },
      { k: "edit", path: "src/components/button.tsx", make: BUTTON_LOADING },
      { k: "edit", path: "src/app/page.tsx", make: PAGE_LOADING },
      { k: "cmd", cmd: "npm run typecheck", out: ["> acme-web@0.1.0 typecheck", "> tsc --noEmit", "", "✓ No type errors"] },
      { k: "text", text: "Done. `Button` now takes `loading`; on the home page it spins until the users arrive." },
    ];
  const sentence = prompt.trim().replace(/^\w/, (c) => c.toUpperCase()).replace(/[.!]*$/, ".");
  return [
    { k: "think", ms: 900 },
    { k: "tool", icon: "read", label: "Read", detail: base },
    { k: "text", text: `I'll apply that to \`${base}\`.` },
    {
      k: "edit",
      path: active,
      make: (src) => {
        const lines = src.split("\n");
        const i = lines.findIndex((l) => /^export /.test(l));
        if (i < 0) return `// ${sentence}\n` + src;
        lines.splice(i, 0, "/**", ` * ${sentence}`, " */");
        return lines.join("\n");
      },
    },
    { k: "text", text: "Applied — review the diff and accept it when you're happy." },
  ];
}

/* ── syntax highlighting ────────────────────────────────────────────────── */

type Tok = { t: string; c: string };
const KW = new Set(
  "import export from default function return const let var if else for while await async type interface new throw try catch finally of in as typeof extends class true false null undefined this void".split(" "),
);
const RE_TS = /(\/\/.*$)|(\/\*.*?(?:\*\/|$))|("(?:[^"\\]|\\.)*"?|'(?:[^'\\]|\\.)*'?|`(?:[^`\\]|\\.)*`?)|(<\/?[A-Za-z][\w.]*|\/?>)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|([^\sA-Za-z_$\d])/g;

function langOf(path: string) {
  if (/\.(tsx?|jsx?|mjs)$/.test(path)) return "ts";
  if (/\.json$/.test(path)) return "json";
  if (/\.md$/.test(path)) return "md";
  return "txt";
}

function tokenize(lines: string[], lang: string): Tok[][] {
  let block = false;
  return lines.map((line) => {
    if (lang === "md") {
      if (/^#{1,6}\s/.test(line)) return [{ t: line, c: "h" }];
      const out: Tok[] = [];
      line.split(/(`[^`]*`)/).forEach((s) => s && out.push({ t: s, c: s.startsWith("`") ? "s" : /^\s*[-*]\s/.test(s) ? "" : "" }));
      if (/^\s*[-*]\s/.test(line) && out[0]) {
        const m = out[0].t.match(/^(\s*[-*]\s)/);
        if (m) out.splice(0, 1, { t: m[1], c: "p" }, { t: out[0].t.slice(m[1].length), c: "" });
      }
      return out;
    }
    if (lang === "json") {
      const out: Tok[] = [];
      const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(\b\d+\b|true|false|null)|(\s+)|(.)/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(line))) {
        if (m[1]) out.push({ t: m[1], c: m[2] ? "a" : "s" }), m[2] && out.push({ t: m[2], c: "p" });
        else if (m[3]) out.push({ t: m[3], c: "n" });
        else out.push({ t: m[0], c: m[5] ? "p" : "" });
      }
      return out;
    }
    if (lang !== "ts") return [{ t: line, c: "" }];
    const out: Tok[] = [];
    let rest = line;
    if (block) {
      const e = line.indexOf("*/");
      if (e < 0) return [{ t: line, c: "c" }];
      out.push({ t: line.slice(0, e + 2), c: "c" });
      rest = line.slice(e + 2);
      block = false;
    }
    RE_TS.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = RE_TS.exec(rest))) {
      const s = m[0];
      if (!s) {
        RE_TS.lastIndex++;
        continue;
      }
      const after = rest.slice(m.index + s.length);
      const before = rest.slice(0, m.index);
      if (m[1]) out.push({ t: s, c: "c" });
      else if (m[2]) {
        out.push({ t: s, c: "c" });
        if (!s.endsWith("*/") || s.length < 4) block = true;
      } else if (m[3]) out.push({ t: s, c: "s" });
      else if (m[4]) {
        const lt = s.match(/^(<\/?)(.*)$/);
        if (lt) out.push({ t: lt[1], c: "p" }, { t: lt[2], c: /^[A-Z]/.test(lt[2]) ? "y" : "g" });
        else out.push({ t: s, c: "p" });
      } else if (m[5]) out.push({ t: s, c: "n" });
      else if (m[6]) {
        let c = "";
        if (KW.has(s)) c = "k";
        else if (/^\s*\(/.test(after) && !/\.\s*$/.test(before)) c = "f";
        else if (/^\s*\(/.test(after)) c = "f";
        else if (/^=["{]/.test(after) && /\s$/.test(before)) c = "a";
        else if (/^[A-Z]/.test(s)) c = "y";
        else if (/\.$/.test(before)) c = "o";
        out.push({ t: s, c });
      } else if (m[8]) out.push({ t: s, c: "p" });
      else out.push({ t: s, c: "" });
    }
    return out;
  });
}

/* ── line diff ──────────────────────────────────────────────────────────── */

type Op = { k: "eq" | "del" | "add"; a: number; b: number };
function diffLines(a: string[], b: string[]): Op[] {
  const n = a.length, m = b.length;
  const dp: number[][] = [];
  for (let i = 0; i <= n; i++) dp.push(new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const ops: Op[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) ops.push({ k: "eq", a: i++, b: j++ });
    else if (dp[i + 1][j] >= dp[i][j + 1]) ops.push({ k: "del", a: i++, b: j });
    else ops.push({ k: "add", a: i, b: j++ });
  }
  while (i < n) ops.push({ k: "del", a: i++, b: j });
  while (j < m) ops.push({ k: "add", a: i, b: j++ });
  return ops;
}

type Diff = {
  id: number;
  before: string;
  after: string;
  ops: Op[];
  adds: number;
  dels: number;
  shown: number;
  streaming: boolean;
  isNew: boolean;
};

/* ── autocomplete ───────────────────────────────────────────────────────── */

function suggest(lines: string[], line: number, col: number): string {
  const cur = lines[line] || "";
  if (col !== cur.length) return "";
  const pre = cur;
  const ind = (pre.match(/^\s*/) || [""])[0];
  let m: RegExpMatchArray | null;
  if ((m = pre.match(/const \[(\w+), set$/))) return m[1][0].toUpperCase() + m[1].slice(1) + "] = useState(" + (/s$/.test(m[1]) ? "[]" : /^is|^has|open/.test(m[1]) ? "false" : "0") + ");";
  if (/useEffect\($/.test(pre)) return `() => {\n${ind}  \n${ind}}, []);`;
  if (/console\.$/.test(pre)) return `log("${(lines.slice(0, line).reverse().find((l) => /const|function/.test(l)) || "").match(/(?:const|function)\s+\[?(\w+)/)?.[1] || "here"}");`;
  if (/import \{ $/.test(pre)) return `useState } from "react";`;
  if (/className="$/.test(pre)) return `flex items-center gap-2"`;
  if (/\.map\($/.test(pre)) return `(item) => (\n${ind}  <li key={item.id}>{item.name}</li>\n${ind}))}`;
  if (/fetch\($/.test(pre)) return `"/api/users");`;
  if (/export (default )?function $/.test(pre)) return `Component() {\n${ind}  return null;\n${ind}}`;
  if (/^\s*$/.test(pre) && line > 0) {
    const prev = lines[line - 1] || "";
    const cm = prev.match(/^\s*\/\/\s*(.+)$/);
    if (cm) {
      const what = cm[1].toLowerCase();
      if (/fetch|load|get/.test(what))
        return `async function fetchTeam() {\n${ind}  const res = await fetch("/api/team");\n${ind}  if (!res.ok) throw new Error("Failed to load team");\n${ind}  return res.json();\n${ind}}`;
      if (/sort/.test(what)) return `const sorted = [...users].sort((a, b) => a.name.localeCompare(b.name));`;
      if (/format|date/.test(what)) return `const formatDate = (d: Date) =>\n${ind}  d.toLocaleDateString("en-US", { month: "short", day: "numeric" });`;
      return `function ${what.replace(/[^a-z ]/g, "").trim().split(/\s+/).slice(0, 3).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join("") || "helper"}() {\n${ind}  // TODO\n${ind}}`;
    }
  }
  if (/return \($/.test(pre)) return `\n${ind}  <div>\n${ind}    \n${ind}  </div>\n${ind});`;
  return "";
}

/* ══════════════════════════════════════════════════════════════════════════
   Root
   ══════════════════════════════════════════════════════════════════════════ */

type Msg =
  | { id: number; role: "user"; text: string; ctx: string }
  | { id: number; role: "agent"; items: Item[]; done: boolean };
type Item =
  | { t: "think"; ms: number; live: boolean }
  | { t: "tool"; icon: string; label: string; detail: string }
  | { t: "text"; text: string; live: boolean }
  | { t: "edit"; path: string; diffId: number }
  | { t: "cmd"; cmd: string; live: boolean };

type TermLine = { k: "cmd" | "out" | "ok" | "err" | "dim"; t: string };

function useScope() {
  return "ide" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
let DIFF_ID = 1;

export function AICodeEditor({
  files: initial = SAMPLE_FILES,
  defaultFile = "src/components/button.tsx",
  project = "acme-web",
  mode = "system",
  className,
  style,
}: AICodeEditorProps) {
  const sc = useScope();
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const chatInRef = React.useRef(null as HTMLTextAreaElement | null);
  const alive = React.useRef(true);
  const runId = React.useRef(0);

  const [W, setW] = React.useState(0);
  const [pageDark, setPageDark] = React.useState(true);
  const [themeOverride, setThemeOverride] = React.useState(mode);
  const dark = themeOverride === "dark" || (themeOverride === "system" && pageDark);

  const [files, setFiles] = React.useState(initial);
  const [saved, setSaved] = React.useState(initial);
  const [base, setBase] = React.useState(initial);
  const filesRef = React.useRef(files);
  filesRef.current = files;

  const [tabs, setTabs] = React.useState([defaultFile, "src/app/page.tsx"].filter((p, i, a) => initial[p] !== undefined && a.indexOf(p) === i));
  const [active, setActive] = React.useState(initial[defaultFile] !== undefined ? defaultFile : Object.keys(initial)[0]);
  const [open, setOpen] = React.useState({ src: true, "src/app": true, "src/components": true, "src/lib": true } as { [k: string]: boolean });
  const [side, setSide] = React.useState("files" as "files" | "search" | "git");
  const [showSide, setShowSide] = React.useState(true);
  const [showTerm, setShowTerm] = React.useState(true);
  const [showAgent, setShowAgent] = React.useState(true);
  const [mView, setMView] = React.useState("code" as "files" | "code" | "agent");

  const [diffs, setDiffs] = React.useState({} as { [path: string]: Diff });
  const diffsRef = React.useRef(diffs);
  diffsRef.current = diffs;
  const [resolved, setResolved] = React.useState({} as { [id: number]: "accepted" | "rejected" });

  const [term, setTerm] = React.useState([
    { k: "cmd", t: "npm run dev" },
    { k: "dim", t: "> acme-web@0.1.0 dev" },
    { k: "out", t: "  ready  started server on http://localhost:3000" },
    { k: "ok", t: "  ✓ compiled / in 412ms" },
  ] as TermLine[]);
  const [termIn, setTermIn] = React.useState("");
  const termEnd = React.useRef(null as HTMLDivElement | null);

  const [msgs, setMsgs] = React.useState([] as Msg[]);
  const [chatIn, setChatIn] = React.useState("");
  const [running, setRunning] = React.useState(false);
  const [agentMode, setAgentMode] = React.useState("Agent" as "Agent" | "Ask");
  const [model, setModel] = React.useState("auto");
  const [menuOpen, setMenuOpen] = React.useState("" as "" | "mode" | "model");
  const chatEnd = React.useRef(null as HTMLDivElement | null);

  const [cursor, setCursor] = React.useState({ line: 1, col: 1 });
  const [gotoReq, setGotoReq] = React.useState(null as null | { path: string; line: number; n: number });
  const [palette, setPalette] = React.useState(null as null | { q: string; i: number });
  const [search, setSearch] = React.useState("");
  const [commitMsg, setCommitMsg] = React.useState("");
  const [committed, setCommitted] = React.useState("");

  React.useEffect(() => {
    alive.current = true;
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.round(el.getBoundingClientRect().width)));
    ro.observe(el);
    const check = () => setPageDark(!!el.parentElement?.closest(".dark"));
    check();
    const mo = new MutationObserver(check);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      alive.current = false;
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  React.useEffect(() => {
    termEnd.current?.scrollIntoView({ block: "nearest" });
  }, [term]);
  React.useEffect(() => {
    chatEnd.current?.scrollIntoView({ block: "end" });
  }, [msgs]);

  const mobile = W > 0 && W < 720;
  const narrow = W > 0 && W < 1080;
  React.useEffect(() => {
    if (narrow) setShowSide(false);
  }, [narrow]);
  React.useEffect(() => {
    if (mobile) setShowTerm(false);
  }, [mobile]);

  /* ── file ops ── */
  const openFile = React.useCallback((p: string, line?: number) => {
    setTabs((t) => (t.includes(p) ? t : [...t, p]));
    setActive(p);
    setMView("code");
    if (line) setGotoReq({ path: p, line, n: Date.now() });
  }, []);

  const closeTab = (p: string) => {
    setTabs((t) => {
      const i = t.indexOf(p);
      const nt = t.filter((x) => x !== p);
      if (p === active) setActive(nt[Math.min(i, nt.length - 1)] || "");
      return nt;
    });
  };

  const setFile = (p: string, v: string) => setFiles((f) => ({ ...f, [p]: v }));
  const save = (p: string) => setSaved((s) => ({ ...s, [p]: filesRef.current[p] }));

  /* ── diffs ── */
  const startDiff = React.useCallback(async (path: string, after: string) => {
    const exists = filesRef.current[path] !== undefined;
    const before = exists ? filesRef.current[path] : "";
    const a = before ? before.split("\n") : [];
    const b = after.split("\n");
    const ops = diffLines(a, b);
    const adds = ops.filter((o) => o.k === "add").length;
    const dels = ops.filter((o) => o.k === "del").length;
    const id = DIFF_ID++;
    if (!exists) {
      setFiles((f) => ({ ...f, [path]: "" }));
      setSaved((f) => ({ ...f, [path]: "" }));
      const dirs = path.split("/").slice(0, -1);
      setOpen((o) => {
        const n = { ...o };
        dirs.forEach((_, i) => (n[dirs.slice(0, i + 1).join("/")] = true));
        return n;
      });
    }
    setDiffs((d) => ({ ...d, [path]: { id, before, after, ops, adds, dels, shown: 0, streaming: true, isNew: !exists } }));
    setTabs((t) => (t.includes(path) ? t : [...t, path]));
    setActive(path);
    const step = Math.max(1, Math.ceil(adds / 40));
    for (let s = 0; s <= adds; s += step) {
      if (!alive.current) return id;
      setDiffs((d) => (d[path] && d[path].id === id ? { ...d, [path]: { ...d[path], shown: Math.min(adds, s) } } : d));
      await sleep(38);
    }
    setDiffs((d) => (d[path] && d[path].id === id ? { ...d, [path]: { ...d[path], shown: adds, streaming: false } } : d));
    return id;
  }, []);

  const accept = React.useCallback((path: string) => {
    const d = diffsRef.current[path];
    if (!d || d.streaming) return;
    setFiles((f) => ({ ...f, [path]: d.after }));
    setSaved((f) => ({ ...f, [path]: d.after }));
    setResolved((r) => ({ ...r, [d.id]: "accepted" }));
    setDiffs((x) => {
      const n = { ...x };
      delete n[path];
      return n;
    });
  }, []);

  const reject = React.useCallback((path: string) => {
    const d = diffsRef.current[path];
    if (!d || d.streaming) return;
    setResolved((r) => ({ ...r, [d.id]: "rejected" }));
    setDiffs((x) => {
      const n = { ...x };
      delete n[path];
      return n;
    });
    if (d.isNew) {
      setFiles((f) => {
        const n = { ...f };
        delete n[path];
        return n;
      });
      setTabs((t) => t.filter((x) => x !== path));
      setActive((a) => (a === path ? "src/lib/api.ts" : a));
    }
  }, []);

  const pending = Object.keys(diffs);
  const acceptAll = () => pending.forEach(accept);
  const rejectAll = () => pending.forEach(reject);

  /* ── terminal ── */
  const runTerm = (cmd: string) => {
    const c = cmd.trim();
    const out: TermLine[] = [{ k: "cmd", t: c }];
    const [h, ...args] = c.split(/\s+/);
    const f = filesRef.current;
    if (!c) {
    } else if (h === "clear") {
      setTerm([]);
      return;
    } else if (h === "help") out.push({ k: "out", t: "ls · cat <file> · git status · npm run <dev|test|typecheck> · clear" });
    else if (h === "ls") out.push({ k: "out", t: Object.keys(f).map((p) => p.split("/")[0]).filter((x, i, a) => a.indexOf(x) === i).join("   ") });
    else if (h === "cat") {
      const p = Object.keys(f).find((k) => k === args[0] || k.endsWith("/" + args[0]));
      if (p) f[p].split("\n").slice(0, 30).forEach((l) => out.push({ k: "out", t: l }));
      else out.push({ k: "err", t: `cat: ${args[0] || ""}: No such file` });
    } else if (h === "git" && args[0] === "status") {
      const ch = Object.keys(f).filter((p) => f[p] !== base[p]);
      out.push({ k: "out", t: "On branch main" });
      if (!ch.length) out.push({ k: "out", t: "nothing to commit, working tree clean" });
      ch.forEach((p) => out.push({ k: base[p] === undefined ? "ok" : "err", t: `  ${base[p] === undefined ? "new file:" : "modified:"}   ${p}` }));
    } else if (h === "npm" || h === "npx" || h === "pnpm") {
      if (/test|vitest/.test(c)) out.push({ k: "ok", t: ` ✓ ${f["src/lib/api.test.ts"] ? "2 passed" : "no test files found"}` });
      else if (/typecheck|tsc/.test(c)) out.push({ k: "ok", t: "✓ No type errors" });
      else if (/build/.test(c)) out.push({ k: "ok", t: "✓ Compiled successfully in 3.1s" });
      else out.push({ k: "out", t: "  ready  started server on http://localhost:3000" });
    } else if (h === "echo") out.push({ k: "out", t: args.join(" ") });
    else out.push({ k: "err", t: `command not found: ${h}` });
    setTerm((t) => [...t, ...out]);
  };

  /* ── agent ── */
  const stop = () => {
    runId.current++;
    setRunning(false);
    setMsgs((m) => m.map((x) => (x.role === "agent" ? { ...x, done: true, items: x.items.map((it) => ("live" in it ? { ...it, live: false } : it)) } : x)));
  };

  const send = async (raw?: string) => {
    const text = (raw ?? chatIn).trim();
    if (!text || running) return;
    setChatIn("");
    setShowAgent(true);
    setTimeout(() => chatInRef.current?.focus({ preventScroll: true }), 0);
    const my = ++runId.current;
    const ok = () => alive.current && runId.current === my;
    setRunning(true);
    const uid = Date.now();
    const aid = uid + 1;
    setMsgs((m) => [...m, { id: uid, role: "user", text, ctx: active }, { id: aid, role: "agent", items: [], done: false }]);
    const push = (it: Item) =>
      setMsgs((m) => m.map((x) => (x.id === aid && x.role === "agent" ? { ...x, items: [...x.items, it] } : x)));
    const patchLast = (p: { [k: string]: any }) =>
      setMsgs((m) =>
        m.map((x) => (x.id === aid && x.role === "agent" ? { ...x, items: x.items.map((it, i) => (i === x.items.length - 1 ? ({ ...it, ...p } as Item) : it)) } : x)),
      );
    const steps = plan(text, active, filesRef.current, agentMode === "Ask");
    for (const s of steps) {
      if (!ok()) return;
      if (s.k === "think") {
        push({ t: "think", ms: s.ms, live: true });
        await sleep(s.ms);
        patchLast({ live: false });
      } else if (s.k === "tool") {
        push({ t: "tool", icon: s.icon, label: s.label, detail: s.detail });
        await sleep(420);
      } else if (s.k === "text") {
        push({ t: "text", text: "", live: true });
        const words = s.text.split(/(\s+)/);
        for (let i = 0; i <= words.length; i += 3) {
          if (!ok()) return;
          patchLast({ text: words.slice(0, i).join("") });
          await sleep(28);
        }
        patchLast({ text: s.text, live: false });
        await sleep(160);
      } else if (s.k === "edit") {
        const src = filesRef.current[s.path] ?? "";
        let after = s.make(src);
        if (after === src) after = src + `\n// ${text}\n`;
        const id = DIFF_ID;
        push({ t: "edit", path: s.path, diffId: id });
        await startDiff(s.path, after);
        await sleep(200);
      } else if (s.k === "cmd") {
        push({ t: "cmd", cmd: s.cmd, live: true });
        setShowTerm(true);
        setTerm((t) => [...t, { k: "cmd", t: s.cmd }]);
        for (const l of s.out) {
          if (!ok()) return;
          await sleep(170);
          setTerm((t) => [...t, { k: l.startsWith(" ✓") || l.startsWith("✓") ? "ok" : l.startsWith(">") || l.startsWith(" RUN") ? "dim" : "out", t: l }]);
        }
        patchLast({ live: false });
        await sleep(200);
      }
    }
    if (!ok()) return;
    setMsgs((m) => m.map((x) => (x.id === aid && x.role === "agent" ? { ...x, done: true } : x)));
    setRunning(false);
  };

  /* ── inline (⌘K) edit ── */
  const inlineEdit = (path: string, from: number, to: number, instr: string) => {
    const src = filesRef.current[path];
    const lines = src.split("\n");
    const ind = (lines[from].match(/^\s*/) || [""])[0];
    const q = instr.toLowerCase();
    const seg = lines.slice(from, to + 1);
    let out = seg.slice();
    let m: RegExpMatchArray | null;
    if ((m = q.match(/rename (\w+) to (\w+)/))) {
      const re = new RegExp("\\b" + m[1] + "\\b", "g");
      const r = m[2];
      out = seg.map((l) => l.replace(re, r));
    } else if (/log|debug|print/.test(q)) {
      const v = (seg.join(" ").match(/(?:const|let)\s+\[?(\w+)/) || [])[1] || "value";
      out = [...seg, `${ind}console.log("${v}", ${v});`];
    } else if (/async/.test(q)) out = seg.map((l) => l.replace(/\bfunction\b/, "async function"));
    else if (/arrow/.test(q)) {
      out = seg.map((l) => l.replace(/(export )?function (\w+)\(([^)]*)\)\s*\{/, (_s, e, n, a) => `${e || ""}const ${n} = (${a}) => {`));
    } else if (/memo/.test(q)) {
      out = seg.map((l) => l.replace(/=\s*(.+);$/, "= React.useMemo(() => $1, []);"));
    } else {
      const s = instr.trim().replace(/^\w/, (c) => c.toUpperCase()).replace(/[.!]*$/, ".");
      out = [`${ind}/**`, `${ind} * ${s}`, `${ind} */`, ...seg];
    }
    const next = [...lines.slice(0, from), ...out, ...lines.slice(to + 1)].join("\n");
    startDiff(path, next === src ? [...lines.slice(0, from), `${ind}// ${instr}`, ...lines.slice(from)].join("\n") : next);
  };

  /* ── keyboard ── */
  const onKey = (e: React.KeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey;
    if (!mod) {
      if (e.key === "Escape") {
        setPalette(null);
        setMenuOpen("");
      }
      return;
    }
    const k = e.key.toLowerCase();
    if (k === "p") {
      e.preventDefault();
      setPalette({ q: e.shiftKey ? ">" : "", i: 0 });
    } else if (k === "b") {
      e.preventDefault();
      setShowSide((s) => !s);
    } else if (k === "j") {
      e.preventDefault();
      setShowTerm((s) => !s);
    } else if (k === "l" || k === "i") {
      e.preventDefault();
      setShowAgent(true);
      setMView("agent");
      setTimeout(() => chatInRef.current?.focus(), 30);
    } else if (k === "s") {
      e.preventDefault();
      save(active);
    } else if (k === "enter" && pending.length) {
      e.preventDefault();
      acceptAll();
    } else if (k === "backspace" && diffs[active]) {
      e.preventDefault();
      reject(active);
    }
  };

  /* ── palette ── */
  const commands = [
    { id: "side", l: "View: Toggle Sidebar", k: "⌘B", f: () => setShowSide((s) => !s) },
    { id: "term", l: "View: Toggle Terminal", k: "⌘J", f: () => setShowTerm((s) => !s) },
    { id: "agent", l: "View: Toggle Agent Panel", k: "⌘L", f: () => setShowAgent((s) => !s) },
    { id: "new", l: "Agent: New Chat", k: "", f: () => setMsgs([]) },
    { id: "theme", l: dark ? "Preferences: Light Theme" : "Preferences: Dark Theme", k: "", f: () => setThemeOverride(dark ? "light" : "dark") },
    { id: "save", l: "File: Save", k: "⌘S", f: () => save(active) },
    { id: "close", l: "View: Close Editor", k: "", f: () => closeTab(active) },
    { id: "acc", l: "Agent: Accept All Changes", k: "⌘⏎", f: acceptAll },
    { id: "rej", l: "Agent: Reject All Changes", k: "", f: rejectAll },
    { id: "git", l: "Source Control: Open", k: "", f: () => { setShowSide(true); setSide("git"); } },
  ];
  const fuzzy = (q: string, s: string) => {
    q = q.toLowerCase();
    s = s.toLowerCase();
    let j = 0;
    for (let i = 0; i < s.length && j < q.length; i++) if (s[i] === q[j]) j++;
    return j === q.length;
  };
  const palItems = palette
    ? palette.q.startsWith(">")
      ? commands.filter((c) => fuzzy(palette.q.slice(1).trim(), c.l)).map((c) => ({ key: c.id, label: c.l, sub: "", hint: c.k, run: c.f, file: "" }))
      : Object.keys(files)
          .filter((p) => fuzzy(palette.q, p))
          .sort((a, b) => a.split("/").pop()!.length - b.split("/").pop()!.length)
          .map((p) => ({ key: p, label: p.split("/").pop()!, sub: p.split("/").slice(0, -1).join("/"), hint: "", run: () => openFile(p), file: p }))
    : [];

  /* ── derived ── */
  const status = (p: string) => (base[p] === undefined ? "U" : files[p] !== base[p] ? "M" : "");
  const changed = Object.keys(files).filter((p) => status(p));
  const tree = React.useMemo(() => buildTree(Object.keys(files)), [files]);
  const agentW = narrow ? 300 : 360;

  const css = `
.${sc}{--bg:#ffffff;--side:#f8f8f8;--title:#f3f3f3;--bd:#e6e6e6;--tx:#1f1f1f;--tx2:#616161;--tx3:#9a9a9a;--hv:rgba(0,0,0,.045);--hv2:rgba(0,0,0,.08);--acc:#2563eb;--acc-soft:rgba(37,99,235,.1);--curl:rgba(0,0,0,.035);--sel:rgba(37,99,235,.2);--add:rgba(46,160,67,.13);--addg:#1a7f37;--del:rgba(248,81,73,.12);--delg:#cf222e;--ghost:#a3a3a3;--input:#ffffff;--term:#fbfbfb;--shadow:0 16px 40px -10px rgba(0,0,0,.2),0 0 0 1px rgba(0,0,0,.06);
  --k:#a626a4;--s:#50a14f;--f:#4078f2;--y:#c18401;--n:#986801;--c:#a0a1a7;--g:#e45649;--a:#986801;--p:#383a42;--o:#0184bc;--h:#e45649;color:var(--tx)}
.${sc}[data-dark="1"]{--bg:#181818;--side:#141414;--title:#141414;--bd:#2b2b2b;--tx:#e6e6e6;--tx2:#a0a0a0;--tx3:#6b6b6b;--hv:rgba(255,255,255,.05);--hv2:rgba(255,255,255,.09);--acc:#7aa7ff;--acc-soft:rgba(122,167,255,.13);--curl:rgba(255,255,255,.035);--sel:rgba(122,167,255,.26);--add:rgba(46,160,67,.17);--addg:#3fb950;--del:rgba(248,81,73,.15);--delg:#f85149;--ghost:#6a6a6a;--input:#1e1e1e;--term:#141414;--shadow:0 20px 50px -10px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.07);
  --k:#c792ea;--s:#a5d6a7;--f:#82aaff;--y:#ffcb6b;--n:#f78c6c;--c:#636d83;--g:#f07178;--a:#c3e88d;--p:#89ddff;--o:#d6deeb;--h:#82aaff}
.${sc} .ide-scroll::-webkit-scrollbar{width:10px;height:10px}.${sc} .ide-scroll::-webkit-scrollbar-thumb{background:var(--hv2);border-radius:9px;border:3px solid transparent;background-clip:content-box}.${sc} .ide-scroll::-webkit-scrollbar-corner{background:transparent}
.${sc} .ide-ta::selection{background:var(--sel);color:transparent}
@keyframes ${sc}-shimmer{from{background-position:200% 0}to{background-position:-200% 0}}
@keyframes ${sc}-spin{to{transform:rotate(360deg)}}
@keyframes ${sc}-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes ${sc}-blink{0%,49%{opacity:1}50%,100%{opacity:0}}
@keyframes ${sc}-row{from{background:var(--addg);opacity:.0}to{opacity:1}}
.${sc} .ide-shimmer{background:linear-gradient(90deg,var(--tx3) 0%,var(--tx) 50%,var(--tx3) 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:${sc}-shimmer 1.6s linear infinite}
.${sc} .ide-spin{animation:${sc}-spin .8s linear infinite}
.${sc} .ide-in{animation:${sc}-in .22s ease-out both}
.${sc} .ide-caret{animation:${sc}-blink 1s step-end infinite}
@media (prefers-reduced-motion: reduce){.${sc} *{animation-duration:1ms!important}}
`;

  const showS = mobile ? mView === "files" : showSide;
  const showE = mobile ? mView === "code" : true;
  const showA = mobile ? mView === "agent" : showAgent;

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      data-dark={dark ? "1" : "0"}
      onKeyDown={onKey}
      onPointerDown={(e) => {
        if (menuOpen && !(e.target as HTMLElement).closest("[data-menu]")) setMenuOpen("");
      }}
      className={cn(sc, "relative flex h-[720px] w-full flex-col overflow-hidden rounded-xl border text-[13px] antialiased outline-none", className)}
      style={{ background: "var(--bg)", borderColor: "var(--bd)", fontFamily: 'Geist, Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif', ...style }}
    >
      <style>{css}</style>

      {/* title bar */}
      <div className="relative flex h-10 shrink-0 items-center gap-2 border-b px-3" style={{ background: "var(--title)", borderColor: "var(--bd)" }}>
        <div className="flex items-center gap-[7px]">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <span key={c} className="h-3 w-3 rounded-full" style={{ background: c, boxShadow: "inset 0 0 0 .5px rgba(0,0,0,.2)" }} />
          ))}
        </div>
        {mobile ? (
          <div className="mx-auto flex rounded-[7px] p-0.5" style={{ background: "var(--hv)" }}>
            {(["files", "code", "agent"] as const).map((v) => (
              <button key={v} type="button" onClick={() => setMView(v)} className="rounded-[5px] px-3 py-1 text-[12px] capitalize" style={mView === v ? { background: "var(--bg)", boxShadow: "0 1px 2px rgba(0,0,0,.15)", fontWeight: 600 } : { color: "var(--tx2)" }}>
                {v}
              </button>
            ))}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPalette({ q: "", i: 0 })}
            className="absolute left-1/2 top-1/2 flex h-[26px] w-[min(420px,40%)] -translate-x-1/2 -translate-y-1/2 items-center justify-center gap-2 rounded-[6px] border text-[12px] outline-none transition-colors hover:bg-[var(--hv)]"
            style={{ borderColor: "var(--bd)", background: "var(--hv)", color: "var(--tx2)" }}
          >
            <SearchIco /> {project}
            <span className="ml-1 rounded-[4px] border px-1 font-mono text-[10px]" style={{ borderColor: "var(--bd)" }}>⌘P</span>
          </button>
        )}
        {!mobile && (
          <div className="ml-auto flex items-center gap-0.5">
            <IconBtn label="Toggle sidebar (⌘B)" on={showSide} onClick={() => setShowSide((s) => !s)}>
              <PanelIco side="l" on={showSide} />
            </IconBtn>
            <IconBtn label="Toggle terminal (⌘J)" on={showTerm} onClick={() => setShowTerm((s) => !s)}>
              <PanelIco side="b" on={showTerm} />
            </IconBtn>
            <IconBtn label="Toggle agent (⌘L)" on={showAgent} onClick={() => setShowAgent((s) => !s)}>
              <PanelIco side="r" on={showAgent} />
            </IconBtn>
          </div>
        )}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* sidebar */}
        {showS && (
          <div className={cn("flex shrink-0 flex-col border-r", mobile ? "w-full" : "w-[236px]")} style={{ background: "var(--side)", borderColor: "var(--bd)" }}>
            <div className="flex h-9 shrink-0 items-center gap-0.5 px-2">
              {(
                [
                  ["files", "Explorer", <FilesIco key="f" />],
                  ["search", "Search", <SearchIco key="s" s={15} />],
                  ["git", "Source Control", <GitIco key="g" />],
                ] as const
              ).map(([id, l, ico]) => (
                <IconBtn key={id} label={l} on={side === id} onClick={() => setSide(id)}>
                  <span className="relative">
                    {ico}
                    {id === "git" && changed.length > 0 && (
                      <span className="absolute -right-2 -top-1.5 grid h-[14px] min-w-[14px] place-items-center rounded-full px-1 text-[9px] font-semibold text-white" style={{ background: "var(--acc)" }}>
                        {changed.length}
                      </span>
                    )}
                  </span>
                </IconBtn>
              ))}
            </div>
            <div className="px-4 pb-1.5 pt-1 text-[10.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>
              {side === "files" ? project : side === "search" ? "Search" : "Source Control"}
            </div>
            <div className="ide-scroll min-h-0 flex-1 overflow-auto pb-3">
              {side === "files" && (
                <Tree node={tree} depth={0} open={open} setOpen={setOpen} active={active} openFile={openFile} status={status} />
              )}
              {side === "search" && (
                <div className="px-3">
                  <input
                    autoFocus
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search"
                    className="mb-2 h-7 w-full rounded-[5px] border px-2 text-[12.5px] outline-none focus:border-[var(--acc)]"
                    style={{ background: "var(--input)", borderColor: "var(--bd)" }}
                  />
                  {search.trim().length > 1 &&
                    Object.keys(files).map((p) => {
                      const hits = files[p].split("\n").map((l, i) => ({ l, i })).filter((x) => x.l.toLowerCase().includes(search.toLowerCase())).slice(0, 8);
                      if (!hits.length) return null;
                      return (
                        <div key={p} className="mb-1.5">
                          <div className="flex items-center gap-1.5 py-1 text-[12px] font-medium">
                            <FileIco path={p} /> {p.split("/").pop()}
                            <span className="ml-auto rounded-full px-1.5 text-[10px]" style={{ background: "var(--hv2)" }}>{hits.length}</span>
                          </div>
                          {hits.map((h) => {
                            const idx = h.l.toLowerCase().indexOf(search.toLowerCase());
                            const st = Math.max(0, idx - 14);
                            return (
                              <button key={h.i} type="button" onClick={() => openFile(p, h.i + 1)} className="block w-full truncate rounded-[4px] py-0.5 pl-5 pr-1 text-left font-mono text-[11.5px] hover:bg-[var(--hv)]" style={{ color: "var(--tx2)" }}>
                                {h.l.slice(st, idx).trimStart()}
                                <mark className="rounded-[2px] px-[1px]" style={{ background: "rgba(234,179,8,.35)", color: "var(--tx)" }}>{h.l.slice(idx, idx + search.length)}</mark>
                                {h.l.slice(idx + search.length)}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                </div>
              )}
              {side === "git" && (
                <div className="px-3">
                  <div className="rounded-[6px] border" style={{ borderColor: "var(--bd)", background: "var(--input)" }}>
                    <textarea
                      value={commitMsg}
                      onChange={(e) => setCommitMsg(e.target.value)}
                      placeholder="Message (⌘⏎ to commit)"
                      rows={2}
                      className="block w-full resize-none bg-transparent p-2 text-[12.5px] outline-none placeholder:text-[var(--tx3)]"
                    />
                    <div className="flex justify-end px-1.5 pb-1.5">
                      <button
                        type="button"
                        title="Generate commit message"
                        disabled={!changed.length}
                        onClick={() => {
                          const parts = changed.map((p) => p.split("/").pop());
                          const msg = files["src/lib/api.test.ts"] && base["src/lib/api.test.ts"] === undefined
                            ? "test(api): cover fetchUsers success and failure"
                            : /loading/.test(files["src/components/button.tsx"] || "") && !/loading/.test(base["src/components/button.tsx"] || "")
                              ? "feat(button): add loading state with spinner"
                              : /retries/.test(files["src/lib/api.ts"] || "") && !/retries/.test(base["src/lib/api.ts"] || "")
                                ? "fix(api): retry fetchUsers with exponential backoff"
                                : `chore: update ${parts.join(", ")}`;
                          setCommitMsg("");
                          let i = 0;
                          const iv = setInterval(() => {
                            i += 2;
                            setCommitMsg(msg.slice(0, i));
                            if (i >= msg.length) clearInterval(iv);
                          }, 18);
                        }}
                        className="grid h-6 w-6 place-items-center rounded-[4px] outline-none hover:bg-[var(--hv2)] disabled:opacity-40"
                        style={{ color: "var(--acc)" }}
                      >
                        <SparkIco s={13} />
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!changed.length || !commitMsg.trim()}
                    onClick={() => {
                      setBase({ ...files });
                      setSaved({ ...files });
                      setCommitted(`Committed ${changed.length} file${changed.length > 1 ? "s" : ""} · ${commitMsg.trim()}`);
                      setCommitMsg("");
                    }}
                    className="mt-2 h-7 w-full rounded-[5px] text-[12.5px] font-medium text-white outline-none transition-opacity disabled:opacity-40"
                    style={{ background: "var(--acc)" }}
                  >
                    Commit
                  </button>
                  {committed && !changed.length && <div className="ide-in mt-3 text-[12px]" style={{ color: "var(--addg)" }}>✓ {committed}</div>}
                  {changed.length > 0 && (
                    <>
                      <div className="mb-1 mt-4 text-[10.5px] font-semibold uppercase tracking-[0.08em]" style={{ color: "var(--tx3)" }}>Changes</div>
                      {changed.map((p) => (
                        <button key={p} type="button" onClick={() => openFile(p)} className="flex w-full items-center gap-1.5 rounded-[4px] px-1 py-[3px] text-left hover:bg-[var(--hv)]">
                          <FileIco path={p} />
                          <span className="truncate">{p.split("/").pop()}</span>
                          <span className="truncate text-[11px]" style={{ color: "var(--tx3)" }}>{p.split("/").slice(0, -1).join("/")}</span>
                          <span className="ml-auto font-mono text-[11px] font-semibold" style={{ color: status(p) === "U" ? "var(--addg)" : "#d29922" }}>{status(p)}</span>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* center */}
        {showE && (
          <div className="flex min-w-0 flex-1 flex-col">
            {/* tabs */}
            <div className="ide-scroll flex h-9 shrink-0 overflow-x-auto overflow-y-hidden border-b" style={{ background: "var(--side)", borderColor: "var(--bd)" }}>
              {tabs.map((p) => {
                const dirty = files[p] !== saved[p];
                const isA = p === active;
                return (
                  <div
                    key={p}
                    onMouseDown={(e) => {
                      if (e.button === 1) {
                        e.preventDefault();
                        closeTab(p);
                      }
                    }}
                    className="group relative flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-r pl-3 pr-1.5"
                    style={{ borderColor: "var(--bd)", background: isA ? "var(--bg)" : undefined, color: isA ? "var(--tx)" : "var(--tx2)" }}
                    onClick={() => setActive(p)}
                  >
                    {isA && <span className="absolute inset-x-0 top-0 h-px" style={{ background: "var(--acc)" }} />}
                    {isA && <span className="absolute inset-x-0 -bottom-px h-px" style={{ background: "var(--bg)" }} />}
                    <FileIco path={p} />
                    <span className="text-[12.5px]" style={{ fontStyle: diffs[p] ? "italic" : undefined, color: status(p) === "U" ? "var(--addg)" : status(p) === "M" ? "#d29922" : undefined }}>
                      {p.split("/").pop()}
                    </span>
                    <button
                      type="button"
                      aria-label={`Close ${p}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        closeTab(p);
                      }}
                      className="relative grid h-5 w-5 place-items-center rounded-[4px] hover:bg-[var(--hv2)]"
                    >
                      {dirty ? (
                        <span className="h-2 w-2 rounded-full group-hover:hidden" style={{ background: "var(--tx2)" }} />
                      ) : null}
                      <span className={cn(dirty ? "hidden group-hover:block" : isA ? "block" : "hidden group-hover:block")}>
                        <XIco />
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
            {/* breadcrumbs */}
            {active && (
              <div className="flex h-6 shrink-0 items-center gap-1 px-4 text-[11.5px]" style={{ color: "var(--tx2)" }}>
                {active.split("/").map((seg, i, a) => (
                  <React.Fragment key={i}>
                    {i > 0 && <span style={{ color: "var(--tx3)" }}>›</span>}
                    <span className="flex items-center gap-1" style={i === a.length - 1 ? { color: "var(--tx)" } : undefined}>
                      {i === a.length - 1 && <FileIco path={active} />}
                      {seg}
                    </span>
                  </React.Fragment>
                ))}
              </div>
            )}
            {/* editor */}
            <div className="relative min-h-0 flex-1">
              {active && files[active] !== undefined ? (
                <Editor
                  key={active}
                  path={active}
                  text={files[active]}
                  onChange={(v) => setFile(active, v)}
                  diff={diffs[active] || null}
                  onAccept={() => accept(active)}
                  onReject={() => reject(active)}
                  onInline={(f, t, ins) => inlineEdit(active, f, t, ins)}
                  onCursor={setCursor}
                  onSave={() => save(active)}
                  gotoLine={gotoReq && gotoReq.path === active ? gotoReq : null}
                  sc={sc}
                  pendingCount={pending.length}
                  onAcceptAll={acceptAll}
                  onRejectAll={rejectAll}
                />
              ) : (
                <Welcome onOpen={() => setPalette({ q: "", i: 0 })} onAgent={() => { setShowAgent(true); setTimeout(() => chatInRef.current?.focus(), 30); }} />
              )}
            </div>
            {/* terminal */}
            {showTerm && (
              <div className="flex h-[30%] max-h-[240px] min-h-[120px] shrink-0 flex-col border-t" style={{ background: "var(--term)", borderColor: "var(--bd)" }}>
                <div className="flex h-8 shrink-0 items-center gap-4 px-4 text-[11px] font-medium uppercase tracking-[0.06em]">
                  <span className="relative py-2" style={{ color: "var(--tx)" }}>
                    Terminal
                    <span className="absolute inset-x-0 bottom-0 h-px" style={{ background: "var(--acc)" }} />
                  </span>
                  <span style={{ color: "var(--tx3)" }}>Problems</span>
                  <span style={{ color: "var(--tx3)" }}>Output</span>
                  <button type="button" aria-label="Close terminal" onClick={() => setShowTerm(false)} className="ml-auto grid h-5 w-5 place-items-center rounded-[4px] hover:bg-[var(--hv2)]" style={{ color: "var(--tx2)" }}>
                    <XIco />
                  </button>
                </div>
                <div className="ide-scroll min-h-0 flex-1 overflow-auto px-4 pb-2 font-mono text-[12px] leading-[1.6]" onClick={(e) => (e.currentTarget.querySelector("input") as HTMLInputElement | null)?.focus()}>
                  {term.map((l, i) => (
                    <div key={i} className="whitespace-pre-wrap break-all" style={{ color: l.k === "ok" ? "var(--addg)" : l.k === "err" ? "var(--delg)" : l.k === "dim" ? "var(--tx3)" : l.k === "cmd" ? "var(--tx)" : "var(--tx2)" }}>
                      {l.k === "cmd" ? (
                        <>
                          <span style={{ color: "var(--acc)" }}>~/{project}</span> <span style={{ color: "var(--k)" }}>main</span> <span style={{ color: "var(--addg)" }}>❯</span> {l.t}
                        </>
                      ) : (
                        l.t || " "
                      )}
                    </div>
                  ))}
                  <form
                    className="flex"
                    onSubmit={(e) => {
                      e.preventDefault();
                      runTerm(termIn);
                      setTermIn("");
                    }}
                  >
                    <span style={{ color: "var(--acc)" }}>~/{project}</span>&nbsp;<span style={{ color: "var(--k)" }}>main</span>&nbsp;<span style={{ color: "var(--addg)" }}>❯</span>&nbsp;
                    <input value={termIn} onChange={(e) => setTermIn(e.target.value)} aria-label="Terminal" spellCheck={false} autoComplete="off" className="min-w-0 flex-1 bg-transparent outline-none" style={{ color: "var(--tx)", caretColor: "var(--acc)" }} />
                  </form>
                  <div ref={termEnd} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* agent */}
        {showA && (
          <div className={cn("flex shrink-0 flex-col border-l", mobile && "w-full border-l-0")} style={{ width: mobile ? undefined : agentW, background: "var(--side)", borderColor: "var(--bd)" }}>
            <div className="flex h-9 shrink-0 items-center gap-2 border-b px-3" style={{ borderColor: "var(--bd)" }}>
              <span className="truncate text-[12.5px] font-medium">
                {msgs.length ? (msgs[0] as any).text : "New Chat"}
              </span>
              <div className="ml-auto flex items-center gap-0.5">
                <IconBtn label="New chat" onClick={() => { stop(); setMsgs([]); }}>
                  <PlusIco />
                </IconBtn>
                {!mobile && (
                  <IconBtn label="Close agent panel" onClick={() => setShowAgent(false)}>
                    <XIco />
                  </IconBtn>
                )}
              </div>
            </div>
            <div className="ide-scroll min-h-0 flex-1 overflow-auto px-3 py-3">
              {msgs.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 px-3 text-center">
                  <span className="grid h-11 w-11 place-items-center rounded-[12px]" style={{ background: "var(--acc-soft)", color: "var(--acc)" }}>
                    <SparkIco s={22} />
                  </span>
                  <div>
                    <div className="text-[14px] font-semibold">Plan, search, build anything</div>
                    <div className="mt-1 text-[12px]" style={{ color: "var(--tx2)" }}>The agent edits your files and runs commands. You review every change.</div>
                  </div>
                  <div className="flex w-full flex-col gap-1.5">
                    {["Add a loading state to Button", "Make fetchUsers retry on failure", "Write tests for the API", "What does page.tsx do?"].map((s) => (
                      <button key={s} type="button" onClick={() => send(s)} className="flex items-center gap-2 rounded-[7px] border px-3 py-2 text-left text-[12.5px] outline-none transition-colors hover:bg-[var(--hv)] focus-visible:ring-1 focus-visible:ring-[var(--acc)]" style={{ borderColor: "var(--bd)", background: "var(--bg)" }}>
                        <span style={{ color: "var(--tx3)" }}>↗</span> {s}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {msgs.map((m) =>
                    m.role === "user" ? (
                      <div key={m.id} className="ide-in rounded-[8px] border px-3 py-2.5" style={{ borderColor: "var(--bd)", background: "var(--bg)" }}>
                        <div>{m.text}</div>
                        <div className="mt-2 flex">
                          <Chip path={m.ctx} />
                        </div>
                      </div>
                    ) : (
                      <div key={m.id} className="flex flex-col gap-2 px-1">
                        {m.items.map((it, i) => (
                          <AgentItem key={i} it={it} diffs={diffs} resolved={resolved} accept={accept} reject={reject} openFile={openFile} />
                        ))}
                        {!m.done && m.items.length === 0 && <span className="ide-shimmer text-[12.5px] font-medium">Planning next moves…</span>}
                      </div>
                    ),
                  )}
                  <div ref={chatEnd} />
                </div>
              )}
            </div>

            {pending.length > 0 && (
              <div className="mx-3 mb-2 flex items-center gap-2 rounded-[8px] border px-3 py-2 text-[12px]" style={{ borderColor: "var(--bd)", background: "var(--bg)" }}>
                <span style={{ color: "var(--tx2)" }}>
                  {pending.length} file{pending.length > 1 ? "s" : ""} ·{" "}
                  <span style={{ color: "var(--addg)" }}>+{pending.reduce((s, p) => s + diffs[p].adds, 0)}</span>{" "}
                  <span style={{ color: "var(--delg)" }}>−{pending.reduce((s, p) => s + diffs[p].dels, 0)}</span>
                </span>
                <button type="button" onClick={rejectAll} className="ml-auto rounded-[5px] px-2 py-1 hover:bg-[var(--hv2)]" style={{ color: "var(--tx2)" }}>
                  Reject all
                </button>
                <button type="button" onClick={acceptAll} className="rounded-[5px] px-2.5 py-1 font-medium text-white" style={{ background: "var(--acc)" }}>
                  Accept all <span className="opacity-70">⌘⏎</span>
                </button>
              </div>
            )}

            <div className="p-3 pt-0">
              <div className="rounded-[10px] border transition-colors focus-within:border-[var(--tx3)]" style={{ borderColor: "var(--bd)", background: "var(--input)" }}>
                {active && (
                  <div className="flex px-2.5 pt-2">
                    <Chip path={active} />
                  </div>
                )}
                <textarea
                  ref={chatInRef}
                  value={chatIn}
                  onChange={(e) => setChatIn(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey && !e.metaKey && !e.ctrlKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  rows={2}
                  placeholder={agentMode === "Agent" ? "Plan, search, build anything" : "Ask about your code"}
                  className="block w-full resize-none bg-transparent px-3 py-2 text-[13px] outline-none placeholder:text-[var(--tx3)]"
                />
                <div className="flex items-center gap-1 px-2 pb-2">
                  <Dropdown
                    open={menuOpen === "mode"}
                    onToggle={() => setMenuOpen(menuOpen === "mode" ? "" : "mode")}
                    value={agentMode}
                    options={["Agent", "Ask"]}
                    onPick={(v) => {
                      setAgentMode(v as any);
                      setMenuOpen("");
                    }}
                    icon={agentMode === "Agent" ? <InfIco /> : <ChatIco />}
                  />
                  <Dropdown
                    open={menuOpen === "model"}
                    onToggle={() => setMenuOpen(menuOpen === "model" ? "" : "model")}
                    value={model}
                    options={["auto", "fast", "max"]}
                    onPick={(v) => {
                      setModel(v);
                      setMenuOpen("");
                    }}
                    plain
                  />
                  {running ? (
                    <button type="button" onClick={stop} aria-label="Stop" className="ml-auto grid h-7 w-7 place-items-center rounded-full" style={{ background: "var(--tx)", color: "var(--bg)" }}>
                      <span className="h-2.5 w-2.5 rounded-[2px]" style={{ background: "var(--bg)" }} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => send()}
                      disabled={!chatIn.trim()}
                      aria-label="Send"
                      className="ml-auto grid h-7 w-7 place-items-center rounded-full transition-opacity disabled:opacity-30"
                      style={{ background: "var(--tx)", color: "var(--bg)" }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* status bar */}
      <div className="flex h-6 shrink-0 items-center gap-3 border-t px-3 text-[11.5px]" style={{ background: "var(--title)", borderColor: "var(--bd)", color: "var(--tx2)" }}>
        <span className="flex items-center gap-1">
          <GitIco s={12} /> main{changed.length ? "*" : ""}
        </span>
        <span className="flex items-center gap-1">⊗ 0 &nbsp;⚠ 0</span>
        <span className="ml-auto hidden sm:inline">Ln {cursor.line}, Col {cursor.col}</span>
        <span className="hidden md:inline">Spaces: 2</span>
        <span className="hidden md:inline">UTF-8</span>
        <span className="hidden sm:inline">{langLabel(active)}</span>
        <span className="flex items-center gap-1.5" style={{ color: running ? "var(--acc)" : undefined }}>
          {running ? <span className="ide-spin h-2.5 w-2.5 rounded-full border-[1.5px] border-current border-t-transparent" /> : <SparkIco s={12} />}
          {running ? "Agent working" : "Agent"}
        </span>
      </div>

      {/* command palette */}
      {palette && (
        <div className="absolute inset-0 z-50" onPointerDown={(e) => e.target === e.currentTarget && setPalette(null)}>
          <div className="ide-in absolute inset-x-0 top-12 mx-auto w-[min(560px,calc(100%-24px))] overflow-hidden rounded-[10px] border" style={{ background: "var(--input)", borderColor: "var(--bd)", boxShadow: "var(--shadow)" }}>
            <input
              autoFocus
              value={palette.q}
              onChange={(e) => setPalette({ q: e.target.value, i: 0 })}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setPalette({ ...palette, i: Math.min(palette.i + 1, palItems.length - 1) });
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setPalette({ ...palette, i: Math.max(palette.i - 1, 0) });
                } else if (e.key === "Enter") {
                  e.preventDefault();
                  const it = palItems[palette.i];
                  setPalette(null);
                  it?.run();
                } else if (e.key === "Escape") setPalette(null);
              }}
              placeholder="Search files by name (type > for commands)"
              className="h-10 w-full border-b bg-transparent px-3.5 text-[13px] outline-none placeholder:text-[var(--tx3)]"
              style={{ borderColor: "var(--bd)" }}
            />
            <div className="ide-scroll max-h-[320px] overflow-auto p-1">
              {palItems.length === 0 && <div className="px-3 py-3 text-[12.5px]" style={{ color: "var(--tx3)" }}>No matching results</div>}
              {palItems.map((it, i) => (
                <button
                  key={it.key}
                  type="button"
                  onMouseEnter={() => setPalette({ ...palette, i })}
                  onClick={() => {
                    setPalette(null);
                    it.run();
                  }}
                  className="flex w-full items-center gap-2 rounded-[6px] px-2.5 py-1.5 text-left"
                  style={{ background: i === palette.i ? "var(--acc-soft)" : undefined }}
                >
                  {it.file ? <FileIco path={it.file} /> : <span className="w-4 text-center" style={{ color: "var(--tx3)" }}>›</span>}
                  <span className="text-[12.5px]">{it.label}</span>
                  {it.sub && <span className="truncate text-[11.5px]" style={{ color: "var(--tx3)" }}>{it.sub}</span>}
                  {it.hint && <span className="ml-auto font-mono text-[11px]" style={{ color: "var(--tx3)" }}>{it.hint}</span>}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Editor
   ══════════════════════════════════════════════════════════════════════════ */

const LH = 20;

type Row = { k: "code" | "ghost" | "del" | "add"; n: number; toks: Tok[]; real: number };

function Editor({
  path, text, onChange, diff, onAccept, onReject, onInline, onCursor, onSave, gotoLine, sc, pendingCount, onAcceptAll, onRejectAll,
}: {
  path: string; text: string; onChange: (v: string) => void; diff: Diff | null;
  onAccept: () => void; onReject: () => void; onInline: (from: number, to: number, instr: string) => void;
  onCursor: (c: { line: number; col: number }) => void; onSave: () => void;
  gotoLine: null | { line: number; n: number }; sc: string; pendingCount: number; onAcceptAll: () => void; onRejectAll: () => void;
}) {
  const taRef = React.useRef(null as HTMLTextAreaElement | null);
  const scRef = React.useRef(null as HTMLDivElement | null);
  const vpRef = React.useRef(null as HTMLDivElement | null);
  const hunkRef = React.useRef(null as HTMLDivElement | null);
  const gutRef = React.useRef(null as HTMLDivElement | null);
  const [cur, setCur] = React.useState({ line: 0, col: 0 });
  const [focused, setFocused] = React.useState(false);
  const [ghost, setGhost] = React.useState(null as null | { text: string; line: number });
  const [inline, setInline] = React.useState(null as null | { from: number; to: number; v: string });
  const ghostT = React.useRef(0 as any);
  const lang = langOf(path);
  const lines = React.useMemo(() => text.split("\n"), [text]);
  const toks = React.useMemo(() => tokenize(lines, lang), [lines, lang]);
  const diffToks = React.useMemo(() => {
    if (!diff) return null;
    return { a: tokenize(diff.before ? diff.before.split("\n") : [], lang), b: tokenize(diff.after.split("\n"), lang) };
  }, [diff && diff.id, lang]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows: Row[] = React.useMemo(() => {
    if (diff && diffToks) {
      const out: Row[] = [];
      let shown = 0;
      for (const o of diff.ops) {
        if (o.k === "eq") out.push({ k: "code", n: o.b + 1, toks: diffToks.b[o.b], real: -1 });
        else if (o.k === "del") out.push({ k: "del", n: 0, toks: diffToks.a[o.a], real: -1 });
        else {
          if (shown >= diff.shown) continue;
          shown++;
          out.push({ k: "add", n: o.b + 1, toks: diffToks.b[o.b], real: -1 });
        }
      }
      return out;
    }
    const out: Row[] = lines.map((_, i) => ({ k: "code" as const, n: i + 1, toks: toks[i], real: i }));
    if (ghost && ghost.line < lines.length) {
      const g = ghost.text.split("\n");
      out[ghost.line] = { ...out[ghost.line], toks: [...toks[ghost.line], { t: g[0], c: "ghost" }] };
      const extra = g.slice(1).map((t) => ({ k: "ghost" as const, n: 0, toks: [{ t, c: "ghost" }], real: -1 }));
      out.splice(ghost.line + 1, 0, ...extra);
    }
    return out;
  }, [diff, diffToks, lines, toks, ghost]);

  const maxLen = rows.reduce((m, r) => Math.max(m, r.toks.reduce((s, t) => s + t.t.length, 0)), 0);
  const firstChange = diff ? rows.findIndex((r) => r.k !== "code") : -1;

  // scroll to the first change when a diff appears
  React.useEffect(() => {
    if (!diff || !scRef.current) return;
    const el = scRef.current;
    const y = Math.max(0, firstChange * LH - 80);
    if (y < el.scrollTop || y > el.scrollTop + el.clientHeight - 120) el.scrollTo({ top: y, behavior: "smooth" });
  }, [diff && diff.id]); // eslint-disable-line react-hooks/exhaustive-deps

  React.useEffect(() => {
    if (!gotoLine || !taRef.current) return;
    const ta = taRef.current;
    const ln = Math.min(gotoLine.line, lines.length) - 1;
    const pos = lines.slice(0, ln).reduce((s, l) => s + l.length + 1, 0);
    ta.focus();
    ta.setSelectionRange(pos, pos + lines[ln].length);
    scRef.current?.scrollTo({ top: Math.max(0, ln * LH - 120) });
    updateCursor();
  }, [gotoLine && gotoLine.n]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateCursor = () => {
    const ta = taRef.current;
    if (!ta) return;
    const before = ta.value.slice(0, ta.selectionStart);
    const line = before.split("\n").length - 1;
    const col = before.length - before.lastIndexOf("\n") - 1;
    setCur({ line, col });
    onCursor({ line: line + 1, col: col + 1 });
    return { line, col };
  };

  const insert = (s: string) => {
    const ta = taRef.current;
    if (!ta) return;
    ta.focus();
    const ok = document.execCommand && document.execCommand("insertText", false, s);
    if (!ok) {
      const a = ta.selectionStart, b = ta.selectionEnd;
      const v = ta.value.slice(0, a) + s + ta.value.slice(b);
      onChange(v);
      requestAnimationFrame(() => ta.setSelectionRange(a + s.length, a + s.length));
    }
  };

  const scheduleGhost = () => {
    clearTimeout(ghostT.current);
    setGhost(null);
    ghostT.current = setTimeout(() => {
      const ta = taRef.current;
      if (!ta || document.activeElement !== ta || ta.selectionStart !== ta.selectionEnd) return;
      const v = ta.value;
      const before = v.slice(0, ta.selectionStart);
      const line = before.split("\n").length - 1;
      const col = before.length - before.lastIndexOf("\n") - 1;
      const s = suggest(v.split("\n"), line, col);
      if (s) setGhost({ text: s, line });
    }, 260);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const mod = e.metaKey || e.ctrlKey;
    if (e.key === "Tab" && !mod) {
      e.preventDefault();
      if (ghost) {
        const g = ghost.text;
        setGhost(null);
        insert(g);
      } else insert("  ");
      return;
    }
    if (e.key === "Escape") {
      if (ghost) setGhost(null);
      return;
    }
    if (mod && e.key.toLowerCase() === "k") {
      e.preventDefault();
      e.stopPropagation();
      const ta = taRef.current!;
      const a = ta.value.slice(0, ta.selectionStart).split("\n").length - 1;
      const b = ta.value.slice(0, ta.selectionEnd).split("\n").length - 1;
      setGhost(null);
      setInline({ from: a, to: Math.max(a, b - (ta.value[ta.selectionEnd - 1] === "\n" ? 1 : 0)), v: "" });
      return;
    }
    if (mod && e.key.toLowerCase() === "s") {
      e.preventDefault();
      e.stopPropagation();
      onSave();
      return;
    }
    if (e.key === "Enter" && !mod && !e.shiftKey) {
      e.preventDefault();
      const ta = taRef.current!;
      const before = ta.value.slice(0, ta.selectionStart);
      const ln = before.slice(before.lastIndexOf("\n") + 1);
      const ind = (ln.match(/^\s*/) || [""])[0];
      const extra = /[{([>]\s*$/.test(ln) && !/<\/\w+>\s*$/.test(ln) && !/\/>\s*$/.test(ln) ? "  " : "";
      insert("\n" + ind + extra);
      scheduleGhost();
      return;
    }
    if (ghost && !["Shift", "Meta", "Control", "Alt"].includes(e.key)) setGhost(null);
  };

  const onScroll = () => {
    const el = scRef.current, vp = vpRef.current;
    if (!el || !vp) return;
    if (gutRef.current) gutRef.current.style.transform = `translateY(${-el.scrollTop}px)`;
    const ratio = 2 / LH;
    vp.style.top = el.scrollTop * ratio + "px";
    vp.style.height = Math.max(12, el.clientHeight * ratio) + "px";
    if (hunkRef.current) {
      const t = firstChange * LH + 4 - 26 - el.scrollTop;
      hunkRef.current.style.top = t + "px";
      hunkRef.current.style.visibility = t < -10 || t > el.clientHeight - 20 ? "hidden" : "visible";
    }
  };
  React.useEffect(onScroll);

  const readOnly = !!diff;
  const bgOf = (r: Row, i: number) =>
    r.k === "add" ? "var(--add)" : r.k === "del" ? "var(--del)" : !readOnly && focused && r.real === cur.line && !inline ? "var(--curl)" : inline && r.real >= inline.from && r.real <= inline.to ? "var(--acc-soft)" : undefined;

  const inlineTop = inline ? Math.max(4, inline.from * LH - 92) : 0;

  return (
    <div className="absolute inset-0 flex">
      <div className="relative w-[56px] shrink-0 overflow-hidden" style={{ background: "var(--bg)" }}>
          <div ref={gutRef} className="select-none pb-16 pt-1 text-right font-mono text-[12px]" style={{ willChange: "transform" }}>
            {rows.map((r, i) => (
              <div
                key={i}
                className="relative pr-4"
                style={{
                  height: LH,
                  lineHeight: LH + "px",
                  color: r.real === cur.line && focused ? "var(--tx)" : "var(--tx3)",
                  background: r.k === "add" ? "var(--add)" : r.k === "del" ? "var(--del)" : undefined,
                }}
              >
                {r.k === "add" && <span className="absolute left-0 top-0 h-full w-[3px]" style={{ background: "var(--addg)" }} />}
                {r.k === "del" && <span className="absolute left-0 top-0 h-full w-[3px]" style={{ background: "var(--delg)" }} />}
                {r.k === "ghost" ? "" : r.k === "del" ? "−" : r.n}
              </div>
            ))}
          </div>
      </div>
      <div ref={scRef} onScroll={onScroll} className="ide-scroll relative min-w-0 flex-1 overflow-auto" style={{ background: "var(--bg)" }}>
        <div className="relative flex min-h-full" style={{ width: "max-content", minWidth: "100%" }}>
          {/* code */}
          <div className="relative min-w-0 flex-1 pb-16 pt-1 font-mono text-[13px]" style={{ fontFamily: '"Geist Mono","JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,monospace' }}>
            <div aria-hidden className="pointer-events-none" style={{ minWidth: `calc(${maxLen + 6}ch + 16px)` }}>
              {rows.map((r, i) => (
                <div
                  key={i}
                  className={cn("whitespace-pre pl-1 pr-8", r.k === "add" && diff?.streaming && i === rows.length - 1 ? "" : "")}
                  style={{ height: LH, lineHeight: LH + "px", background: bgOf(r, i), opacity: r.k === "del" ? 0.75 : 1, textDecoration: undefined }}
                >
                  {r.toks.length === 0 ? "​" : r.toks.map((t, j) => (
                    <span
                      key={j}
                      style={
                        t.c === "ghost"
                          ? { color: "var(--ghost)", fontStyle: "italic" }
                          : { color: t.c ? `var(--${t.c})` : "var(--o)", fontStyle: t.c === "c" ? "italic" : undefined, fontWeight: t.c === "h" ? 700 : undefined }
                      }
                    >
                      {t.t}
                    </span>
                  ))}
                  {r.k !== "ghost" && ghost && r.real === ghost.line && (
                    <span className="ml-2 rounded-[3px] border px-1 align-middle font-sans text-[10px] not-italic" style={{ borderColor: "var(--bd)", color: "var(--tx3)" }}>Tab</span>
                  )}
                </div>
              ))}
            </div>
            <textarea
              ref={taRef}
              value={text}
              readOnly={readOnly}
              onChange={(e) => {
                onChange(e.target.value);
                const ne = (e.nativeEvent as InputEvent).inputType;
                if (ne && ne.startsWith("insert")) scheduleGhost();
                else setGhost(null);
              }}
              onKeyDown={onKeyDown}
              onSelect={updateCursor}
              onClick={() => {
                setGhost(null);
                updateCursor();
              }}
              onFocus={() => setFocused(true)}
              onBlur={() => {
                setFocused(false);
                setGhost(null);
              }}
              wrap="off"
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              aria-label={`Editor: ${path}`}
              className="ide-ta absolute left-0 top-1 resize-none overflow-hidden whitespace-pre border-0 bg-transparent pl-1 pr-8 font-[inherit] text-[13px] outline-none"
              style={{
                width: `max(100%, calc(${maxLen + 6}ch + 16px))`,
                height: Math.max(lines.length, 1) * LH + 40,
                lineHeight: LH + "px",
                color: "transparent",
                caretColor: "var(--acc)",
                pointerEvents: readOnly ? "none" : "auto",
                tabSize: 2,
              }}
            />

            {/* ⌘K inline prompt */}
            {inline && (
              <div className="ide-in absolute left-2 z-[4] w-[min(460px,calc(100%-24px))] rounded-[9px] border font-sans" style={{ top: inline.from === 0 ? (inline.to + 1) * LH + 8 : inlineTop, borderColor: "var(--bd)", background: "var(--input)", boxShadow: "var(--shadow)" }}>
                <div className="flex items-center gap-2 px-3 pt-2.5">
                  <span style={{ color: "var(--acc)" }}><SparkIco s={14} /></span>
                  <input
                    autoFocus
                    value={inline.v}
                    onChange={(e) => setInline({ ...inline, v: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") {
                        setInline(null);
                        taRef.current?.focus();
                      }
                      if (e.key === "Enter" && inline.v.trim()) {
                        onInline(inline.from, inline.to, inline.v.trim());
                        setInline(null);
                        setTimeout(() => taRef.current?.focus({ preventScroll: true }), 0);
                      }
                    }}
                    placeholder="Edit selection — e.g. add a docstring, add logging, rename x to y"
                    className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--tx3)]"
                  />
                </div>
                <div className="flex items-center justify-between px-3 pb-2 pt-2 text-[11px]" style={{ color: "var(--tx3)" }}>
                  <span>Lines {inline.from + 1}{inline.to > inline.from ? `–${inline.to + 1}` : ""}</span>
                  <span>Esc to close · ⏎ to generate</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* diff hunk actions */}
      {diff && firstChange >= 0 && !diff.streaming && (
        <div ref={hunkRef} className="ide-in absolute right-[80px] z-[5] flex overflow-hidden rounded-[6px] border font-sans text-[11.5px]" style={{ top: firstChange * LH + 4 - 26 - (scRef.current?.scrollTop || 0), borderColor: "var(--bd)", background: "var(--input)", boxShadow: "var(--shadow)" }}>
          <button type="button" onClick={onReject} className="px-2.5 py-1 hover:bg-[var(--hv2)]" style={{ color: "var(--tx2)" }}>Reject</button>
          <button type="button" onClick={onAccept} className="border-l px-2.5 py-1 font-medium hover:bg-[var(--hv2)]" style={{ borderColor: "var(--bd)", color: "var(--addg)" }}>Accept</button>
        </div>
      )}

      {/* minimap */}
      <div
        className="relative hidden w-[64px] shrink-0 cursor-pointer overflow-hidden border-l sm:block"
        style={{ borderColor: "var(--bd)", background: "var(--bg)" }}
        onPointerDown={(e) => {
          const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
          const y = ((e.clientY - r.top) / 2) * LH;
          scRef.current?.scrollTo({ top: y - (scRef.current?.clientHeight || 0) / 2 });
        }}
      >
        <div className="pt-1">
          {rows.map((r, i) => {
            const s = r.toks.map((t) => t.t).join("");
            const ind = (s.match(/^\s*/) || [""])[0].length;
            return (
              <div key={i} className="relative" style={{ height: 2 }}>
                {s.trim() && (
                  <div
                    className="absolute top-0 h-[1.5px] rounded-full"
                    style={{
                      left: 6 + ind * 1.2,
                      width: Math.min(52, (s.length - ind) * 1.2),
                      background: r.k === "add" ? "var(--addg)" : r.k === "del" ? "var(--delg)" : r.k === "ghost" ? "var(--ghost)" : "var(--tx3)",
                      opacity: r.k === "code" ? 0.55 : 0.9,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
        <div ref={vpRef} className="pointer-events-none absolute inset-x-0" style={{ background: "var(--hv2)" }} />
      </div>

      {/* review bar */}
      {diff && (
        <div className="ide-in absolute inset-x-0 bottom-4 z-[5] mx-auto flex w-fit items-center gap-1 rounded-[9px] border p-1 text-[12px]" style={{ borderColor: "var(--bd)", background: "var(--input)", boxShadow: "var(--shadow)" }}>
          {diff.streaming ? (
            <span className="flex items-center gap-2 px-3 py-1" style={{ color: "var(--tx2)" }}>
              <span className="ide-spin h-3 w-3 rounded-full border-[1.5px] border-current border-t-transparent" />
              Generating…
            </span>
          ) : (
            <>
              <span className="px-2" style={{ color: "var(--tx2)" }}>
                <span style={{ color: "var(--addg)" }}>+{diff.adds}</span> <span style={{ color: "var(--delg)" }}>−{diff.dels}</span>
              </span>
              <button type="button" onClick={pendingCount > 1 ? onRejectAll : onReject} className="rounded-[6px] px-2.5 py-1 hover:bg-[var(--hv2)]" style={{ color: "var(--tx2)" }}>
                Reject{pendingCount > 1 ? " all" : ""} <span className="opacity-60">⌘⌫</span>
              </button>
              <button type="button" onClick={pendingCount > 1 ? onAcceptAll : onAccept} className="rounded-[6px] px-2.5 py-1 font-medium text-white" style={{ background: "var(--acc)" }}>
                Accept{pendingCount > 1 ? " all" : ""} <span className="opacity-70">⌘⏎</span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   Pieces
   ══════════════════════════════════════════════════════════════════════════ */

function AgentItem({
  it, diffs, resolved, accept, reject, openFile,
}: {
  it: Item; diffs: { [p: string]: Diff }; resolved: { [id: number]: string };
  accept: (p: string) => void; reject: (p: string) => void; openFile: (p: string) => void;
}) {
  if (it.t === "think")
    return it.live ? (
      <span className="ide-shimmer text-[12.5px] font-medium">Thinking…</span>
    ) : (
      <span className="text-[12px]" style={{ color: "var(--tx3)" }}>Thought for {(it.ms / 1000).toFixed(1)}s</span>
    );
  if (it.t === "tool")
    return (
      <div className="ide-in flex items-center gap-2 text-[12px]" style={{ color: "var(--tx2)" }}>
        <span style={{ color: "var(--tx3)" }}>{it.icon === "read" ? <FileLineIco /> : it.icon === "search" ? <SearchIco s={12} /> : <FilesIco s={12} />}</span>
        <span>{it.label}</span>
        <span className="truncate font-mono text-[11.5px]" style={{ color: "var(--tx3)" }}>{it.detail}</span>
      </div>
    );
  if (it.t === "text")
    return (
      <div className="ide-in whitespace-pre-wrap leading-[1.6]">
        {renderInline(it.text)}
        {it.live && <span className="ide-caret ml-0.5 inline-block h-3.5 w-[2px] translate-y-[2px]" style={{ background: "var(--tx)" }} />}
      </div>
    );
  if (it.t === "cmd")
    return (
      <div className="ide-in overflow-hidden rounded-[7px] border text-[12px]" style={{ borderColor: "var(--bd)", background: "var(--bg)" }}>
        <div className="flex items-center gap-2 px-2.5 py-1.5">
          <TermIco />
          <span className="font-mono text-[11.5px]">{it.cmd}</span>
          <span className="ml-auto">
            {it.live ? <span className="ide-spin block h-3 w-3 rounded-full border-[1.5px] border-t-transparent" style={{ borderColor: "var(--tx3)", borderTopColor: "transparent" }} /> : <span style={{ color: "var(--addg)" }}>✓</span>}
          </span>
        </div>
      </div>
    );
  const d = diffs[it.path];
  const mine = d && d.id === it.diffId;
  const st = mine ? (d.streaming ? "writing" : "pending") : resolved[it.diffId] || "accepted";
  return (
    <div className="ide-in overflow-hidden rounded-[7px] border text-[12px]" style={{ borderColor: "var(--bd)", background: "var(--bg)" }}>
      <button type="button" onClick={() => openFile(it.path)} className="flex w-full items-center gap-2 px-2.5 py-2 text-left hover:bg-[var(--hv)]">
        <FileIco path={it.path} />
        <span className="truncate font-medium">{it.path.split("/").pop()}</span>
        {mine && (
          <span className="font-mono text-[11px]">
            <span style={{ color: "var(--addg)" }}>+{d.streaming ? d.shown : d.adds}</span> <span style={{ color: "var(--delg)" }}>−{d.dels}</span>
          </span>
        )}
        <span className="ml-auto text-[11px]" style={{ color: st === "rejected" ? "var(--delg)" : st === "accepted" ? "var(--addg)" : "var(--tx3)" }}>
          {st === "writing" ? (
            <span className="flex items-center gap-1.5"><span className="ide-spin h-2.5 w-2.5 rounded-full border-[1.5px] border-current border-t-transparent" />Writing</span>
          ) : st === "pending" ? "" : st === "accepted" ? "Accepted" : "Rejected"}
        </span>
      </button>
      {st === "pending" && (
        <div className="flex justify-end gap-1 border-t px-2 py-1.5" style={{ borderColor: "var(--bd)" }}>
          <button type="button" onClick={() => reject(it.path)} className="rounded-[5px] px-2 py-0.5 hover:bg-[var(--hv2)]" style={{ color: "var(--tx2)" }}>Reject</button>
          <button type="button" onClick={() => accept(it.path)} className="rounded-[5px] px-2 py-0.5 font-medium hover:bg-[var(--hv2)]" style={{ color: "var(--addg)" }}>Accept</button>
        </div>
      )}
    </div>
  );
}

function renderInline(s: string) {
  return s.split(/(`[^`]+`)/).map((p, i) =>
    p.startsWith("`") && p.endsWith("`") ? (
      <code key={i} className="rounded-[4px] px-1 py-[1px] font-mono text-[12px]" style={{ background: "var(--hv2)" }}>
        {p.slice(1, -1)}
      </code>
    ) : (
      <React.Fragment key={i}>{p}</React.Fragment>
    ),
  );
}

type TNode = { name: string; path: string; dir: boolean; kids: TNode[] };
function buildTree(paths: string[]): TNode {
  const root: TNode = { name: "", path: "", dir: true, kids: [] };
  for (const p of paths) {
    const parts = p.split("/");
    let n = root;
    parts.forEach((part, i) => {
      const path = parts.slice(0, i + 1).join("/");
      const dir = i < parts.length - 1;
      let k = n.kids.find((x) => x.name === part && x.dir === dir);
      if (!k) {
        k = { name: part, path, dir, kids: [] };
        n.kids.push(k);
      }
      n = k;
    });
  }
  const sort = (n: TNode) => {
    n.kids.sort((a, b) => (a.dir === b.dir ? a.name.localeCompare(b.name) : a.dir ? -1 : 1));
    n.kids.forEach(sort);
  };
  sort(root);
  return root;
}

function Tree({
  node, depth, open, setOpen, active, openFile, status,
}: {
  node: TNode; depth: number; open: { [k: string]: boolean }; setOpen: (f: (o: any) => any) => void;
  active: string; openFile: (p: string) => void; status: (p: string) => string;
}) {
  return (
    <>
      {node.kids.map((k) => {
        const st = k.dir ? "" : status(k.path);
        const dirSt = k.dir && !open[k.path] ? (Object.keys({}).length, "") : "";
        return (
          <React.Fragment key={k.path}>
            <button
              type="button"
              onClick={() => (k.dir ? setOpen((o: any) => ({ ...o, [k.path]: !o[k.path] })) : openFile(k.path))}
              className="relative flex h-[22px] w-full items-center gap-1.5 pr-3 text-left text-[13px] outline-none hover:bg-[var(--hv)] focus-visible:bg-[var(--hv)]"
              style={{ paddingLeft: 10 + depth * 12, background: !k.dir && k.path === active ? "var(--acc-soft)" : undefined }}
            >
              {k.dir ? (
                <svg width="10" height="10" viewBox="0 0 10 10" className="shrink-0 transition-transform" style={{ transform: open[k.path] ? "rotate(90deg)" : "none", color: "var(--tx3)" }}>
                  <path d="M3.5 2l3 3-3 3" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <span className="w-[10px] shrink-0" />
              )}
              {!k.dir && <FileIco path={k.path} />}
              <span className="truncate" style={{ color: st === "U" ? "var(--addg)" : st === "M" ? "#d29922" : k.dir ? "var(--tx)" : "var(--tx)" }}>{k.name}</span>
              {st && <span className="ml-auto font-mono text-[10.5px] font-semibold" style={{ color: st === "U" ? "var(--addg)" : "#d29922" }}>{st}</span>}
              {dirSt}
            </button>
            {k.dir && open[k.path] && <Tree node={k} depth={depth + 1} open={open} setOpen={setOpen} active={active} openFile={openFile} status={status} />}
          </React.Fragment>
        );
      })}
    </>
  );
}

function Welcome({ onOpen, onAgent }: { onOpen: () => void; onAgent: () => void }) {
  return (
    <div className="grid h-full place-items-center" style={{ background: "var(--bg)" }}>
      <div className="flex flex-col gap-2 text-[12.5px]" style={{ color: "var(--tx2)" }}>
        {[
          ["Go to file", "⌘P", onOpen],
          ["Open agent", "⌘L", onAgent],
          ["Command palette", "⇧⌘P", onOpen],
        ].map(([l, k, f]: any) => (
          <button key={l} type="button" onClick={f} className="flex w-56 justify-between rounded-[5px] px-2 py-1 hover:bg-[var(--hv)]">
            <span>{l}</span>
            <span className="font-mono" style={{ color: "var(--tx3)" }}>{k}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Chip({ path }: { path: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-[5px] border px-1.5 py-[1px] text-[11px]" style={{ borderColor: "var(--bd)", color: "var(--tx2)", background: "var(--hv)" }}>
      <FileIco path={path} /> {path.split("/").pop()}
    </span>
  );
}

function Dropdown({
  open, onToggle, value, options, onPick, icon, plain,
}: { open: boolean; onToggle: () => void; value: string; options: string[]; onPick: (v: string) => void; icon?: React.ReactNode; plain?: boolean }) {
  return (
    <div data-menu className="relative">
      <button
        type="button"
        onClick={onToggle}
        className="flex h-6 items-center gap-1 rounded-full px-2 text-[11.5px] outline-none hover:bg-[var(--hv2)]"
        style={plain ? { color: "var(--tx2)" } : { background: "var(--hv)", color: "var(--tx)" }}
      >
        {icon}
        {value}
        <svg width="8" height="8" viewBox="0 0 10 10" style={{ opacity: 0.6 }}><path d="M2 3.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
      </button>
      {open && (
        <div className="ide-in absolute bottom-8 left-0 z-20 min-w-[120px] rounded-[7px] border p-1" style={{ borderColor: "var(--bd)", background: "var(--input)", boxShadow: "var(--shadow)" }}>
          {options.map((o) => (
            <button key={o} type="button" onClick={() => onPick(o)} className="flex w-full items-center justify-between rounded-[5px] px-2 py-1 text-left text-[12px] hover:bg-[var(--hv2)]">
              {o}
              {o === value && <span style={{ color: "var(--acc)" }}>✓</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function IconBtn({ children, label, onClick, on }: { children: React.ReactNode; label: string; onClick: () => void; on?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-[5px] outline-none transition-colors hover:bg-[var(--hv2)] focus-visible:ring-1 focus-visible:ring-[var(--acc)]"
      style={{ color: on ? "var(--tx)" : "var(--tx2)", background: on ? "var(--hv)" : undefined }}
    >
      {children}
    </button>
  );
}

function langLabel(p: string) {
  if (/\.tsx$/.test(p)) return "TypeScript JSX";
  if (/\.ts$/.test(p)) return "TypeScript";
  if (/\.json$/.test(p)) return "JSON";
  if (/\.md$/.test(p)) return "Markdown";
  return "Plain Text";
}

function FileIco({ path }: { path: string }) {
  const ext = (path.split(".").pop() || "").toLowerCase();
  const map: { [k: string]: [string, string] } = {
    tsx: ["TX", "#3b9fd8"],
    ts: ["TS", "#3178c6"],
    json: ["{}", "#c9a227"],
    md: ["M", "#8b8b8b"],
  };
  const [l, c] = map[ext] || ["•", "#8b8b8b"];
  return (
    <span className="inline-grid h-[14px] w-[16px] shrink-0 place-items-center font-mono text-[8.5px] font-bold leading-none tracking-[-0.04em]" style={{ color: c }}>
      {l}
    </span>
  );
}

const ico = { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" } as any;
function SearchIco({ s = 13 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" {...ico}><circle cx="10.5" cy="10.5" r="6.5" /><path d="M20 20l-4.6-4.6" /></svg>;
}
function FilesIco({ s = 15 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" {...ico}><path d="M8 3.5h6.5L19 8v10.5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z" /><path d="M14 3.5V8h5" /></svg>;
}
function FileLineIco() {
  return <svg width="12" height="12" viewBox="0 0 24 24" {...ico}><path d="M7 3.5h7L19 8.5v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2z" /><path d="M9 13h6M9 16.5h4" /></svg>;
}
function GitIco({ s = 15 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" {...ico}><circle cx="6.5" cy="5.5" r="2.2" /><circle cx="6.5" cy="18.5" r="2.2" /><circle cx="17.5" cy="8.5" r="2.2" /><path d="M6.5 7.7v8.6M17.5 10.7c0 4-5 3.5-9.4 6.3" /></svg>;
}
function SparkIco({ s = 14 }: { s?: number }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.5l1.9 5.6 5.6 1.9-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.9z" /><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" opacity=".7" /></svg>;
}
function XIco() {
  return <svg width="11" height="11" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"><path d="M2 2l6 6M8 2L2 8" /></svg>;
}
function PlusIco() {
  return <svg width="13" height="13" viewBox="0 0 24 24" {...ico}><path d="M12 5v14M5 12h14" /></svg>;
}
function TermIco() {
  return <svg width="12" height="12" viewBox="0 0 24 24" {...ico} style={{ color: "var(--tx3)" }}><path d="M5 7l5 5-5 5M12 18h7" /></svg>;
}
function InfIco() {
  return <svg width="12" height="12" viewBox="0 0 24 24" {...ico}><path d="M18.2 8.5a4.4 4.4 0 1 1 0 7c-2.7-2-5.7-7-8.4-7a3.5 3.5 0 1 0 0 7c2.7 0 5.7-5 8.4-7z" /></svg>;
}
function ChatIco() {
  return <svg width="12" height="12" viewBox="0 0 24 24" {...ico}><path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15a2.5 2.5 0 0 1-2-2.5z" /></svg>;
}
function PanelIco({ side, on }: { side: "l" | "r" | "b"; on: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" {...ico}>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      {side === "l" && <rect x="3.5" y="4.5" width="6" height="15" rx="2" fill={on ? "currentColor" : "none"} stroke="none" opacity=".5" />}
      {side === "l" && <path d="M9.5 4.5v15" />}
      {side === "r" && <rect x="14.5" y="4.5" width="6" height="15" rx="2" fill={on ? "currentColor" : "none"} stroke="none" opacity=".5" />}
      {side === "r" && <path d="M14.5 4.5v15" />}
      {side === "b" && <rect x="3.5" y="13.5" width="17" height="6" rx="2" fill={on ? "currentColor" : "none"} stroke="none" opacity=".5" />}
      {side === "b" && <path d="M3.5 13.5h17" />}
    </svg>
  );
}

export default AICodeEditor;
