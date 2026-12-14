"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/ui/card.tsx ----
function Card({
  className,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(
        "cn-card group/card flex flex-col gap-4 overflow-hidden rounded-xl bg-card py-4 text-sm text-card-foreground ring-1 ring-foreground/10 has-data-[slot=card-footer]:pb-0 has-[>img:first-child]:pt-0 data-[size=sm]:gap-3 data-[size=sm]:py-3 data-[size=sm]:has-data-[slot=card-footer]:pb-0 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "cn-card-header group/card-header @container/card-header grid auto-rows-min items-start gap-1 rounded-t-xl px-4 group-data-[size=sm]/card:px-3 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] [.border-b]:pb-4 group-data-[size=sm]/card:[.border-b]:pb-3",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "cn-card-title text-base leading-snug font-medium group-data-[size=sm]/card:text-sm",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("cn-card-description text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "cn-card-action col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("cn-card-content px-4 group-data-[size=sm]/card:px-3", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "cn-card-footer flex items-center rounded-b-xl border-t bg-muted/50 p-4 group-data-[size=sm]/card:p-3",
        className
      )}
      {...props}
    />
  )
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent };

const integrations = [
  
  {
    name: "Figma",
    description:
      "Import design tokens and components straight from your Figma files.",
    icon: "https://cdn.21st.dev/assets/mirror/cd/cdf9d8e18269a990e7854c0255d64513e5f8b6052b8580dd8f24480a85ec130a.svg",
  },
  {
    name: "Claude",
    description:
      "Summarize activity and answer questions using Claude inside your workspace.",
    icon: "https://cdn.21st.dev/assets/mirror/70/7088706af261e524589b3661402a0fb982dff3a51e66e07ee909f4977f9aad9b.svg",
  },
  {
    name: "Cloud Storage",
    description: "Store and sync files securely with built-in cloud storage.",
    icon: "https://cdn.21st.dev/assets/mirror/cd/cdac8d46c5277d030a12de601c75529cc7d5e6747e13bc36508140ed39979a44.svg",
  },
  {
    name: "Linear",
    description: "Track issues and sync project updates from your dashboard.",
    icon: "https://cdn.21st.dev/assets/mirror/ad/adf830a9755a145ce325e1bec6c27b56e2cfd496d4ec92c15dac2dabebf7ac4e.svg",
      darkIcon: "https://cdn.21st.dev/assets/mirror/d7/d7ec735992a23c0e3125370c5f6536aad3b90bc3c0673c6960f82a35e542a99a.svg",
  },
];

const IntegrationsShowcaseCard = () => {
  return (
    <div className="grid w-full max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2">
      {integrations.map(({ name, description, icon, darkIcon }) => {
    
        return (
          <Card key={name} className="items-start py-5">
            <CardContent className="flex flex-col gap-5 items-start">
             {darkIcon ? (
                <>
                  <img
                    src={icon}
                    alt={name}
                    className="block dark:hidden size-8 object-contain"
                  />
                  <img
                    src={darkIcon}
                    alt={name}
                    className="hidden dark:block size-8 object-contain"
                  />
                </>
              ) : (
                <img src={icon} alt={name} className="size-8 object-contain" />
              )}
              <div>
              <p className="text-sm font-semibold text-foreground">{name}</p>
              <p className="text-sm text-muted-foreground">{description}</p>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default IntegrationsShowcaseCard;
