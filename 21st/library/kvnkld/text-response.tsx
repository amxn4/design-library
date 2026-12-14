import type { ReactNode } from "react";

export function TextResponse({ children }: { children?: ReactNode }) {
  return <div className="text-response-prose">{children}</div>;
}

export default TextResponse;
