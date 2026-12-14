import { LinkIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SocialButton } from "@/components/ui/social-button";

export default function SocialButtonShare() {
  return (
    <div className="space-y-3">
      <p className="text-muted-foreground text-sm">Share this article</p>
      <div className="flex flex-wrap gap-2">
        <SocialButton provider="x" variant="secondary" size="sm">
          Post
        </SocialButton>
        <SocialButton provider="linkedin" variant="secondary" size="sm">
          Share
        </SocialButton>
        <SocialButton provider="facebook" variant="secondary" size="sm">
          Share
        </SocialButton>
        <Button variant="secondary" size="sm">
          <LinkIcon />
          Copy link
        </Button>
      </div>
    </div>
  );
}
