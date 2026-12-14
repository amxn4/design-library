import type { HTMLAttributes } from "react";
import {
  connectDot,
  type StatusDotProps as CoreStatusDotProps,
} from "@/components/ui/status-dot-utils/states-connect";
import { reactNormalizer } from "@/components/ui/status-dot-utils/normalize-props";

/** No children: a dot stands beside a word, never holds one. */
export interface StatusDotProps
  extends
    CoreStatusDotProps,
    Omit<HTMLAttributes<HTMLSpanElement>, "children"> {}

export function StatusDot({ tone, ...rest }: StatusDotProps) {
  const api = connectDot({ tone }, reactNormalizer);
  return <span {...rest} {...api.rootProps} />;
}

export default StatusDot;
