// RemixCN Signup 02: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'
import type { Handle } from 'remix/component'

import { CoverImage, GalleryIcon } from '#remixcn/components/blocks/signup-02/icons.tsx'
import { SignupForm } from '#remixcn/components/blocks/signup-02/signup-form.tsx'
import type { SignupFormProps } from '#remixcn/components/blocks/signup-02/signup-form.tsx'

// A signup page in two columns: the logo and the form, and from 64rem a
// cover beside them. Page is a client entry: render it in your document's
// <body>, and give it your routes, such as <Page action="/signup"
// signInHref="/login" />. Without action, the form is a demo that sends
// nothing. The cover is shadcn's placeholder, dimmed in the dark theme: put
// your own image there.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`
const medium = '@media (width >= 48rem)'
const large = '@media (width >= 64rem)'

const styles = {
  page: css({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr)',
    minHeight: '100svh',
    [large]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
  }),
  main: css({
    display: 'flex',
    flexDirection: 'column',
    gap: space(4),
    padding: space(6),
    [medium]: { padding: space(10) },
  }),
  brandRow: css({
    display: 'flex',
    justifyContent: 'center',
    gap: space(2),
    [medium]: { justifyContent: 'flex-start' },
  }),
  brand: css({
    display: 'flex',
    alignItems: 'center',
    gap: space(2),
    fontWeight: 500,
    color: 'inherit',
    textDecoration: 'none',
  }),
  logo: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: space(6),
    height: space(6),
    borderRadius: 'var(--radius-md)',
    backgroundColor: 'var(--primary)',
    color: 'var(--primary-foreground)',
    '& svg': { width: space(4), height: space(4) },
  }),
  center: css({ display: 'flex', flex: '1 1 0%', alignItems: 'center', justifyContent: 'center' }),
  column: css({ width: '100%', maxWidth: '20rem' }),
  cover: css({
    display: 'none',
    position: 'relative',
    backgroundColor: 'var(--muted)',
    [large]: { display: 'block' },
  }),
}

/** Signup 02: a two column signup page with a cover image. */
export const Page = clientEntry(import.meta.url, function Page(handle: Handle<SignupFormProps>) {
  return () => (
    <div mix={styles.page}>
      <div mix={styles.main}>
        <div mix={styles.brandRow}>
          <a href="#" mix={styles.brand}>
            <span mix={styles.logo}>
              <GalleryIcon />
            </span>
            Acme Inc.
          </a>
        </div>
        <div mix={styles.center}>
          <div mix={styles.column}>
            <SignupForm {...handle.props} />
          </div>
        </div>
      </div>
      <div aria-hidden="true" mix={styles.cover}>
        <CoverImage />
      </div>
    </div>
  )
})
