'use client'

import { CalendarIcon, MapPinIcon } from 'lucide-react'

import { AspectRatio } from '@/components/kino/aspect-ratio'
import { Button } from '@/components/kino/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardSection,
  CardTitle,
} from '@/components/kino/card'

export function Card4() {
  return (
    <Card className='w-full max-w-sm'>
      <CardSection>
        <AspectRatio ratio={16 / 9} className='bg-muted'>
          <img src='https://kinoui.com/demos/mountains.webp' alt='' className='size-full object-cover' />
        </AspectRatio>
      </CardSection>
      <CardHeader>
        <CardTitle>Team offsite in the Dolomites</CardTitle>
        <CardDescription>
          Three days of planning, walking and long dinners, for the whole Kino team.
        </CardDescription>
      </CardHeader>
      <CardContent className='text-muted-foreground flex flex-col gap-1.5 [&_svg]:size-4 [&_svg]:shrink-0'>
        <p className='flex items-center gap-2'>
          <CalendarIcon aria-hidden />
          <span className='tabular-nums'>8 to 10 May 2027</span>
        </p>
        <p className='flex items-center gap-2'>
          <MapPinIcon aria-hidden />
          Rifugio Lagazuoi, Cortina
        </p>
      </CardContent>
      <CardFooter className='justify-between'>
        <span className='text-muted-foreground text-xs tabular-nums'>12 of 18 going</span>
        <Button size='sm'>Book a seat</Button>
      </CardFooter>
    </Card>
  )
}