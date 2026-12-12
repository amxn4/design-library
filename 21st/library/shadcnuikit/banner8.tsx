import Link from "next/link";
import { ArrowRightIcon, BookOpenIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Banner,
  BannerClose,
  BannerContent,
  BannerTitle,
} from "@/components/ui/banner";

const links = ["Guides", "API", "Changelog"];

const sections = [
  {
    id: "install",
    title: "Install the CLI",
    body: "Run the installer once per machine. It adds the command to your path and signs you in with your browser, so there are no tokens to copy around.",
  },
  {
    id: "project",
    title: "Create a project",
    body: "Pick a template or start from an empty folder. Every project gets a preview URL for each branch, and the main branch deploys to production.",
  },
  {
    id: "environment",
    title: "Add environment variables",
    body: "Variables are encrypted at rest and scoped to preview, production or both. Changes apply on the next deploy without touching your code.",
  },
  {
    id: "domain",
    title: "Connect a domain",
    body: "Point your DNS at us and certificates are issued automatically. Redirects from the bare domain to www are set up for you.",
  },
];

export default function BannerSticky() {
  return (
    <div className="bg-background @container h-96 w-full max-w-2xl overflow-y-auto rounded-xl border">
      <div className="bg-background/90 sticky top-0 z-10 backdrop-blur">
        <Banner variant="inverted">
          <BannerContent className="justify-center text-center">
            <BannerTitle>The v5 docs are now in public beta.</BannerTitle>
            <Link
              href="#"
              className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
            >
              Switch to v5
              <ArrowRightIcon className="size-3.5" />
            </Link>
          </BannerContent>
          <BannerClose />
        </Banner>
        <header className="flex h-12 items-center justify-between gap-4 border-b px-4">
          <span className="flex items-center gap-2 text-sm font-semibold whitespace-nowrap">
            <BookOpenIcon className="size-4" />
            Lumen Docs
          </span>
          <nav className="text-muted-foreground hidden items-center gap-4 text-sm @lg:flex">
            {links.map((link) => (
              <Link key={link} href="#" className="hover:text-foreground">
                {link}
              </Link>
            ))}
          </nav>
          <Button size="sm">Get started</Button>
        </header>
      </div>
      <article className="flex flex-col gap-6 p-6">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold">Quickstart</h3>
          <p className="text-muted-foreground text-sm">
            Scroll this page. The announcement and header stay pinned to the top
            until you dismiss the banner.
          </p>
        </div>
        {sections.map((section) => (
          <section key={section.id} className="flex flex-col gap-1.5">
            <h4 className="text-sm font-medium">{section.title}</h4>
            <p className="text-muted-foreground text-sm leading-relaxed">
              {section.body}
            </p>
          </section>
        ))}
      </article>
    </div>
  );
}
