"use client";

import * as React from "react";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

import { Label } from "@/components/ui/label";
import { Link, RichTextEditor } from "@/components/ui/rich-text-editor";
import { Switch } from "@/components/ui/switch";

export default function RichTextEditorReadOnlyDemo() {
  const [editable, setEditable] = React.useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [StarterKit.configure({ link: false }), Link],
    content: `
      <h3>Refund policy</h3>
      <p>Orders can be returned within <strong>30 days</strong> of delivery. Items must be unused and in their original packaging.</p>
      <ol><li>Open your order history</li><li>Choose the item and select <em>Request refund</em></li><li>Drop the parcel at any partner location</li></ol>
    `,
  });

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {editable ? "You are editing this page." : "Viewing published version."}
        </p>
        <div className="flex items-center gap-2">
          <Switch id="rte-editable" checked={editable} onCheckedChange={setEditable} />
          <Label htmlFor="rte-editable">Edit mode</Label>
        </div>
      </div>
      <RichTextEditor editor={editor} editable={editable} variant="subtle">
        <RichTextEditor.Toolbar>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.H3 />
            <RichTextEditor.Bold />
            <RichTextEditor.Italic />
            <RichTextEditor.Link />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.BulletList />
            <RichTextEditor.OrderedList />
          </RichTextEditor.ControlsGroup>
          <RichTextEditor.ControlsGroup>
            <RichTextEditor.Undo />
            <RichTextEditor.Redo />
          </RichTextEditor.ControlsGroup>
        </RichTextEditor.Toolbar>
        <RichTextEditor.Content className="[&_.tiptap]:min-h-0" />
      </RichTextEditor>
    </div>
  );
}
