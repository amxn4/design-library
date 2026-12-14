import { CircleCheck, FileText, PenLine, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Step = {
  title: string;
  date?: string;
  link?: string;
  icon: LucideIcon;
  done?: boolean;
};

const steps: Step[] = [
  {
    title: "Credit check approved",
    date: "Nov 10, 10:40",
    icon: CircleCheck,
    done: true,
  },
  {
    title: "Lease offer sent",
    date: "Nov 12, 13:24",
    link: "View offer",
    icon: CircleCheck,
    done: true,
  },
  {
    title: "Upload documents",
    link: "Upload and send documents",
    icon: FileText,
  },
  { title: "Sign the lease", link: "Preview lease template", icon: PenLine },
];

export default function ApplicationStatusTimeline() {
  return (
    <Card className="mx-auto w-full max-w-md">
      <CardHeader className="flex items-center gap-3 border-b">
        <img
          src="https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=200&q=80&auto=format&fit=crop"
          alt="Bright living room with a sofa and plants"
          className="size-14 shrink-0 rounded-lg object-cover"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <CardTitle>Maple Court, Unit 4B</CardTitle>
          <CardDescription className="text-xs">
            Expected monthly rent
          </CardDescription>
        </div>
        <p className="text-xl font-semibold tracking-tight tabular-nums">
          $2,450
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground text-sm">Application</span>
          <Badge variant="outline">
            <span className="bg-warning size-1.5 rounded-full" />
            Awaiting documents
          </Badge>
        </div>
        <ol>
          {steps.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[auto_1fr] gap-x-3">
              <div className="flex flex-col items-center">
                <span
                  className={cn(
                    "bg-background flex size-7 items-center justify-center rounded-full border",
                    step.done ? "text-success" : "text-muted-foreground",
                  )}
                >
                  <step.icon className="size-3.5" />
                </span>
                {index < steps.length - 1 && (
                  <span className="bg-border w-px flex-1" />
                )}
              </div>
              <div
                className={cn(
                  "flex flex-col items-start gap-0.5 pt-1",
                  index < steps.length - 1 && "pb-5",
                )}
              >
                <p className="text-sm font-medium">{step.title}</p>
                {step.date && (
                  <time className="text-muted-foreground text-xs">
                    {step.date}
                  </time>
                )}
                {step.link && (
                  <Button
                    variant="link"
                    size="sm"
                    className="h-auto p-0 text-xs"
                    asChild
                  >
                    <a href="#">{step.link}</a>
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ol>
      </CardContent>
      <CardFooter>
        <Button variant="outline" size="sm" className="w-full">
          Manage application
        </Button>
      </CardFooter>
    </Card>
  );
}
