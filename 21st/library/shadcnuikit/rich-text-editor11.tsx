"use client";

import * as React from "react";
import TextAlign from "@tiptap/extension-text-align";
import { Placeholder } from "@tiptap/extensions";
import { useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { CheckIcon, SendIcon, Trash2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Link, RichTextEditor } from "@/components/ui/rich-text-editor";

const body = `
<p>Hi Sam,</p>
<p>Thanks for joining the beta. Here is what changed since your last visit:</p>
<ul><li><strong>Shared inboxes</strong> for support teams</li><li>Faster search across attachments</li></ul>
<p>Reply to this email if anything feels off. You can also read the <a href="https://shadcnuikit.com">release notes</a>.</p>
`;

export default function RichTextEditorEmailComposerDemo() {
  const [to, setTo] = React.useState("sam@acme.io");
  const [subject, setSubject] = React.useState("What is new in the beta");
  const [sent, setSent] = React.useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: false,
    extensions: [
      StarterKit.configure({ link: false, codeBlock: false }),
      Link,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({ placeholder: "Write your message..." }),
    ],
    content: body,
    onUpdate: () => setSent(false),
  });

  const discard = () => {
    setTo("");
    setSubject("");
    setSent(false);
    editor?.commands.clearContent(true);
  };

  return (
    <Card className="w-full max-w-2xl gap-4">
      <CardHeader>
        <CardTitle>New message</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText className="w-14">To</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            type="email"
            value={to}
            placeholder="name@company.com"
            onChange={(event) => setTo(event.target.value)}
          />
        </InputGroup>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText className="w-14">Subject</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            value={subject}
            placeholder="What is this about?"
            onChange={(event) => setSubject(event.target.value)}
          />
        </InputGroup>
        <RichTextEditor editor={editor} variant="subtle" className="mt-2">
          <RichTextEditor.Toolbar>
            <RichTextEditor.ControlsGroup>
              <RichTextEditor.Bold />
              <RichTextEditor.Italic />
              <RichTextEditor.Underline />
              <RichTextEditor.Strikethrough />
            </RichTextEditor.ControlsGroup>
            <RichTextEditor.ControlsGroup>
              <RichTextEditor.BulletList />
              <RichTextEditor.OrderedList />
              <RichTextEditor.Blockquote />
            </RichTextEditor.ControlsGroup>
            <RichTextEditor.ControlsGroup>
              <RichTextEditor.AlignLeft />
              <RichTextEditor.AlignCenter />
              <RichTextEditor.Link />
            </RichTextEditor.ControlsGroup>
          </RichTextEditor.Toolbar>
          <RichTextEditor.Content className="[&_.tiptap]:min-h-48" />
        </RichTextEditor>
      </CardContent>
      <CardFooter className="justify-between gap-2">
        <Button variant="ghost" className="text-muted-foreground" onClick={discard}>
          <Trash2Icon data-icon="inline-start" />
          Discard
        </Button>
        <Button
          disabled={!to || !subject}
          onClick={() => {
            if (!editor || editor.isEmpty) return;
            setSent(true);
          }}
        >
          {sent ? (
            <CheckIcon data-icon="inline-start" />
          ) : (
            <SendIcon data-icon="inline-start" />
          )}
          {sent ? "Sent" : "Send email"}
        </Button>
      </CardFooter>
    </Card>
  );
}
