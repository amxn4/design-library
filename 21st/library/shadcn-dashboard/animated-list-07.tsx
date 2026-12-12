"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { cn } from "@/lib/utils";

type Message = {
  id: string;
  initials: string;
  name: string;
  preview: string;
  tone: string;
};

type SwipeToDeleteProps = {
  items?: Message[];
  onDelete?: (item: Message) => void;
  onRestore?: (item: Message) => void;
};

const defaultItems: Message[] = [
  {
    id: "maya",
    initials: "MR",
    name: "Maya Reed",
    preview: "Lunch on Friday?",
    tone: "bg-amber-300",
  },
  {
    id: "leo",
    initials: "LC",
    name: "Leo Chen",
    preview: "Invoice #2041 attached",
    tone: "bg-teal-400",
  },
  {
    id: "ava",
    initials: "AP",
    name: "Ava Patel",
    preview: "Design review notes",
    tone: "bg-sky-400",
  },
];

const THRESHOLD = 0.4;

export default function SwipeToDelete({
  items = defaultItems,
  onDelete,
  onRestore,
}: SwipeToDeleteProps) {
  const [removed, setRemoved] = useState<string[]>([]);
  const [last, setLast] = useState<Message | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const remove = (item: Message) => {
    setRemoved((list) => [...list, item.id]);
    setLast(item);
    onDelete?.(item);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLast(null), 5000);
  };

  const undo = () => {
    if (!last) return;
    setRemoved((list) => list.filter((id) => id !== last.id));
    onRestore?.(last);
    setLast(null);
  };

  const visible = items.filter((item) => !removed.includes(item.id));

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <AnimatePresence initial={false}>
        {visible.map((item) => (
          <SwipeRow key={item.id} item={item} onRemove={() => remove(item)} />
        ))}
      </AnimatePresence>

      {visible.length === 0 && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          Inbox zero
        </p>
      )}

      <div
        aria-live="polite"
        className="flex min-h-8 items-center justify-center gap-1.5 text-sm text-muted-foreground"
      >
        {last ? (
          <>
            {last.name} deleted
            <Button
              type="button"
              variant="link"
              size="sm"
              onClick={undo}
              className="h-auto p-0 font-semibold text-foreground hover:cursor-pointer"
            >
              Undo
            </Button>
          </>
        ) : (
          "Swipe a row left to delete"
        )}
      </div>
    </div>
  );
}

function SwipeRow({ item, onRemove }: { item: Message; onRemove: () => void }) {
  const reduce = useReducedMotion() ?? false;
  const rowRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [armed, setArmed] = useState(false);
  const reveal = useTransform(x, (v) => Math.min(1, -v / 60));

  const width = () => rowRef.current?.offsetWidth ?? 320;

  const throwAway = async () => {
    await animate(x, -width() - 16, {
      duration: reduce ? 0 : 0.25,
      ease: "easeIn",
    });
    onRemove();
  };

  return (
    <motion.div
      ref={rowRef}
      layout={!reduce}
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: "auto" }}
      exit={{ opacity: 0, height: 0, marginTop: -8 }}
      transition={{ duration: reduce ? 0 : 0.3, ease: [0.65, 0, 0.35, 1] }}
      className="relative overflow-hidden rounded-xl"
    >
      <motion.div
        aria-hidden="true"
        style={{ opacity: reveal }}
        className="absolute inset-0 flex items-center justify-end gap-1.5 rounded-xl bg-destructive px-4 text-sm font-semibold text-background dark:text-foreground"
      >
        <motion.span
          animate={
            armed ? { rotate: -20, scale: 1.2, y: -2 } : { rotate: 0, scale: 1 }
          }
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
          className="inline-flex"
        >
          <Trash2 className="size-4" />
        </motion.span>
        Delete
      </motion.div>

      <motion.div
        drag={reduce ? false : "x"}
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.9, right: 0.05 }}
        style={{ x }}
        onDrag={() => setArmed(-x.get() > width() * THRESHOLD)}
        onDragEnd={(_, info) => {
          const far = -x.get() > width() * THRESHOLD;
          if (far || info.velocity.x < -700) throwAway();
          else setArmed(false);
        }}
        tabIndex={0}
        aria-label={`${item.name}: ${item.preview}. Press Delete to remove.`}
        onKeyDown={(e) => {
          if (e.key === "Delete" || e.key === "Backspace") {
            e.preventDefault();
            setArmed(true);
            throwAway();
          }
        }}
        className="relative cursor-grab touch-pan-y rounded-xl outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
      >
        <Item
          variant="outline"
          className="h-14 gap-2.5 rounded-xl bg-background px-2 py-0"
        >
          <ItemMedia>
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-full text-xs font-bold text-gray-950",
                item.tone,
              )}
            >
              {item.initials}
            </span>
          </ItemMedia>
          <ItemContent>
            <ItemTitle className="font-semibold">{item.name}</ItemTitle>
            <ItemDescription className="text-xs">
              {item.preview}
            </ItemDescription>
          </ItemContent>
        </Item>
      </motion.div>
    </motion.div>
  );
}
