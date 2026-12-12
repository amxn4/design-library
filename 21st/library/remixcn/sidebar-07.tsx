// RemixCN Sidebar 07: https://remixcn.com/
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

import { AppSidebar } from '#remixcn/components/blocks/sidebar-07/app-sidebar.tsx'

// An app's page whose sidebar collapses to icons, which then name
// themselves in tooltips: a team switcher, the sections with their pages,
// the projects with their actions, and the account's menu. Page is a client entry, so the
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
    transition: 'min-height var(--duration-normal) linear',
    '@media (width >= 48rem) and (scripting: enabled)': {
      ':where([data-slot="sidebar-wrapper"]:has(> [data-collapsible="icon"])) &': { minHeight: space(12) },
    },
  }),
  trigger: css({ marginInlineStart: space(-1) }),
  separator: css({ alignSelf: 'center', height: space(4), marginInlineEnd: space(2) }),
  wideOnly: css({ display: 'none', [wide]: { display: 'inline-flex' } }),
  // The separator's own rule comes after the items', so it takes a rule of its own.
  wideSeparator: css({ display: 'none', [wide]: { display: 'inline-flex', alignItems: 'center' } }),
  body: css({
    display: 'flex',
    flex: '1 1 auto',
    flexDirection: 'column',
    gap: space(4),
    padding: space(4),
    paddingBlockStart: 0,
  }),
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

/** Sidebar 07: a sidebar that collapses to icons. */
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
          <div mix={styles.tiles}>
            <div mix={styles.tile} />
            <div mix={styles.tile} />
            <div mix={styles.tile} />
          </div>
          <div mix={styles.panel} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
})
