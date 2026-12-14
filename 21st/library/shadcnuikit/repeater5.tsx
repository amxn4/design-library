"use client";

import { MessageCircleQuestionIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Repeater,
  RepeaterAdd,
  RepeaterItem,
  RepeaterItemHandle,
  RepeaterItemRemove,
  RepeaterList,
  useRepeaterRows,
} from "@/components/ui/repeater";
import { Textarea } from "@/components/ui/textarea";

type Faq = { id: string; question: string; answer: string };

const createFaq = (id: string): Faq => ({ id, question: "", answer: "" });

export default function RepeaterFaqBuilder() {
  const { rows, value, onValueChange, updateRow } = useRepeaterRows<Faq>(
    [
      {
        id: "f1",
        question: "Can I change my plan later?",
        answer: "Yes, you can upgrade or downgrade at any time from your billing settings.",
      },
      {
        id: "f2",
        question: "Do you offer refunds?",
        answer: "We offer a full refund within 14 days of purchase.",
      },
    ],
    createFaq,
  );
  const byId = new Map(rows.map((row) => [row.id, row]));

  return (
    <Repeater
      aria-label="FAQ"
      itemLabel="Question"
      max={6}
      value={value}
      onValueChange={onValueChange}
      className="max-w-lg"
    >
      <RepeaterList className="gap-3">
        {({ order }) => order.map((id) => {
          const faq = byId.get(id) ?? createFaq(id);
          return (
            <RepeaterItem
              key={id}
              value={id}
              className="bg-card flex-col gap-3 rounded-xl border p-4 shadow-xs"
            >
              {({ index }) => (
                <>
                  <div className="flex w-full items-center gap-2">
                    <RepeaterItemHandle className="-ms-2 size-8" />
                    <span className="text-sm font-medium">Question {index + 1}</span>
                    <RepeaterItemRemove className="ms-auto -me-2 size-8" />
                  </div>
                  <div className="flex w-full flex-col gap-2">
                    <Label htmlFor={`faq-question-${id}`} className="sr-only">
                      Question {index + 1}
                    </Label>
                    <Input
                      id={`faq-question-${id}`}
                      placeholder="What do people ask?"
                      value={faq.question}
                      onChange={(event) => updateRow(id, { question: event.target.value })}
                    />
                    <Label htmlFor={`faq-answer-${id}`} className="sr-only">
                      Answer {index + 1}
                    </Label>
                    <Textarea
                      id={`faq-answer-${id}`}
                      placeholder="Write a short, clear answer."
                      value={faq.answer}
                      onChange={(event) => updateRow(id, { answer: event.target.value })}
                      className="min-h-20"
                    />
                  </div>
                </>
              )}
            </RepeaterItem>
          );
        })}
      </RepeaterList>
      <RepeaterAdd className="w-full border-dashed" size="default">
        <MessageCircleQuestionIcon aria-hidden="true" />
        Add question
      </RepeaterAdd>
    </Repeater>
  );
}
