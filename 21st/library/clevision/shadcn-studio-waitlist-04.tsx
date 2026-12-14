'use client'

import * as React from 'react'
import { Avatar as AvatarPrimitive } from '@base-ui/react/avatar'
import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { Input as InputPrimitive } from '@base-ui/react/input'
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import { cva, type VariantProps } from 'class-variance-authority'
import { ArrowRightIcon, MailIcon, UsersIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export interface WaitlistAvatar {
  /** Image URL. */
  src: string
  name: string
  /** Initials shown while the image loads or if it fails. */
  fallback: string
}

export interface WaitlistSocialLinks {
  twitch?: string
  facebook?: string
  instagram?: string
}

export interface Waitlist04Props {
  /** People shown in the stacked avatar group of the footer. */
  avatars?: WaitlistAvatar[]
  brandName?: string
  badgeLabel?: string
  title?: string
  description?: string
  emailPlaceholder?: string
  submitLabel?: string
  /** Small print under the form. */
  note?: string
  /** Number shown in the footer sentence, e.g. "25,125". */
  memberCount?: string
  followLabel?: string
  socialLinks?: WaitlistSocialLinks
  /** Called with the email when the waitlist form is submitted. */
  onSubmit?: (email: string) => void
  className?: string
}

/* -------------------------------------------------------------------------- */
/*                                 UI primitives                              */
/* -------------------------------------------------------------------------- */

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/80'
      },
      size: {
        lg: 'h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'lg'
    }
  }
)

function Button({
  className,
  variant = 'default',
  size = 'lg',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive data-slot='button' className={cn(buttonVariants({ variant, size, className }))} {...props} />
  )
}

function Badge({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot='badge'
      className={cn(
        'bg-secondary text-secondary-foreground inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap [&>svg]:pointer-events-none [&>svg]:size-3!',
        className
      )}
      {...props}
    />
  )
}

function InputGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot='input-group'
      role='group'
      className={cn(
        'group/input-group border-input has-[[data-slot=input-group-control]:focus-visible]:border-ring has-[[data-slot=input-group-control]:focus-visible]:ring-ring/50 dark:bg-input/30 relative flex h-9 w-full min-w-0 items-center rounded-lg border transition-colors outline-none has-[[data-slot=input-group-control]:focus-visible]:ring-3 has-[>[data-align=inline-start]]:[&>input]:pl-1.5',
        className
      )}
      {...props}
    />
  )
}

function InputGroupAddon({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      role='group'
      data-slot='input-group-addon'
      data-align='inline-start'
      className={cn(
        "text-muted-foreground order-first flex h-auto cursor-text items-center justify-center gap-2 py-1.5 pl-2 text-sm font-medium select-none [&>svg:not([class*='size-'])]:size-4",
        className
      )}
      onClick={event => {
        event.currentTarget.parentElement?.querySelector('input')?.focus()
      }}
      {...props}
    />
  )
}

function InputGroupInput({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <InputPrimitive
      data-slot='input-group-control'
      className={cn(
        'placeholder:text-muted-foreground h-full w-full min-w-0 flex-1 rounded-none border-0 bg-transparent px-2.5 py-1 text-base outline-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
        className
      )}
      {...props}
    />
  )
}

function Avatar({ className, ...props }: AvatarPrimitive.Root.Props) {
  return (
    <AvatarPrimitive.Root
      data-slot='avatar'
      className={cn(
        'group/avatar after:border-border relative flex size-8 shrink-0 rounded-full select-none after:absolute after:inset-0 after:rounded-full after:border after:mix-blend-darken dark:after:mix-blend-lighten',
        className
      )}
      {...props}
    />
  )
}

function AvatarImage({ className, ...props }: AvatarPrimitive.Image.Props) {
  return (
    <AvatarPrimitive.Image
      data-slot='avatar-image'
      className={cn('aspect-square size-full rounded-full object-cover', className)}
      {...props}
    />
  )
}

function AvatarFallback({ className, ...props }: AvatarPrimitive.Fallback.Props) {
  return (
    <AvatarPrimitive.Fallback
      data-slot='avatar-fallback'
      className={cn('bg-muted text-muted-foreground flex size-full items-center justify-center rounded-full text-sm', className)}
      {...props}
    />
  )
}

