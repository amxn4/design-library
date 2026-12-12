"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import {
  AnimatePresence,
  animate,
  motion,
  useAnimate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  FileArchive,
  FileText,
  ImageIcon,
  NotebookText,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

type Tone = "orange" | "teal" | "amber" | "blue";

export interface TrashFile {
  id: string;
  name: string;
  kind: string;
  size: number;
  icon: LucideIcon;
  tone: Tone;
}

export interface TossToTrashProps {
  files?: TrashFile[];
  capacity?: number;
  undoSeconds?: number;
  onDelete?: (file: TrashFile) => void;
  onRestore?: (file: TrashFile) => void;
}

type Toast = { key: number; fileId: string };

const defaultFiles: TrashFile[] = [
  {
    id: "report",
    name: "Quarterly-report.pdf",
    kind: "PDF",
    size: 2.4,
    icon: FileText,
    tone: "orange",
  },
  {
    id: "photo",
    name: "team-photo.jpg",
    kind: "Image",
    size: 5.1,
    icon: ImageIcon,
    tone: "teal",
  },
  {
    id: "assets",
    name: "brand-assets.zip",
    kind: "Archive",
    size: 18,
    icon: FileArchive,
    tone: "amber",
  },
  {
    id: "notes",
    name: "meeting-notes.txt",
    kind: "Document",
    size: 0.012,
    icon: NotebookText,
    tone: "blue",
  },
];

const TILE: Record<Tone, string> = {
  orange: "border-orange-400/30 bg-orange-400/10 text-orange-400",
  teal: "border-teal-400/30 bg-teal-400/10 text-teal-400",
  amber: "border-amber-300/40 bg-amber-300/15 text-amber-300",
  blue: "border-blue-500/30 bg-blue-500/10 text-blue-500",
};
const FILL: Record<Tone, string> = {
  orange: "bg-orange-400",
  teal: "bg-teal-400",
  amber: "bg-amber-300",
  blue: "bg-blue-500",
};

const MAX_TOASTS = 3;
const bouncy = { type: "spring", stiffness: 420, damping: 14 } as const;

const formatSize = (mb: number) =>
  mb < 1 ? `${Math.round(mb * 1000)} KB` : `${Math.round(mb * 10) / 10} MB`;

const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

export default function TossToTrash({
  files = defaultFiles,
  capacity = 50,
  undoSeconds = 5,
  onDelete,
  onRestore,
}: TossToTrashProps) {
  const reduce = useReducedMotion() ?? false;
  const [trashed, setTrashed] = useState<string[]>([]);
  const [leaving, setLeaving] = useState<string[]>([]);
  const [restoring, setRestoring] = useState<string[]>([]);
  const [generation, setGeneration] = useState<Record<string, number>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextKey = useRef(0);

  const byId = (id: string) => files.find((f) => f.id === id);
  const visible = files.filter((f) => !trashed.includes(f.id));
  const listed = files.filter(
    (f) => !trashed.includes(f.id) || leaving.includes(f.id),
  );
  const used = visible.reduce((sum, f) => sum + f.size, 0);

  const trash = (file: TrashFile) => {
    setLeaving((list) => [...list, file.id]);
    setTrashed((list) => [...list, file.id]);
    setToasts((list) =>
      [{ key: nextKey.current++, fileId: file.id }, ...list].slice(
        0,
        MAX_TOASTS,
      ),
    );
    onDelete?.(file);
  };

  const restore = (fileId: string) => {
    if (!byId(fileId) || !trashed.includes(fileId)) return;
    setToasts((list) => list.filter((t) => t.fileId !== fileId));
    setRestoring((list) => [...list, fileId]);
    setLeaving((list) => list.filter((id) => id !== fileId));
    setGeneration((g) => ({ ...g, [fileId]: (g[fileId] ?? 0) + 1 }));
    setTrashed((list) => list.filter((id) => id !== fileId));
  };

  return (
    <Card className="w-full max-w-sm gap-4 rounded-2xl border border-border py-5 ring-0">
      <CardHeader className="px-5">
        <CardTitle className="text-xl font-semibold">Recent files</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col gap-4 px-5">
        <div className="flex flex-col">
          {listed.map((file) => (
            <FileRow
              key={`${file.id}:${generation[file.id] ?? 0}`}
              file={file}
              leaving={leaving.includes(file.id)}
              restoring={restoring.includes(file.id)}
              reduce={reduce}
              onTrashed={() => trash(file)}
              onRestored={() => {
                setRestoring((list) => list.filter((id) => id !== file.id));
                onRestore?.(file);
              }}
              onLeft={() =>
                setLeaving((list) => list.filter((id) => id !== file.id))
              }
            />
          ))}
          {visible.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No files left
            </p>
          )}
        </div>

        <div className="flex flex-col" aria-live="polite">
          <AnimatePresence initial={false}>
            {toasts.map((toast) => (
              <UndoToast
                key={toast.key}
                file={byId(toast.fileId)}
                seconds={undoSeconds}
                reduce={reduce}
                onUndo={() => restore(toast.fileId)}
                onExpire={() =>
                  setToasts((list) => list.filter((t) => t.key !== toast.key))
                }
              />
            ))}
          </AnimatePresence>
        </div>

        <div className="border-t border-border pt-4">
          <StorageMeter
            used={used}
            capacity={capacity}
            count={visible.length}
            reduce={reduce}
          />
        </div>
      </CardContent>
    </Card>
  );
}

