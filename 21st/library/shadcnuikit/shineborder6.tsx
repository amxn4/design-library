import { MailIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderFocusInput() {
  return (
    <form className="flex w-full max-w-sm gap-2">
      {/* Beklerken soluk bir huzme döner, alan odaklanınca tam parlar. */}
      <div className="group relative flex-1 rounded-md">
        <ShineBorder
          variant="beam"
          borderWidth={1.5}
          duration={3}
          className="opacity-30 transition-opacity group-focus-within:opacity-100"
        />
        <InputGroup className="bg-background">
          <InputGroupInput
            type="email"
            placeholder="you@company.com"
            aria-label="Email"
          />
          <InputGroupAddon>
            <MailIcon />
          </InputGroupAddon>
        </InputGroup>
      </div>
      <Button type="submit">Subscribe</Button>
    </form>
  );
}
