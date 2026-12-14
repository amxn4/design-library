"use client";

import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  CaseSensitiveIcon,
  EraserIcon,
  RotateCcwIcon,
  RotateCwIcon,
  SlashIcon,
  TypeIcon,
} from "lucide-react";

import {
  Link,
  RichTextEditor,
  type RichTextEditorIcons,
  type RichTextEditorLabels,
} from "@/components/ui/rich-text-editor";

const labels: Partial<RichTextEditorLabels> = {
  boldControlLabel: "Strong (Ctrl+B)",
  italicControlLabel: "Emphasis (Ctrl+I)",
  strikeControlLabel: "Cross out (Ctrl+Shift+S)",
  clearFormattingControlLabel: "Reset styles",
  h2ControlLabel: "Section title",
  undoControlLabel: "Step back (Ctrl+Z)",
  redoControlLabel: "Step forward (Ctrl+Shift+Z)",
  linkControlLabel: "Attach URL (Ctrl+K)",
  linkEditorInputPlaceholder: "Paste a URL",
  linkEditorSave: "Attach",
};

const icons: Partial<RichTextEditorIcons> = {
  boldControlIcon: <TypeIcon />,
  italicControlIcon: <SlashIcon />,
  h2ControlIcon: <CaseSensitiveIcon />,
  clearFormattingControlIcon: <EraserIcon />,
  undoControlIcon: <RotateCcwIcon />,
  redoControlIcon: <RotateCwIcon />,
};

export default function RichTextEditorLabelsDemo() {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [StarterKit.configure({ link: false }), Link],
    content:
      "<h2>Brand voice</h2><p>Every label and icon in this toolbar was swapped through the <code>labels</code> and <code>icons</code> props. Hover a button to see the new tooltip.</p>",
  });

  return (
    <RichTextEditor editor={editor} labels={labels} icons={icons} className="max-w-xl">
      <RichTextEditor.Toolbar>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Undo />
          <RichTextEditor.Redo />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.H2 />
          <RichTextEditor.Bold />
          <RichTextEditor.Italic />
          <RichTextEditor.Strikethrough />
          <RichTextEditor.ClearFormatting />
        </RichTextEditor.ControlsGroup>
        <RichTextEditor.ControlsGroup>
          <RichTextEditor.Link />
        </RichTextEditor.ControlsGroup>
      </RichTextEditor.Toolbar>
      <RichTextEditor.Content />
    </RichTextEditor>
  );
}
