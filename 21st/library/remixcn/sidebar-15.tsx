// RemixCN Sidebar 15: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'
import type { Handle } from 'remix/component'

import type { CivilDate } from '#remixcn/lib/civil-date.ts'

import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '#remixcn/ui/breadcrumb.tsx'
import { Separator } from '#remixcn/ui/separator.tsx'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '#remixcn/ui/sidebar.tsx'

import { SidebarLeft } from '#remixcn/components/blocks/sidebar-15/sidebar-left.tsx'
import { SidebarRight } from '#remixcn/components/blocks/sidebar-15/sidebar-right.tsx'

// A notes app's page between two sidebars: the left one holds the team,
// favorites and workspaces and collapses, the right one the account and a
// calendar, from 64rem. Page is a client entry, so the sidebars run in the
// browser: render it in your document's <body>, give the sidebars' links
// your own URLs, and pass `today` as the server works it out for the user.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const placeholder = 'color-mix(in oklab, var(--muted) 50%, transparent)'

const styles = {
  header: css({
    position: 'sticky',
    insetBlockStart: 0,
    display: 'flex',
    flexShrink: 0,
    alignItems: 'center',
    gap: space(2),
    minHeight: space(14),
    backgroundColor: 'var(--background)',
  }),
  start: css({ display: 'flex', flex: '1 1 auto', alignItems: 'center', gap: space(2), paddingInline: space(3) }),
  separator: css({ alignSelf: 'center', height: space(4), marginInlineEnd: space(2) }),
  title: css({
    display: '-webkit-box',
    overflow: 'hidden',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 1,
  }),
  body: css({
    display: 'flex',
    flex: '1 1 auto',
    flexDirection: 'column',
    gap: space(4),
    padding: space(4),
  }),
  intro: css({
    width: '100%',
    maxWidth: '48rem',
    height: space(24),
    marginInline: 'auto',
    borderRadius: 'var(--radius-xl)',
    backgroundColor: placeholder,
  }),
  text: css({
    flexShrink: 0,
    height: '100vh',
    width: '100%',
    maxWidth: '48rem',
    marginInline: 'auto',
    borderRadius: 'var(--radius-xl)',
    backgroundColor: placeholder,
  }),
}

/** Sidebar 15: a left and right sidebar. Pass `today` as the server works it out for the user. */
export const Page = clientEntry(import.meta.url, function Page(handle: Handle<{ today?: CivilDate }>) {
  return () => (
    <SidebarProvider>
      <SidebarLeft />
      <SidebarInset>
        <header mix={styles.header}>
          <div mix={styles.start}>
            <SidebarTrigger />
            <Separator orientation="vertical" mix={styles.separator} />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage mix={styles.title}>Project Management & Task Tracking</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </div>
        </header>
        <div mix={styles.body}>
          <div mix={styles.intro} />
          <div mix={styles.text} />
        </div>
      </SidebarInset>
      <SidebarRight today={handle.props.today} />
    </SidebarProvider>
  )
})
