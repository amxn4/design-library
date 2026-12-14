import { CheckIcon, CopyIcon, PrinterIcon, WifiIcon } from "lucide-react";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Clipboard, ClipboardIndicator, ClipboardTrigger } from "@/components/ui/clipboard";
import { QRCode, QRCodeDownload, QRCodeOverlay, QRCodeSvg } from "@/components/ui/qr-code";
import { Separator } from "@/components/ui/separator";

const network = { ssid: "Northwind Guest", password: "brewed-2026", security: "WPA" };

export default function QRCodeWifi() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader className="items-center text-center">
        <CardTitle>Join our Wi-Fi</CardTitle>
        <p className="text-muted-foreground text-sm">Point your camera at the code to connect.</p>
      </CardHeader>
      <CardContent className="flex justify-center pb-2">
        <QRCode
          value={`WIFI:T:${network.security};S:${network.ssid};P:${network.password};;`}
          level="H"
          size={176}
          shape="rounded"
        >
          <QRCodeSvg>
            <QRCodeOverlay className="rounded-full">
              <WifiIcon />
            </QRCodeOverlay>
          </QRCodeSvg>
          <QRCodeDownload variant="ghost" size="sm" filename="guest-wifi.png" resolution={1200}>
            <PrinterIcon />
            Save for printing
          </QRCodeDownload>
        </QRCode>
      </CardContent>
      <Separator />
      <CardFooter className="flex-col items-stretch gap-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">Network</span>
          <span className="font-medium">{network.ssid}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">Password</span>
          <Clipboard value={network.password} aria-label="Wi-Fi password" className="w-auto flex-row items-center gap-1">
            <span className="font-mono">{network.password}</span>
            <ClipboardTrigger variant="ghost" size="icon-sm" aria-label="Copy password">
              <ClipboardIndicator copied={<CheckIcon />}>
                <CopyIcon />
              </ClipboardIndicator>
            </ClipboardTrigger>
          </Clipboard>
        </div>
      </CardFooter>
    </Card>
  );
}
