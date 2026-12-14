import { Settings2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function OutlineButtonWithIcon() {
  return (
    <Button variant="outline">
      Options
      <Settings2Icon aria-hidden="true" />
    </Button>
  );
}
