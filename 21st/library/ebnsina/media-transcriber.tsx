"use client";

import { useEffect, useRef, useState } from "react";
import {
  useAudioRecorder,
  useTranscription,
  type ConnectConnectionAdapter,
  type TranscriptionGenerateInput,
} from "@tanstack/ai-react";
import type { TranscriptionResult } from "@tanstack/ai";
import {
  Copy01Icon,
  Mic01Icon,
  StopIcon,
  Tick02Icon,
  Upload04Icon,
} from "@hugeicons/core-free-icons";
import { announce } from "@/components/ui/media-transcriber-utils/announce";
import Button from "@/components/ui/media-transcriber-utils/button";
import Icon from "@/components/ui/media-transcriber-utils/icon";
import Spinner from "@/components/ui/media-transcriber-utils/spinner";

export interface MediaTranscriberProps {
  /** fetchServerSentEvents('/api/transcribe'), or pass a fetcher instead. */
  connection?: ConnectConnectionAdapter;
  fetcher?: (
    input: TranscriptionGenerateInput,
    o?: { signal?: AbortSignal },
  ) => Promise<TranscriptionResult>;
  className?: string;
}

const clock = (s: number) =>
  `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function MediaTranscriber({
  connection,
  fetcher,
  className,
}: MediaTranscriberProps) {
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState(false);
  const [startedAt, setStartedAt] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const pickerRef = useRef<HTMLInputElement>(null);

  const gen = useTranscription({
    ...(connection ? { connection } : { fetcher }),
    onResult: (r: TranscriptionResult) =>
      announce(`Transcribed: ${r.text.slice(0, 200)}`),
  } as any);

  const recorder = useAudioRecorder({
    onError: () =>
      setProblem(
        "The microphone is blocked. Allow it in your browser, or upload a recording.",
      ),
  });

  // Reactive elapsed-recording clock (mirrors the source's `now()` ticker-derived `seconds`).
  useEffect(() => {
    if (!recorder.isRecording) {
      setSeconds(0);
      return;
    }
    const id = setInterval(() => {
      setSeconds(Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [recorder.isRecording, startedAt]);

  async function toggle() {
    setProblem("");
    if (!recorder.isRecording) {
      setStartedAt(Date.now());
      await recorder.start();
      if (recorder.isRecording) announce("Recording");
      return;
    }
    const take = await recorder.stop();
    gen.generate({ audio: take.blob });
  }

  function upload(file: File | undefined) {
    if (!file) return;
    const bad = !file.type.startsWith("audio/");
    setProblem(bad ? `${file.name} isn't an audio file.` : "");
    if (!bad) gen.generate({ audio: file });
  }

  async function copy(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    announce("Copied");
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <section
      className={["studio", className].filter(Boolean).join(" ")}
      aria-label="Transcribe"
    >
      <div className="controls">
        {recorder.isSupported && (
          <button
            type="button"
            className={["record", recorder.isRecording && "on"]
              .filter(Boolean)
              .join(" ")}
            aria-pressed={recorder.isRecording}
            disabled={gen.isLoading}
            onClick={() => void toggle()}
          >
            <Icon
              icon={recorder.isRecording ? StopIcon : Mic01Icon}
              size={22}
            />
            <span className="sr-only">
              {recorder.isRecording ? "Stop and transcribe" : "Record"}
            </span>
          </button>
        )}
        <p className="state" aria-live="polite">
          {recorder.isRecording ? (
            <>
              <span className="live" aria-hidden="true" /> Recording
              <span className="time">{clock(seconds)}</span>
            </>
          ) : gen.isLoading ? (
            <>
              <Spinner size={16} /> Transcribing…
            </>
          ) : recorder.isSupported ? (
            "Press to record, then again to stop."
          ) : (
            "This browser can't record; upload a recording instead."
          )}
        </p>
        <input
          ref={pickerRef}
          className="sr-only"
          type="file"
          accept="audio/*"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => {
            upload(e.currentTarget.files?.[0]);
            e.currentTarget.value = "";
          }}
        />
        <Button
          variant="secondary"
          size="sm"
          disabled={recorder.isRecording || gen.isLoading}
          onClick={() => pickerRef.current?.click()}
        >
          <Icon icon={Upload04Icon} size={16} /> Upload
        </Button>
      </div>

      {problem ? (
        <p className="failed" role="alert">
          {problem}
        </p>
      ) : gen.error ? (
        <p className="failed" role="alert">
          The transcript didn't come through. Try again in a moment.
        </p>
      ) : gen.result ? (
        <figure className="transcript">
          <blockquote>{gen.result.text}</blockquote>
          <figcaption>
            <Button
              variant="ghost"
              size="sm"
              square
              aria-label={copied ? "Copied" : "Copy transcript"}
              onClick={() => copy(gen.result!.text)}
            >
              <Icon icon={copied ? Tick02Icon : Copy01Icon} size={15} />
            </Button>
          </figcaption>
        </figure>
      ) : null}
    </section>
  );
}
