// RemixCN Sidebar 12: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'
import type { Handle } from 'remix/component'

import { formatCivilDate, todayIn } from '#remixcn/lib/civil-date.ts'
import type { CivilDate } from '#remixcn/lib/civil-date.ts'

import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '#remixcn/ui/breadcrumb.tsx'
import { Separator } from '#remixcn/ui/separator.tsx'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '#remixcn/ui/sidebar.tsx'

import { AppSidebar } from '#remixcn/components/blocks/sidebar-12/app-sidebar.tsx'

// A calendar app's page: the sidebar holds the account, a month to pick a
// day in and the lists of calendars. Page is a client entry, so the sidebar
// runs in the browser: render it in your document's <body>, and pass `today`
// as the server works it out for the user, so its HTML and the browser's
// agree.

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
  body: css({ display: 'flex', flex: '1 1 auto', flexDirection: 'column', gap: space(4), padding: space(4) }),
  days: css({
    display: 'grid',
    gridAutoRows: 'min-content',
    gap: space(4),
    [wide]: { gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' },
  }),
  day: css({ aspectRatio: '1', borderRadius: 'var(--radius-xl)', backgroundColor: placeholder }),
}

const days = Array.from({ length: 20 }, (_, index) => index)

/** Sidebar 12: a sidebar with a calendar. Pass `today` as the server works it out for the user. */
export const Page = clientEntry(import.meta.url, function Page(handle: Handle<{ today?: CivilDate }>) {
  return () => {
    let today = handle.props.today ?? todayIn()

    return (
      <SidebarProvider>
        <AppSidebar today={today} />
        <SidebarInset>
          <header mix={styles.header}>
            <SidebarTrigger mix={styles.trigger} />
            <Separator orientation="vertical" mix={styles.separator} />
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbPage>{formatCivilDate(today, 'en-US', { month: 'long', year: 'numeric' })}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </header>
          <div mix={styles.body}>
            <div mix={styles.days}>
              {days.map((index) => (
                <div key={index} mix={styles.day} />
              ))}
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }
})
