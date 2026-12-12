import { Button } from "@/components/ui/button";
import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
} from "@/components/ui/comparison";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function Wireframe() {
  return (
    <div className="flex size-full items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-xs flex-col gap-4 rounded-xl border-2 border-dashed border-primary/40 p-6">
        <div className="flex flex-col gap-2">
          <div className="h-5 w-32 rounded-sm bg-primary/15" />
          <div className="h-3 w-48 rounded-sm bg-primary/10" />
        </div>
        {[0, 1].map((field) => (
          <div key={field} className="flex flex-col gap-2">
            <div className="h-3 w-16 rounded-sm bg-primary/15" />
            <div className="h-9 rounded-md border border-dashed border-primary/40" />
          </div>
        ))}
        <div className="h-9 rounded-md bg-primary/20" />
      </div>
    </div>
  );
}

function Implementation() {
  return (
    <div className="flex size-full items-center justify-center bg-background p-6">
      <div className="flex w-full max-w-xs flex-col gap-4 rounded-xl border p-6 shadow-sm">
        <div className="flex flex-col gap-1">
          <h3 className="font-semibold">Create account</h3>
          <p className="text-muted-foreground text-sm">Start your 14 day free trial.</p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="comparison-email">Email</Label>
          <Input id="comparison-email" placeholder="you@company.com" tabIndex={-1} />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="comparison-password">Password</Label>
          <Input id="comparison-password" type="password" placeholder="8+ characters" tabIndex={-1} />
        </div>
        <Button tabIndex={-1}>Get started</Button>
      </div>
    </div>
  );
}

export default function ComparisonDesignBuild() {
  return (
    <div className="flex w-full max-w-2xl flex-col items-center gap-3">
      <Comparison
        handleOnly
        aria-label="Design and implementation"
        className="aspect-auto h-96"
      >
        <ComparisonItem position="after">
          <Implementation />
          <ComparisonLabel>Build</ComparisonLabel>
        </ComparisonItem>
        <ComparisonItem position="before" aria-hidden="true">
          <Wireframe />
          <ComparisonLabel>Design</ComparisonLabel>
        </ComparisonItem>
        <ComparisonHandle variant="pill" />
      </Comparison>
      <p className="text-muted-foreground text-sm">
        Only the handle moves the divider, so the rest of the area stays free.
      </p>
    </div>
  );
}
