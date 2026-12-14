"use client";

import { useEffect, useRef, useState } from "react";

interface AttachedFile {
  name: string;
  size: number;
  file: File;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(0) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

export interface PromptWithAttachmentsProps {
  placeholder?: string;
  onSubmit?: (value: { text: string; files: File[] }) => void;
}

export default function PromptWithAttachments({
  placeholder = "Ask about your files, or drop them here",
  onSubmit,
}: PromptWithAttachmentsProps) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<AttachedFile[]>([]);
  const [dragging, setDragging] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const grow = () => {
    const t = textareaRef.current;
    if (!t) return;
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 200) + "px";
  };

  useEffect(() => {
    grow();
  }, [text]);

  const addFiles = (list: FileList | File[]) => {
    const next: AttachedFile[] = [];
    for (let i = 0; i < list.length; i++) {
      const f = (list as any)[i] as File;
      next.push({ name: f.name, size: f.size, file: f });
    }
    setFiles((prev) => [...prev, ...next]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) addFiles(e.target.files);
    e.target.value = "";
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit?.({ text, files: files.map((f) => f.file) });
    setFiles([]);
    setText("");
  };

  const disabled = !text.trim() && files.length === 0;

  return (
    <div className="wrap">
      <form
        className={`pb${dragging ? " drag" : ""}`}
        id="f"
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onSubmit={handleSubmit}
      >
        <div className="chips" id="chips" aria-live="polite">
          {files.map((file, i) => (
            <div className="chip" key={file.name + i}>
              <span className="n">{file.name}</span>
              <span className="z">{formatSize(file.size)}</span>
              <button
                type="button"
                aria-label="Remove file"
                onClick={() => removeFile(i)}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          ))}
        </div>
        <label className="sr" htmlFor="q">
          Message
        </label>
        <textarea
          id="q"
          rows={1}
          placeholder={placeholder}
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="row">
          <label className="ib" title="Attach files">
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 11.5l-8.6 8.6a5 5 0 01-7.1-7.1l8.6-8.6a3.5 3.5 0 015 5l-8.6 8.6a2 2 0 01-2.8-2.8l7.9-7.9" />
            </svg>
            <span className="sr">Attach files</span>
            <input
              id="file"
              type="file"
              multiple
              hidden
              onChange={handleFileChange}
            />
          </label>
          <span className="sp" />
          <button
            className="send"
            id="s"
            type="submit"
            aria-label="Send message"
            disabled={disabled}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