interface FileRowProps {
  file: TrashFile;
  leaving: boolean;
  restoring: boolean;
  reduce: boolean;
  onTrashed: () => void;
  onRestored: () => void;
  onLeft: () => void;
}

function FileRow({
  file,
  leaving,
  restoring,
  reduce,
  onTrashed,
  onRestored,
  onLeft,
}: FileRowProps) {
  const [scope, animateRow] = useAnimate<HTMLDivElement>();
  const binRef = useRef<HTMLButtonElement>(null);
  const ballRef = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);
  const [open, setOpen] = useState(false);
  const Icon = file.icon;

  const centers = () => {
    const content = scope.current;
    const bin = binRef.current;
    if (!content || !bin) return { from: 0, to: 0 };
    return {
      from: content.offsetLeft + content.offsetWidth / 2 - 6,
      to: bin.offsetLeft + bin.offsetWidth / 2 - 6,
    };
  };

  const gulp = () => {
    if (!reduce && binRef.current)
      animateRow(
        binRef.current,
        { scaleX: [1, 1.18, 0.94, 1], scaleY: [1, 0.84, 1.06, 1] },
        { duration: 0.42 },
      );
  };

  const toss = async () => {
    const content = scope.current;
    const ball = ballRef.current;
    if (done || !content || !ball) return;
    setDone(true);
    const { from, to } = centers();
    const t = reduce ? 0 : 1;
    await Promise.all([
      animateRow(
        content,
        {
          scaleX: [1, 0.5, 0.15],
          scaleY: [1, 0.45, 0.15],
          rotate: [0, -8, 20],
          opacity: [1, 1, 0],
        },
        { duration: 0.35 * t, ease: "easeIn" },
      ),
      animateRow(
        ball,
        { x: from, scale: [0, 0.6, 1], opacity: [0, 0, 1] },
        { duration: 0.35 * t, times: [0, 0.6, 1] },
      ),
    ]);
    setOpen(true);
    await animateRow(
      ball,
      {
        x: [from, (from + to) / 2, to],
        y: [0, -22, 4],
        rotate: [0, 360],
        scale: [1, 1, 0.55],
        opacity: [1, 1, 0],
      },
      { duration: 0.55 * t, times: [0, 0.5, 1], ease: "easeInOut" },
    );
    setOpen(false);
    gulp();
    await sleep(200 * t);
    onTrashed();
  };

  const playRestore = useEffectEvent(async (alive: () => boolean) => {
    const content = scope.current;
    const ball = ballRef.current;
    if (!content || !ball) return;
    const { from, to } = centers();
    const t = reduce ? 0 : 1;
    await Promise.all([
      animateRow(
        content,
        { scaleX: 0.15, scaleY: 0.15, rotate: 20, opacity: 0 },
        { duration: 0 },
      ),
      animateRow(
        ball,
        { x: to, y: 4, scale: 0.55, opacity: 0 },
        { duration: 0 },
      ),
    ]);
    await sleep(420 * t);
    if (!alive()) return;
    setOpen(true);
    gulp();
    await animateRow(
      ball,
      {
        x: [to, (from + to) / 2, from],
        y: [4, -22, 0],
        rotate: [360, 0],
        scale: [0.55, 1, 1],
        opacity: [0, 1, 1],
      },
      { duration: 0.55 * t, times: [0, 0.5, 1], ease: "easeInOut" },
    );
    if (!alive()) return;
    setOpen(false);
    await Promise.all([
      animateRow(
        ball,
        { scale: [1, 0.6, 0], opacity: [1, 1, 0] },
        { duration: 0.35 * t },
      ),
      animateRow(
        content,
        {
          scaleX: [0.15, 0.5, 1],
          scaleY: [0.15, 0.45, 1],
          rotate: [20, -8, 0],
          opacity: [0, 1, 1],
        },
        { duration: 0.35 * t, ease: "easeOut" },
      ),
    ]);
    if (!alive()) return;
    onRestored();
  });

  useEffect(() => {
    if (!restoring) return;
    let live = true;
    playRestore(() => live);
    return () => {
      live = false;
    };
  }, [restoring]);

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={
        leaving ? { height: 0, opacity: 0 } : { height: "auto", opacity: 1 }
      }
      transition={{ duration: reduce ? 0 : 0.4, ease: [0.65, 0, 0.35, 1] }}
      onAnimationComplete={() => leaving && onLeft()}
      className={cn(leaving && "pointer-events-none overflow-hidden")}
    >
      <div className="relative flex items-center gap-3 py-2">
        <span
          ref={ballRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute top-1/2 left-0 z-10 -mt-1.5 size-3 rounded-full opacity-0",
            FILL[file.tone],
          )}
        >
          <span className="absolute top-0.5 left-0.5 size-1 rounded-full bg-background/40" />
        </span>
        <div
          ref={scope}
          className="flex min-w-0 flex-1 origin-center items-center gap-3"
        >
          <span
            className={cn(
              "flex size-10 shrink-0 items-center justify-center rounded-xl border",
              TILE[file.tone],
            )}
          >
            <Icon className="size-4.5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">
              {file.kind} · {formatSize(file.size)}
            </p>
          </div>
        </div>
        <Button
          ref={binRef}
          type="button"
          variant="destructive"
          size="icon"
          className="size-9 rounded-xl hover:cursor-pointer"
          aria-label={`Delete ${file.name}`}
          disabled={done || restoring}
          onClick={toss}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="size-4 overflow-visible"
          >
            <motion.g
              animate={{ rotate: open ? 35 : 0, y: open ? -1.5 : 0 }}
              transition={reduce ? { duration: 0 } : bouncy}
              style={{ originX: 1, originY: 1 }}
            >
              <path d="M3 6h18" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </motion.g>
            <path d="M19 6l-1 14c0 1-1 2-2 2H8c-1 0-2-1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
          </svg>
        </Button>
      </div>
    </motion.div>
  );
}

