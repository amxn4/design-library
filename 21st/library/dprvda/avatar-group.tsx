"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";
import { useComponentDefaults } from "../../runtime/appearance";
import type { AvatarGroupDefaults } from "./defaults";
export type { AvatarGroupDefaults } from "./defaults";

import { useRef, useState, type CSSProperties, type Ref } from "react";
import { Avatar, type AvatarSize, type PresenceStatus } from "../avatar/avatar";
import { Tooltip, TooltipGroup } from "../tooltip/tooltip";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useFit } from "../../hooks/use-fit";
import { useFlip } from "../../hooks/use-flip";
import { cn } from "../../lib/utils";
import styles from "./avatar-group.module.css";

export interface AvatarGroupMember {
  /** Human-readable name of this record. Required. */
  name: string;
  /** URL of the media asset. Omitted by default. */
  src?: string;
  /** Current state of this record. Omitted by default. */
  status?: PresenceStatus;
}

export interface AvatarGroupClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the member part; no override by default. */
  member?: string;
  /** Classes for the avatar part; no override by default. */
  avatar?: string;
  /** Classes for the more part; no override by default. */
  more?: string;
  /** Classes for the count part; no override by default. */
  count?: string;
}

export interface AvatarGroupProps {
  /** People whose avatars appear in display order. Required. */
  members: AvatarGroupMember[];
  /** Most faces shown before "+N". Default 4. A narrower room shows fewer (at least one) and gives them back as it
   *  grows; in a flex row the group shrinks like text would, so a tight header folds faces instead of overflowing. */
  max?: number;
  /** Avatar size; defaults to md. @deprecated The value xs aliases compact={true}. */
  size?: Exclude<AvatarSize, "xl">;
  /** Use the smallest avatar group; defaults to false and overrides size=xs. */
  compact?: boolean;
  /** The group's name: "Project members". */
  label?: string;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: AvatarGroupClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}

const SIZE: Record<NonNullable<AvatarGroupProps["size"]>, string | undefined> = {
  xs: styles.xs,
  sm: styles.sm,
  md: undefined,
  lg: styles.lg,
};

/** A team in a small space: overlapping faces, each named on hover or focus, and "+N" naming the rest. The room decides
 *  how many faces show (up to `max`): faces that fold go into "+N", whose count comes up anew, and come back as the room grows. */
export function AvatarGroup({
  members,
  max = 4,
  size: sizeProp,
  compact,
  label: labelProp,
  className,
  classNames,
  style,
  ref,
}: AvatarGroupProps) {
  const i18n = useMessages("avatar-group", englishMessages);
  const label = labelProp === undefined ? i18n("label") : labelProp;
  const scopeDefaults = useComponentDefaults<AvatarGroupDefaults>("avatar-group", ["size"]);
  const requestedSize = sizeProp ?? scopeDefaults.size ?? "md";
  useDeprecatedProp("AvatarGroup", 'size="xs"', "compact", requestedSize === "xs");
  const regularSize = requestedSize === "xs" ? "md" : requestedSize;
  const size = compact === undefined ? requestedSize : compact ? "xs" : regularSize;

  const row = useRef<HTMLDivElement>(null);
  const rowRef = useComposedRef(row, ref);
  const candidates = Math.min(Math.max(1, max), members.length);
  // the faces that may show, by name and position: a stable key, so the same members built afresh are not a new set
  const faceSet = `${size}\u0001${members
    .slice(0, candidates)
    .map((m) => `${m.name}\u0000${m.src ?? ""}\u0000${m.status ?? ""}`)
    .join("\u0001")}\u0001${members.length > candidates ? "+" : ""}`;
  const fits = useFit(row, { items: candidates, lines: 1, min: 1 }, faceSet);
  // a face that comes back grows in, and "+N" slides along to make room
  useFlip(row, { ghost: false });
  const shown = members.slice(0, Math.min(candidates, fits));
  const rest = members.slice(shown.length);
  // a count that changes because the room did comes up into place (the first render plays nothing)
  const [seenRest, setSeenRest] = useState(rest.length);
  const [changes, setChanges] = useState(0);
  if (seenRest !== rest.length) {
    setSeenRest(rest.length);
    setChanges((n) => n + 1);
  }
  // earlier faces sit on top; z is a run-time value, passed as a private custom property
  const z = (i: number) => ({ "--_z": shown.length + 1 - i, "--_i": i }) as CSSProperties;
  // its natural width (every face that may show, and "+N" when some never do): the basis it shrinks from in a flex row
  const natural = { "--_count": candidates + (members.length > candidates ? 1 : 0), ...style } as CSSProperties;
  const named = rest.slice(0, 8).map((m) => m.name);
  const restNames =
    rest.length > named.length
      ? i18n("moreNames", { names: i18n.list(named), count: rest.length - named.length })
      : i18n.list(named);
  return (
    <TooltipGroup>
      <div
        role="group"
        aria-label={i18n("memberCount", { label, count: members.length })}
        data-slot="avatar-group"
        className={cn(styles.root, SIZE[size], classNames?.root, className)}
        style={natural}
        ref={rowRef}
      >
        {shown.map((m, i) => (
          <Tooltip key={`${m.name}-${i}`} content={m.name}>
            <span
              tabIndex={0}
              data-slot="avatar-group-member"
              data-fit-item
              data-flip={`${m.name}-${i}`}
              className={cn(styles.member, classNames?.member)}
              style={z(i)}
            >
              <Avatar name={m.name} src={m.src} size={size} status={m.status} className={classNames?.avatar} />
            </span>
          </Tooltip>
        ))}
        {rest.length > 0 && (
          <Tooltip content={restNames}>
            <span
              tabIndex={0}
              data-slot="avatar-group-more"
              data-fit-more
              data-flip="more"
              className={cn(styles.member, classNames?.more)}
              style={z(shown.length)}
            >
              <span
                role="img"
                data-slot="avatar-group-count"
                aria-label={i18n("andMore", { length: rest.length, value: i18n.list(rest.map((m) => m.name)) })}
                className={cn(styles.more, "font-numeric", classNames?.count)}
              >
                +
                <span key={rest.length} data-changed={changes > 0 || undefined} className={styles.count}>
                  {rest.length}
                </span>
              </span>
            </span>
          </Tooltip>
        )}
      </div>
    </TooltipGroup>
  );
}

export default AvatarGroup;
