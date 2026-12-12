'use client'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/kino/card'
import {
  DescriptionList,
  DescriptionListDetails,
  DescriptionListItem,
  DescriptionListTerm,
} from '@/components/kino/description-list'
import { Separator } from '@/components/kino/separator'

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const order = [
  { name: 'Team plan', detail: '5 seats, billed yearly', price: 1245 },
  { name: 'Priority support', detail: '12 months', price: 180 },
]
const subtotal = order.reduce((sum, line) => sum + line.price, 0)
const tax = subtotal * 0.2

export function Separator1() {
  return (
    <Card className='w-full max-w-sm'>
      <CardHeader>
        <CardTitle>Order summary</CardTitle>
      </CardHeader>
      <CardContent className='flex flex-col gap-(--surface-gap)'>
        <ul className='flex flex-col gap-3'>
          {order.map((line) => (
            <li key={line.name} className='flex items-start justify-between gap-4'>
              <span className='flex min-w-0 flex-col gap-0.5'>
                <span className='font-medium'>{line.name}</span>
                <span className='text-muted-foreground text-xs'>{line.detail}</span>
              </span>
              <span className='tabular-nums'>{usd.format(line.price)}</span>
            </li>
          ))}
        </ul>
        <Separator />
        <DescriptionList align='end'>
          <DescriptionListItem>
            <DescriptionListTerm>Subtotal</DescriptionListTerm>
            <DescriptionListDetails>{usd.format(subtotal)}</DescriptionListDetails>
          </DescriptionListItem>
          <DescriptionListItem>
            <DescriptionListTerm>VAT (20%)</DescriptionListTerm>
            <DescriptionListDetails>{usd.format(tax)}</DescriptionListDetails>
          </DescriptionListItem>
          <DescriptionListItem variant='total'>
            <DescriptionListTerm>Total due today</DescriptionListTerm>
            <DescriptionListDetails>{usd.format(subtotal + tax)}</DescriptionListDetails>
          </DescriptionListItem>
        </DescriptionList>
      </CardContent>
    </Card>
  )
}