function TooltipContent({ className, children, ...props }: TooltipPrimitive.Popup.Props) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner side='top' sideOffset={4} align='center' className='isolate z-50'>
        <TooltipPrimitive.Popup
          data-slot='tooltip-content'
          className={cn(
            'bg-foreground text-background data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95 data-[side=top]:slide-in-from-bottom-2 z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-md px-3 py-1.5 text-xs',
            className
          )}
          {...props}
        >
          {children}
          <TooltipPrimitive.Arrow className='bg-foreground fill-foreground data-[side=top]:-bottom-2.5 z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px]' />
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

/* -------------------------------------------------------------------------- */
/*                                  Graphics                                  */
/* -------------------------------------------------------------------------- */

function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      width='1em'
      height='1em'
      viewBox='0 0 328 329'
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      aria-hidden='true'
      className={className}
    >
      <rect y='0.5' width='328' height='328' rx='164' className='fill-foreground' />
      <path
        d='M165.018 72.3008V132.771C165.018 152.653 148.9 168.771 129.018 168.771H70.2288'
        strokeWidth='20'
        className='stroke-background'
      />
      <path
        d='M166.627 265.241L166.627 204.771C166.627 184.889 182.744 168.771 202.627 168.771L261.416 168.771'
        strokeWidth='20'
        className='stroke-background'
      />
      <line x1='238.136' y1='98.8184' x2='196.76' y2='139.707' strokeWidth='20' className='stroke-background' />
      <line x1='135.688' y1='200.957' x2='94.3128' y2='241.845' strokeWidth='20' className='stroke-background' />
      <line x1='133.689' y1='137.524' x2='92.5566' y2='96.3914' strokeWidth='20' className='stroke-background' />
      <line x1='237.679' y1='241.803' x2='196.547' y2='200.671' strokeWidth='20' className='stroke-background' />
    </svg>
  )
}

function IconBase({ children, ...props }: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width='24'
      height='24'
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth='2'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
      {...props}
    >
      {children}
    </svg>
  )
}

function TwitchIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d='M21 2H3v16h5v4l4-4h5l4-4V2zm-10 9V7m5 4V7' />
    </IconBase>
  )
}

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <path d='M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z' />
    </IconBase>
  )
}

function InstagramIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <IconBase {...props}>
      <rect width='20' height='20' x='2' y='2' rx='5' ry='5' />
      <path d='M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z' />
      <line x1='17.5' x2='17.51' y1='6.5' y2='6.5' />
    </IconBase>
  )
}

