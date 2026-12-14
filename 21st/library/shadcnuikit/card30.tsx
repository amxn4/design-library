import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CardWithFooterActions() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Publish changes?</CardTitle>
        <CardDescription>
          Your edits will be visible to everyone with access to this page.
        </CardDescription>
      </CardHeader>
      <CardFooter className="justify-end gap-2">
        <Button variant="outline">Cancel</Button>
        <Button>Publish</Button>
      </CardFooter>
    </Card>
  );
}
