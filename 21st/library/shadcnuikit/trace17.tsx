import { ActivityIcon, DatabaseIcon, KeyRoundIcon, ServerIcon, ZapIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace";

type Span = {
  id: string;
  name: string;
  icon: typeof ServerIcon;
  ms: number;
  attributes: Record<string, string>;
  children?: Span[];
};

const root: Span = {
  id: "root",
  name: "GET /api/orders",
  icon: ServerIcon,
  ms: 412,
  attributes: { "http.status_code": "200", "http.route": "/api/orders", "service.name": "storefront" },
  children: [
    {
      id: "auth",
      name: "auth.verify_session",
      icon: KeyRoundIcon,
      ms: 18,
      attributes: { "session.provider": "cookie", "user.role": "admin" },
    },
    {
      id: "db",
      name: "db.query orders",
      icon: DatabaseIcon,
      ms: 286,
      attributes: { "db.system": "postgresql", "db.rows": "1,240", "db.statement": "SELECT * FROM orders WHERE ..." },
      children: [
        {
          id: "pool",
          name: "pg.pool.connect",
          icon: ActivityIcon,
          ms: 12,
          attributes: { "pool.idle": "3", "pool.size": "10" },
        },
      ],
    },
    {
      id: "cache",
      name: "redis.set orders:page:1",
      icon: ZapIcon,
      ms: 9,
      attributes: { "db.system": "redis", "cache.ttl": "60s" },
    },
  ],
};

const slowest = "db";

function SpanRow({ span }: { span: Span }) {
  const share = Math.round((span.ms / root.ms) * 100);
  return (
    <TraceCollapsible defaultOpen={span.id === "root"}>
      <TraceCollapsibleTrigger>
        <TraceLine>
          <TraceIcon>
            <span.icon />
          </TraceIcon>
          <TraceTitle className="font-mono text-xs">{span.name}</TraceTitle>
          {span.id === slowest && (
            <Badge variant="outline" className="text-warning shrink-0">
              Slowest
            </Badge>
          )}
          <Progress value={share} aria-hidden="true" className="ms-auto h-1 w-12 shrink-0" />
          <TraceDescription className="w-12 text-end">
            {span.ms}ms<span className="sr-only">, {share}% of the request</span>
          </TraceDescription>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-xs">
          {Object.entries(span.attributes).map(([key, value]) => (
            <div key={key} className="contents">
              <dt className="text-muted-foreground">{key}</dt>
              <dd className="text-foreground truncate">{value}</dd>
            </div>
          ))}
        </dl>
        {span.children && (
          <Trace>
            {span.children.map((child) => (
              <SpanRow key={child.id} span={child} />
            ))}
          </Trace>
        )}
      </TraceCollapsibleContent>
    </TraceCollapsible>
  );
}

export default function TraceRequestSpansDemo() {
  return (
    <Trace className="max-w-md">
      <SpanRow span={root} />
    </Trace>
  );
}
