import { FileTextIcon } from "lucide-react";

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Progress } from "@/components/ui/progress";
import { ShineBorder } from "@/components/ui/shine-border";
import { Spinner } from "@/components/ui/spinner";

export default function ShineBorderProcessing() {
  return (
    <Item variant="outline" className="bg-background relative w-full max-w-sm">
      <ShineBorder variant="beam" duration={2.5} className="-inset-px" />
      <ItemMedia variant="icon">
        <FileTextIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>quarterly-report.pdf</ItemTitle>
        <ItemDescription>Extracting tables and charts...</ItemDescription>
        <Progress
          value={64}
          className="mt-2"
          aria-label="Processing progress"
        />
      </ItemContent>
      <Spinner className="text-muted-foreground self-start" />
    </Item>
  );
}
