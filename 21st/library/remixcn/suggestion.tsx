// RemixCN Suggestion: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle, Props } from 'remix/component'

import { Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { visuallyHidden } from '#remixcn/lib/styles.ts'
import { Bubble, BubbleContent } from '#remixcn/ui/bubble.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import type { ButtonProps } from '#remixcn/ui/button.tsx'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '#remixcn/ui/input-group.tsx'
import { Message, MessageContent } from '#remixcn/ui/message.tsx'

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
// Room for the 2px focus ring and its 2px offset, which the scrolling row would clip.
const ring = '4px'
// A fifth of the row at most, so large text keeps most of a suggestion in view.
const fadeWidth = `min(${space(10)}, 20%)`
const fades = {
  start: `linear-gradient(to var(--remixcn-suggestions-end), transparent, #000 ${fadeWidth})`,
  end: `linear-gradient(to var(--remixcn-suggestions-end), #000 calc(100% - ${fadeWidth}), transparent)`,
  both: `linear-gradient(to var(--remixcn-suggestions-end), transparent, #000 ${fadeWidth}, #000 calc(100% - ${fadeWidth}), transparent)`,
}

const rowStyles = css({
  '--remixcn-suggestions-end': 'right',
  display: 'flex',
  gap: space(2),
  minWidth: 0,
  margin: `calc(-1 * ${ring})`,
  padding: ring,
  overflowX: 'auto',
  overscrollBehaviorX: 'contain',
  scrollbarWidth: 'thin',
  // Keyboard focus scrolls a suggestion into view with room for its ring;
  // the fade lifts meanwhile, so a suggestion as wide as the row fits too.
  scrollPaddingInline: ring,
  '&:dir(rtl)': { '--remixcn-suggestions-end': 'left' },
  '@media not (forced-colors: active)': {
    '&[data-scrollable="start"]': { maskImage: fades.start },
    '&[data-scrollable="end"]': { maskImage: fades.end },
    '&[data-scrollable="start end"]': { maskImage: fades.both },
    // A suggestion with keyboard focus may be wider than the room between
    // the fades, so its label and focus ring show unfaded until focus leaves.
    '&[data-scrollable]:has(> :focus-visible)': { maskImage: 'none' },
  },
})

/**
 * Which ends of a scroller have more to show, in the text's direction:
 * "start", "end", both, or none. scrollLeft runs from 0 to the range, or in
 * right-to-left text from 0 to minus the range.
 */
export function scrollableEdges(scrollLeft: number, range: number): string {
  // Subpixel layouts leave a fraction of a pixel at an end.
  let before = Math.abs(scrollLeft)
  let edges = []
  if (before > 1) edges.push('start')
  if (range - before > 1) edges.push('end')
  return edges.join(' ')
}

const watchEdges = () =>
  ref<HTMLElement>((element, signal) => {
    let update = () => {
      let edges = scrollableEdges(element.scrollLeft, element.scrollWidth - element.clientWidth)
      if (edges) element.setAttribute('data-scrollable', edges)
      else element.removeAttribute('data-scrollable')
    }
    // Browsers leave a focused suggestion that is partly in view where it is,
    // half outside the row; this scrolls the row, and only the row, to bring
    // all of it in with its ring.
    let reveal = (target: EventTarget | null) => {
      if (!(target instanceof Element) || target.parentElement !== element) return
      let room = parseFloat(ring)
      let frame = element.getBoundingClientRect()
      let box = target.getBoundingClientRect()
      let before = box.left - (frame.left + room)
      let after = box.right - (frame.right - room)
      if (before < 0) element.scrollLeft += before
      else if (after > 0) element.scrollLeft += Math.min(after, before)
    }
    // A resize moves the suggestions under the same scroll offset, so the
    // focused one comes back into view.
    let resize = new ResizeObserver(() => {
      reveal(element.ownerDocument.activeElement)
      update()
    })
    let mutations = new MutationObserver(update)
    resize.observe(element)
    mutations.observe(element, { childList: true, subtree: true, characterData: true })
    element.addEventListener('scroll', update, { passive: true, signal })
    element.addEventListener('focusin', (event) => reveal(event.target), { signal })
    signal.addEventListener('abort', () => {
      resize.disconnect()
      mutations.disconnect()
    })
    update()
  })

/**
 * A row of suggestions that scrolls sideways when they don't fit. It fades
 * the end that has more to show, once it runs in the browser, and keeps a
 * thin scrollbar, so a mouse can drag it too. Name it, such as
 * aria-label="Suggestions", when it should read as a group.
 */
export function Suggestions(handle: Handle<Props<'div'>>) {
  let edges = watchEdges()

  return () => {
    let { mix, ...props } = handle.props
    let named = props['aria-label'] !== undefined || props['aria-labelledby'] !== undefined

    return <div data-slot="suggestions" role={named ? 'group' : undefined} {...props} mix={[rowStyles, edges, mix]} />
  }
}

export interface SuggestionProps extends Omit<ButtonProps, 'value'> {
  /** The prompt. It is the button's text unless you pass children, and its value in a form. */
  suggestion: string
  /** Called with the suggestion when the person picks it. Call preventDefault() in your own click handler to stop it. */
  onSelect?: (suggestion: string) => void
}

/**
 * A prompt the person sends in one press: an outline Button with the
 * suggestion as its label. It calls onSelect with the suggestion inside
 * your client entry, and stays disabled until then.
 *
 * As type="submit" with a name, it sends the suggestion as that field of
 * its form, also without JavaScript, such as name="prompt".
 */
export function Suggestion(handle: Handle<SuggestionProps>) {
  // Tasks run only in the browser, after the first commit.
  let running = false

  let select = on<HTMLButtonElement, 'click'>('click', (event) => {
    if (event.defaultPrevented) return
    handle.props.onSelect?.(handle.props.suggestion)
  })

  return () => {
    let {
      suggestion,
      onSelect: _onSelect,
      variant = 'outline',
      size = 'sm',
      type = 'button',
      disabled,
      children,
      mix,
      ...props
    } = handle.props

    if (!running) {
      handle.queueTask(() => {
        running = true
        if (type !== 'submit') void handle.update()
      })
    }

    return (
      <Button
        data-slot="suggestion"
        {...props}
        type={type}
        variant={variant}
        size={size}
        value={suggestion}
        // A native submit works before the browser runs it; a callback doesn't.
        disabled={disabled || (!running && type !== 'submit')}
        mix={[mix, select]}
      >
        {children ?? suggestion}
      </Button>
    )
  }
}

// The example handles events, so it is a client entry with no props.

export function ArrowUpIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon {...handle.props}>
      <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />
    </Icon>
  )
}

