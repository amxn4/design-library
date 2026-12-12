// RemixCN Signup 01: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'
import type { Handle } from 'remix/component'

import { SignupForm } from '#remixcn/components/blocks/signup-01/signup-form.tsx'
import type { SignupFormProps } from '#remixcn/components/blocks/signup-01/signup-form.tsx'

// A signup page: one card in the middle of the window. Page is a client
// entry: render it in your document's <body>, and give it your routes, such
// as <Page action="/signup" signInHref="/login" />. Without action, the form
// is a demo that sends nothing.

const space = (steps: number) => `calc(var(--spacing) * ${steps})`

const styles = {
  page: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    minHeight: '100svh',
    padding: space(6),
    '@media (width >= 48rem)': { padding: space(10) },
  }),
  column: css({ width: '100%', maxWidth: '24rem' }),
}

/** Signup 01: a simple signup form. */
export const Page = clientEntry(import.meta.url, function Page(handle: Handle<SignupFormProps>) {
  return () => (
    <div mix={styles.page}>
      <div mix={styles.column}>
        <SignupForm {...handle.props} />
      </div>
    </div>
  )
})
