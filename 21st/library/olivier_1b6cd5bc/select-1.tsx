'use client'

import { CircleCheckIcon, CircleDashedIcon, CircleDotIcon, CircleIcon, CircleXIcon } from 'lucide-react'
import { type ReactNode } from 'react'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/kino/select'

interface Option {
  value: string
  label: string
  icon?: ReactNode
  disabled?: boolean
}

const STATUS: Option[] = [
  {
    value: 'backlog',
    label: 'Backlog',
    icon: <CircleDashedIcon className='text-muted-foreground' />,
  },
  {
    value: 'todo',
    label: 'Todo',
    icon: <CircleIcon className='text-muted-foreground' />,
  },
  {
    value: 'progress',
    label: 'In progress',
    icon: <CircleDotIcon className='text-warning-foreground' />,
  },
  {
    value: 'review',
    label: 'In review',
    icon: <CircleDotIcon className='text-success' />,
  },
  { value: 'done', label: 'Done', icon: <CircleCheckIcon className='text-blue-500' /> },
  {
    value: 'canceled',
    label: 'Canceled',
    icon: <CircleXIcon className='text-muted-foreground' />,
  },
]

export function Select1() {
  return (
    <Select items={STATUS} defaultValue='progress'>
      <SelectTrigger aria-label='Status' className='w-48'>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATUS.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            {status.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}