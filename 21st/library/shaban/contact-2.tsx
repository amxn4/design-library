import type React from "react";
import { Mail, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

function XIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      fill="currentColor"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="m18.9,1.153h3.682l-8.042,9.189,9.46,12.506h-7.405l-5.804-7.583-6.634,7.583H.469l8.6-9.831L0,1.153h7.593l5.241,6.931,6.065-6.931Zm-1.293,19.494h2.039L6.482,3.239h-2.19l13.314,17.408Z" />
    </svg>
  );
}

const APP_EMAIL = "mail@example.com";

const data = [
  {
    title: "Email Us",
    description: "We respond to all emails within 24 hours.",
    icon: <Mail />,
    href: `mailto:${APP_EMAIL}`,
    label: APP_EMAIL,
  },
  {
    title: "Send us DM",
    description: "Send us a direct message on X for quick answers.",
    icon: <XIcon />,
    href: "#",
    label: "@efferdui",
  },
  {
    title: "Join the community",
    description: "Join our community to connect with other users.",
    icon: <Users />,
    href: "#",
    label: "Join Discord",
  },
];

export default function Contact() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-12 flex max-w-md flex-col justify-center gap-2">
        <h1 className="font-bold text-2xl md:text-3xl">Contact Us</h1>
        <p className="text-base text-muted-foreground">
          We&apos;re here to help and answer any question you might have, We
          look forward to hearing from you.
        </p>
      </div>
      <div className="grid gap-0.5 overflow-hidden rounded-lg bg-muted p-0.5 md:grid-cols-3 dark:bg-muted/50">
        {data.map((item) => (
          <div
            className="flex flex-col gap-3 rounded-lg bg-background px-6 py-6 shadow-xs"
            key={item.title}
          >
            <div
              className={cn(
                "flex items-center gap-x-2",
                "[&_svg]:size-4 [&_svg]:text-muted-foreground",
              )}
            >
              {item.icon}
              <h2 className="text-sm">{item.title}</h2>
            </div>
            <p className="text-muted-foreground text-sm">{item.description}</p>
            <div className="mt-1 flex items-center gap-x-2">
              <Button asChild variant="link">
                <a href={item.href}>{item.label}</a>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
