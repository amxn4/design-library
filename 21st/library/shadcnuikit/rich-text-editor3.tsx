"use client";

import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { Button } from "@/components/ui/button";
import { Link, RichTextEditor } from "@/components/ui/rich-text-editor";
import { cn } from "@/lib/utils";

const LIMIT = 280;

export default function RichTextEditorFooterDemo() {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({ link: false, heading: false, codeBlock: false }),
      Link,
      CharacterCount.configure({ limit: LIMIT }),
      Placeholder.configure({ placeholder: "Share a product update..." }),
    ],
    content:
      "<p>We just shipped <strong>dark mode</strong> for every dashboard. Try it from the settings menu and tell us what you think.</p>",
  });

  return (
    <RichTextEditor editor={editor} variant="subtle" className="max-w-xl">
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Strikethrough />
          <RichTextEditor.Link />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content className="[&_.tiptap]:min-h-28" />
      <RichTextEditor.Footer
        showWordCount
        wordCountFormatter={({ words, characters, limit }) => (
          <>
            <span>{words} words</span>
            <span aria-hidden className="size-0.75 rounded-full bg-muted-foreground/50" />
            <span
              className={cn(
                limit && characters >= limit && "font-medium text-destructive",
              )}
            >
              {limit ? `${limit - characters} characters left` : `${characters} characters`}
            </span>
          </>
        )}
      >
        <Button size="sm">Post update</Button>
      </RichTextEditor.Footer>
    </RichTextEditor>
  );
}
