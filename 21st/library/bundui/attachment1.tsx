import * as React from "react";

import { cn } from "@/lib/utils";

function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-group"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

type AttachmentOrientation = "vertical" | "horizontal";

function Attachment({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<"div"> & { orientation?: AttachmentOrientation }) {
  return (
    <div
      data-slot="attachment"
      data-orientation={orientation}
      className={cn(
        "group relative flex items-center gap-3 overflow-hidden rounded-lg border bg-card p-3 text-card-foreground",
        orientation === "vertical" && "flex-col items-stretch p-0",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentMedia({
  className,
  variant = "file",
  ...props
}: React.ComponentProps<"div"> & { variant?: "image" | "file" }) {
  return (
    <div
      data-slot="attachment-media"
      data-variant={variant}
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden bg-muted text-muted-foreground",
        variant === "image"
          ? "aspect-video w-full [&_img]:size-full [&_img]:object-cover"
          : "size-10 rounded-md",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-content"
      className={cn("flex min-w-0 flex-1 flex-col gap-0.5 p-3", className)}
      {...props}
    />
  );
}

function AttachmentTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="attachment-title"
      className={cn("truncate text-sm font-medium leading-tight", className)}
      {...props}
    />
  );
}

function AttachmentDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="attachment-description"
      className={cn("truncate text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function AttachmentActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-actions"
      className={cn(
        "absolute right-2 top-2 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100",
        className,
      )}
      {...props}
    />
  );
}

function AttachmentAction({
  className,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      data-slot="attachment-action"
      type="button"
      className={cn(
        "inline-flex size-6 items-center justify-center rounded-full bg-background/80 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background",
        className,
      )}
      {...props}
    />
  );
}

const images = [
  {
    name: "workspace.png",
    meta: "PNG · 820 KB",
    src: "https://cdn.21st.dev/assets/mirror/e9/e935afc1f9e1c66d906f22118444d5f58de37197c966bf8e72e4d229c80f10d2.jpg",
    alt: "Workspace",
  },
  {
    name: "desk-reference.jpg",
    meta: "JPG · 1.1 MB",
    src: "https://cdn.21st.dev/assets/mirror/73/738643ca97fd4797921596bffb10dfeb5d4bc685e7bfde0818646fbe5ab5ffba.jpg",
    alt: "Desk",
  },
  {
    name: "office-reference.jpg",
    meta: "JPG · 940 KB",
    src: "https://cdn.21st.dev/assets/mirror/72/728d22bedd02d85623d1d408ec4f1eb89c373c03e288ed9e4b6a4714fbb24b40.jpg",
    alt: "Office",
  },
];

export default function AttachmentDemo() {
  return (
    <div className="mx-auto flex w-full max-w-sm flex-col gap-3 py-12">
      <AttachmentGroup>
        {images.map((image) => (
          <Attachment key={image.name} orientation="vertical">
            <AttachmentMedia variant="image">
              <img src={image.src} alt={image.alt} />
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{image.name}</AttachmentTitle>
              <AttachmentDescription>{image.meta}</AttachmentDescription>
            </AttachmentContent>
          </Attachment>
        ))}
      </AttachmentGroup>
    </div>
  );
}

export {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
};
