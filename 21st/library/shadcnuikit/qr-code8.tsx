"use client";

import * as React from "react";
import { DownloadIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  QRCode,
  QRCodeDownload,
  QRCodeSvg,
  type QRCodeLevel,
  type QRCodeShape,
} from "@/components/ui/qr-code";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

export default function QRCodeGenerator() {
  const [value, setValue] = React.useState("https://shadcnuikit.com");
  const [size, setSize] = React.useState(176);
  const [level, setLevel] = React.useState<QRCodeLevel>("M");
  const [shape, setShape] = React.useState<QRCodeShape>("square");

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>QR code generator</CardTitle>
        <CardDescription>Paste a link or any text and export it as an image.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-[1fr_auto]">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="qr-generator-value">Content</FieldLabel>
            <Input
              id="qr-generator-value"
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="https://example.com"
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field>
              <FieldLabel htmlFor="qr-generator-level">Error correction</FieldLabel>
              <Select value={level} onValueChange={(next) => setLevel(next as QRCodeLevel)}>
                <SelectTrigger id="qr-generator-level" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="L">Low (7%)</SelectItem>
                  <SelectItem value="M">Medium (15%)</SelectItem>
                  <SelectItem value="Q">Quartile (25%)</SelectItem>
                  <SelectItem value="H">High (30%)</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel htmlFor="qr-generator-shape">Style</FieldLabel>
              <Select value={shape} onValueChange={(next) => setShape(next as QRCodeShape)}>
                <SelectTrigger id="qr-generator-shape" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="square">Square</SelectItem>
                  <SelectItem value="rounded">Rounded</SelectItem>
                  <SelectItem value="dots">Dots</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <Field>
            <div className="flex items-center justify-between">
              <FieldLabel id="qr-generator-size">Size</FieldLabel>
              <span className="text-muted-foreground text-sm tabular-nums">{size}px</span>
            </div>
            <Slider
              aria-labelledby="qr-generator-size"
              min={120}
              max={220}
              step={4}
              value={[size]}
              onValueChange={([next]) => setSize(next)}
            />
          </Field>
        </FieldGroup>
        <QRCode
          value={value || " "}
          size={size}
          level={level}
          shape={shape}
          className="justify-self-center"
        >
          <div className="flex size-56 items-center justify-center rounded-lg border">
            <QRCodeSvg />
          </div>
          <QRCodeDownload className="w-full" resolution={1024} filename="qr-code.png">
            <DownloadIcon />
            Download PNG
          </QRCodeDownload>
        </QRCode>
      </CardContent>
    </Card>
  );
}
