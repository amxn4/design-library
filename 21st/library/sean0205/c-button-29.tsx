import { Button } from "@/components/ui/button";
import { ArrowUpRight } from "lucide-react";

export default function LinkButtonWithIcon() {
  return (
    <Button variant="link" className="group/link-button">
      View Documentation
      <ArrowUpRight
        aria-hidden="true"
        className="transition-transform group-hover/link-button:rotate-45"
      />
    </Button>
  );
}
