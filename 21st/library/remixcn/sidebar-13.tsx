// RemixCN Sidebar 13: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'
import type { Handle } from 'remix/component'

import { SettingsDialog } from '#remixcn/components/blocks/sidebar-13/settings-dialog.tsx'

// A page with a settings dialog, open from the start, whose sections sit in
// a sidebar. Page is a client entry, so the dialog runs in the browser:
// render it in your document's <body>. Pass `defaultOpen={false}` to start at
// its Open Dialog button instead, such as in a frame inside another page,
// where a dialog that opens on load would take that page's focus.

const styles = {
  page: css({ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100svh' }),
}

/** Sidebar 13: a sidebar in a dialog, open from the start unless `defaultOpen` is false. */
export const Page = clientEntry(import.meta.url, function Page(handle: Handle<{ defaultOpen?: boolean }>) {
  return () => (
    <div mix={styles.page}>
      <SettingsDialog defaultOpen={handle.props.defaultOpen ?? true} />
    </div>
  )
})
