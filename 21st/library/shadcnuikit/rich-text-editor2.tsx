"use client";

import Highlight from "@tiptap/extension-highlight";
import { Color, TextStyle } from "@tiptap/extension-text-style";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { Link, RichTextEditor } from "@/components/ui/rich-text-editor";

const content = `
<h3>Select any text to format it</h3>
<p>This editor has no toolbar. Drag across a few words and a floating menu appears with <strong>bold</strong>, <em>italic</em>, links, and a color picker for <span style="color: var(--destructive)">text color</span> and <mark data-color="color-mix(in oklch, var(--success) 22%, transparent)" style="background-color: color-mix(in oklch, var(--success) 22%, transparent)">highlights</mark>.</p>
<p>Press <code>Mod+K</code> while text is selected to add a link without leaving the keyboard.</p>
`;

export default function RichTextEditorBubbleMenuDemo() {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({ link: false }),
      Link,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
    ],
    content,
  });

  return (
    <RichTextEditor editor={editor} variant="subtle" className="max-w-xl">
      <RichTextEditor.BubbleMenu />
      <RichTextEditor.Content className="[&_.tiptap]:py-4" />
    </RichTextEditor>
  );
}
