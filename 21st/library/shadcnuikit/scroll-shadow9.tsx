import * as React from "react";

import { ScrollShadow } from "@/components/ui/scroll-shadow";
import { Separator } from "@/components/ui/separator";

const tags = Array.from({ length: 40 }, (_, index) => `v1.4.0-beta.${40 - index}`);

export default function ScrollShadowWithScrollbar() {
  const headingId = React.useId();

  return (
    <ScrollShadow
      scrollbar="always"
      size={32}
      aria-labelledby={headingId}
      className="h-72 w-48 rounded-md border"
    >
      <div className="p-4">
        <h4 id={headingId} className="mb-4 text-sm leading-none font-medium">
          Tags
        </h4>
        {tags.map((tag) => (
          <React.Fragment key={tag}>
            <div className="text-sm">{tag}</div>
            <Separator className="my-2" />
          </React.Fragment>
        ))}
      </div>
    </ScrollShadow>
  );
}
