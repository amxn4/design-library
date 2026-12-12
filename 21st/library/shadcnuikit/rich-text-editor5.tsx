"use client";

import Highlight from "@tiptap/extension-highlight";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { CalendarIcon, HighlighterIcon, SignatureIcon } from "lucide-react";

import { Link, RichTextEditor } from "@/components/ui/rich-text-editor";
import { useRichTextEditorContext } from "@/components/ui/rich-text-editor";

const SIGNATURE = "Best regards,\nMaya from Product";

function InsertDateControl() {
  const { editor } = useRichTextEditorContext();
  return (
    <RichTextEditor.Control
      label="Insert today's date"
      onClick={() => {
        const date = new Intl.DateTimeFormat("en-US", {
          dateStyle: "long",
        }).format(new Date());
        if (!editor) return;
        const { from } = editor.state.selection;
        const before = editor.state.doc.textBetween(Math.max(0, from - 1), from);
        const text = before && !/\s/.test(before) ? ` ${date}` : date;
        editor.chain().focus().insertContent(text).run();
      }}
    >
      <CalendarIcon />
    </RichTextEditor.Control>
  );
}

function SoftHighlightControl() {
  const { editor } = useRichTextEditorContext();
  return (
    <RichTextEditor.Control
      label="Mark as important"
      onClick={() =>
        editor
          ?.chain()
          .focus()
          .toggleHighlight({
            color: "color-mix(in oklch, var(--destructive) 18%, transparent)",
          })
          .run()
      }
    >
      <HighlighterIcon />
    </RichTextEditor.Control>
  );
}

function SignatureControl() {
  const { editor } = useRichTextEditorContext();
  return (
    <RichTextEditor.Control
      label="Insert signature"
      onClick={() =>
        editor
          ?.chain()
          .focus()
          .insertContent([
            { type: "paragraph", content: [{ type: "text", text: SIGNATURE.split("\n")[0] }] },
            {
              type: "paragraph",
              content: [
                {
                  type: "text",
                  text: SIGNATURE.split("\n")[1],
                  marks: [{ type: "link", attrs: { href: "https://shadcnuikit.com" } }],
                },
              ],
            },
          ])
          .run()
      }
    >
      <SignatureIcon />
    </RichTextEditor.Control>
  );
}

export default function RichTextEditorCustomControlsDemo() {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link,
      Highlight.configure({ multicolor: true }),
    ],
    content:
      "<p>Hi team, the quarterly review is scheduled for</p><p>Please add your notes below the agenda.</p>",
  });

  return (
    <RichTextEditor editor={editor} className="max-w-xl">
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Link />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <InsertDateControl />
          <SoftHighlightControl />
          <SignatureControl />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
}
