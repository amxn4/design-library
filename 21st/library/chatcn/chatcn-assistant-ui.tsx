"use client"

/**
 * assistant-ui adapter: keep your assistant-ui runtime (AI SDK, LangGraph, AG-UI, external store,
 * local) and render its messages with chatcn components. Leaf components never import this file.
 *
 *   const components = createChatcnPartComponents({ renderers: { ...toolBashRenderers } })
 *   <MessagePrimitive.Parts components={components} />
 *
 * Text renders through `Markdown`, reasoning through `Reasoning`, and every tool without its own
 * assistant-ui tool UI through chatcn's tool renderers, with approvals answered through
 * assistant-ui's `respondToApproval` (or `resume` for `human` interrupts). `toChatcnMessage` converts
 * a `ThreadMessage` for anything else, and `useChatcnAssistantUiActions` binds the runtime to
 * `ChatcnActions` for blocks.
 */
import type {
  MessagePrimitive,
  ReasoningMessagePartProps,
  TextMessagePartProps,
  ThreadMessage,
  ToolCallMessagePart,
  ToolCallMessagePartProps,
  ToolCallMessagePartStatus,
} from "@assistant-ui/react"
import { useAui } from "@assistant-ui/react"
import * as React from "react"
import { Markdown } from "@/components/ui/chatcn/markdown"
import { Reasoning } from "@/components/ui/chatcn/reasoning"
import type { ToolCallProps } from "@/components/ui/chatcn/tool-call"
import { renderToolPart, type ToolRendererMap } from "@/components/ui/chatcn/tool-fallback"
import { parsePartialJson } from "@/lib/chatcn-partial-json"
import type {
  ChatcnActions,
  ChatcnApprovalScope,
  ChatcnMessage,
  ChatcnPart,
  ChatcnToolPart,
} from "@/lib/chatcn-types"

/* -------------------------------------------------------------------------------------------------
 * ThreadMessage to ChatcnMessage
 * -----------------------------------------------------------------------------------------------*/

type ToolCallLike = Pick<
  ToolCallMessagePart,
  | "toolCallId"
  | "toolName"
  | "args"
  | "argsText"
  | "result"
  | "isError"
  | "isPreliminary"
  | "interrupt"
  | "approval"
>

/** Approval id chatcn uses for a `human` interrupt, which has no id of its own. */
export const interruptApprovalId = (toolCallId: string) => `interrupt:${toolCallId}`

const errorText = (value: unknown) =>
  typeof value === "string" ? value : value instanceof Error ? value.message : JSON.stringify(value)

/**
 * A tool-call part as a chatcn tool part. `status` is the part status assistant-ui passes to part
 * components; without it, a call with no result is `input-available` once its arguments parse.
 */
export function toChatcnToolPart(
  part: ToolCallLike,
  status?: ToolCallMessagePartStatus,
): ChatcnToolPart {
  const base: ChatcnToolPart = {
    type: `tool-${part.toolName}`,
    toolCallId: part.toolCallId,
    state: "input-available",
    input: part.args,
    rawInput: part.argsText,
  }
  const approval = part.approval
  if (approval) {
    base.approval = {
      id: approval.id,
      ...(approval.prompt ? { requestReason: approval.prompt } : {}),
      ...(approval.approved !== undefined ? { approved: approval.approved } : {}),
      ...(approval.reason ? { reason: approval.reason } : {}),
    }
  }
  if (part.result !== undefined && !part.isPreliminary) {
    return part.isError
      ? { ...base, state: "output-error", errorText: errorText(part.result) }
      : { ...base, state: "output-available", output: part.result }
  }
  if (part.result !== undefined && part.isPreliminary)
    return { ...base, state: "output-available", output: part.result, preliminary: true }
  if (approval) {
    if (approval.resolution) return { ...base, state: "output-denied" }
    if (approval.approved === undefined) return { ...base, state: "approval-requested" }
    return { ...base, state: approval.approved ? "approval-responded" : "output-denied" }
  }
  if (part.interrupt) {
    const payload = part.interrupt.payload as { message?: unknown; question?: unknown } | undefined
    const reason =
      typeof payload?.message === "string"
        ? payload.message
        : typeof payload?.question === "string"
          ? payload.question
          : undefined
    return {
      ...base,
      state: "approval-requested",
      approval: {
        id: interruptApprovalId(part.toolCallId),
        ...(reason ? { requestReason: reason } : {}),
      },
    }
  }
  if (status?.type === "incomplete" && "error" in status && status.error !== undefined)
    return { ...base, state: "output-error", errorText: errorText(status.error) }
  // Arguments still arriving: the raw text is not yet one complete JSON value.
  const streaming = status?.type === "running" && !parsePartialJson(part.argsText || "").complete
  return streaming
    ? { ...base, state: "input-streaming", input: parsePartialJson(part.argsText).value }
    : base
}

