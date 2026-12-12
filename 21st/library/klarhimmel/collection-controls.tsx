/// <reference path="../css.d.ts" />
import { useId, type FormHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { Input } from './input';
import { NativeSelect } from './native-select';
import { cn } from '../lib/utils';
import './collection-controls.css';

type DataAttributes = { [key: `data-${string}`]: string | undefined };
export type CollectionOption = { value: string; label: string; count?: number };
export type CollectionSelect = {
  name: string; label: string; options: CollectionOption[]; defaultValue?: string;
  selectProps?: SelectHTMLAttributes<HTMLSelectElement> & DataAttributes;
};
export interface CollectionControlsProps extends FormHTMLAttributes<HTMLFormElement> {
  search: { name: string; label: string; placeholder?: string; inputProps?: InputHTMLAttributes<HTMLInputElement> & DataAttributes };
  choices?: { name: string; label: string; options: CollectionOption[]; defaultValue: string };
  filters?: CollectionSelect[];
  sort?: CollectionSelect;
  disabled?: boolean;
  disclosureLabel?: string;
  resetLabel?: string;
}

/** Native collection controls. Search stays visible; options collapse below
 * 48rem of the containing layout. Filtering and URL state belong to the app. */
export function CollectionControls({ search, choices, filters = [], sort, disabled = false, disclosureLabel = 'Filters & sort', resetLabel = 'Clear filters', className, ...formProps }: CollectionControlsProps) {
  const id = useId();
  const selects = [...filters, ...(sort ? [sort] : [])];
  const hasOptions = Boolean(choices || selects.length || resetLabel);
  return <form {...formProps} className={cn('kh-collection-controls', className)}>
    <div className="kh-collection-search">
      <label htmlFor={`${id}-search`}>{search.label}</label>
      <Input {...search.inputProps} id={`${id}-search`} type="search" name={search.name} placeholder={search.placeholder} disabled={disabled} />
    </div>
    {hasOptions && <details className="kh-collection-options">
      <summary><SlidersHorizontal aria-hidden className="size-4" /><span>{disclosureLabel}</span><ChevronDown aria-hidden className="kh-collection-chevron size-4" /></summary>
      <div className="kh-collection-fields">
        {choices && <fieldset>
          <legend>{choices.label}</legend>
          {choices.options.map(option => <label className="kh-collection-choice" key={option.value}>
            <input type="radio" name={choices.name} value={option.value} defaultChecked={option.value === choices.defaultValue} disabled={disabled} />
            <span>{option.label}</span>{option.count !== undefined && <span className="kh-collection-count">{option.count}</span>}
          </label>)}
        </fieldset>}
        {selects.map((select, index) => <div className="kh-collection-select" key={select.name}>
          <label htmlFor={`${id}-select-${index}`}>{select.label}</label>
          <NativeSelect {...select.selectProps} id={`${id}-select-${index}`} name={select.name} defaultValue={select.defaultValue} disabled={disabled}>
            {select.options.map(option => <option key={option.value} value={option.value}>{option.label}{option.count !== undefined ? ` (${option.count})` : ''}</option>)}
          </NativeSelect>
        </div>)}
        {resetLabel && <button type="reset" disabled={disabled} className="kh-collection-reset">{resetLabel}</button>}
      </div>
    </details>}
  </form>;
}
