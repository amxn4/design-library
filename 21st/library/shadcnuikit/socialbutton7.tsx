import { Badge } from "@/components/ui/badge";
import {
  SocialButton,
  type SocialProvider,
} from "@/components/ui/social-button";

const providers: SocialProvider[] = ["google", "github", "microsoft"];
// Kullanıcının son giriş yöntemi, ör. bir çerezden okunur.
const lastUsed: SocialProvider = "github";

export default function SocialButtonLastUsed() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      {providers.map((provider) => (
        <div key={provider} className="relative">
          <SocialButton provider={provider} className="w-full" />
          {provider === lastUsed && (
            <Badge
              variant="secondary"
              className="pointer-events-none absolute -top-2 -right-2"
            >
              Last used
            </Badge>
          )}
        </div>
      ))}
    </div>
  );
}
