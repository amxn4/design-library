// RemixCN Confirmation: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle, MixValue, RemixNode } from 'remix/component'

import { CheckIcon, XIcon } from '#remixcn/lib/icons.tsx'
import { Bubble, BubbleContent } from '#remixcn/ui/bubble.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from '#remixcn/ui/item.tsx'
import { Message, MessageContent } from '#remixcn/ui/message.tsx'
import { Trace } from '#remixcn/ui/trace.tsx'
import { Tool, ToolIcon } from '#remixcn/components/tool.tsx'
import type { ToolPart } from '#remixcn/components/tool.tsx'

/** The person's answer to one approval, such as what the AI SDK's addToolApprovalResponse takes. */
export interface ConfirmationDecision {
  approvalId: string
  approved: boolean
}

export type ConfirmationState = 'pending' | 'approved' | 'denied'

/** The words on the buttons and in the decided state. Translate them, or name the action, such as "Run". */
export interface ConfirmationLabels {
  approve: string
  deny: string
  approved: string
  denied: string
}

export const confirmationLabels: ConfirmationLabels = {
  approve: 'Approve',
  deny: 'Deny',
  approved: 'Approved',
  denied: 'Denied',
}

export interface ConfirmationProps {
  /** The approval this question asks about, such as the AI SDK's approval.id. Each id takes one decision. */
  approvalId: string
  /** The question, such as "Run rm -rf dist?". It names the group. */
  title: RemixNode
  /** What happens if the person approves. It describes the group. */
  description?: RemixNode
  /** The icon before the question. Defaults to a terminal prompt. */
  icon?: RemixNode
  /**
   * The answer once you know it, such as from an approval-responded part.
   * Leave it out while the question waits; the component then shows the
   * answer the person gave here.
   */
  approved?: boolean
  /** Called once per approval id, with the id and the answer, when the person approves or denies. */
  onDecision?: (decision: ConfirmationDecision) => void
  /** Disables both buttons, such as while the chat can't take an answer. */
  disabled?: boolean
  labels?: Partial<ConfirmationLabels>
  /** Mixins for the Item. */
  mix?: MixValue
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const decidedStyles = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: space(1.5),
  borderRadius: 'var(--radius-md)',
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  fontWeight: 500,
  '&:empty': { display: 'none' },
  '& svg': { width: '1rem', height: '1rem', flexShrink: 0 },
})

/**
 * Asks the person to approve or deny a tool call before it runs: an outlined
 * Item, named by its question, with Deny and Approve. It calls onDecision
 * once per approval id, however fast the presses come, and then says the
 * answer in a status message that takes the focus the buttons had. The
 * buttons stay disabled until it runs in the browser inside your client
 * entry, so server HTML never shows a button that does nothing.
 */
export function Confirmation(handle: Handle<ConfirmationProps>) {
  // Tasks run only in the browser, after the first commit.
  let running = false
  // The answers given here, by the approval each answers, so no approval takes two.
  let answers = new Map<string, boolean>()
  let status: HTMLElement | undefined
  let actions: HTMLElement | undefined
  let titleId = `${handle.id}-title`
  let descriptionId = `${handle.id}-description`

  function decided(approvalId: string) {
    if (handle.props.approved !== undefined) return handle.props.approved
    return answers.get(approvalId)
  }

  function decide(approved: boolean) {
    let { approvalId, onDecision, disabled } = handle.props
    if (disabled || decided(approvalId) !== undefined) return
    answers.set(approvalId, approved)
    let focused = actions?.contains(document.activeElement) ?? false
    onDecision?.({ approvalId, approved })
    void handle.update().then(() => {
      if (focused && status?.isConnected && status.textContent) status.focus()
    })
  }

  return () => {
    let { approvalId, title, description, icon, disabled, labels, mix } = handle.props
    let words = { ...confirmationLabels, ...labels }
    let approved = decided(approvalId)
    let state: ConfirmationState = approved === undefined ? 'pending' : approved ? 'approved' : 'denied'

    if (!running) {
      handle.queueTask(() => {
        running = true
        void handle.update()
      })
    }

    return (
      <Item
        variant="outline"
        size="sm"
        role="group"
        aria-labelledby={titleId}
        aria-describedby={description === undefined ? undefined : descriptionId}
        data-confirmation={state}
        mix={mix}
      >
        <ItemMedia variant="icon">{icon ?? <ToolIcon />}</ItemMedia>
        <ItemContent>
          <ItemTitle id={titleId}>{title}</ItemTitle>
          {description === undefined ? null : <ItemDescription id={descriptionId}>{description}</ItemDescription>}
        </ItemContent>
        <ItemActions
          mix={ref<HTMLDivElement>((node, signal) => {
            actions = node
            signal.addEventListener('abort', () => {
              if (actions === node) actions = undefined
            })
          })}
        >
          {state === 'pending' ? (
            <Button variant="outline" size="sm" disabled={disabled || !running} mix={on('click', () => decide(false))}>
              {words.deny}
            </Button>
          ) : null}
          {state === 'pending' ? (
            <Button size="sm" disabled={disabled || !running} mix={on('click', () => decide(true))}>
              {words.approve}
            </Button>
          ) : null}
          <span
            role="status"
            tabIndex={-1}
            mix={[
              decidedStyles,
              ref<HTMLSpanElement>((node, signal) => {
                status = node
                signal.addEventListener('abort', () => {
                  if (status === node) status = undefined
                })
              }),
            ]}
          >
            {state === 'approved' ? [<CheckIcon key="icon" />, words.approved] : null}
            {state === 'denied' ? [<XIcon key="icon" />, words.denied] : null}
          </span>
        </ItemActions>
      </Item>
    )
  }
}

