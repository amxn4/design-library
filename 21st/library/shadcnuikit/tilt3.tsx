import { NfcIcon } from "lucide-react";

import { Tilt } from "@/components/ui/tilt";

export default function TiltCreditCard() {
  return (
    <Tilt
      glare
      glareOpacity={0.4}
      maxTilt={15}
      scale={1.04}
      className="flex aspect-[1.586] w-80 flex-col justify-between rounded-2xl bg-linear-to-br from-violet-600 via-indigo-600 to-sky-500 p-6 text-white shadow-xl"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold tracking-wide">Acme Bank</span>
        <NfcIcon className="size-6 opacity-80" />
      </div>
      <div className="h-8 w-11 rounded-md bg-linear-to-br from-amber-200 to-amber-400" />
      <div className="space-y-1">
        <p className="font-mono text-lg tracking-widest">4821 0937 5512 7740</p>
        <div className="flex justify-between text-xs opacity-80">
          <span>OLIVIA MARTIN</span>
          <span>09/29</span>
        </div>
      </div>
    </Tilt>
  );
}
