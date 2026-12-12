'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { FieldDescription, FieldError, FormContext, RequiredMark, useFormContext, type FormContextValue } from '@/registry/satin/ui/form-field'

/**
 * FieldGroup: fields or options that answer one question, under one legend: an address, a date
 * range, "Notify me about" with a list of checkboxes. It is a `<fieldset>`, so the legend names
 * the whole group for screen readers and `disabled` reaches every control in it.
 *
 * - `variant="fields"` (default) is a block of FormFields under a 16px heading; `columns` puts
 *   them side by side (City | Postcode) from the `sm` breakpoint up.
 * - `variant="choices"` is a list of Checkboxes, Switches or Radios under a label set like a
 *   FormField's, 12px apart, with one description and one error for the whole list.
 * - In a horizontal Form the legend takes the label column and the fields inside stack
 *   vertically next to it.
 * - `error` (or the Form's `errors[name]`) shows under the group and marks it invalid.
 */
export interface FieldGroupProps extends Omit<React.ComponentProps<'fieldset'>, 'children'> {
  legend: React.ReactNode
  description?: React.ReactNode
  error?: React.ReactNode
  /** Picks the group's message out of the Form's `errors`. */
  name?: string
  required?: boolean
  variant?: 'fields' | 'choices'
  columns?: 1 | 2 | 3
  layout?: 'vertical' | 'horizontal'
  children: React.ReactNode
}

const columnClass = { 1: '', 2: 'sa:sm:grid-cols-2', 3: 'sa:sm:grid-cols-3' }

export function FieldGroup({
  legend,
  description,
  error: ownError,
  name,
  required,
  variant = 'fields',
  columns = 1,
  layout: ownLayout,
  disabled: ownDisabled,
  className,
  children,
  ...props
}: FieldGroupProps) {
  const form = useFormContext()
  const id = React.useId()
  const error = ownError ?? (name ? form?.errors?.[name] : undefined)
  const layout = ownLayout ?? form?.layout ?? 'vertical'
  const disabled = ownDisabled ?? form?.disabled
  const invalid = Boolean(error)
  const horizontal = layout === 'horizontal'
  const choices = variant === 'choices'
  const descriptionId = description ? `${id}-description` : undefined
  const errorId = invalid ? `${id}-error` : undefined

  // Fields inside a group stack under (or beside) its legend, never in a label column of their own.
  const inner = React.useMemo<FormContextValue>(
    () => ({ ...form, layout: 'vertical', disabled }),
    [form, disabled],
  )

  return (
    <fieldset
      data-slot="field-group"
      data-variant={variant}
      data-layout={layout}
      data-invalid={invalid || undefined}
      disabled={disabled}
      aria-describedby={[descriptionId, errorId].filter(Boolean).join(' ') || undefined}
      className={cn('sa:m-0 sa:min-w-0 sa:border-0 sa:p-0', className)}
      {...props}
    >
      {/* A floated legend lays out like any block, which a fieldset's own legend does not. */}
      <legend
        className={cn(
          // Logical: the legend column sits at the start side, the right in right-to-left.
          'sa:float-start sa:p-0 sa:text-text-default',
          horizontal ? 'sa:w-40' : 'sa:w-full',
          choices ? 'sa:text-sm sa:leading-[18px] sa:font-medium' : 'sa:text-base sa:font-medium',
          disabled && 'sa:opacity-50',
        )}
      >
        <span className="sa:flex sa:items-start sa:gap-0.5">
          {legend}
          {required && <RequiredMark />}
        </span>
        {description && (
          <FieldDescription id={descriptionId} className="sa:mt-1 sa:font-normal">
            {description}
          </FieldDescription>
        )}
      </legend>
      <div
        className={cn(
          'sa:grid sa:min-w-0',
          horizontal ? 'sa:ms-46' : cn('sa:clear-both', choices ? 'sa:pt-2' : 'sa:pt-4'),
          choices ? 'sa:gap-3' : cn('sa:gap-5', columnClass[columns]),
        )}
      >
        <FormContext.Provider value={inner}>{children}</FormContext.Provider>
        {invalid && <FieldError id={errorId} className={cn(columns > 1 && 'sa:sm:col-span-full')}>{error}</FieldError>}
      </div>
    </fieldset>
  )
}
