import { CalendarIcon, DownloadIcon, MapPinIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { QRCode, QRCodeDownload, QRCodeSvg } from "@/components/ui/qr-code";
import { Separator } from "@/components/ui/separator";

const ticket = {
  id: "TKT-48213-A",
  event: "Interface Summit 2026",
  date: "Mar 14, 2026 at 9:00 AM",
  venue: "Hall B, Lisbon Congress Center",
  holder: "Maya Chen",
  seat: "Row F, Seat 12",
};

export default function QRCodeEventTicket() {
  return (
    <Card className="w-full max-w-xl gap-0 overflow-hidden p-0">
      <CardContent className="flex flex-col p-0 sm:flex-row">
        <div className="flex flex-1 flex-col gap-4 p-6">
          <Badge variant="secondary" className="w-fit">
            General admission
          </Badge>
          <div className="space-y-1">
            <h3 className="text-lg font-semibold">{ticket.event}</h3>
            <p className="text-muted-foreground text-sm">{ticket.holder}</p>
          </div>
          <div className="text-muted-foreground space-y-2 text-sm">
            <p className="flex items-center gap-2">
              <CalendarIcon className="size-4" />
              {ticket.date}
            </p>
            <p className="flex items-center gap-2">
              <MapPinIcon className="size-4" />
              {ticket.venue}
            </p>
          </div>
          <div className="mt-auto flex gap-6 text-sm">
            <div>
              <p className="text-muted-foreground">Seat</p>
              <p className="font-medium">{ticket.seat}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Ticket</p>
              <p className="font-mono font-medium">{ticket.id}</p>
            </div>
          </div>
        </div>
        <Separator orientation="vertical" className="hidden border-dashed sm:block" />
        <Separator className="sm:hidden" />
        <QRCode
          value={`https://tickets.example.com/check-in/${ticket.id}`}
          level="Q"
          size={132}
          margin={1}
          className="bg-muted/50 w-full justify-center gap-3 p-6 sm:w-fit"
        >
          <QRCodeSvg frameClassName="rounded-sm" />
          <QRCodeDownload
            variant="ghost"
            size="sm"
            format="png"
            filename={`${ticket.id}.png`}
          >
            <DownloadIcon />
            Save ticket
          </QRCodeDownload>
        </QRCode>
      </CardContent>
    </Card>
  );
}
