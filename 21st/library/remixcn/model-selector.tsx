// RemixCN Model Selector: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle, MixValue } from 'remix/component'

import { ChevronDownIcon, Icon } from '#remixcn/lib/icons.tsx'
import type { IconProps } from '#remixcn/lib/icons.tsx'
import { visuallyHidden } from '#remixcn/lib/styles.ts'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  dropdownMenuTrigger,
  dropdownMenuValueChangeType,
} from '#remixcn/ui/dropdown-menu.tsx'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from '#remixcn/ui/input-group.tsx'

// Two menus for a message to an agent: one picks the model it runs, the
// other how hard it thinks. Each is a Dropdown Menu of choices on a small
// Input Group button that shows the current choice. You supply the models,
// grouped by provider, and the efforts. With a name, each menu adds a
// hidden input to the form around it, so the choice goes with the message.
// The menus run in the browser inside your client entry, as
// ModelSelectorExample does. Before that, and without JavaScript, the
// buttons are disabled: they show the starting choices, which the hidden
// inputs send, since no choice could reach the form yet.

export interface ModelSelectorModel {
  /** Your ID for the model, such as gpt-5. The form sends it. */
  id: string
  /** The name people read, such as GPT-5. */
  name: string
}

export interface ModelSelectorProvider {
  /** The provider's name, which labels its models in the menu, such as OpenAI. */
  name: string
  models: ModelSelectorModel[]
}

export interface ModelSelectorEffort {
  /** Your ID for the effort, such as medium. The form sends it. */
  id: string
  /** The name people read, such as Medium. */
  name: string
}

/** Low, Medium and High, the efforts of the shadcn example. */
export const modelSelectorEfforts: ModelSelectorEffort[] = [
  { id: 'low', name: 'Low' },
  { id: 'medium', name: 'Medium' },
  { id: 'high', name: 'High' },
]

/** Points up, for a send button. */
export function ArrowUpIcon(handle: Handle<IconProps>) {
  return () => (
    <Icon label={handle.props.label} data-icon={handle.props['data-icon']}>
      <path d="M12 19.5v-15M5.5 11 12 4.5l6.5 6.5" />
    </Icon>
  )
}

interface MenuGroup {
  label: string
  options: Array<{ id: string; name: string }>
}

interface SelectorMenuProps {
  /** Names the menu and its button, such as Model. */
  label: string
  /** Whether the button shows the label before the choice, or only says it to screen readers. */
  showLabel: boolean
  groups: MenuGroup[]
  value: string | undefined
  defaultValue: string | undefined
  onValueChange: ((id: string) => void) | undefined
  name: string | undefined
  disabled: boolean | undefined
  mix: MixValue | undefined
  slot: string
}

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const hiddenStyles = css(visuallyHidden)
// The label keeps the button's color, which the muted color misses 4.5:1 on a dark outline button, and reads lighter by weight.
const labelStyles = css({ fontWeight: 400 })
const groupLabelStyles = css({
  paddingInline: space(2),
  paddingBlock: space(1.5),
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-xs)',
  lineHeight: 'var(--text-xs--line-height)',
  fontWeight: 500,
})
const separatorStyles = css({
  flexShrink: 0,
  height: 0,
  marginInline: `calc(${space(1)} * -1)`,
  marginBlock: space(1),
  borderBlockStart: '1px solid var(--border)',
})
// One text that may shrink to the button and wraps between words first: with anywhere, a flex item's
// minimum is one letter, so a narrow line broke "GPT-5" into letters.
const triggerStyles = css({ maxWidth: '100%', '& > span': { minWidth: 0, overflowWrap: 'break-word' } })