/**
 * A `ThreadMessage` (from `useAuiState((s) => s.message)` or `thread.messages`) as a chatcn message:
 * text, reasoning, tool calls, sources, files, images and `data` parts. Unknown parts pass through
 * and render the fallback.
 */
export function toChatcnMessage(message: ThreadMessage): ChatcnMessage {
  const running = message.role === "assistant" && message.status?.type === "running"
  const last = message.content.length - 1
  const parts: ChatcnPart[] = []
  message.content.forEach((part, i) => {
    const live = running && i === last
    switch (part.type) {
      case "text":
        parts.push({
          type: "text",
          text: part.text,
          state: part.status?.type === "running" || live ? "streaming" : "done",
        })
        break
      case "reasoning":
        parts.push({
          type: "reasoning",
          text: part.text,
          ...(part.id ? { id: part.id } : {}),
          state: part.status?.type === "running" || live ? "streaming" : "done",
        })
        break
      case "tool-call":
        parts.push(toChatcnToolPart(part, live ? { type: "running" } : { type: "complete" }))
        break
      case "source":
        parts.push(
          part.sourceType === "url"
            ? {
                type: "source-url",
                sourceId: part.id,
                url: part.url,
                ...(part.title ? { title: part.title } : {}),
              }
            : {
                type: "source-document",
                sourceId: part.id,
                mediaType: part.mediaType,
                title: part.title,
                ...(part.filename ? { filename: part.filename } : {}),
              },
        )
        break
      case "file": {
        const url = /^(https?:|data:|blob:)/.test(part.data)
          ? part.data
          : `data:${part.mimeType};base64,${part.data}`
        parts.push({
          type: "file",
          mediaType: part.mimeType,
          url,
          ...(part.filename ? { filename: part.filename } : {}),
        })
        break
      }
      case "image": {
        const mediaType = /^data:([^;,]+)/.exec(part.image)?.[1] ?? "image/*"
        parts.push({
          type: "file",
          mediaType,
          url: part.image,
          ...(part.filename ? { filename: part.filename } : {}),
        })
        break
      }
      case "data":
        parts.push({
          type: `data-${part.name}`,
          ...(part.id ? { id: part.id } : {}),
          data: part.data,
        })
        break
      default:
        parts.push(part as unknown as ChatcnPart)
    }
  })
  for (const attachment of message.attachments ?? []) {
    for (const content of attachment.content ?? []) {
      if (content.type === "image")
        parts.push({
          type: "file",
          mediaType: attachment.contentType ?? "image/*",
          url: content.image,
          filename: attachment.name,
        })
      else if (content.type === "file")
        parts.push({
          type: "file",
          mediaType: content.mimeType,
          url: /^(https?:|data:|blob:)/.test(content.data)
            ? content.data
            : `data:${content.mimeType};base64,${content.data}`,
          filename: attachment.name,
        })
    }
  }
  return {
    id: message.id,
    role: message.role,
    parts,
    metadata: {
      createdAt: message.createdAt,
      status: message.status,
      custom: message.metadata.custom,
    },
  }
}

/** Every message of a thread, for blocks that take `ChatcnMessage[]`. */
export function toChatcnMessages(messages: readonly ThreadMessage[]): ChatcnMessage[] {
  return messages.map(toChatcnMessage)
}

