// RemixCN Login 02: https://remixcn.com/
// Copyright (c) 2026 Jan Hesters. MIT License.
// Adapted from shadcn/ui (MIT, Copyright (c) 2023 shadcn).
// License texts: https://github.com/janhesters/remixcn/blob/main/THIRD_PARTY_NOTICES.md
import { clientEntry, css } from 'remix/component'
import type { Handle } from 'remix/component'

import { GalleryIcon } from '#remixcn/components/blocks/login-02/icons.tsx'
import { LoginForm } from '#remixcn/components/blocks/login-02/login-form.tsx'
import type { LoginFormProps } from '#remixcn/components/blocks/login-02/login-form.tsx'

// A login page in two columns: the logo and the form, and from 64rem a cover
// beside them. Page is a client entry: render it in your document's <body>,
// and give it your routes, such as <Page action="/login"
// forgotPasswordHref="/forgot-password" signUpHref="/signup" />. Without
// action, the form is a demo that sends nothing. The cover is shadcn's
// placeholder image, dimmed and gray in the dark theme: put your own image
// there.

/** shadcn's `/placeholder.svg`, byte for byte, so the block ships no file of its own. */
const placeholder = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" fill="none"><rect width="1200" height="1200" fill="#EAEAEA" rx="3"/><g opacity=".5"><g opacity=".5"><path fill="#FAFAFA" d="M600.709 736.5c-75.454 0-136.621-61.167-136.621-136.62 0-75.454 61.167-136.621 136.621-136.621 75.453 0 136.62 61.167 136.62 136.621 0 75.453-61.167 136.62-136.62 136.62Z"/><path stroke="#C9C9C9" stroke-width="2.418" d="M600.709 736.5c-75.454 0-136.621-61.167-136.621-136.62 0-75.454 61.167-136.621 136.621-136.621 75.453 0 136.62 61.167 136.62 136.621 0 75.453-61.167 136.62-136.62 136.62Z"/></g><path stroke="url(#a)" stroke-width="2.418" d="M0-1.209h553.581" transform="scale(1 -1) rotate(45 1163.11 91.165)"/><path stroke="url(#b)" stroke-width="2.418" d="M404.846 598.671h391.726"/><path stroke="url(#c)" stroke-width="2.418" d="M599.5 795.742V404.017"/><path stroke="url(#d)" stroke-width="2.418" d="m795.717 796.597-391.441-391.44"/><path fill="#fff" d="M600.709 656.704c-31.384 0-56.825-25.441-56.825-56.824 0-31.384 25.441-56.825 56.825-56.825 31.383 0 56.824 25.441 56.824 56.825 0 31.383-25.441 56.824-56.824 56.824Z"/><g clip-path="url(#e)"><path fill="#666" fill-rule="evenodd" d="M616.426 586.58h-31.434v16.176l3.553-3.554.531-.531h9.068l.074-.074 8.463-8.463h2.565l7.18 7.181V586.58Zm-15.715 14.654 3.698 3.699 1.283 1.282-2.565 2.565-1.282-1.283-5.2-5.199h-6.066l-5.514 5.514-.073.073v2.876a2.418 2.418 0 0 0 2.418 2.418h26.598a2.418 2.418 0 0 0 2.418-2.418v-8.317l-8.463-8.463-7.181 7.181-.071.072Zm-19.347 5.442v4.085a6.045 6.045 0 0 0 6.046 6.045h26.598a6.044 6.044 0 0 0 6.045-6.045v-7.108l1.356-1.355-1.282-1.283-.074-.073v-17.989h-38.689v23.43l-.146.146.146.147Z" clip-rule="evenodd"/></g><path stroke="#C9C9C9" stroke-width="2.418" d="M600.709 656.704c-31.384 0-56.825-25.441-56.825-56.824 0-31.384 25.441-56.825 56.825-56.825 31.383 0 56.824 25.441 56.824 56.825 0 31.383-25.441 56.824-56.824 56.824Z"/></g><defs><linearGradient id="a" x1="554.061" x2="-.48" y1=".083" y2=".087" gradientUnits="userSpaceOnUse"><stop stop-color="#C9C9C9" stop-opacity="0"/><stop offset=".208" stop-color="#C9C9C9"/><stop offset=".792" stop-color="#C9C9C9"/><stop offset="1" stop-color="#C9C9C9" stop-opacity="0"/></linearGradient><linearGradient id="b" x1="796.912" x2="404.507" y1="599.963" y2="599.965" gradientUnits="userSpaceOnUse"><stop stop-color="#C9C9C9" stop-opacity="0"/><stop offset=".208" stop-color="#C9C9C9"/><stop offset=".792" stop-color="#C9C9C9"/><stop offset="1" stop-color="#C9C9C9" stop-opacity="0"/></linearGradient><linearGradient id="c" x1="600.792" x2="600.794" y1="403.677" y2="796.082" gradientUnits="userSpaceOnUse"><stop stop-color="#C9C9C9" stop-opacity="0"/><stop offset=".208" stop-color="#C9C9C9"/><stop offset=".792" stop-color="#C9C9C9"/><stop offset="1" stop-color="#C9C9C9" stop-opacity="0"/></linearGradient><linearGradient id="d" x1="404.85" x2="796.972" y1="403.903" y2="796.02" gradientUnits="userSpaceOnUse"><stop stop-color="#C9C9C9" stop-opacity="0"/><stop offset=".208" stop-color="#C9C9C9"/><stop offset=".792" stop-color="#C9C9C9"/><stop offset="1" stop-color="#C9C9C9" stop-opacity="0"/></linearGradient><clipPath id="e"><path fill="#fff" d="M581.364 580.535h38.689v38.689h-38.689z"/></clipPath></defs></svg>',
)}`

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
  // The dark theme dims the picture and turns it gray, as upstream's brightness(0.2) grayscale. Two overlays do it,
  // a gray one and an 80% black one, in colors that light-dark() leaves transparent in the light theme, so they follow
  // the nearest theme, also a light section on a dark page, which a filter can't.
  cover: css({
    position: 'relative',
    display: 'none',
    isolation: 'isolate',
    backgroundColor: 'var(--muted)',
    [large]: { display: 'block' },
    '&::before, &::after': {
      content: '""',
      position: 'absolute',
      inset: 0,
      pointerEvents: 'none',
      '@media (forced-colors: active)': { display: 'none' },
    },
    '&::before': { backgroundColor: 'light-dark(transparent, black)', mixBlendMode: 'saturation' },
    '&::after': { backgroundColor: 'light-dark(transparent, rgb(0 0 0 / 0.8))' },
  }),
  coverImage: css({
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  }),
}

/** Login 02: a two column login page with a cover image. */
export const Page = clientEntry(import.meta.url, function Page(handle: Handle<LoginFormProps>) {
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
            <LoginForm {...handle.props} />
          </div>
        </div>
      </div>
      <div mix={styles.cover}>
        <img src={placeholder} alt="" mix={styles.coverImage} />
      </div>
    </div>
  )
})