/** One menu of choices on an Input Group button, with a hidden input for the form. */
function SelectorMenu(handle: Handle<SelectorMenuProps>) {
  let uncontrolled = handle.props.defaultValue
  let running = false

  return () => {
    if (!running) {
      // Tasks run only in the browser, after the first commit: from then on a choice reaches the hidden input.
      handle.queueTask(() => {
        running = true
        void handle.update()
      })
    }

    let { label, showLabel, groups, value = uncontrolled, onValueChange, name, disabled, mix, slot } = handle.props
    let options = groups.flatMap((group) => group.options)
    // A value that isn't among the choices shows the first, as in the shadcn example.
    let current = options.find((option) => option.id === value) ?? options[0]
    let menuId = `${handle.id}-${slot}`

    return [
      <DropdownMenu key="menu">
        <InputGroupButton
          size="sm"
          variant="outline"
          data-part={`${slot}-trigger`}
          // Until the script runs, a choice would change nothing the form sends, so the button only shows the
          // starting choice, which the hidden input holds. A disabled button doesn't open its menu natively either.
          disabled={disabled || !running}
          mix={[triggerStyles, mix, dropdownMenuTrigger()]}
        >
          <span>
            {showLabel ? <span mix={labelStyles}>{label}</span> : <span mix={hiddenStyles}>{label}: </span>}
            {showLabel ? ' ' : null}
            {current?.name ?? ''}
          </span>
          <ChevronDownIcon data-icon="inline-end" />
        </InputGroupButton>
        <DropdownMenuContent
          align="start"
          data-part={`${slot}-content`}
          mix={on(dropdownMenuValueChangeType, (event) => {
            if (event.defaultPrevented) return
            if (handle.props.value === undefined) {
              uncontrolled = event.value
              void handle.update()
            }
            onValueChange?.(event.value)
          })}
        >
          {groups.map((group, index) => {
            let labelId = `${menuId}-group-${index}`
            return [
              index > 0 ? <div key={`separator-${index}`} role="separator" mix={separatorStyles} /> : null,
              <DropdownMenuRadioGroup key={`group-${index}`} value={current?.id ?? ''} aria-labelledby={labelId}>
                <div id={labelId} mix={groupLabelStyles}>
                  {group.label}
                </div>
                {group.options.map((option) => (
                  <DropdownMenuRadioItem key={option.id} value={option.id} data-value={option.id}>
                    {option.name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>,
            ]
          })}
        </DropdownMenuContent>
      </DropdownMenu>,
      name ? <input key="value" type="hidden" name={name} value={current?.id ?? ''} /> : null,
    ]
  }
}

interface SelectorProps {
  /** The chosen ID, for a menu you control. Update it from onValueChange. */
  value?: string
  /** The ID chosen at the start. Defaults to the first choice. */
  defaultValue?: string
  /** Called with the ID of the choice someone picks. */
  onValueChange?: (id: string) => void
  /** The name of the hidden input that sends the chosen ID with the form. Leave it out to send nothing. */
  name?: string
  disabled?: boolean
  /** Mixins for the button, such as a margin that moves it to the end of the line. */
  mix?: MixValue
}

export interface ModelSelectorProps extends SelectorProps {
  /** The models, grouped by provider. The menu labels each group with the provider's name. */
  providers: ModelSelectorProvider[]
  /** Names the menu, and starts the button's name, as in "Model: GPT-5". Defaults to "Model". */
  label?: string
}

/** The menu of models, grouped by provider. Its button shows the chosen model. */
export function ModelSelector(handle: Handle<ModelSelectorProps>) {
  return () => {
    let { providers, label = 'Model', value, defaultValue, onValueChange, name, disabled, mix } = handle.props

    return (
      <SelectorMenu
        slot="model-selector"
        label={label}
        showLabel={false}
        groups={providers.map((provider) => ({ label: provider.name, options: provider.models }))}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        name={name}
        disabled={disabled}
        mix={mix}
      />
    )
  }
}

export interface ModelEffortSelectorProps extends SelectorProps {
  /** The efforts, from the least. Defaults to Low, Medium and High. */
  efforts?: ModelSelectorEffort[]
  /** Labels the menu and shows before the chosen effort on the button. Defaults to "Effort". */
  label?: string
}

/** The menu of efforts. Its button shows the label and the chosen effort, as in "Effort Medium". */
export function ModelEffortSelector(handle: Handle<ModelEffortSelectorProps>) {
  return () => {
    let {
      efforts = modelSelectorEfforts,
      label = 'Effort',
      value,
      defaultValue,
      onValueChange,
      name,
      disabled,
      mix,
    } = handle.props

    return (
      <SelectorMenu
        slot="model-effort-selector"
        label={label}
        showLabel
        groups={[{ label, options: efforts }]}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        name={name}
        disabled={disabled}
        mix={mix}
      />
    )
  }
}

/** The providers and models of the shadcn example. */
export const exampleProviders: ModelSelectorProvider[] = [
  {
    name: 'OpenAI',
    models: [
      { id: 'gpt-5', name: 'GPT-5' },
      { id: 'gpt-5-mini', name: 'GPT-5 mini' },
    ],
  },
  {
    name: 'Anthropic',
    models: [
      { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5' },
      { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5' },
    ],
  },
]

const formStyles = css({ display: 'grid', gap: space(3), width: '100%', maxWidth: '32rem', marginInline: 'auto' })
const textareaStyles = css({ padding: space(3) })
const toolsStyles = css({
  display: 'flex',
  flex: '1 1 0%',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: space(2),
  // Takes the room between the buttons, and wraps its controls before it gets narrower than 8rem.
  minWidth: 'min(100%, 8rem)',
})
const sendStyles = css({ borderRadius: '9999px' })
const statusStyles = css({
  margin: 0,
  color: 'var(--muted-foreground)',
  fontSize: 'var(--text-sm)',
  lineHeight: 'var(--text-sm--line-height)',
})

export interface ModelSelectorExampleProps {
  /** The model chosen at the start. Defaults to GPT-5. */
  model?: string
  /** The effort chosen at the start. Defaults to Medium. */
  effort?: string
}

/**
 * The shadcn example: a message field with both menus beside the send
 * button. Send reads the model and the effort from the form, as a server
 * would, and says what it would have sent. Nothing leaves the page.
 */
export const ModelSelectorExample = clientEntry(
  import.meta.url,
  function ModelSelectorExample(handle: Handle<ModelSelectorExampleProps>) {
    let sent = ''
    let running = false
    let form: HTMLFormElement | undefined

    return () => {
      if (!running) {
        handle.queueTask(() => {
          running = true
          void handle.update()
        })
      }

      let models = exampleProviders.flatMap((provider) => provider.models)

      return (
        <form
          aria-label="Message the agent"
          mix={[
            formStyles,
            ref((node) => (form = node)),
            on('submit', (event) => {
              event.preventDefault()
              let data = new FormData(event.currentTarget)
              let text = String(data.get('text') ?? '').trim()
              let model = models.find((item) => item.id === data.get('model'))?.name
              let effort = modelSelectorEfforts.find((item) => item.id === data.get('effort'))?.name
              sent = text ? `Sent “${text}” to ${model} with ${effort} effort.` : 'Write a message first.'
              if (text) form?.reset()
              void handle.update()
            }),
          ]}
        >
          <InputGroup>
            <InputGroupTextarea
              name="text"
              aria-label="Message"
              placeholder="Ask the agent to change your code..."
              mix={textareaStyles}
            />
            <InputGroupAddon align="block-end">
              <div mix={toolsStyles}>
                <ModelSelector providers={exampleProviders} name="model" defaultValue={handle.props.model} />
                <ModelEffortSelector name="effort" defaultValue={handle.props.effort ?? 'medium'} />
              </div>
              <InputGroupButton
                type="submit"
                size="icon-sm"
                variant="default"
                aria-label="Send"
                // The form has no server to send to: until the script runs, Send would put the message in the address.
                disabled={!running}
                mix={sendStyles}
              >
                <ArrowUpIcon />
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
          <p role="status" mix={statusStyles}>
            {sent}
          </p>
        </form>
      )
    }
  },
)
