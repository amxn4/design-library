import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HeroSection() {
  return (
    <section className="py-20">
      <div className="relative z-10 mx-auto w-full max-w-2xl px-6 lg:px-0">
        <div className="relative text-center">
          <MistKitLogo className="mx-auto" />
          <h1 className="mx-auto mt-16 max-w-xl text-balance text-5xl font-medium">
            The Note App
          </h1>

          <p className="text-muted-foreground mx-auto mb-6 mt-4 text-balance text-xl">
            The Note App is a simple note app that allows you to create and
            manage your notes.
          </p>

          <div className="flex flex-col items-center gap-2 *:w-full sm:flex-row sm:justify-center sm:*:w-auto">
            <Button asChild variant="neutral">
              <Link href="#link">
                <span className="text-nowrap">Get Started</span>
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="#link">
                <span className="text-nowrap">View Demo</span>
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative mt-12 overflow-hidden rounded-3xl bg-black/10 md:mt-16">
          <img
            src="https://cdn.21st.dev/assets/mirror/fe/feafe1bc12e6922660b6211e8aabe688370bbe0ca3a0d5aa45a84ae012e85b99.jpg"
            alt=""
            className="absolute inset-0 size-full object-cover"
          />

          <div className="bg-background rounded-(--radius) relative m-4 overflow-hidden border border-transparent shadow-xl shadow-black/15 ring-1 ring-black/10 sm:m-8 md:m-12">
            <Image
              src="https://cdn.21st.dev/assets/localized/5e92732bea9a3541f8083912491affbe786eb570a351a2b670c29456d81f94f2.png"
              alt="app screen"
              width="2880"
              height="1842"
              className="object-top-left size-full object-cover"
            />
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-4">
          <p className="text-muted-foreground text-center">
            Trusted by teams at :
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8">
            <div className="flex">
              <img
                className="mx-auto h-4 w-fit"
                src="https://cdn.21st.dev/assets/localized/828b6c896fd361ab62b101f2b8f6e1416e9791c100b06aad65cfac10d1b6fac0.svg"
                alt="Nvidia Logo"
                height="20"
                width="auto"
              />
            </div>

            <div className="flex">
              <img
                className="mx-auto h-3 w-fit"
                src="https://cdn.21st.dev/assets/localized/a26186e9eaa144f4c508d5353d991f826bc16f02161f567b36033731bbadc2eb.svg"
                alt="Column Logo"
                height="16"
                width="auto"
              />
            </div>
            <div className="flex">
              <img
                className="mx-auto h-3 w-fit"
                src="https://cdn.21st.dev/assets/localized/e29e1f5e188e7648713fb17f253c230354c0ded9878f5f05b6df868edd7440d2.svg"
                alt="GitHub Logo"
                height="16"
                width="auto"
              />
            </div>
            <div className="flex">
              <img
                className="mx-auto h-4 w-fit"
                src="https://cdn.21st.dev/assets/localized/522a66b26761c227eba71f5e8ab81845b5ec0492f1318d4dc4b9fec27dcab507.svg"
                alt="Nike Logo"
                height="20"
                width="auto"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const MistKitLogo = ({ className }: { className?: string }) => (
  <div
    aria-hidden
    className={cn(
      "border-background bg-linear-to-b rounded-(--radius) relative flex size-9 translate-y-0.5 items-center justify-center border from-yellow-300 to-orange-600 shadow-lg shadow-black/20 ring-1 ring-black/10",
      className,
    )}
  >
    <BookOpen className="mask-b-from-25% size-6 fill-white stroke-white drop-shadow-sm" />
    <BookOpen className="absolute inset-0 m-auto size-6 fill-white stroke-white opacity-65 drop-shadow-sm" />
    <div className="z-1 h-4.5 absolute inset-2 m-auto w-px translate-y-px rounded-full bg-black/10"></div>
  </div>
);
