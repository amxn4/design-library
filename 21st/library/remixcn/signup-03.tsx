// RemixCN Signup 03: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'
import type { Handle } from 'remix/component'

import { GalleryIcon } from '#remixcn/components/blocks/signup-03/icons.tsx'
import { SignupForm } from '#remixcn/components/blocks/signup-03/signup-form.tsx'
import type { SignupFormProps } from '#remixcn/components/blocks/signup-03/signup-form.tsx'

// A signup page on a muted background: the logo above a card, and the
// terms below it. Page is a client entry: render it in your document's
// <body>, and give it your routes, such as <Page action="/signup"
// signInHref="/login" termsHref="/terms" privacyHref="/privacy" />. Without
// action, the form is a demo that sends nothing.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`

const styles = {
  page: css({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space(6),
    minHeight: '100svh',
    padding: space(6),
    backgroundColor: 'var(--muted)',
    '@media (width >= 48rem)': { padding: space(10) },
  }),
  column: css({ display: 'flex', flexDirection: 'column', gap: space(6), width: '100%', maxWidth: '24rem' }),
  brand: css({
    display: 'flex',
    alignItems: 'center',
    alignSelf: 'center',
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
}

/** Signup 03: a signup page with a muted background color. */
export const Page = clientEntry(import.meta.url, function Page(handle: Handle<SignupFormProps>) {
  return () => (
    <div mix={styles.page}>
      <div mix={styles.column}>
        <a href="#" mix={styles.brand}>
          <span mix={styles.logo}>
            <GalleryIcon />
          </span>
          Acme Inc.
        </a>
        <SignupForm {...handle.props} />
      </div>
    </div>
  )
})
