'use client'

import { BoldIcon, CodeIcon, CopyIcon, DownloadIcon, EllipsisIcon, ImageIcon, ItalicIcon, LinkIcon, MessageSquareIcon, MessageSquareOffIcon, StrikethroughIcon, Trash2Icon, UnderlineIcon } from 'lucide-react'
import { type ReactElement, type ReactNode, useState } from 'react'

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  type AvatarSize,
} from '@/components/kino/avatar'
import { Card, CardSection } from '@/components/kino/card'
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuItemIcon,
  MenuTrigger,
} from '@/components/kino/menu'
import { Toggle, ToggleGroup, ToggleIcon } from '@/components/kino/toggle'
import {
  Toolbar,
  ToolbarButton,
  ToolbarGroup,
  ToolbarSeparator,
} from '@/components/kino/toolbar'
import {
  Tooltip,
  TooltipContent,
  TooltipGroup,
  TooltipTrigger,
} from '@/components/kino/tooltip'
import { cn } from '@/lib/utils'

/** A person's photo over their initials. */
function DemoAvatar({
  name,
  size = 'sm',
  className,
}: {
  name: string
  size?: AvatarSize
  className?: string
}) {
  const initials = name
    .split(/[\s-]+/)
    .filter((_, index, words) => index === 0 || index === words.length - 1)
    .map((word) => word[0])
    .join('')
  return (
    <Avatar size={size} className={className}>
      <AvatarImage src={`https://kinoui.com/avatars/${initials}.webp`} alt='' />
      <AvatarFallback>{initials}</AvatarFallback>
    </Avatar>
  )
}

interface Member {
  name: string
  role: string
  email: string
}

/** The Kino team. */
const MEMBERS: Member[] = [
  { name: 'Amara Okafor', role: 'Lead', email: 'amara@kinoui.com' },
  { name: 'Kenji Watanabe', role: 'Engineer', email: 'kenji@kinoui.com' },
  { name: 'Lucía Fernández', role: 'Designer', email: 'lucia@kinoui.com' },
  { name: 'Tobias Lindqvist', role: 'Product', email: 'tobias@kinoui.com' },
]

const NOTE =
  'Customers on the annual plan asked for invoices in their own currency. Finance agreed to show the converted total under the original, rounded to the cent, from the next billing cycle.'

/** An icon-only control with its name in a tooltip: `trigger` is the control. */
function Tip({
  label,
  trigger,
  children,
}: {
  label: string
  trigger: ReactElement
  children: ReactNode
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={trigger}>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/** A note in Kino: formatting, inserts, comments and more, in one toolbar. */
export function NoteEditor() {
  const [marks, setMarks] = useState<string[]>(['bold'])
  const [comments, setComments] = useState(true)
  return (
    <Card className='w-full max-w-2xl' render={<section />}>
      <CardSection className='flex flex-col'>
        <TooltipGroup>
          <Toolbar aria-label='Note' className='border-b p-2'>
            <ToggleGroup
              multiple
              aria-label='Text style'
              size='icon'
              value={marks}
              onValueChange={setMarks}
            >
              <Tip
                label='Bold'
                trigger={<Toggle value='bold' aria-label='Bold' />}
              >
                <BoldIcon />
              </Tip>
              <Tip
                label='Italic'
                trigger={<Toggle value='italic' aria-label='Italic' />}
              >
                <ItalicIcon />
              </Tip>
              <Tip
                label='Underline'
                trigger={<Toggle value='underline' aria-label='Underline' />}
              >
                <UnderlineIcon />
              </Tip>
              <Tip
                label='Strikethrough'
                trigger={<Toggle value='strike' aria-label='Strikethrough' />}
              >
                <StrikethroughIcon />
              </Tip>
            </ToggleGroup>
            <ToolbarSeparator />
            <ToolbarGroup aria-label='Insert'>
              <Tip
                label='Insert link'
                trigger={<ToolbarButton size='icon' aria-label='Insert link' />}
              >
                <LinkIcon />
              </Tip>
              <Tip
                label='Insert image'
                trigger={<ToolbarButton size='icon' aria-label='Insert image' />}
              >
                <ImageIcon />
              </Tip>
              <Tip
                label='Insert code'
                trigger={<ToolbarButton size='icon' aria-label='Insert code' />}
              >
                <CodeIcon />
              </Tip>
            </ToolbarGroup>
            <ToolbarSeparator />
            <Toggle pressed={comments} onPressedChange={setComments}>
              <ToggleIcon pressedIcon={<MessageSquareIcon />}>
                <MessageSquareOffIcon />
              </ToggleIcon>
              Comments
            </Toggle>
            <Menu>
              <Tip
                label='More'
                trigger={
                  <MenuTrigger
                    render={<ToolbarButton size='icon' aria-label='More actions' />}
                  />
                }
              >
                <EllipsisIcon />
              </Tip>
              <MenuContent align='end'>
                <MenuItem>
                  <MenuItemIcon>
                    <CopyIcon aria-hidden />
                  </MenuItemIcon>
                  Copy link
                </MenuItem>
                <MenuItem>
                  <MenuItemIcon>
                    <DownloadIcon aria-hidden />
                  </MenuItemIcon>
                  Export as PDF
                </MenuItem>
                <MenuItem destructive>
                  <Trash2Icon aria-hidden />
                  Delete note
                </MenuItem>
              </MenuContent>
            </Menu>
          </Toolbar>
        </TooltipGroup>
        <div className='flex flex-col gap-2 p-(--surface-padding)'>
          <h3 className='text-base font-medium'>Invoices in local currency</h3>
          <p
            className={cn(
              'text-muted-foreground text-sm leading-relaxed',
              marks.includes('bold') && 'text-foreground font-semibold',
              marks.includes('italic') && 'italic',
              marks.includes('underline') && 'underline',
              marks.includes('strike') && 'line-through',
            )}
          >
            {NOTE}
          </p>
          {comments ? (
            <div className='bg-muted/50 mt-2 flex items-start gap-2 rounded-(--list-radius) p-3 text-sm'>
              <DemoAvatar name={MEMBERS[1].name} />
              <p className='min-w-0'>
                <span className='font-medium'>{MEMBERS[1].name}</span>{' '}
                <span className='text-muted-foreground'>
                  Can we round half up, as the bank does?
                </span>
              </p>
            </div>
          ) : null}
        </div>
      </CardSection>
    </Card>
  )
}

export function Toolbar1() {
  return <NoteEditor />
}