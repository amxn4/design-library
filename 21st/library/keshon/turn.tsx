// Consolidated from @ggary/react/src/components/config-provider/ConfigProvider.tsx
// and its @ggary/core/src/components/config-provider counterpart (private,
// unpublished package). KitWords is trimmed to just `turn` — the original
// cross-references ~30 other kit components purely for typing, with no
// runtime effect, and none of those components are shipped in this draft.
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { createAnatomy, reactNormalizer, type Dict, type Normalizer } from '@/components/ui/turn-utils/ggary-core'
import type { TurnWords } from '@/components/ui/turn-utils/turn-core'

const configProviderAnatomy = createAnatomy('config-provider', ['root'] as const)

/** Every component's words, by the component's name. */
export interface KitWords {
  turn?: TurnWords
}

/** What a ConfigProvider sets for everything under it. A component's own prop always wins. */
export interface KitConfig {
  /** The default `locale` of every component that formats a date, a time, a number or a size; also the element's `lang`. */
  locale?: string
  /** The element's `dir`: every component under it follows the direction the DOM says. */
  dir?: 'ltr' | 'rtl'
  /** The default `size` of every control: `sm`, `md` or `lg`. */
  size?: 'sm' | 'md' | 'lg'
  /** The element's `data-mode`: a light or a dark island, as the theme draws one. */
  mode?: 'light' | 'dark'
  /** Words by component; a component's own `words` are laid over them, key by key. */
  words?: KitWords
}

function resolveConfig(outer: KitConfig, inner: KitConfig): KitConfig {
  const words: KitWords = { ...outer.words }
  for (const [name, own] of Object.entries(inner.words ?? {}) as [keyof KitWords, object | undefined][]) {
    if (own) (words as Record<string, object>)[name] = { ...(outer.words?.[name] as object | undefined), ...own }
  }
  return {
    locale: inner.locale ?? outer.locale,
    dir: inner.dir ?? outer.dir,
    size: inner.size ?? outer.size,
    mode: inner.mode ?? outer.mode,
    words,
  }
}

function configWords<W extends object>(config: KitConfig, name: keyof KitWords, own: W | undefined): W | undefined {
  const given = config.words?.[name] as W | undefined
  if (!given) return own
  return own ? { ...given, ...own } : given
}

/** Which settings a component takes: its locale, its size (controls only), and its words under this name. */
export interface ConfigPick {
  locale?: boolean
  size?: boolean
  words?: keyof KitWords
}

function applyConfig<P extends object>(props: P, config: KitConfig, pick: ConfigPick): P {
  const own = props as P & { locale?: string; size?: string; words?: object }
  const next = { ...props } as Record<string, unknown>
  let changed = false
  const set = (key: string, value: unknown) => {
    next[key] = value
    changed = true
  }
  if (pick.locale && own.locale === undefined && config.locale !== undefined) set('locale', config.locale)
  if (pick.size && own.size === undefined && config.size !== undefined) set('size', config.size)
  if (pick.words && config.words?.[pick.words]) set('words', configWords(config, pick.words, own.words))
  return changed ? (next as unknown as P) : props
}

function connect<T = Dict>(props: KitConfig, normalize: Normalizer<T>) {
  return {
    rootProps: normalize({
      ...configProviderAnatomy.attrs('root'),
      lang: props.locale,
      dir: props.dir,
      'data-mode': props.mode,
    }),
  }
}

const ConfigContext = createContext<KitConfig>({})

export interface ConfigProviderProps extends KitConfig {
  children?: ReactNode
}

/**
 * Settings for everything under it: the locale dates, times and numbers are
 * written in, the direction, the controls' size, a light or dark island, and
 * the kit's words. A component's own prop always wins.
 */
export function ConfigProvider({ children, locale, dir, size, mode, words }: ConfigProviderProps) {
  const outer = useContext(ConfigContext)
  const config = useMemo(() => resolveConfig(outer, { locale, dir, size, mode, words }), [outer, locale, dir, size, mode, words])
  const api = connect({ locale, dir, mode }, reactNormalizer)
  return (
    <ConfigContext.Provider value={config}>
      <div {...api.rootProps}>{children}</div>
    </ConfigContext.Provider>
  )
}

/** The settings in force here. */
export const useConfig = () => useContext(ConfigContext)

/** A component's props with the settings in force filled in where it left them out. */
export function useConfigured<P extends object>(props: P, pick: ConfigPick): P {
  return applyConfig(props, useContext(ConfigContext), pick)
}
