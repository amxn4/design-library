"use client";

import * as React from "react";
import { GitCommitHorizontalIcon, RotateCwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

type Status = "ready" | "building" | "failed";

type Deployment = {
  environment: string;
  status: Status;
  commit: string;
  hash: string;
  time: string;
};

const initialDeployments: Deployment[] = [
  {
    environment: "Production",
    status: "ready",
    commit: "Fix checkout tax rounding",
    hash: "a3f91c2",
    time: "12m ago",
  },
  {
    environment: "Preview",
    status: "building",
    commit: "Add saved carts to account page",
    hash: "7be04d1",
    time: "2m ago",
  },
  {
    environment: "Staging",
    status: "failed",
    commit: "Upgrade image pipeline to v3",
    hash: "c58e2a9",
    time: "48m ago",
  },
];

const statusLabel: Record<Status, string> = {
  ready: "Ready",
  building: "Building",
  failed: "Failed",
};

const statusDot: Record<Status, string> = {
  ready: "bg-success",
  building: "bg-warning animate-pulse",
  failed: "bg-destructive",
};

export default function CardDeploymentStatus() {
  const [deployments, setDeployments] = React.useState(initialDeployments);
  const hasFailed = deployments.some((item) => item.status === "failed");
  const healthy = deployments.filter((item) => item.status === "ready").length;

  const [redeploying, setRedeploying] = React.useState<string[]>([]);

  React.useEffect(() => {
    if (redeploying.length === 0) return;
    const timer = setTimeout(() => {
      setDeployments((items) =>
        items.map((item) =>
          redeploying.includes(item.environment)
            ? { ...item, status: "ready", time: "Just now" }
            : item,
        ),
      );
      setRedeploying([]);
    }, 2500);
    return () => clearTimeout(timer);
  }, [redeploying]);

  function redeploy() {
    setRedeploying(
      deployments
        .filter((item) => item.status === "failed")
        .map((item) => item.environment),
    );
    setDeployments((items) =>
      items.map((item) =>
        item.status === "failed" ? { ...item, status: "building" } : item,
      ),
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Deployments</CardTitle>
        <CardDescription>northwind-store on main</CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasFailed}
            onClick={redeploy}
          >
            <RotateCwIcon data-icon="inline-start" />
            Redeploy
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {deployments.map((item, index) => (
          <React.Fragment key={item.environment}>
            {index > 0 && <Separator />}
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  "mt-1.5 size-2 shrink-0 rounded-full",
                  statusDot[item.status],
                )}
              />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{item.environment}</span>
                  <span
                    className={cn(
                      "text-muted-foreground flex items-center gap-1.5 text-xs",
                      item.status === "failed" && "text-destructive",
                    )}
                  >
                    {item.status === "building" && (
                      <Spinner className="size-3" />
                    )}
                    {statusLabel[item.status]}
                  </span>
                </div>
                <p className="text-muted-foreground truncate">{item.commit}</p>
                <div className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <GitCommitHorizontalIcon className="size-3.5" />
                  <span className="font-mono">{item.hash}</span>
                  <span>·</span>
                  <span>{item.time}</span>
                </div>
              </div>
            </div>
          </React.Fragment>
        ))}
      </CardContent>
      <CardFooter className="text-muted-foreground text-xs">
        {healthy} of {deployments.length} environments healthy
      </CardFooter>
    </Card>
  );
}