/** Diagonal hatch pattern used for the header and footer bands. */
function TiltLines({ id }: { id: string }) {
  return (
    <div className='pointer-events-none absolute inset-0' aria-hidden='true'>
      <svg className='text-border absolute inset-0 h-full w-full' viewBox='0 0 1440 120' preserveAspectRatio='none'>
        <defs>
          <pattern id={id} width='18' height='18' patternUnits='userSpaceOnUse'>
            <line x1='0' y1='0' x2='18' y2='18' stroke='currentColor' strokeOpacity='1' strokeWidth='1' />
          </pattern>
        </defs>
        <rect x='0' y='0' width='1440' height='120' fill={`url(#${id})`} />
      </svg>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                              Background ripple                             */
/* -------------------------------------------------------------------------- */

interface ClickedCell {
  row: number
  col: number
}

type CellStyle = React.CSSProperties & {
  '--delay'?: string
  '--duration'?: string
}

const rippleCss = `
@keyframes waitlist-04-cell-ripple {
  0% { opacity: 0.4; }
  50% { opacity: 0.8; }
  100% { opacity: 0.4; }
}
.waitlist-04-ripple-cell {
  animation: waitlist-04-cell-ripple var(--duration) ease-out var(--delay) 1;
}
@media (prefers-reduced-motion: reduce) {
  .waitlist-04-ripple-cell { animation: none; }
}
`

function BackgroundRippleEffect({
  rows = 8,
  cols = 27,
  cellSize = 56.815
}: {
  rows?: number
  cols?: number
  cellSize?: number
}) {
  const [clickedCell, setClickedCell] = React.useState<ClickedCell | null>(null)
  const [rippleKey, setRippleKey] = React.useState(0)

  const cells = React.useMemo(() => Array.from({ length: rows * cols }, (_, index) => index), [rows, cols])

  return (
    <div
      aria-hidden='true'
      className={cn(
        'absolute inset-0 h-full w-full object-center',
        '[--cell-border-color:color-mix(in_oklab,var(--color-accent),black_10%)] [--cell-fill-color:var(--color-accent)] [--cell-shadow-color:color-mix(in_oklab,var(--color-accent),black_43%)]',
        'dark:[--cell-border-color:color-mix(in_oklab,var(--color-accent),white_14%)] dark:[--cell-fill-color:color-mix(in_oklab,var(--color-accent),black_22%)] dark:[--cell-shadow-color:var(--color-accent)]'
      )}
    >
      <style>{rippleCss}</style>
      <div className='relative flex h-auto w-auto justify-center overflow-hidden'>
        <div className='pointer-events-none absolute inset-0 z-[2] h-full w-full overflow-hidden' />
        <div
          key={`base-${rippleKey}`}
          className='mask-radial-from-20% mask-radial-at-top relative z-[3] opacity-100'
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${cols}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${rows}, ${cellSize}px)`,
            width: cols * cellSize,
            height: rows * cellSize,
            marginInline: 'auto'
          }}
        >
          {cells.map(index => {
            const rowIndex = Math.floor(index / cols)
            const colIndex = index % cols

            const distance = clickedCell ? Math.hypot(clickedCell.row - rowIndex, clickedCell.col - colIndex) : 0

            const style: CellStyle = clickedCell
              ? {
                  '--delay': `${Math.max(0, distance * 55)}ms`,
                  '--duration': `${200 + distance * 80}ms`
                }
              : {}

            return (
              <div
                key={index}
                className={cn(
                  'relative border-[0.5px] opacity-40 transition-all duration-150 will-change-transform hover:opacity-60 hover:brightness-95 dark:shadow-[0px_0px_40px_1px_var(--cell-shadow-color)_inset] dark:hover:opacity-90',
                  clickedCell && 'waitlist-04-ripple-cell'
                )}
                style={{
                  backgroundColor: 'var(--cell-fill-color)',
                  borderColor: 'var(--cell-border-color)',
                  ...style
                }}
                onClick={() => {
                  setClickedCell({ row: rowIndex, col: colIndex })
                  setRippleKey(key => key + 1)
                }}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                    Block                                   */
/* -------------------------------------------------------------------------- */

const socialIconLinkClassName =
  'focus-visible:ring-ring/50 rounded-sm outline-none focus-visible:ring-3 hover:text-foreground transition-colors duration-300'

const Waitlist = ({
  avatars = [],
  brandName = 'shadcn/studio',
  badgeLabel = '2K+ happy users',
  title = 'Get early access to the Studio community',
  description = 'Connect with designers, builders, and makers. We’re opening invites in batches to keep quality high and conversations meaningful.',
  emailPlaceholder = 'Enter your email address',
  submitLabel = 'Join Waitlist',
  note = 'No spam - just one email when your invite is ready.',
  memberCount = '25,125',
  followLabel = 'Follow us on',
  socialLinks = { twitch: '#', facebook: '#', instagram: '#' },
  onSubmit,
  className
}: Waitlist04Props) => {
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    onSubmit?.(String(data.get('email') ?? ''))
  }

  const socials = [
    { key: 'twitch', label: 'Twitch', href: socialLinks.twitch, Icon: TwitchIcon },
    { key: 'facebook', label: 'Facebook', href: socialLinks.facebook, Icon: FacebookIcon },
    { key: 'instagram', label: 'Instagram', href: socialLinks.instagram, Icon: InstagramIcon }
  ] as const

  return (
    <div className={cn('bg-background text-foreground relative flex flex-col overflow-hidden', className)}>
      {/* Header */}
      <header className='relative border-b sm:px-6 lg:px-8'>
        <TiltLines id='waitlist-04-tilt-lines-header' />
        <div className='bg-background relative z-1 mx-auto flex max-w-7xl items-center justify-center gap-8 border-x py-7 max-sm:px-4'>
          <a href='#' aria-label={brandName} className='focus-visible:ring-ring/50 rounded-sm outline-none focus-visible:ring-3'>
            <div className='flex items-center gap-3'>
              <LogoMark className='size-8.5' />
              <span className='text-xl font-bold'>{brandName}</span>
            </div>
          </a>
        </div>
      </header>

      {/* Main content */}
      <main className='border-b sm:px-6 lg:px-8'>
        <div className='relative mx-auto flex min-h-[calc(100dvh-12.5rem)] max-w-7xl items-center justify-center border-x py-8 max-sm:px-4 sm:min-h-[calc(100dvh-11.4rem)] sm:py-16 lg:py-24'>
          <BackgroundRippleEffect cellSize={50} rows={8} />
          <div className='z-3 flex flex-col items-center gap-6 text-center'>
            <Badge className='relative h-auto gap-1 px-3 py-1'>
              <UsersIcon className='size-3' aria-hidden='true' />
              {badgeLabel}
            </Badge>

            <div className='flex flex-col items-center gap-4'>
              <h1 className='text-2xl font-semibold sm:text-3xl lg:text-5xl'>{title}</h1>
              <p className='text-muted-foreground max-w-xs text-xl md:max-w-xl lg:max-w-3xl'>{description}</p>
            </div>

            <div className='space-y-1.5'>
              <form onSubmit={handleSubmit} className='flex gap-2.5 max-sm:flex-col'>
                <InputGroup className='sm:w-72'>
                  <InputGroupAddon className='pl-2.5'>
                    <MailIcon className='size-4' aria-hidden='true' />
                  </InputGroupAddon>
                  <InputGroupInput
                    id='email'
                    name='email'
                    type='email'
                    autoComplete='email'
                    aria-label='Email'
                    placeholder={emailPlaceholder}
                    required
                  />
                </InputGroup>
                <Button size='lg' type='submit'>
                  {submitLabel}
                  <ArrowRightIcon aria-hidden='true' />
                </Button>
              </form>
              <p className='text-muted-foreground text-sm'>{note}</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className='relative sm:px-6 lg:px-8'>
        <TiltLines id='waitlist-04-tilt-lines-footer' />
        <div className='bg-muted relative z-1 mx-auto flex max-w-7xl items-center justify-between gap-3 border-x py-4 max-md:flex-col max-sm:px-4 sm:py-6 md:gap-6 md:px-6 md:py-6.25 lg:px-7'>
          <div className='flex items-center gap-2'>
            <div className='flex -space-x-3'>
              {avatars.map(avatar => (
                <TooltipPrimitive.Root key={avatar.name}>
                  <TooltipPrimitive.Trigger
                    render={
                      <Avatar
                        tabIndex={0}
                        className='ring-background focus-visible:outline-ring ring-2 transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md focus-visible:z-1 focus-visible:outline-2'
                      />
                    }
                  >
                    <AvatarImage src={avatar.src} alt={avatar.name} />
                    <AvatarFallback className='text-xs'>{avatar.fallback}</AvatarFallback>
                  </TooltipPrimitive.Trigger>
                  <TooltipContent>{avatar.name}</TooltipContent>
                </TooltipPrimitive.Root>
              ))}
            </div>
            <p className='text-muted-foreground max-w-55 text-sm'>
              Over <span className='text-foreground font-medium'>{memberCount}</span> people joined us and you can be
              next to
            </p>
          </div>

          <div className='flex items-center gap-4'>
            <p className='text-base'>{followLabel}</p>
            <div className='text-muted-foreground flex items-center gap-4'>
              {socials.map(({ key, label, href, Icon }) =>
                href ? (
                  <a key={key} href={href} aria-label={label} className={socialIconLinkClassName}>
                    <Icon className='size-5' />
                  </a>
                ) : null
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Waitlist
