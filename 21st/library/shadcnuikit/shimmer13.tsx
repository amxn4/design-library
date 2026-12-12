import { FileTextIcon } from "lucide-react";

import {
  Item,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Progress } from "@/components/ui/progress";

export default function ShimmerUpload() {
  return (
    <Item variant="outline" className="w-full max-w-sm">
      <ItemMedia variant="icon">
        <FileTextIcon />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>annual-report.pdf</ItemTitle>
        <ItemDescription className="shimmer">
          Uploading · 4.2 of 12 MB
        </ItemDescription>
        <Progress value={35} className="mt-2" aria-label="Upload progress" />
      </ItemContent>
    </Item>
  );
}
