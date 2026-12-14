"use client";

import { useId, useState, type DragEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion, type Transition } from "motion/react";
import { X } from "lucide-react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const SPRING_SOFT: Transition = { type: "spring", stiffness: 240, damping: 30 };

// ---- files: label, box height, size in words ----
const KB = 1024;
const MB = KB * KB;
// Each doubling of a file's size adds the same height, so a 10 MB video stands clearly above a 40 KB note.
const boxHeight = (bytes: number) => Math.min(110, 6 + Math.log2(bytes / KB + 1) * 6.5);
const fileLabel = (name: string) => ((name.includes(".") ? name.split(".").pop() : "") || "file").slice(0, 4).toUpperCase();
function formatSize(bytes: number) {
  if (bytes >= MB) return `${(bytes / MB).toFixed(1)} MB`;
  return `${bytes === 0 ? 0 : Math.max(1, Math.round(bytes / KB))} KB`;
}

type UploadStatus = "uploading" | "done" | "failed";
interface Upload {
  id: string;
  name: string;
  size: number;
  label: string;
  progress: number;
  status: UploadStatus;
}
// Uploads a file, reporting progress from 0 to 1. Rejecting marks the file as failed.
export type UploadFile = (file: File, onProgress: (progress: number) => void) => Promise<void>;

// ---- uploads: a file that would overload the pallet is turned away before it starts ----
function useUploads(upload: UploadFile, capacity: number, maxFiles: number) {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const used = uploads.reduce((sum, item) => sum + item.size, 0);
  const patch = (id: string, change: Partial<Upload>) =>
    setUploads((current) => current.map((item) => (item.id === id ? { ...item, ...change } : item)));

  const add = (files: File[]) => {
    const rejected: string[] = [];
    let room = capacity - used;
    let slots = maxFiles - uploads.length;
    const accepted = files.filter((file) => {
      const fits = file.size <= room && slots > 0;
      if (!fits) return rejected.push(file.name) && false;
      room -= file.size;
      slots -= 1;
      return true;
    });
    const added = accepted.map((file) => ({
      file,
      item: {
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        name: file.name,
        size: file.size,
        label: fileLabel(file.name),
        progress: 0,
        status: "uploading" as const,
      },
    }));
    setUploads((current) => [...current, ...added.map(({ item }) => item)]);
    added.forEach(({ file, item }) => {
      upload(file, (progress) => patch(item.id, { progress }))
        .then(() => patch(item.id, { progress: 1, status: "done" }))
        .catch(() => patch(item.id, { status: "failed" }));
    });
    return rejected;
  };
  const remove = (id: string) => setUploads((current) => current.filter((item) => item.id !== id));
  return { uploads, used, add, remove };
}

// ---- the isometric scene: a floor seen from above and to the side ----
const COS = 0.866;
const SIN = 0.5;
function floorMatrix(gx: number, gy: number, z = 0) {
  const x = (gx - gy) * COS;
  const y = (gx + gy) * SIN - z;
  return `matrix(${COS} ${SIN} ${-COS} ${SIN} ${x} ${y})`;
}
const TOPS = { white: "fill-white stroke-sky-200", tint: "fill-sky-100 stroke-sky-300" } as const;

// A soft rounded slab: its side is copies of its outline, one every two units of height.
function IsoSlab(props: {
  gx: number; gy: number; z?: number; size: number; height: number; radius: number;
  tone?: keyof typeof TOPS; sideId: string; children?: ReactNode;
}) {
  const { gx, gy, z = 0, size, height, radius, tone = "white", sideId, children } = props;
  const face = { x: -size / 2, y: -size / 2, width: size, height: size, rx: radius };
  return (
    <g>
      {Array.from({ length: Math.ceil(height / 2) }, (_, layer) => (
        <rect key={layer} {...face} transform={floorMatrix(gx, gy, z + layer * 2)} fill={`url(#${sideId})`} />
      ))}
      <rect {...face} transform={floorMatrix(gx, gy, z + height)} className={TOPS[tone]} />
      {children && <g transform={floorMatrix(gx, gy, z + height)}>{children}</g>}
    </g>
  );
}
function SideGradient({ id, from, to }: { id: string; from: string; to: string }) {
  return (
    <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stopColor="currentColor" className={from} />
      <stop offset="1" stopColor="currentColor" className={to} />
    </linearGradient>
  );
}

