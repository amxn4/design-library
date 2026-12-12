'use client'

import { Badge } from '@/components/kino/badge'
import { Button } from '@/components/kino/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/kino/card'
import { Meter, MeterLabel, MeterValue } from '@/components/kino/meter'

export function Card1() {
  return (
    <Card className='w-full max-w-sm'>
      <CardHeader>
        <CardTitle>Kino Team</CardTitle>
        <CardDescription>Billed yearly, renews on 12 January 2027</CardDescription>
        <CardAction>
          <Badge variant='secondary'>Current</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className='flex flex-col gap-4'>
        <Meter value={8} max={10}>
          <MeterLabel>Seats</MeterLabel>
          <MeterValue>{({ value }) => `${value} of 10`}</MeterValue>
        </Meter>
        <Meter value={3.6} max={5} high={4.5}>
          <MeterLabel>Storage</MeterLabel>
          <MeterValue>{({ value }) => `${value.toFixed(1)} GB of 5 GB`}</MeterValue>
        </Meter>
      </CardContent>
      <CardFooter className='justify-between'>
        <p className='tabular-nums'>
          <span className='font-medium'>$480</span>
          <span className='text-muted-foreground'> a year</span>
        </p>
        <Button size='sm' variant='outline'>
          Change plan
        </Button>
      </CardFooter>
    </Card>
  )
}