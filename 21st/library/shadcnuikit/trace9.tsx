import { FileCodeIcon, FolderSearchIcon } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Trace,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

const files = [
  { path: "app/(app)/settings/billing/page.tsx", lines: 142 },
  { path: "lib/billing/plans.ts", lines: 88 },
  { path: "lib/billing/stripe.ts", lines: 203 },
  { path: "components/billing/plan-picker.tsx", lines: 117 },
];

export default function TraceDrawerDemo() {
  return (
    <Trace className="max-w-sm">
      <Drawer direction="right">
        <DrawerTrigger>
          <TraceLine>
            <TraceIcon>
              <FolderSearchIcon />
            </TraceIcon>
            <TraceTitle>Explored {files.length} files</TraceTitle>
          </TraceLine>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Explored {files.length} files</DrawerTitle>
            <DrawerDescription>Files read while planning the billing change.</DrawerDescription>
          </DrawerHeader>
          <Trace className="px-4">
            {files.map((file) => (
              <TraceLine key={file.path}>
                <TraceIcon>
                  <FileCodeIcon />
                </TraceIcon>
                <TraceTitle className="font-mono text-xs">{file.path}</TraceTitle>
                <TraceDescription className="ms-auto">{file.lines} lines</TraceDescription>
              </TraceLine>
            ))}
          </Trace>
        </DrawerContent>
      </Drawer>
    </Trace>
  );
}
