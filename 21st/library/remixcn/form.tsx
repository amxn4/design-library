// RemixCN Form: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css, on, ref } from 'remix/component'
import type { Handle } from 'remix/component'

import { CircleAlertIcon, CircleCheckIcon } from '#remixcn/lib/icons.tsx'
import { Alert, AlertDescription, AlertTitle } from '#remixcn/ui/alert.tsx'
import { Button } from '#remixcn/ui/button.tsx'
import {
  describedBy,
  Field,
  FieldDescription,
  FieldError,
  fieldErrorMessages,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '#remixcn/ui/field.tsx'
import type { FieldErrorEntry } from '#remixcn/ui/field.tsx'
import { Input } from '#remixcn/ui/input.tsx'
import { NativeSelect, NativeSelectOption } from '#remixcn/ui/native-select.tsx'
import { Textarea } from '#remixcn/ui/textarea.tsx'

/** The names the form sends. Add a name here when you add a field, and read it in your action. */
export const invoiceFormFields = ['customer', 'email', 'amount', 'currency', 'due', 'note'] as const
export type InvoiceFormField = (typeof invoiceFormFields)[number]

/** The currencies the select offers. Your action accepts the same list. */
export const invoiceCurrencies = ['CHF', 'EUR', 'USD'] as const

/** What your action renders the form with after it refused a post. */
export interface InvoiceFormResult {
  /** The values the server received, so a refused form keeps them. */
  values?: Partial<Record<InvoiceFormField, string>>
  /** The server's errors by field name, such as a Standard Schema result's issues grouped by their path. */
  errors?: Partial<Record<InvoiceFormField, FieldErrorEntry[]>>
  /** A failure of the whole operation, such as a refused save. It marks no field invalid. */
  formError?: string
}

export interface InvoiceFormProps extends InvoiceFormResult {
  /** Where the form posts. */
  action: string
  /** What the last save did, such as after a redirect. A new notice starts an empty form. */
  notice?: string
}

type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const formStyles = css({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: space(6), width: '100%' })
const columnsStyles = css({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 10rem), 1fr))',
  gap: space(4),
})
const actionsStyles = css({ display: 'flex', flexWrap: 'wrap', gap: space(2) })

const id = (name: string) => `invoice-form-${name}`

function controlsOf(form: HTMLFormElement) {
  return [...form.elements].filter(
    (element): element is FormControl =>
      element instanceof HTMLInputElement ||
      element instanceof HTMLSelectElement ||
      element instanceof HTMLTextAreaElement,
  )
}

/**
 * A native invoice form that posts to your action. Without JavaScript, the
 * browser checks the required fields, types and limits, and your action
 * renders its own errors into the HTML. Once hydrated, the form shows the
 * browser's messages in FieldError instead of the browser's bubbles, focuses
 * the first invalid field, and clears an error as soon as its field is fixed.
 * A refused save shows as an alert for the whole form and marks no field
 * invalid.
 */
