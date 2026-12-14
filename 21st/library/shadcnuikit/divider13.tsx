import { Button } from "@/components/ui/button";
import { Divider } from "@/components/ui/divider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function DividerVerticalText() {
  return (
    <div className="flex w-full max-w-lg items-stretch gap-6">
      <div className="flex flex-1 flex-col justify-center gap-2">
        <Button variant="outline">Continue with Google</Button>
        <Button variant="outline">Continue with GitHub</Button>
      </div>
      <Divider orientation="vertical" contentClassName="text-xs">
        OR
      </Divider>
      <div className="flex flex-1 flex-col gap-2">
        <Label htmlFor="divider-email">Email</Label>
        <Input id="divider-email" type="email" placeholder="name@company.com" />
        <Button>Send magic link</Button>
      </div>
    </div>
  );
}
