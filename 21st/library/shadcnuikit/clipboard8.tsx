"use client";

import { CodeIcon, FileTextIcon, TypeIcon } from "lucide-react";

import { Clipboard, ClipboardIndicator, ClipboardTrigger } from "@/components/ui/clipboard";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";

const title = "Release 2.4";
const summary = "Faster sync, offline drafts and a new command menu.";
const url = "https://changelog.acme.dev/2-4";

const formats = [
  {
    id: "plain",
    label: "Plain text",
    description: "For chat apps and plain editors",
    icon: TypeIcon,
    value: `${title}: ${summary} ${url}`,
  },
  {
    id: "markdown",
    label: "Markdown",
    description: "For READMEs, issues and docs",
    icon: FileTextIcon,
    value: `**${title}**: ${summary} [Read more](${url})`,
  },
  {
    id: "rich",
    label: "Rich text",
    description: "Keeps bold and the link in email and docs",
    icon: CodeIcon,
    value: `${title}: ${summary} ${url}`,
    html: `<p><strong>${title}</strong>: ${summary} <a href="${url}">Read more</a></p>`,
  },
];

export default function ClipboardMultipleFormats() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="bg-muted/40 rounded-lg border p-3 text-sm">
        <span className="font-semibold">{title}</span>: {summary}{" "}
        <span className="text-primary underline underline-offset-4">Read more</span>
      </div>
      <ItemGroup className="gap-2">
        {formats.map((format) => (
          <Item key={format.id} variant="outline" size="sm">
            <ItemMedia variant="icon">
              <format.icon aria-hidden="true" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>{format.label}</ItemTitle>
              <ItemDescription>{format.description}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Clipboard defaultValue={format.value} html={format.html} aria-label={format.label} className="w-auto">
                <ClipboardTrigger size="sm" className="min-w-20">
                  {({ copied }) => (
                    <>
                      <ClipboardIndicator />
                      {copied ? "Copied" : "Copy"}
                    </>
                  )}
                </ClipboardTrigger>
              </Clipboard>
            </ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </div>
  );
}