function StorageMeter({
  used,
  capacity,
  count,
  reduce,
}: {
  used: number;
  capacity: number;
  count: number;
  reduce: boolean;
}) {
  const shown = useMotionValue(used);
  const label = useTransform(shown, formatSize);
  const previous = useRef(used);
  const [change, setChange] = useState<{ key: number; mb: number } | null>(
    null,
  );

  useEffect(() => {
    const mb = used - previous.current;
    previous.current = used;
    if (Math.abs(mb) > 0.0001) setChange({ key: Date.now(), mb });
    const controls = animate(shown, used, {
      duration: reduce ? 0 : 0.7,
      ease: [0.33, 1, 0.68, 1],
    });
    return () => controls.stop();
  }, [used, reduce, shown]);

  return (
    <ProgressPrimitive.Root
      value={Math.min(100, (used / capacity) * 100)}
      className="flex flex-col gap-2"
    >
      <div className="flex items-center gap-1 text-xs text-muted-foreground">
        Using{" "}
        <motion.span className="font-semibold text-foreground tabular-nums">
          {label}
        </motion.span>{" "}
        of {capacity} MB
        <AnimatePresence>
          {change && (
            <motion.span
              key={change.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: [0, 1, 1, 0], y: [6, 0, 0, -8] }}
              transition={{
                duration: reduce ? 0 : 1.6,
                times: [0, 0.15, 0.75, 1],
              }}
              onAnimationComplete={() => setChange(null)}
              className={cn(
                "ml-1.5 rounded-full px-1.5 py-px text-xs font-semibold tabular-nums",
                change.mb < 0
                  ? "bg-destructive/10 text-destructive"
                  : "bg-teal-400/15 text-teal-400",
              )}
            >
              {change.mb < 0 ? "−" : "+"}
              {formatSize(Math.abs(change.mb))}
            </motion.span>
          )}
        </AnimatePresence>
        <span className="ml-auto tabular-nums">
          <span className="font-semibold text-foreground">{count}</span>{" "}
          {count === 1 ? "item" : "items"}
        </span>
      </div>
      <ProgressTrack className="h-1.5">
        <ProgressIndicator className="rounded-full bg-sky-400 duration-700 ease-out" />
      </ProgressTrack>
    </ProgressPrimitive.Root>
  );
}

interface UndoToastProps {
  file?: TrashFile;
  seconds: number;
  reduce: boolean;
  onUndo: () => void;
  onExpire: () => void;
}

function UndoToast({
  file,
  seconds,
  reduce,
  onUndo,
  onExpire,
}: UndoToastProps) {
  const expire = useRef(onExpire);
  useEffect(() => {
    const timer = setTimeout(() => expire.current(), seconds * 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: reduce ? 0 : 0.35, ease: [0.65, 0, 0.35, 1] }}
      className="overflow-hidden"
    >
      <ButtonGroup className="relative mt-2 w-full overflow-hidden rounded-xl">
        <ButtonGroupText className="h-10 min-w-0 flex-1 gap-2 rounded-xl border-0 bg-primary px-3 font-normal text-primary-foreground">
          <span
            className={cn(
              "size-2 shrink-0 rounded-full",
              file && FILL[file.tone],
            )}
          />
          <span className="truncate">{file?.name} moved to trash</span>
        </ButtonGroupText>
        <Button
          type="button"
          className="h-10 rounded-xl border-0 px-3 font-semibold text-sky-400 hover:cursor-pointer hover:bg-primary/90"
          aria-label={`Undo delete ${file?.name ?? ""}`}
          onClick={onUndo}
        >
          Undo
        </Button>
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 1 }}
          animate={{ scaleX: 0 }}
          transition={{ duration: seconds, ease: "linear" }}
          className="absolute bottom-0 left-0 h-0.5 w-full origin-left bg-sky-400"
        />
      </ButtonGroup>
    </motion.div>
  );
}
