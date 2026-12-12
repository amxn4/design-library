// RemixCN Dashboard 01: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'

import { SidebarInset, SidebarProvider } from '#remixcn/ui/sidebar.tsx'
import { Toaster } from '#remixcn/ui/sonner.tsx'

import { AppSidebar } from '#remixcn/components/blocks/dashboard-01/app-sidebar.tsx'
import { ChartAreaInteractive } from '#remixcn/components/blocks/dashboard-01/chart-area-interactive.tsx'
import { sections } from '#remixcn/components/blocks/dashboard-01/data.tsx'
import { DataTable } from '#remixcn/components/blocks/dashboard-01/data-table.tsx'
import { SectionCards } from '#remixcn/components/blocks/dashboard-01/section-cards.tsx'
import { SiteHeader } from '#remixcn/components/blocks/dashboard-01/site-header.tsx'

// A dashboard inset beside its sidebar: four figures, the visitors over time,
// and the document's sections in a table you select, reorder and edit. Page
// is a client entry, so the sidebar, the chart and the table run in the
// browser: render it in your document's <body>, give the sidebar's links your
// own URLs, and load your own figures and rows in place of the samples.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const wide = '@media (width >= 48rem)'

const styles = {
  provider: css({ '--sidebar-width': space(72), '--header-height': space(12) }),
  main: css({
    display: 'flex',
    flex: '1 1 auto',
    flexDirection: 'column',
    gap: space(2),
    containerType: 'inline-size',
    containerName: 'dashboard-main',
  }),
  sections: css({
    display: 'flex',
    flexDirection: 'column',
    gap: space(4),
    paddingBlock: space(4),
    [wide]: { gap: space(6), paddingBlock: space(6) },
  }),
  chart: css({ paddingInline: space(4), '@media (width >= 64rem)': { paddingInline: space(6) } }),
}

/** Dashboard 01: a dashboard with a sidebar, charts and a data table. */
export const Page = clientEntry(import.meta.url, function Page() {
  return () => (
    <SidebarProvider mix={styles.provider}>
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div mix={styles.main}>
          <div mix={styles.sections}>
            <SectionCards />
            <div mix={styles.chart}>
              <ChartAreaInteractive />
            </div>
            <DataTable data={sections} />
          </div>
        </div>
      </SidebarInset>
      {/* The save notices show at the top, where they never cover the table's pager. */}
      <Toaster position="top-center" />
    </SidebarProvider>
  )
})
