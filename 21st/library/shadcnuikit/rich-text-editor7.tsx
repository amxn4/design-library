"use client";

import TextAlign from "@tiptap/extension-text-align";
import { CharacterCount } from "@tiptap/extensions";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { Link, RichTextEditor } from "@/components/ui/rich-text-editor";
import { ScrollArea } from "@/components/ui/scroll-area";

const sections = [
  ["Getting started", "Create a workspace, invite a teammate, and connect your first data source. The whole setup takes about five minutes."],
  ["Projects", "Projects group related boards and documents. Archive a project when it is done to keep the sidebar tidy."],
  ["Permissions", "Owners manage billing, admins manage members, and editors can change content. Viewers can only read and comment."],
  ["Integrations", "Sync issues from your tracker, post updates to chat, and export reports on a schedule."],
  ["Billing", "Plans renew monthly or yearly. Seats are prorated, so you only pay for the days a member was active."],
];

const content = sections
  .map(([title, body]) => `<h3>${title}</h3><p>${body}</p><p>Read more about ${title.toLowerCase()} in the help center, or ask your workspace owner for access.</p>`)
  .join("");

export default function RichTextEditorStickyToolbarDemo() {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link,
      CharacterCount,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content,
  });

  return (
    <ScrollArea className="h-96 w-full max-w-2xl rounded-xl">
      <RichTextEditor editor={editor} variant="subtle">
        <RichTextEditor.Toolbar sticky>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H2 />
            <RichTextEditor.H3 />
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Underline />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.BulletList />
            <RichTextEditor.OrderedList />
            <RichTextEditor.Blockquote />
            <RichTextEditor.Link />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.AlignLeft />
            <RichTextEditor.AlignCenter />
            <RichTextEditor.AlignRight />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>
        <RichTextEditor.Content />
        <RichTextEditor.Footer showWordCount sticky />
      </RichTextEditor>
    </ScrollArea>
  );
}
