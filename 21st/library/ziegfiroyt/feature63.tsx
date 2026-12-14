"use client";

import { ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface GridItem {
  title: string;
  description?: string;
  image: { src: string; alt: string };
  href?: string;
}

interface ButtonItem {
  label: string;
  href: string;
  variant?: "default" | "secondary" | "outline" | "ghost";
}

interface Feature63Props {
  badge?: {
    label: string;
    icon?: React.ReactNode;
    variant?: "default" | "secondary" | "outline";
  };
  heading?: string;
  description?: string;
  items?: GridItem[];
  buttons?: ButtonItem[];
  className?: string;
}

export const feature63Demo: Feature63Props = {
  badge: { label: "Solutions", variant: "default" },
  heading: "Built for every team",
  description:
    "Explore how different teams use our platform to achieve their goals.",
  items: [
    {
      title: "Marketing",
      description: "Track campaigns and measure ROI",
      image: {
        src: "https://cdn.21st.dev/assets/mirror/84/84d1e3e1b275eaced13994a0cca4be82fe6911ff6f3f81f3f6865e5320d2ddd2.jpg",
        alt: "Marketing",
      },
      href: "https://beste.co",
    },
    {
      title: "Engineering",
      description: "Ship faster with better tools",
      image: {
        src: "https://cdn.21st.dev/assets/mirror/a0/a057b2ea411a2b11db122f8a6b12e8581449e2621dd07e974e64e0b97bb97b53.jpg",
        alt: "Engineering",
      },
      href: "https://beste.co",
    },
    {
      title: "Design",
      description: "Collaborate on creative projects",
      image: {
        src: "https://cdn.21st.dev/assets/mirror/0e/0ebf89a54f0b40eed10bfa5ca4f6e72a8c65fa8ab8a91bc5f49c1e106979be70.jpg",
        alt: "Design",
      },
      href: "https://beste.co",
    },
    {
      title: "Sales",
      description: "Close deals with better insights",
      image: {
        src: "https://cdn.21st.dev/assets/mirror/32/328a7b9ed370d50e5d2eb1fe799a5904f7fb4ac49fc109a17faa960fbaca83e2.jpg",
        alt: "Sales",
      },
      href: "https://beste.co",
    },
    {
      title: "Product",
      description: "Build what users really need",
      image: {
        src: "https://cdn.21st.dev/assets/mirror/88/884ef7192ecf6de7fe675b90f30d113b9adb97c9089e36e2281613829f81562b.jpg",
        alt: "Product",
      },
      href: "https://beste.co",
    },
    {
      title: "Operations",
      description: "Streamline your workflows",
      image: {
        src: "https://cdn.21st.dev/assets/mirror/ed/ed5184232b3f2eb9bf738e2223439af0414a89cc52cd8b3e546713703af5319a.jpg",
        alt: "Operations",
      },
      href: "https://beste.co",
    },
  ],
  buttons: [{ label: "See all use cases", href: "https://beste.co" }],
};

export function Feature63({
  badge,
  heading,
  description,
  items = [],
  buttons = [],
  className,
}: Feature63Props) {
  return (
    <section className={cn("py-16 md:py-24 w-full", className)}>
      <div className="mx-auto max-w-6xl px-4 md:px-6">
        {(badge || heading || description) && (
          <div className="mx-auto mb-12 max-w-3xl text-center">
            {badge && (
              <div className="mb-4 flex justify-center">
                <Badge variant={badge.variant ?? "default"} className="gap-1.5">
                  {badge.icon}
                  {badge.label}
                </Badge>
              </div>
            )}
            {heading && (
              <h2 className="text-2xl font-semibold tracking-tight md:text-4xl">
                {heading}
              </h2>
            )}
            {description && (
              <p className="mt-4 text-base text-muted-foreground md:text-lg">
                {description}
              </p>
            )}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => {
            const CardContent = (
              <>
                <img
                  className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover/feature63:scale-105"
                  src={item.image.src}
                  alt={item.image.alt}
                />
                <div className="absolute inset-0 bg-black/40" />
                <div className="absolute inset-0 flex flex-col justify-end p-6">
                  <div className="flex items-end justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-1 text-sm text-white/80">
                          {item.description}
                        </p>
                      )}
                    </div>
                    {item.href && (
                      <ArrowUpRight className="size-5 text-white opacity-0 transition-all duration-300 group-hover/feature63:opacity-100" />
                    )}
                  </div>
                </div>
              </>
            );

            if (item.href) {
              return (
                <Link
                  key={index}
                  href={item.href}
                  className="group/feature63 relative aspect-[3/2] overflow-hidden rounded-md"
                >
                  {CardContent}
                </Link>
              );
            }

            return (
              <div
                key={index}
                className="group/feature63 relative aspect-[3/2] overflow-hidden rounded-md"
              >
                {CardContent}
              </div>
            );
          })}
        </div>

        {buttons.length > 0 && (
          <div className="mt-12 flex flex-wrap justify-center gap-3">
            {buttons.map((button, index) => (
              <Button key={index} variant={button.variant ?? "default"} asChild>
                <Link href={button.href}>{button.label}</Link>
              </Button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Feature63;
