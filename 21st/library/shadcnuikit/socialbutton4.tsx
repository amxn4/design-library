import {
  SocialButton,
  type SocialProvider,
  socialProviders,
} from "@/components/ui/social-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const providers: SocialProvider[] = [
  "google",
  "apple",
  "github",
  "microsoft",
  "x",
];

export default function SocialButtonIconOnly() {
  return (
    <div className="flex gap-2">
      {providers.map((provider) => (
        <Tooltip key={provider}>
          <TooltipTrigger asChild>
            <SocialButton provider={provider} size="icon-lg" />
          </TooltipTrigger>
          <TooltipContent>{socialProviders[provider]}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  );
}