/* -------------------------------------------------------------------------------------------------
 * Part components for MessagePrimitive.Parts
 * -----------------------------------------------------------------------------------------------*/

type PartComponents = NonNullable<
  Extract<NonNullable<MessagePrimitive.Parts.Props["components"]>, { ChainOfThought?: never }>
>

/** Options for `createChatcnPartComponents`. */
export interface ChatcnPartComponentsOptions {
  /** Tool renderers by tool name. Unknown tools use the generic renderer. */
  renderers?: ToolRendererMap
  /** Tool row style. Defaults to `inline`. */
  toolVariant?: ToolCallProps["variant"]
  /** Smooth bursty text, as `Markdown` `cadence`. */
  cadence?: boolean
  /** Persist "always allow" when the request has no `allow-always` option. */
  onApprovalScope?: (approvalId: string, scope: ChatcnApprovalScope) => void
}

/** Answers an approval the assistant-ui way. "Always allow" picks the request's allow-always option. */
function approvalHandlers(
  props: ToolCallMessagePartProps,
  onScope?: ChatcnPartComponentsOptions["onApprovalScope"],
) {
  const { approval, interrupt, respondToApproval, resume } = props
  if (approval && approval.approved === undefined && !approval.resolution) {
    return {
      onApprove: (id: string, scope: "once" | "always") => {
        const always =
          scope === "always" ? approval.options?.find((o) => o.kind === "allow-always") : undefined
        if (scope === "always" && !always) onScope?.(id, scope)
        void respondToApproval(
          always ? { approved: true, optionId: always.id } : { approved: true },
        )
      },
      onDeny: (_id: string, reason?: string) => {
        void respondToApproval(reason ? { approved: false, reason } : { approved: false })
      },
    }
  }
  if (interrupt && props.result === undefined) {
    return {
      onApprove: () => resume({ approved: true }),
      onDeny: (_id: string, reason?: string) =>
        resume(reason ? { approved: false, reason } : { approved: false }),
    }
  }
  return {}
}

/**
 * A components map for `<MessagePrimitive.Parts components={...} />`. Create it once (module scope or
 * `useMemo`), since new component identities remount every part.
 */
export function createChatcnPartComponents(
  options: ChatcnPartComponentsOptions = {},
): PartComponents {
  const { renderers = {}, toolVariant = "inline", cadence = false, onApprovalScope } = options
  // Inline rows pad their hover fill; pull them out so icons line up with the text.
  const inset = toolVariant === "inline" ? "-mx-2" : undefined

  function ChatcnText({ text, status }: TextMessagePartProps) {
    return (
      <Markdown streaming={status.type === "running"} cadence={cadence}>
        {text}
      </Markdown>
    )
  }

  function ChatcnReasoning({ text, status }: ReasoningMessagePartProps) {
    return (
      <Reasoning
        text={text}
        state={status.type === "running" ? "streaming" : "done"}
        redacted={status.type !== "running" && text.trim() === ""}
        className={inset}
      />
    )
  }

  function ChatcnToolCall(props: ToolCallMessagePartProps) {
    const part = toChatcnToolPart(props, props.status)
    const stopped = props.status.type === "incomplete" && props.status.reason === "cancelled"
    return renderToolPart(part, renderers, {
      stopped,
      variant: toolVariant,
      className: inset,
      ...approvalHandlers(props, onApprovalScope),
    })
  }

  return { Text: ChatcnText, Reasoning: ChatcnReasoning, tools: { Fallback: ChatcnToolCall } }
}

/** The default map: markdown text, reasoning, and the generic tool renderer for every tool. */
export const chatcnPartComponents: PartComponents = createChatcnPartComponents()

/* -------------------------------------------------------------------------------------------------
 * ChatcnActions from the assistant-ui runtime
 * -----------------------------------------------------------------------------------------------*/

