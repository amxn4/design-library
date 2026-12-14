"use client";

import { Placeholder } from "@tiptap/extensions";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { Link, RichTextEditor } from "@/components/ui/rich-text-editor";

export default function RichTextEditorCompactDemo() {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link,
      Placeholder.configure({ placeholder: "Jot down a quick note..." }),
    ],
    content:
      "<p>Call with the design team moved to <strong>Thursday 10:00</strong>.</p><ul><li>Bring the onboarding flow</li><li>Review icon sizes</li></ul>",
  });

  return (
    <RichTextEditor editor={editor} variant="compact" className="max-w-sm">
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Underline />
          <RichTextEditor.Code />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.BulletList />
          <RichTextEditor.OrderedList />
          <RichTextEditor.Link />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
}
