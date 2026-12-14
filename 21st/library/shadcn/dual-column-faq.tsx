"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  motionStagger,
  motionViewport,
} from "./dual-column-faq-utils/motion-tokens";
import { faqItems, faqSplitHeader } from "./dual-column-faq-utils/faqs-data";
import { SectionShell } from "./dual-column-faq-utils/layout-contract";

const spring = { type: "spring" as const, duration: 0.3, bounce: 0 };

const leftItems = faqItems.filter((_, index) => index % 2 === 0);
const rightItems = faqItems.filter((_, index) => index % 2 === 1);

export function FaqsDualColumnSection() {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, motionViewport);

  const itemVariants = reduceMotion
    ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
    : {
        hidden: { opacity: 0, filter: "blur(4px)", y: 8 },
        visible: { opacity: 1, filter: "blur(0px)", y: 0, transition: spring },
      };

  return (
    <SectionShell spacingMode="section" ref={ref}>
      <motion.div
        animate={inView ? "visible" : "hidden"}
        className="mx-auto w-full max-w-5xl"
        initial="hidden"
        variants={{
          hidden: {},
          visible: {
            transition: {
              staggerChildren: motionStagger.item,
              delayChildren: 0.04,
            },
          },
        }}
      >
        <motion.div
          className="mx-auto max-w-2xl text-center"
          variants={itemVariants}
        >
          <p className="font-medium text-primary text-xs uppercase tracking-[0.22em]">
            {faqSplitHeader.eyebrow}
          </p>
          <h2 className="mt-3 text-balance font-medium text-2xl tracking-tight md:text-4xl">
            {faqSplitHeader.title}
          </h2>
          <p className="mt-4 text-pretty text-muted-foreground text-sm md:text-base">
            {faqSplitHeader.description}
          </p>
        </motion.div>

        <div className="mt-12 grid gap-8 md:grid-cols-2 md:gap-10">
          {[leftItems, rightItems].map((column, columnIndex) => (
            <motion.div
              key={columnIndex === 0 ? "left" : "right"}
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: motionStagger.item,
                    delayChildren: columnIndex * 0.06,
                  },
                },
              }}
            >
              <Accordion>
                {column.map((item) => (
                  <motion.div key={item.id} variants={itemVariants}>
                    <AccordionItem value={item.id}>
                      <AccordionTrigger className="py-4 text-left hover:no-underline">
                        {item.title}
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 text-muted-foreground text-sm leading-relaxed">
                        {item.content}
                      </AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))}
              </Accordion>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </SectionShell>
  );
}

export default FaqsDualColumnSection;