/** Finds the message and tool call that carry an approval id (or a `human` interrupt's id). */
function findApproval(messages: readonly ThreadMessage[], approvalId: string) {
  for (let m = messages.length - 1; m >= 0; m--) {
    const message = messages[m] as ThreadMessage
    for (const part of message.content) {
      if (part.type !== "tool-call") continue
      if (part.approval?.id === approvalId || interruptApprovalId(part.toolCallId) === approvalId)
        return { messageId: message.id, part }
    }
  }
  return undefined
}

function findToolCall(messages: readonly ThreadMessage[], toolCallId: string) {
  for (let m = messages.length - 1; m >= 0; m--) {
    const message = messages[m] as ThreadMessage
    if (message.content.some((p) => p.type === "tool-call" && p.toolCallId === toolCallId))
      return message.id
  }
  return undefined
}

/**
 * `ChatcnActions` for the assistant-ui runtime in context (inside `AssistantRuntimeProvider`):
 * send appends to the thread, stop cancels the run, regenerate reloads a message, approve and deny
 * answer `respondToToolApproval` (or resume a `human` interrupt), tool output goes to
 * `addToolResult`, and edit branches from the edited message.
 */
export function useChatcnAssistantUiActions(
  options: { onApprovalScope?: (approvalId: string, scope: ChatcnApprovalScope) => void } = {},
): ChatcnActions {
  const aui = useAui()
  const scopeRef = React.useRef(options.onApprovalScope)
  scopeRef.current = options.onApprovalScope

  return React.useMemo<ChatcnActions>(() => {
    const messages = () => aui.thread.getState().messages
    const answer = async (
      approvalId: string,
      approved: boolean,
      extra: { reason?: string; scope?: ChatcnApprovalScope },
    ) => {
      const hit = findApproval(messages(), approvalId)
      if (!hit) throw new Error(`No tool call is waiting on approval ${approvalId}.`)
      const part = aui.thread
        .message({ id: hit.messageId })
        .part({ toolCallId: hit.part.toolCallId })
      if (hit.part.approval?.id === approvalId) {
        const always =
          extra.scope === "always"
            ? hit.part.approval.options?.find((o) => o.kind === "allow-always")
            : undefined
        if (extra.scope && !always) scopeRef.current?.(approvalId, extra.scope)
        await part.respondToToolApproval(
          always
            ? { approved, optionId: always.id }
            : extra.reason
              ? { approved, reason: extra.reason }
              : { approved },
        )
      } else {
        part.resumeToolCall(extra.reason ? { approved, reason: extra.reason } : { approved })
      }
    }
    return {
      send: (text, opts) => {
        const files = opts?.files ?? []
        aui.thread.append({
          role: "user",
          content: [
            ...(text ? [{ type: "text" as const, text }] : []),
            ...files.map((f) =>
              f.mediaType.startsWith("image/")
                ? {
                    type: "image" as const,
                    image: f.url,
                    ...(f.filename ? { filename: f.filename } : {}),
                  }
                : {
                    type: "file" as const,
                    data: f.url,
                    mimeType: f.mediaType,
                    ...(f.filename ? { filename: f.filename } : {}),
                  },
            ),
          ],
        })
      },
      stop: () => aui.thread.cancelRun(),
      regenerate: (messageId) => {
        const id =
          messageId ??
          messages()
            .filter((m) => m.role === "assistant")
            .at(-1)?.id
        if (id) aui.thread.message({ id }).reload()
      },
      approve: (approvalId, opts) => answer(approvalId, true, { scope: opts?.scope }),
      deny: (approvalId, reason) => answer(approvalId, false, { reason }),
      submitToolOutput: (toolCallId, output) => {
        const messageId = findToolCall(messages(), toolCallId)
        if (!messageId) throw new Error(`No tool call with id ${toolCallId} in the thread.`)
        const part = aui.thread.message({ id: messageId }).part({ toolCallId })
        part.addToolResult(output instanceof Error ? { error: output.message } : output)
      },
      editMessage: (messageId, text) => {
        const message = aui.thread.message({ id: messageId }).getState()
        aui.thread.append({
          parentId: message.parentId,
          sourceId: messageId,
          role: "user",
          content: [{ type: "text", text }],
        })
      },
    }
  }, [aui])
}
