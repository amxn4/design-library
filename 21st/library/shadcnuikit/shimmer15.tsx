import { SearchIcon } from "lucide-react";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

export default function ShimmerSearch() {
  return (
    <div className="w-full max-w-sm space-y-3">
      <InputGroup>
        <InputGroupInput
          defaultValue="refund policy for annual plans"
          aria-label="Search"
        />
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
      </InputGroup>
      <p role="status" className="shimmer text-muted-foreground text-sm">
        Searching 1,248 help articles…
      </p>
    </div>
  );
}
