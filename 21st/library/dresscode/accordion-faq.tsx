// A shop's shipping and returns FAQ. One answer opens at a time (the default), the first starts open, and
// hiddenUntilFound keeps the closed answers in the page with hidden="until-found": the browser's own find
// (Ctrl+F) searches them and opens the one that matches, and search engines can read them too.
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const FAQ = [
  {
    id: "shipping-time",
    q: "How long does shipping take?",
    a: "Orders placed before 2 pm ship the same day. Standard delivery takes 3 to 5 working days, express arrives the next working day.",
  },
  {
    id: "shipping-cost",
    q: "What does shipping cost?",
    a: "Standard shipping is $5.95 and free on orders over $75. Express is $14.95 whatever the order total.",
  },
  {
    id: "returns",
    q: "Can I return something?",
    a: "Yes, within 30 days of delivery, unworn and with the tags on. Start a return from your order page and print the prepaid label.",
  },
  {
    id: "refund-time",
    q: "When do I get my refund?",
    a: "We refund to your original payment method within 2 working days of the parcel reaching us. Your bank may take a few more days to show it.",
  },
  {
    id: "exchange",
    q: "Can I exchange for another size?",
    a: "Choose Exchange when you start the return and pick the new size. We send it as soon as the original is scanned by the carrier.",
  },
]

export default function AccordionFaqExample() {
  return (
    <div className="w-full max-w-xl">
      <h2 className="font-heading text-lg font-medium">Shipping and returns</h2>
      <p className="mt-1 text-sm text-muted-foreground">Try Ctrl+F for &ldquo;prepaid label&rdquo;: the closed answer opens to show it.</p>
      <Accordion defaultValue={["shipping-time"]} hiddenUntilFound className="mt-3">
        {FAQ.map((f) => (
          <AccordionItem key={f.id} value={f.id}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>
              <p className="text-muted-foreground">{f.a}</p>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
