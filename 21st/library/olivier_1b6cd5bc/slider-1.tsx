'use client'

import { Field, FieldDescription } from '@/components/kino/field'
import { Slider, SliderLabel, SliderValue } from '@/components/kino/slider'

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many)

function ArchiveAfter() {
  return (
    <Field>
      <Slider defaultValue={14} min={1} max={90}>
        <SliderLabel>Archive closed issues after</SliderLabel>
        <SliderValue>
          {({ value }) => {
            const [days] = [value].flat()
            return `${days} ${plural(days, 'day', 'days')}`
          }}
        </SliderValue>
      </Slider>
      <FieldDescription>
        Closed issues leave the board after this many days. You can still search them.
      </FieldDescription>
    </Field>
  )
}

export function Slider1() {
  return (
    <div className='w-full max-w-sm'>
      <ArchiveAfter />
    </div>
  )
}