// The examples handle events, so each is a client entry with no props. In
// the demo, the question stays with its answer, so keyboard focus moves to
// the answer instead of falling to the page, and the call goes on as a Tool
// row below it.

const statesStyles = css({ display: 'flex', flexDirection: 'column', gap: space(3), width: '100%', maxWidth: '28rem' })

/** A question that waits, and two its owner already has answers for. */
export const ConfirmationStates = clientEntry(import.meta.url, function ConfirmationStates() {
  return () => (
    <div mix={statesStyles}>
      <Confirmation
        approvalId="approval-deploy"
        title="Run bun run deploy:preview?"
        description="It uploads this branch to a preview server."
      />
      <Confirmation approvalId="approval-install" title="Run bun install?" approved />
      <Confirmation approvalId="approval-clean" title="Run rm -rf dist?" approved={false} />
    </div>
  )
})

const chatStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space(4),
  width: '100%',
  maxWidth: '24rem',
  minHeight: '18rem',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& p': { margin: 0 },
})
const answerStyles = css({ gap: space(4) })
const sendStyles = css({ marginBlockStart: 'auto', alignSelf: 'flex-start' })

const demoQuestion = 'Clean up the build folder.'
const demoCommand = 'rm -rf dist'

type DemoPhase = 'idle' | 'asking' | 'running' | 'done'

/**
 * An approval played from a script. The agent asks before it deletes a
 * folder; Approve runs the command, Deny leaves the folder. Each run asks
 * with a new approval id.
 */
export const ConfirmationDemo = clientEntry(import.meta.url, function ConfirmationDemo(handle: Handle) {
  let timers: ReturnType<typeof setTimeout>[] = []
  let phase: DemoPhase = 'idle'
  let run = 0
  let decision: ConfirmationDecision | undefined

  function later(delay: number, apply: () => void) {
    timers.push(
      setTimeout(() => {
        apply()
        void handle.update()
      }, delay),
    )
  }

  function stop() {
    timers.forEach(clearTimeout)
    timers = []
  }
  handle.signal.addEventListener('abort', stop)

  function send() {
    stop()
    run++
    decision = undefined
    phase = 'asking'
    void handle.update()
  }

  function reset() {
    stop()
    phase = 'idle'
    decision = undefined
    void handle.update()
  }

  function answer(next: ConfirmationDecision) {
    if (phase !== 'asking' || next.approvalId !== `approval-${run}`) return
    decision = next
    if (!next.approved) {
      phase = 'done'
      void handle.update()
      return
    }
    phase = 'running'
    void handle.update()
    later(900, () => void (phase = 'done'))
  }

  function call(): ToolPart {
    if (!decision) return { id: `call-${run}`, state: 'approval-requested', action: demoCommand }
    if (!decision.approved) return { id: `call-${run}`, state: 'output-denied', action: demoCommand }
    return phase === 'done'
      ? { id: `call-${run}`, state: 'output-available', action: demoCommand }
      : { id: `call-${run}`, state: 'approval-responded', action: demoCommand, approved: true }
  }

  return () => (
    <div mix={chatStyles}>
      {phase === 'idle' ? null : (
        <Message align="end">
          <MessageContent>
            <Bubble align="end" variant="muted">
              <BubbleContent>{demoQuestion}</BubbleContent>
            </Bubble>
          </MessageContent>
        </Message>
      )}
      {phase === 'idle' ? null : (
        <Message>
          <MessageContent mix={answerStyles}>
            <Confirmation
              approvalId={`approval-${run}`}
              title={`Run ${demoCommand}?`}
              description="It deletes the build output in this project."
              onDecision={answer}
            />
            {decision ? (
              <Trace announce>
                <Tool part={call()} />
              </Trace>
            ) : null}
            {phase === 'done' ? (
              <p>{decision?.approved ? 'Removed the dist folder.' : 'Okay, I left the dist folder in place.'}</p>
            ) : null}
          </MessageContent>
        </Message>
      )}
      <Button
        variant="outline"
        size="sm"
        disabled={phase === 'asking' || phase === 'running'}
        focusableWhenDisabled
        mix={[sendStyles, on('click', () => (phase === 'idle' ? send() : reset()))]}
      >
        {phase === 'idle' ? 'Send message' : 'Reset'}
      </Button>
    </div>
  )
})
