import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
} from "@/components/ui/comparison";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

function ProjectCard() {
  return (
    <Card className="w-full max-w-sm gap-4">
      <CardHeader className="flex items-center gap-3">
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" alt="" />
          <AvatarFallback>NL</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <CardTitle>Northline redesign</CardTitle>
          <CardDescription>Updated 2 hours ago</CardDescription>
        </div>
        <Badge variant="secondary">Active</Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium tabular-nums">68%</span>
          </div>
          <Progress value={68} />
        </div>
        <div className="flex items-center justify-between text-sm">
          <span>Email updates</span>
          <Switch defaultChecked tabIndex={-1} aria-label="Email updates" />
        </div>
        <Button className="w-full" tabIndex={-1}>
          Open project
        </Button>
      </CardContent>
    </Card>
  );
}

function Preview({ theme }: { theme: "light" | "dark" }) {
  return (
    <div
      className={cn(
        theme,
        "flex size-full items-center justify-center bg-muted p-6 text-foreground",
      )}
    >
      <ProjectCard />
    </div>
  );
}

export default function ComparisonThemes() {
  return (
    <Comparison
      aria-label="Light and dark theme"
      className="aspect-auto h-104 max-w-2xl"
    >
      <ComparisonItem position="after" aria-hidden="true">
        <Preview theme="dark" />
        <ComparisonLabel>Dark</ComparisonLabel>
      </ComparisonItem>
      <ComparisonItem position="before">
        <Preview theme="light" />
        <ComparisonLabel>Light</ComparisonLabel>
      </ComparisonItem>
      <ComparisonHandle />
    </Comparison>
  );
}
