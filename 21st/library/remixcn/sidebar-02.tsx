// RemixCN Sidebar 02: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '#remixcn/ui/breadcrumb.tsx'
import { Separator } from '#remixcn/ui/separator.tsx'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '#remixcn/ui/sidebar.tsx'

import { AppSidebar } from '#remixcn/components/blocks/sidebar-02/app-sidebar.tsx'

// A documentation page whose sidebar lists the pages in sections that open
// and close, under a version switcher and a search form. The page's header
// stays at the top while it scrolls. Page is a client entry, so the
// sidebar runs in the browser: render it in your document's <body>, and give
// the sidebar's links your own URLs.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const wide = '@media (width >= 48rem)'
const placeholder = 'color-mix(in oklab, var(--muted) 50%, transparent)'

const styles = {
  header: css({
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    gap: space(2),
    minHeight: space(16),
    paddingInline: space(4),
    borderBottom: '1px solid var(--border)',
    position: 'sticky',
    insetBlockStart: 0,
    backgroundColor: 'var(--background)',
  }),
  trigger: css({ marginInlineStart: space(-1) }),
  separator: css({ alignSelf: 'center', height: space(4), marginInlineEnd: space(2) }),
  wideOnly: css({ display: 'none', [wide]: { display: 'inline-flex' } }),
  // The separator's own rule comes after the items', so it takes a rule of its own.
  wideSeparator: css({ display: 'none', [wide]: { display: 'inline-flex', alignItems: 'center' } }),
  body: css({ display: 'flex', flex: '1 1 auto', flexDirection: 'column', gap: space(4), padding: space(4) }),
  row: css({ height: space(12), borderRadius: 'var(--radius-lg)', backgroundColor: placeholder }),
}

const rows = Array.from({ length: 24 }, (_, index) => index)

/** Sidebar 02: a sidebar with collapsible sections. */
export const Page = clientEntry(import.meta.url, function Page() {
  return () => (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <header mix={styles.header}>
          <SidebarTrigger mix={styles.trigger} />
          <Separator orientation="vertical" mix={styles.separator} />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem mix={styles.wideOnly}>
                <BreadcrumbLink href="#">Build Your Application</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator mix={styles.wideSeparator} />
              <BreadcrumbItem>
                <BreadcrumbPage>Data Fetching</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </header>
        <div mix={styles.body}>
          {rows.map((index) => (
            <div key={index} mix={styles.row} />
          ))}
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
})
