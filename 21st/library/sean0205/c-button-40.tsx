import { SearchIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd-1";

export default function ButtonWithShortcut() {
  return (
    <Button variant="outline" aria-label="Search (Command K)">
      <SearchIcon aria-hidden="true" />
      <span>Search</span>
      <span aria-hidden="true" className="inline-flex items-center gap-1">
        <Kbd>⌘</Kbd>
        <Kbd>K</Kbd>
      </span>
    </Button>
  );
}
