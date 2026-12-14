"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2Icon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Mention,
  MentionContent,
  MentionEmpty,
  MentionInput,
  MentionItem,
  MentionList,
  MentionStatus,
  type MentionTrigger,
} from "@/components/ui/mention";

const people = [
  { value: "olivia", label: "Olivia Martin", avatar: "https://i.pravatar.cc/80?img=47" },
  { value: "james", label: "James Carter", avatar: "https://i.pravatar.cc/80?img=12" },
  { value: "sofia", label: "Sofia Davis", avatar: "https://i.pravatar.cc/80?img=44" },
  { value: "liam", label: "Liam Johnson", avatar: "https://i.pravatar.cc/80?img=15" },
];

type Person = (typeof people)[number];

const triggers: MentionTrigger[] = [{ char: "@", items: people }];

const formSchema = z.object({
  message: z.string().min(12, "Write at least 12 characters."),
  reviewers: z.array(z.string()).min(1, "Mention at least one reviewer."),
});

type FormValues = z.infer<typeof formSchema>;

export default function MentionForm() {
  const [submitted, setSubmitted] = React.useState<FormValues | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { message: "", reviewers: [] },
  });

  function onSubmit(values: FormValues) {
    setSubmitted(values);
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="flex w-full max-w-sm flex-col gap-4"
      >
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Review request</FormLabel>
              <Mention
                triggers={triggers}
                onValueChange={(value) =>
                  form.setValue("reviewers", value, {
                    shouldValidate: form.formState.isSubmitted,
                  })
                }
              >
                <FormControl>
                  <MentionInput
                    placeholder="Ask @someone to review the pull request"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    name={field.name}
                    ref={field.ref}
                  />
                </FormControl>
                <MentionStatus />
                <MentionContent>
                  <MentionEmpty>No people found.</MentionEmpty>
                  <MentionList>
                    {(state) =>
                      (state.items as Person[]).map((person) => (
                        <MentionItem
                          key={person.value}
                          value={person.value}
                          label={person.label}
                        >
                          <Avatar className="size-5">
                            <AvatarImage src={person.avatar} alt="" />
                            <AvatarFallback>{person.label[0]}</AvatarFallback>
                          </Avatar>
                          {person.label}
                        </MentionItem>
                      ))
                    }
                  </MentionList>
                </MentionContent>
              </Mention>
              <FormDescription>
                Mentioned people are added as reviewers.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reviewers"
          render={() => (
            <FormItem className="-mt-2">
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Request review</Button>
        {submitted ? (
          <div className="bg-muted/50 flex items-start gap-2 rounded-lg border p-3 text-sm">
            <CheckCircle2Icon className="text-primary mt-0.5 size-4 shrink-0" />
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-medium">Review requested</span>
              <span className="text-muted-foreground">
                Reviewers:{" "}
                {submitted.reviewers
                  .map((value) => people.find((p) => p.value === value)?.label)
                  .join(", ")}
              </span>
            </div>
          </div>
        ) : null}
      </form>
    </Form>
  );
}
