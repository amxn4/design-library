"use client";

import { CheckIcon, CopyIcon, DownloadIcon, LinkIcon } from "lucide-react";

import { ButtonGroup } from "@/components/ui/button-group";
import { QRCode, QRCodeCopy, QRCodeDownload, QRCodeSvg } from "@/components/ui/qr-code";

export default function QRCodeDownloadAndCopy() {
  return (
    <QRCode value="https://shadcnuikit.com/templates" size={176}>
      <QRCodeSvg frameClassName="border p-2" />
      <div className="flex flex-wrap justify-center gap-2">
        <ButtonGroup>
          <QRCodeDownload format="png" filename="shadcn-ui-kit.png" resolution={1024}>
            <DownloadIcon />
            PNG
          </QRCodeDownload>
          <QRCodeDownload format="svg" filename="shadcn-ui-kit.svg">
            SVG
          </QRCodeDownload>
        </ButtonGroup>
        <QRCodeCopy size="icon" aria-label="Copy QR code image">
          {({ copied }) => (copied ? <CheckIcon /> : <CopyIcon />)}
        </QRCodeCopy>
        <QRCodeCopy format="text" size="icon" aria-label="Copy link">
          {({ copied }) => (copied ? <CheckIcon /> : <LinkIcon />)}
        </QRCodeCopy>
      </div>
    </QRCode>
  );
}
