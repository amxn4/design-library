"use client";

import { useState } from "react";
import { ArrowUpIcon, CircleAlertIcon, ImagePlusIcon } from "lucide-react";

import {
  Attachment,
  AttachmentPreview,
  AttachmentRemove,
  Attachments,
} from "@/components/ui/attachments";
import {
  PromptInput,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  PromptInputProvider,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  usePromptInputAttachments,
} from "@/components/ui/prompt-input";

const maxFiles = 3;

const errorMessages = {
  accept: "Only images can be attached.",
  max_files: `You can attach up to ${maxFiles} images.`,
  max_file_size: "Each image must be 5 MB or smaller.",
};

function ImageThumbnails() {
  const attachments = usePromptInputAttachments();

  if (attachments.files.length === 0) return null;

  return (
    <PromptInputHeader className="px-3 pt-3 pb-0">
      <Attachments className="ml-0">
        {attachments.files.map((file) => (
          <Attachment
            key={file.id}
            data={file}
            onRemove={() => attachments.remove(file.id)}
            className="size-14"
          >
            <AttachmentPreview />
            <AttachmentRemove className="top-1 right-1 size-5 opacity-100" />
          </Attachment>
        ))}
      </Attachments>
    </PromptInputHeader>
  );
}

function AddImagesButton({ onClick }: { onClick: () => void }) {
  const attachments = usePromptInputAttachments();
  const full = attachments.files.length >= maxFiles;

  return (
    <PromptInputButton
      disabled={full}
      onClick={() => {
        onClick();
        attachments.openFileDialog();
      }}
    >
      <ImagePlusIcon />
      Add images
      <span className="text-muted-foreground font-normal tabular-nums">
        {attachments.files.length}/{maxFiles}
      </span>
    </PromptInputButton>
  );
}

export default function PromptInputDemo() {
  const [error, setError] = useState("");

  return (
    // The provider validates files outside a state updater, so onError can set state safely.
    <PromptInputProvider>
      <div className="flex w-full max-w-lg flex-col gap-2">
        <PromptInput
          accept="image/*"
          multiple
          maxFiles={maxFiles}
          maxFileSize={5 * 1024 * 1024}
          onError={(event) => setError(errorMessages[event.code])}
          onSubmit={() => setError("")}
          className="dark:*:data-[slot=input-group]:has-disabled:bg-input/30 *:data-[slot=input-group]:rounded-xl *:data-[slot=input-group]:has-disabled:bg-transparent *:data-[slot=input-group]:has-disabled:opacity-100"
        >
          <ImageThumbnails />
          <PromptInputBody>
            <PromptInputTextarea
              placeholder="Describe the edit, or paste and drop images here..."
              className="px-3 pt-3"
            />
          </PromptInputBody>
          <PromptInputFooter>
            <PromptInputTools>
              <AddImagesButton onClick={() => setError("")} />
            </PromptInputTools>
            <PromptInputSubmit aria-label="Send" className="rounded-full">
              <ArrowUpIcon />
            </PromptInputSubmit>
          </PromptInputFooter>
        </PromptInput>
        {error ? (
          <p className="text-destructive flex items-center gap-1.5 px-1 text-xs">
            <CircleAlertIcon className="size-3.5" />
            {error}
          </p>
        ) : (
          <p className="text-muted-foreground px-1 text-xs">
            Up to {maxFiles} images, 5 MB each.
          </p>
        )}
      </div>
    </PromptInputProvider>
  );
}
