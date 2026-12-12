import { UploadIcon } from "lucide-react";

import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderDropZone() {
  return (
    <label className="bg-background hover:bg-muted/40 relative flex w-full max-w-sm cursor-pointer flex-col items-center gap-2 rounded-xl px-6 py-10 text-center transition-colors">
      <ShineBorder
        variant="dashed"
        borderWidth={1.5}
        duration={1}
        color="var(--muted-foreground)"
      />
      <span className="bg-muted flex size-10 items-center justify-center rounded-full">
        <UploadIcon className="size-4" />
      </span>
      <span className="text-sm font-medium">Drop files to upload</span>
      <span className="text-muted-foreground text-xs">
        PNG, JPG or PDF up to 10 MB
      </span>
      <input type="file" className="sr-only" />
    </label>
  );
}