export const InvoiceForm = clientEntry(import.meta.url, function InvoiceForm(handle: Handle<InvoiceFormProps>) {
  let serverErrors = handle.props.errors
  let notice = handle.props.notice
  let browserErrors: Record<string, string> = {}
  let edited = new Set<string>()
  let form: HTMLFormElement | undefined
  let focusPending = false

  let errorsOf = (name: InvoiceFormField): FieldErrorEntry[] => {
    if (browserErrors[name]) return [{ message: browserErrors[name] }]
    if (edited.has(name)) return []
    return handle.props.errors?.[name] ?? []
  }

  let focusFirst = (matches: (control: FormControl) => boolean) => {
    if (form) controlsOf(form).find(matches)?.focus()
  }

  let events = [
    ref<HTMLFormElement>((element) => void (form = element)),
    on<HTMLFormElement, 'invalid'>(
      'invalid',
      (event) => {
        let control = event.target as FormControl
        // The message shows in the field's FieldError instead of the browser's bubble.
        event.preventDefault()
        browserErrors[control.name] = control.validationMessage
        if (!focusPending) {
          focusPending = true
          handle.queueTask(() => {
            focusPending = false
            focusFirst((candidate) => candidate.willValidate && !candidate.validity.valid)
          })
        }
        void handle.update()
      },
      true,
    ),
    // Remix replays an input event for each field edited before hydration, so those edits count too.
    on<HTMLFormElement, 'input'>('input', (event) => {
      let control = event.target as FormControl
      if (!control.name) return
      edited.add(control.name)
      // A shown message follows the field's current problem, such as an empty field that now lacks an @ part.
      if (control.validity.valid) delete browserErrors[control.name]
      else if (browserErrors[control.name]) browserErrors[control.name] = control.validationMessage
      void handle.update()
    }),
    on<HTMLFormElement, 'reset'>('reset', () => {
      browserErrors = {}
      edited = new Set()
      void handle.update()
    }),
  ]

  return () => {
    let { action, values = {}, formError } = handle.props
    let firstRejected = invoiceFormFields.find((name) => fieldErrorMessages(handle.props.errors?.[name]).length > 0)
    if (handle.props.errors !== serverErrors) {
      // Remix's runtime rendered your action's answer in place: start from its errors.
      serverErrors = handle.props.errors
      browserErrors = {}
      edited = new Set()
      if (firstRejected) handle.queueTask(() => focusFirst((control) => control.name === firstRejected))
    }
    if (handle.props.notice !== notice) {
      // The save went through and the runtime kept the page, so the form starts again from the server's defaults.
      notice = handle.props.notice
      if (notice) handle.queueTask(() => form?.reset())
    }

    let state = Object.fromEntries(
      invoiceFormFields.map((name) => {
        let errors = errorsOf(name)
        return [name, { errors, invalid: fieldErrorMessages(errors).length > 0 }]
      }),
    ) as Record<InvoiceFormField, { errors: FieldErrorEntry[]; invalid: boolean }>
    let control = (name: InvoiceFormField, hint?: 'hint') => ({
      id: id(name),
      name,
      // Without JavaScript, the browser focuses the first field the server rejected.
      autofocus: name === firstRejected ? true : undefined,
      'aria-invalid': state[name].invalid,
      'aria-describedby': describedBy(hint && id(`${name}-hint`), state[name].invalid && id(`${name}-error`)),
    })

    return (
      <form
        id="invoice-form"
        action={action}
        method="post"
        aria-labelledby={id('title')}
        aria-describedby={describedBy(notice && id('notice'), formError && id('error'))}
        mix={[formStyles, ...events]}
      >
        {notice ? (
          <Alert id={id('notice')} live="polite">
            <CircleCheckIcon />
            <AlertTitle>Saved</AlertTitle>
            <AlertDescription>{notice}</AlertDescription>
          </Alert>
        ) : null}
        {formError ? (
          <Alert variant="destructive" id={id('error')}>
            <CircleAlertIcon />
            <AlertTitle>The invoice wasn't created</AlertTitle>
            <AlertDescription>{formError}</AlertDescription>
          </Alert>
        ) : null}
        <FieldSet>
          <FieldLegend id={id('title')}>New invoice</FieldLegend>
          <FieldDescription>Fields marked required must be filled in.</FieldDescription>
          <FieldGroup>
            <Field invalid={state.customer.invalid}>
              <FieldLabel for={id('customer')}>Customer (required)</FieldLabel>
              <Input {...control('customer')} defaultValue={values.customer} autocomplete="organization" required />
              <FieldError id={id('customer-error')} errors={state.customer.errors} />
            </Field>
            <Field invalid={state.email.invalid}>
              <FieldLabel for={id('email')}>Billing email (required)</FieldLabel>
              <Input
                {...control('email', 'hint')}
                type="email"
                defaultValue={values.email}
                autocomplete="email"
                required
              />
              <FieldDescription id={id('email-hint')}>The invoice and its reminders go here.</FieldDescription>
              <FieldError id={id('email-error')} errors={state.email.errors} />
            </Field>
            <div mix={columnsStyles}>
              <Field invalid={state.amount.invalid}>
                <FieldLabel for={id('amount')}>Amount (required)</FieldLabel>
                <Input
                  {...control('amount', 'hint')}
                  type="number"
                  inputMode="decimal"
                  min={1}
                  step={0.05}
                  defaultValue={values.amount}
                  required
                />
                <FieldDescription id={id('amount-hint')}>Up to 10,000 without approval.</FieldDescription>
                <FieldError id={id('amount-error')} errors={state.amount.errors} />
              </Field>
              <Field invalid={state.currency.invalid}>
                <FieldLabel for={id('currency')}>Currency</FieldLabel>
                <NativeSelect {...control('currency')} defaultValue={values.currency ?? invoiceCurrencies[0]}>
                  {invoiceCurrencies.map((currency) => (
                    <NativeSelectOption key={currency}>{currency}</NativeSelectOption>
                  ))}
                </NativeSelect>
                <FieldError id={id('currency-error')} errors={state.currency.errors} />
              </Field>
            </div>
            <Field invalid={state.due.invalid}>
              <FieldLabel for={id('due')}>Due date (required)</FieldLabel>
              <Input {...control('due')} type="date" min="2026-01-01" defaultValue={values.due} required />
              <FieldError id={id('due-error')} errors={state.due.errors} />
            </Field>
            <Field invalid={state.note.invalid}>
              <FieldLabel for={id('note')}>Note</FieldLabel>
              <Textarea {...control('note', 'hint')} maxLength={500} defaultValue={values.note} />
              <FieldDescription id={id('note-hint')}>Printed under the total. Up to 500 characters.</FieldDescription>
              <FieldError id={id('note-error')} errors={state.note.errors} />
            </Field>
          </FieldGroup>
        </FieldSet>
        <div mix={actionsStyles}>
          <Button type="submit">Create invoice</Button>
          <Button type="reset" variant="outline">
            Reset
          </Button>
        </div>
      </form>
    )
  }
})