const suggestions = [
  'Add a dark mode toggle',
  'Fix the failing build',
  'Write tests for the form',
  'Upgrade to Remix 3.3',
  'Add a loading state',
  'Find unused dependencies',
]

const replies: Record<string, string> = {
  'Add a dark mode toggle':
    'Added a theme switch to the site header. It saves the choice and follows the system until then.',
  'Fix the failing build':
    'The build failed on a missing import in app/routes/home.tsx. I added it and the build passes.',
  'Write tests for the form':
    'Added four tests in signup-form.test.tsx. They cover the empty, invalid and valid states.',
  'Upgrade to Remix 3.3': 'Bumped remix to 3.3.0 and ran the tests. Nothing else needed to change.',
  'Add a loading state': 'Added a skeleton to the dashboard. It shows while the invoices load.',
  'Find unused dependencies':
    'Three packages are not imported anywhere: left-pad, moment and classnames. Should I remove them?',
}

const demoStyles = css({
  display: 'flex',
  flexDirection: 'column',
  gap: space(6),
  width: '100%',
  maxWidth: '32rem',
  minWidth: 0,
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
  '& p': { margin: 0 },
})
const turnStyles = css({ display: 'flex', flexDirection: 'column', gap: space(4) })
const composerStyles = css({ display: 'flex', flexDirection: 'column', gap: space(2), minWidth: 0 })
const formStyles = css({ margin: 0 })
const promptStyles = css({ padding: space(3) })
const sendStyles = css({ marginInlineStart: 'auto', borderRadius: '9999px' })
const hiddenStyles = css(visuallyHidden)

/**
 * Suggestions above a prompt field. Picking one sends it as the message,
 * as typing it would, and the reply comes from a script.
 */
export const SuggestionDemo = clientEntry(import.meta.url, function SuggestionDemo(handle: Handle) {
  let turn: { prompt: string; reply: string } | undefined
  let canSend = false
  let promptId = `${handle.id}-prompt`

  function send(prompt: string) {
    turn = { prompt, reply: replies[prompt] ?? 'This demo only knows the suggestions. Pick one.' }
    void handle.update()
  }

  return () => (
    <div mix={demoStyles}>
      {turn ? (
        <div mix={turnStyles}>
          <Message align="end">
            <MessageContent>
              <Bubble align="end" variant="muted">
                <BubbleContent>{turn.prompt}</BubbleContent>
              </Bubble>
            </MessageContent>
          </Message>
          <Message>
            <MessageContent>
              <p>{turn.reply}</p>
            </MessageContent>
          </Message>
        </div>
      ) : null}
      <div mix={composerStyles}>
        <Suggestions aria-label="Suggestions">
          {suggestions.map((suggestion) => (
            <Suggestion key={suggestion} suggestion={suggestion} onSelect={send} />
          ))}
        </Suggestions>
        <form
          aria-label="Ask the agent"
          mix={[
            formStyles,
            on('submit', (event) => {
              event.preventDefault()
              let field = event.currentTarget.elements.namedItem('prompt')
              if (!(field instanceof HTMLTextAreaElement)) return
              let text = field.value.trim()
              if (text === '') return
              field.value = ''
              canSend = false
              send(text)
            }),
          ]}
        >
          <InputGroup>
            <label for={promptId} mix={hiddenStyles}>
              Message
            </label>
            <InputGroupTextarea
              id={promptId}
              name="prompt"
              rows={2}
              placeholder="Ask the agent to change your code…"
              mix={[
                promptStyles,
                on('input', (event) => {
                  let next = event.currentTarget.value.trim() !== ''
                  if (next === canSend) return
                  canSend = next
                  void handle.update()
                }),
                on('keydown', (event) => {
                  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }),
              ]}
            />
            <InputGroupAddon align="block-end">
              <InputGroupButton
                type="submit"
                size="icon-sm"
                variant="default"
                aria-label="Send"
                disabled={!canSend}
                focusableWhenDisabled
                mix={sendStyles}
              >
                <ArrowUpIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </div>
  )
})
