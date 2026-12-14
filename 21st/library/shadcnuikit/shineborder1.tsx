import { SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderBasic() {
  return (
    <Card className="relative w-full max-w-sm">
      <ShineBorder />
      <CardHeader>
        <CardTitle>Upgrade to Pro</CardTitle>
        <CardDescription>
          Unlock unlimited projects, priority support and advanced analytics.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button className="w-full">
          <SparklesIcon />
          Upgrade now
        </Button>
      </CardFooter>
    </Card>
  );
}
