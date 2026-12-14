"use client";

import * as React from "react";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { Markdown } from "@tiptap/markdown";
import { useEditor, useEditorState } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  FileCodeIcon,
  FileTextIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Link,
  RichTextEditor,
  useRichTextEditorContext,
} from "@/components/ui/rich-text-editor";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const content = `
<h1>Product requirements</h1>
<p>Owner: <strong>Platform team</strong> · Status: <mark>In review</mark></p>
<h2>Problem</h2>
<p>Teams export reports by hand every Friday. It takes about <em>two hours</em> and the numbers often drift from the dashboard.</p>
<h2>Goals</h2>
<ol><li>Schedule exports per workspace</li><li>Send a summary to chat when a report is ready</li><li>Keep a history of the last 12 exports</li></ol>
<blockquote><p>Out of scope: custom chart builders and PDF styling.</p></blockquote>
`;

const blockTypes = [
  { value: "paragraph", label: "Paragraph" },
  { value: "h1", label: "Heading 1" },
  { value: "h2", label: "Heading 2" },
  { value: "h3", label: "Heading 3" },
] as const;

type BlockType = (typeof blockTypes)[number]["value"];

function BlockTypeSelect() {
  const { editor } = useRichTextEditorContext();
  const value = useEditorState({
    editor,
    selector: ({ editor: snapshot }): BlockType => {
      const current = snapshot ?? editor;
      for (const level of [1, 2, 3] as const) {
        if (current?.isActive("heading", { level })) return `h${level}`;
      }
      return "paragraph";
    },
  });

  return (
    <Select
      value={value ?? "paragraph"}
      onValueChange={(next: BlockType) => {
        const chain = editor?.chain().focus();
        if (next === "paragraph") chain?.setParagraph().run();
        else chain?.setHeading({ level: Number(next[1]) as 1 | 2 | 3 }).run();
      }}
    >
      <SelectTrigger size="sm" className="w-32" aria-label="Block type">
        <SelectValue />
      </SelectTrigger>
      <SelectContent
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          editor?.commands.focus();
        }}
      >
        {blockTypes.map((type) => (
          <SelectItem key={type.value} value={type.value}>
            {type.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function ExportMenu() {
  const { editor } = useRichTextEditorContext();
  const [copied, setCopied] = React.useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <DownloadIcon data-icon="inline-start" />
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onSelect={() =>
            editor && download("requirements.md", editor.getMarkdown(), "text/markdown")
          }
        >
          <FileTextIcon />
          Markdown (.md)
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() =>
            editor && download("requirements.html", editor.getHTML(), "text/html")
          }
        >
          <FileCodeIcon />
          HTML (.html)
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={async () => {
            if (!editor) return;
            await navigator.clipboard.writeText(editor.getMarkdown());
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy as Markdown"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function RichTextEditorDocumentDemo() {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      CharacterCount,
      Markdown,
      Placeholder.configure({ placeholder: "Untitled document" }),
    ],
    content,
  });

  return (
    <RichTextEditor
      editor={editor}
      className="max-w-4xl border-0 bg-muted/60 p-3 has-[.tiptap:focus-visible]:ring-0 sm:p-4"
    >
      <RichTextEditor.Toolbar className="mb-3 rounded-lg border bg-background p-1 shadow-xs">
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Undo />
          <RichTextEditor.Redo />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <BlockTypeSelect />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
          <RichTextEditor.Color />
          <RichTextEditor.Link />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.AlignLeft />
          <RichTextEditor.AlignCenter />
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
          <RichTextEditor.Blockquote />
        </RichTextEditor.ControlsGroup>
        <div className="ms-auto">
          <ExportMenu />
        </div>
      </RichTextEditor.Toolbar>
      <RichTextEditor.BubbleMenu />
      <RichTextEditor.Content className="mx-auto max-w-3xl rounded-md border-0 shadow-sm [&_.tiptap]:min-h-96 [&_.tiptap]:px-6 [&_.tiptap]:py-8 sm:[&_.tiptap]:px-10 sm:[&_.tiptap]:py-10" />
      <RichTextEditor.Footer showWordCount className="mx-auto max-w-3xl px-1 pt-2" />
    </RichTextEditor>
  );
}
