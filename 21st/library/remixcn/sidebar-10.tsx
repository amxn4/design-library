// RemixCN Sidebar 10: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'

import { Breadcrumb, BreadcrumbItem, BreadcrumbList, BreadcrumbPage } from '#remixcn/ui/breadcrumb.tsx'
import { Separator } from '#remixcn/ui/separator.tsx'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '#remixcn/ui/sidebar.tsx'

import { AppSidebar } from '#remixcn/components/blocks/sidebar-10/app-sidebar.tsx'
import { NavActions } from '#remixcn/components/blocks/sidebar-10/nav-actions.tsx'

// A notes app's page: the sidebar holds the team, favorites and workspaces,
// and the header the page's actions in a popover. Page is a client entry,
// so the sidebar runs in the browser: render it in your document's <body>,
// and give the sidebar's links your own URLs.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const placeholder = 'color-mix(in oklab, var(--muted) 50%, transparent)'

const styles = {
  header: css({ display: 'flex', flexShrink: 0, alignItems: 'center', gap: space(2), minHeight: space(14) }),
  start: css({ display: 'flex', flex: '1 1 auto', alignItems: 'center', gap: space(2), paddingInline: space(3) }),
  separator: css({ alignSelf: 'center', height: space(4), marginInlineEnd: space(2) }),
  title: css({
    display: '-webkit-box',
    overflow: 'hidden',
    WebkitBoxOrient: 'vertical',
    WebkitLineClamp: 1,
  }),
  end: css({ marginInlineStart: 'auto', paddingInline: space(3) }),
  body: css({
    display: 'flex',
    flex: '1 1 auto',
    flexDirection: 'column',
    gap: space(4),
    paddingInline: space(4),
    paddingBlock: space(10),
  }),
  intro: css({
    width: '100%',
    maxWidth: '48rem',
    height: space(24),
    marginInline: 'auto',
    borderRadius: 'var(--radius-xl)',
    backgroundColor: placeholder,
  }),
  // As tall as the page's body, so the row above it gives up some of its height, as shadcn's does. Where the
  // body's height isn't definite, as in the sidebar's narrow column, it grows into the body instead.
  text: css({
    flex: '1 1 auto',
    width: '100%',
    height: '100%',
    maxWidth: '48rem',
    marginInline: 'auto',
    borderRadius: 'var(--radius-xl)',
    backgroundColor: placeholder,
  }),
}

/** Sidebar 10: a sidebar in a popover. */
export const Page = clientEntry(import.meta.url, function Page() {
  return () => (
    <SidebarProvider>
      <AppSidebar />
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
          <div mix={styles.end}>
            <NavActions />
          </div>
        </header>
        <div mix={styles.body}>
          <div mix={styles.intro} />
          <div mix={styles.text} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
})
