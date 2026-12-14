"use client";

import * as React from "react";
import { EyeIcon, ZapIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import {
  Tour,
  TourArrow,
  TourClose,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourPrev,
  TourProgress,
  TourTitle,
  TourTrigger,
  type TourStep,
} from "@/components/ui/tour";

type Side = NonNullable<TourStep["side"]>;
type Align = NonNullable<TourStep["align"]>;

const sides: Side[] = ["top", "right", "bottom", "left"];
const aligns: Align[] = ["start", "center", "end"];

export default function TourPlacementSpotlight() {
  const [side, setSide] = React.useState<Side>("bottom");
  const [align, setAlign] = React.useState<Align>("center");
  const [padding, setPadding] = React.useState(8);
  const [radius, setRadius] = React.useState(12);
  const [interactive, setInteractive] = React.useState(false);

  const steps = React.useMemo<TourStep[]>(
    () => [
      {
        id: "upgrade",
        target: "[data-tour=upgrade]",
        side,
        align,
        title: "Upgrade in one click",
        description: interactive
          ? "The highlighted button stays clickable while the rest of the page is blocked."
          : "Clicks outside this popover are blocked until you move on.",
      },
      {
        id: "usage",
        target: "[data-tour=usage]",
        side,
        align,
        title: "Track your usage",
        description: "The spotlight follows each target with the same padding and radius.",
      },
    ],
    [side, align, interactive],
  );

  return (
    <Tour
      steps={steps}
      spotlightPadding={padding}
      spotlightRadius={radius}
      interactive={interactive}
      className="grid w-full max-w-2xl gap-4 sm:grid-cols-[1fr_14rem]"
    >
      <div className="bg-muted/40 flex min-h-64 flex-col items-center justify-center gap-6 rounded-xl border p-6">
        <div data-tour="usage" className="bg-background w-full max-w-56 rounded-lg border p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">API calls</span>
            <span className="font-medium tabular-nums">8,240 / 10,000</span>
          </div>
          <div className="bg-muted mt-2 h-1.5 overflow-hidden rounded-full">
            <div className="bg-primary h-full w-4/5 rounded-full" />
          </div>
        </div>
        <Button data-tour="upgrade">
          <ZapIcon aria-hidden="true" />
          Upgrade to Pro
        </Button>
      </div>
      <div className="flex flex-col gap-4">
        <Field>
          <FieldLabel>Side</FieldLabel>
          <Select value={side} onValueChange={(value) => setSide(value as Side)}>
            <SelectTrigger aria-label="Side" className="w-full capitalize">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sides.map((item) => (
                <SelectItem key={item} value={item} className="capitalize">
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <FieldLabel>Align</FieldLabel>
          <Select value={align} onValueChange={(value) => setAlign(value as Align)}>
            <SelectTrigger aria-label="Align" className="w-full capitalize">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {aligns.map((item) => (
                <SelectItem key={item} value={item} className="capitalize">
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel>Padding</FieldLabel>
            <span className="text-muted-foreground text-xs tabular-nums">{padding}px</span>
          </div>
          <Slider aria-label="Spotlight padding" min={0} max={24} value={[padding]} onValueChange={([value]) => setPadding(value)} />
        </Field>
        <Field>
          <div className="flex items-center justify-between">
            <FieldLabel>Radius</FieldLabel>
            <span className="text-muted-foreground text-xs tabular-nums">{radius}px</span>
          </div>
          <Slider aria-label="Spotlight radius" min={0} max={32} value={[radius]} onValueChange={([value]) => setRadius(value)} />
        </Field>
        <Field orientation="horizontal" className="justify-between">
          <FieldLabel htmlFor="tour-interactive">Clickable target</FieldLabel>
          <Switch id="tour-interactive" checked={interactive} onCheckedChange={setInteractive} />
        </Field>
        <TourTrigger className="mt-auto">
          <EyeIcon aria-hidden="true" />
          Preview
        </TourTrigger>
      </div>
      <TourOverlay />
      <TourContent>
        <TourArrow />
        <TourHeader>
          <TourTitle />
          <TourClose />
        </TourHeader>
        <TourDescription />
        <TourFooter>
          <TourProgress />
          <div className="ms-auto flex gap-1">
            <TourPrev />
            <TourNext />
          </div>
        </TourFooter>
      </TourContent>
    </Tour>
  );
}
