'use client'

import {
  Accordion,
  AccordionPanel,
  AccordionItem,
  AccordionTrigger,
} from '@/components/kino/accordion'

const QUESTIONS = [
  ['refunds', 'Do you offer refunds?', 'Within 30 days of a yearly payment, in full.'],
  [
    'invoices',
    'Where do I find my invoices?',
    'Under Settings, Billing, Invoices. Owners also get each one by email.',
  ],
  [
    'seats',
    'Can I add seats mid-cycle?',
    'Yes. A new seat is charged for the days left in the cycle on your next invoice.',
  ],
] as const

function Questions({ variant }: { variant?: 'default' | 'card' }) {
  return (
    <Accordion variant={variant} className='max-w-md'>
      {QUESTIONS.map(([value, question, answer]) => (
        <AccordionItem key={value} value={value}>
          <AccordionTrigger>{question}</AccordionTrigger>
          <AccordionPanel>{answer}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  )
}

export function Accordion1() {
  return <Questions />
}