"use client";

import * as React from "react";
import { Markdown } from "@tiptap/markdown";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { Link, RichTextEditor } from "@/components/ui/rich-text-editor";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const initial = `
<h3>Weekly digest</h3>
<p>Three new <strong>components</strong> landed this week, plus a fix for <a href="https://shadcnuikit.com">keyboard focus</a>.</p>
<ul><li>Timeline</li><li>Rating</li><li>Tree view</li></ul>
`;

type Output = { html: string; json: string; markdown: string };

export default function RichTextEditorOutputDemo() {
  const [output, setOutput] = React.useState<Output>({
    html: "",
    json: "",
    markdown: "",
  });

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [StarterKit.configure({ link: false }), Link, Markdown],
    content: initial,
    onCreate: ({ editor }) => setOutput(read(editor)),
    onUpdate: ({ editor }) => setOutput(read(editor)),
  });

  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <RichTextEditor editor={editor}>
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H3 />
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Code />
            <RichTextEditor.Link />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.BulletList />
            <RichTextEditor.OrderedList />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>
        <RichTextEditor.Content className="[&_.tiptap]:min-h-40" />
      </RichTextEditor>
      <Tabs defaultValue="html" className="min-w-0">
        <TabsList>
          <TabsTrigger value="html">HTML</TabsTrigger>
          <TabsTrigger value="json">JSON</TabsTrigger>
          <TabsTrigger value="markdown">Markdown</TabsTrigger>
        </TabsList>
        {(["html", "json", "markdown"] as const).map((format) => (
          <TabsContent key={format} value={format}>
            <ScrollArea className="h-56 rounded-lg border bg-muted/50">
              <pre className="p-3 font-mono text-xs leading-relaxed break-all whitespace-pre-wrap text-muted-foreground">
                {output[format]}
              </pre>
            </ScrollArea>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

function read(editor: {
  getHTML: () => string;
  getJSON: () => unknown;
  getMarkdown: () => string;
}): Output {
  return {
    html: editor.getHTML(),
    json: JSON.stringify(editor.getJSON(), null, 2),
    markdown: editor.getMarkdown(),
  };
}
