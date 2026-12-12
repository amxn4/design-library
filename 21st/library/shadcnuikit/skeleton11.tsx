import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemGroup,
  ItemMedia,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";

const widths = ["w-4/5", "w-3/5", "w-11/12", "w-2/3"];

export default function SkeletonNotifications() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm" disabled>
            Mark all as read
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent
        aria-busy="true"
        className="px-2 **:data-[slot=skeleton]:motion-reduce:animate-none"
      >
        <span className="sr-only">Loading notifications...</span>
        <ItemGroup className="gap-1">
          {widths.map((width, index) => (
            <Item key={index} size="sm">
              <ItemMedia>
                <Skeleton className="size-8 rounded-full" />
              </ItemMedia>
              <ItemContent className="gap-2">
                <Skeleton className={cn("h-3.5", width)} />
                <Skeleton className="h-3 w-16" />
              </ItemContent>
              <ItemActions>
                <Skeleton className="size-2 rounded-full" />
              </ItemActions>
            </Item>
          ))}
        </ItemGroup>
      </CardContent>
    </Card>
  );
}
