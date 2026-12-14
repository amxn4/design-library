import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";

const releases = [
  { version: "v2.8.0", note: "Added saved filters to every table view." },
  { version: "v2.7.3", note: "Fixed a crash when exporting large reports." },
  { version: "v2.7.2", note: "Faster search across archived projects." },
  { version: "v2.7.1", note: "New keyboard shortcut for quick capture." },
  { version: "v2.7.0", note: "Introduced shared workspaces for teams." },
  { version: "v2.6.4", note: "Improved contrast in the dark theme." },
  { version: "v2.6.3", note: "Calendar sync now runs every five minutes." },
  { version: "v2.6.2", note: "Attachments can be renamed after upload." },
];

export default function CardScrollableContent() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Changelog</CardTitle>
        <CardDescription>Recent updates to the app.</CardDescription>
      </CardHeader>
      <CardContent className="px-0">
        <ScrollArea className="h-56 px-(--card-spacing)">
          <ul className="divide-y">
            {releases.map((release) => (
              <li key={release.version} className="flex flex-col gap-0.5 py-2.5">
                <span className="font-medium tabular-nums">{release.version}</span>
                <span className="text-muted-foreground">{release.note}</span>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
