// RemixCN Sidebar 16: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'

import { SidebarInset, SidebarProvider } from '#remixcn/ui/sidebar.tsx'

import { AppSidebar } from '#remixcn/components/blocks/sidebar-16/app-sidebar.tsx'
import { SiteHeader } from '#remixcn/components/blocks/sidebar-16/site-header.tsx'

// An app's page under a site header that stays at the top while the page
// scrolls, with the sidebar below it. The header's height is
// --header-height, which the sidebar reads too. Page is a client entry, so
// the sidebar runs in the browser: render it in your document's <body>, and
// give the sidebar's links your own URLs.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const wide = '@media (width >= 48rem)'
const placeholder = 'color-mix(in oklab, var(--muted) 50%, transparent)'

const styles = {
  root: css({ '--header-height': space(14) }),
  provider: css({ flexDirection: 'column' }),
  // The sidebar sits beside the page, and above it on a narrow screen without the script.
  row: css({ display: 'flex', flex: '1 1 auto', flexDirection: 'column', [wide]: { flexDirection: 'row' } }),
  body: css({ display: 'flex', flex: '1 1 auto', flexDirection: 'column', gap: space(4), padding: space(4) }),
  tiles: css({
    display: 'grid',
    gridAutoRows: 'min-content',
    gap: space(4),
    [wide]: { gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' },
  }),
  tile: css({ aspectRatio: '16 / 9', borderRadius: 'var(--radius-xl)', backgroundColor: placeholder }),
  panel: css({
    flex: '1 1 auto',
    minHeight: '100svh',
    borderRadius: 'var(--radius-xl)',
    backgroundColor: placeholder,
    [wide]: { minHeight: 'min-content' },
  }),
}

/** Sidebar 16: a sidebar with a sticky site header. */
export const Page = clientEntry(import.meta.url, function Page() {
  return () => (
    <div mix={styles.root}>
      <SidebarProvider mix={styles.provider}>
        <SiteHeader />
        <div mix={styles.row}>
          <AppSidebar />
          <SidebarInset>
            <div mix={styles.body}>
              <div mix={styles.tiles}>
                <div mix={styles.tile} />
                <div mix={styles.tile} />
                <div mix={styles.tile} />
              </div>
              <div mix={styles.panel} />
            </div>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </div>
  )
})