// ---- the pallet: four stacks, two by two; files fill them in turn ----
const SPOTS = [{ gx: -52, gy: -52 }, { gx: 52, gy: -52 }, { gx: -52, gy: 52 }, { gx: 52, gy: 52 }];
const PALLET = { size: 236, height: 14, radius: 30 };
const BOX = { size: 84, radius: 16 };

function place(uploads: Upload[]) {
  const tops = SPOTS.map(() => PALLET.height);
  return uploads.map((upload, index) => {
    const spot = index % SPOTS.length;
    // A box still uploading stands only as tall as its progress, so the stack rises as the bytes arrive.
    const height = Math.max(2, boxHeight(upload.size) * (upload.status === "uploading" ? upload.progress : 1));
    const placed = { upload, ...SPOTS[spot], z: tops[spot], height };
    tops[spot] += height + 3;
    return placed;
  });
}

function UploadPallet({ uploads, isOver }: { uploads: Upload[]; isOver: boolean }) {
  const isReduced = useReducedMotion();
  const id = useId().replace(/:/g, "");
  const sides = { pallet: `${id}p`, box: `${id}b`, fail: `${id}f` };
  const placed = place(uploads).sort((a, b) => a.gx + a.gy - (b.gx + b.gy) || a.z - b.z);
  return (
    <svg aria-hidden viewBox="-230 -330 460 480" className="w-full max-w-md overflow-visible">
      <defs>
        <SideGradient id={sides.pallet} from="text-slate-200" to="text-slate-300" />
        <SideGradient id={sides.box} from="text-sky-100" to="text-sky-300" />
        <SideGradient id={sides.fail} from="text-amber-100" to="text-amber-300" />
      </defs>
      <motion.g animate={{ y: isOver && !isReduced ? -6 : 0 }} transition={SPRING_SOFT}>
        <IsoSlab gx={0} gy={0} {...PALLET} sideId={sides.pallet}>
          {SPOTS.map((spot) => (
            <rect
              key={`${spot.gx}-${spot.gy}`}
              x={spot.gx - BOX.size / 2}
              y={spot.gy - BOX.size / 2}
              width={BOX.size}
              height={BOX.size}
              rx={BOX.radius}
              strokeDasharray="6 6"
              strokeWidth="2"
              className={cn("fill-none transition-colors duration-200", isOver ? "stroke-sky-500" : "stroke-slate-300")}
            />
          ))}
        </IsoSlab>
        <AnimatePresence initial={false}>
          {placed.map(({ upload, gx, gy, z, height }) => (
            <motion.g
              key={upload.id}
              initial={isReduced ? false : { opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={isReduced ? { opacity: 0 } : { opacity: 0, y: -60 }}
              transition={SPRING_SOFT}
            >
              <IsoSlab
                gx={gx}
                gy={gy}
                z={z}
                height={height}
                {...BOX}
                tone={upload.status === "done" ? "white" : "tint"}
                sideId={upload.status === "failed" ? sides.fail : sides.box}
              >
                {upload.status !== "uploading" && (
                  <text
                    textAnchor="middle"
                    y="5"
                    className={cn(
                      "text-lg font-semibold tracking-widest",
                      upload.status === "failed" ? "fill-amber-700" : "fill-sky-700",
                    )}
                  >
                    {upload.label}
                  </text>
                )}
              </IsoSlab>
            </motion.g>
          ))}
        </AnimatePresence>
      </motion.g>
    </svg>
  );
}

function UploadList({ uploads, onRemove, labels }: {
  uploads: Upload[]; onRemove: (id: string) => void; labels: { remove: string; failed: string };
}) {
  return (
    <ul className="flex flex-col divide-y divide-slate-200 border-y border-slate-200">
      {uploads.map((upload) => {
        const failed = upload.status === "failed";
        return (
          <li key={upload.id} className="flex items-center gap-3 py-3 text-sm">
            <span className={cn("w-10 shrink-0 text-xs font-semibold tracking-wider", failed ? "text-amber-700" : "text-sky-700")}>
              {upload.label}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="flex justify-between gap-3">
                <span className="truncate text-slate-900">{upload.name}</span>
                <span className={cn("shrink-0 tabular-nums", failed ? "text-amber-700" : "text-slate-500")}>
                  {failed ? labels.failed : formatSize(upload.size)}
                </span>
              </span>
              {upload.status === "uploading" && (
                <span className="h-0.5 overflow-hidden rounded-full bg-slate-100">
                  <span
                    className="block h-full origin-left bg-sky-500 transition-transform duration-150"
                    style={{ transform: `scaleX(${upload.progress})` }}
                  />
                </span>
              )}
            </span>
            <button
              type="button"
              onClick={() => onRemove(upload.id)}
              aria-label={`${labels.remove} ${upload.name}`}
              className="grid size-7 shrink-0 place-items-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-slate-900"
            >
              <X aria-hidden className="size-4" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export interface PalletUploadProps {
  title: string;
  description: string;
  // Total bytes the pallet takes, and the most files.
  capacity: number;
  maxFiles: number;
  accept?: string;
  // {used} and {capacity} are filled in; {names} lists the files that did not fit.
  labels: { drop: string; browse: string; load: string; full: string; rejected: string; remove: string; failed: string };
  upload: UploadFile;
  className?: string;
}

const DOTS = { backgroundImage: "radial-gradient(currentColor 0.9px, transparent 1.1px)", backgroundSize: "5px 5px" };

// A file upload where every file becomes a box on a pallet, as tall as the file is large, stacking up as it uploads.
// The load line shows how much of the pallet is used; a file that would overload it is turned away with a reason.
export function PalletUpload({ title, description, capacity, maxFiles, accept, labels, upload, className }: PalletUploadProps) {
  const { uploads, used, add, remove } = useUploads(upload, capacity, maxFiles);
  const [isOver, setIsOver] = useState(false);
  const [rejected, setRejected] = useState<string[]>([]);
  const load = Math.min(1, used / capacity);
  const take = (files: FileList | null) => setRejected(files ? add([...files]) : []);
  const drop = (event: DragEvent) => {
    event.preventDefault();
    setIsOver(false);
    take(event.dataTransfer.files);
  };

  return (
    <section className={cn("bg-white px-5 py-20 text-slate-950 sm:py-28", className)}>
      <div className="mx-auto grid max-w-5xl items-center gap-12 lg:grid-cols-2">
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl">{title}</h2>
            <p className="mt-3 max-w-md text-pretty text-slate-600">{description}</p>
          </div>
          <div>
            <p className="flex justify-between text-sm">
              <span className="text-slate-600">
                {labels.load.replace("{used}", formatSize(used)).replace("{capacity}", formatSize(capacity))}
              </span>
              {load >= 1 && <span className="font-medium text-amber-700">{labels.full}</span>}
            </p>
            <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-100">
              <span
                className={cn("block h-full origin-left transition-transform duration-300", load > 0.85 ? "bg-amber-400" : "bg-sky-500")}
                style={{ transform: `scaleX(${load})` }}
              />
            </span>
          </div>
          {rejected.length > 0 && (
            <p role="alert" className="text-sm text-amber-700">
              {labels.rejected.replace("{names}", rejected.join(", "))}
            </p>
          )}
          {uploads.length > 0 && <UploadList uploads={uploads} onRemove={remove} labels={labels} />}
        </div>
        <label
          onDragOver={(event) => {
            event.preventDefault();
            setIsOver(true);
          }}
          onDragLeave={() => setIsOver(false)}
          onDrop={drop}
          className={cn(
            "group relative isolate flex cursor-pointer flex-col items-center overflow-hidden rounded-2xl bg-sky-950 px-6 pt-4 pb-8 ring-2 transition duration-200 has-[:focus-visible]:ring-sky-300",
            isOver ? "ring-sky-400" : "ring-transparent",
          )}
        >
          <span aria-hidden className="absolute inset-0 -z-10 text-sky-300/20" style={DOTS} />
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 -z-10 text-sky-300 transition duration-500 ease-out",
              isOver ? "scale-125 opacity-90" : "scale-75 opacity-45 group-hover:opacity-60",
            )}
            style={{ ...DOTS, maskImage: "radial-gradient(circle, black 0%, transparent 55%)" }}
          />
          <input type="file" multiple accept={accept} onChange={(event) => take(event.target.files)} className="sr-only" />
          <UploadPallet uploads={uploads} isOver={isOver} />
          <span className="text-sm font-medium text-white">{labels.drop}</span>
          <span className="mt-1 text-sm text-sky-300 underline decoration-sky-300/40 underline-offset-4 group-hover:decoration-sky-300">
            {labels.browse}
          </span>
        </label>
      </div>
    </section>
  );
}
