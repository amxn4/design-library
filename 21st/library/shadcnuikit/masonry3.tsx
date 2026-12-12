"use client";

import { Masonry } from "@/components/ui/masonry";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";

const tiles = [
  140, 90, 180, 120, 160, 100, 200, 130, 110, 170, 150, 95, 135, 185,
].map((height, index) => ({ id: index + 1, height }));

export default function MasonryMinColumnWidth() {
  return (
    <div className="h-80 w-full max-w-2xl overflow-hidden rounded-xl border">
      <ResizablePanelGroup direction="horizontal">
        <ResizablePanel defaultSize={75} minSize={30}>
          <div className="h-full overflow-y-auto p-3">
            <Masonry
              aria-label="Tiles"
              columnWidth={120}
              maxColumns={5}
              gap={8}
            >
              {tiles.map((tile) => (
                <div
                  key={tile.id}
                  style={{ height: tile.height }}
                  className="bg-muted text-muted-foreground flex items-center justify-center rounded-md text-sm font-medium tabular-nums"
                >
                  {tile.id}
                </div>
              ))}
            </Masonry>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize={25} minSize={10}>
          <div className="text-muted-foreground flex h-full items-center justify-center p-4 text-center text-xs text-balance">
            Drag the handle to fit more or fewer columns
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
}
