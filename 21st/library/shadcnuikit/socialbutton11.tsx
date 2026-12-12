import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { SocialButton } from "@/components/ui/social-button";

export default function SocialButtonCommunity() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Join the community</CardTitle>
        <CardDescription>
          Ask questions, share what you build and get early access to new
          releases.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-2">
        <SocialButton provider="discord" variant="brand" className="w-full">
          Join on Discord
        </SocialButton>
        <SocialButton provider="slack" className="w-full">
          Join the Slack workspace
        </SocialButton>
      </CardContent>
    </Card>
  );
}
