"use client";

import * as React from "react";
import { PlusIcon, XIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Masonry } from "@/components/ui/masonry";
import { cn } from "@/lib/utils";

type Note = {
  id: string;
  title: string;
  body?: string;
  tasks?: { id: string; label: string; done: boolean }[];
  tag: string;
  date: string;
};

const initialNotes: Note[] = [
  {
    id: "launch",
    title: "Launch checklist",
    tasks: [
      { id: "copy", label: "Final review of landing copy", done: true },
      { id: "og", label: "Social preview images", done: true },
      { id: "email", label: "Schedule announcement email", done: false },
      { id: "status", label: "Update status page", done: false },
    ],
    tag: "Marketing",
    date: "Nov 24",
  },
  {
    id: "standup",
    title: "Standup notes",
    body: "Search indexing is back to normal. Billing migration moves to Thursday so finance can review the new invoices first.",
    tag: "Team",
    date: "Nov 24",
  },
  {
    id: "ideas",
    title: "Onboarding ideas",
    body: "Let people import a sample workspace. Show one tip per day instead of a long tour.",
    tag: "Product",
    date: "Nov 22",
  },
  {
    id: "groceries",
    title: "Team lunch",
    tasks: [
      { id: "room", label: "Book the big room", done: true },
      { id: "menu", label: "Collect dietary needs", done: false },
    ],
    tag: "Team",
    date: "Nov 21",
  },
  {
    id: "quote",
    title: "Worth remembering",
    body: "Make it work, make it right, make it fast.",
    tag: "Personal",
    date: "Nov 20",
  },
  {
    id: "retro",
    title: "Retro takeaways",
    body: "Smaller pull requests got reviewed twice as fast. Keep the Friday demo, drop the Monday planning call and write async updates instead.",
    tag: "Team",
    date: "Nov 18",
  },
];

const drafts: Omit<Note, "id">[] = [
  {
    title: "Read later",
    body: "Article on designing calm notifications.",
    tag: "Personal",
    date: "Today",
  },
  {
    title: "Bug bash",
    tasks: [
      { id: "safari", label: "Test on Safari", done: false },
      { id: "rtl", label: "Check right to left layout", done: false },
      { id: "slow", label: "Try a slow network", done: false },
    ],
    tag: "Product",
    date: "Today",
  },
  {
    title: "Pricing question",
    body: "Do we show yearly prices by default? Ask sales which plan converts better.",
    tag: "Marketing",
    date: "Today",
  },
];

export default function MasonryNotesBoard() {
  const [notes, setNotes] = React.useState(initialNotes);
  const [added, setAdded] = React.useState(0);

  const addNote = () => {
    const draft = drafts[added % drafts.length];
    setNotes((current) => [...current, { ...draft, id: `draft-${added}` }]);
    setAdded((count) => count + 1);
  };

  const toggleTask = (noteId: string, taskId: string, done: boolean) => {
    setNotes((current) =>
      current.map((note) =>
        note.id === noteId
          ? {
              ...note,
              tasks: note.tasks?.map((task) =>
                task.id === taskId ? { ...task, done } : task,
              ),
            }
          : note,
      ),
    );
  };

  return (
    <div className="flex w-full max-w-3xl flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold">Notes</h2>
          <p className="text-muted-foreground text-sm">{notes.length} notes</p>
        </div>
        <Button size="sm" onClick={addNote}>
          <PlusIcon />
          New note
        </Button>
      </div>
      <Masonry aria-label="Notes" columns={{ 0: 1, 480: 2, 720: 3 }} gap={12}>
        {notes.map((note) => (
          <Card key={note.id} className="gap-3 py-4 shadow-none">
            <CardHeader className="px-4">
              <CardTitle className="text-sm">{note.title}</CardTitle>
              <CardAction>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  aria-label={`Delete ${note.title}`}
                  className="text-muted-foreground -mt-1 -mr-1"
                  onClick={() =>
                    setNotes((current) =>
                      current.filter((item) => item.id !== note.id),
                    )
                  }
                >
                  <XIcon />
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="px-4">
              {note.body && (
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {note.body}
                </p>
              )}
              {note.tasks && (
                <ul className="flex flex-col gap-2.5">
                  {note.tasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-2">
                      <Checkbox
                        id={`${note.id}-${task.id}`}
                        checked={task.done}
                        onCheckedChange={(checked) =>
                          toggleTask(note.id, task.id, checked === true)
                        }
                      />
                      <Label
                        htmlFor={`${note.id}-${task.id}`}
                        className={cn(
                          "font-normal",
                          task.done && "text-muted-foreground line-through",
                        )}
                      >
                        {task.label}
                      </Label>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
            <CardFooter className="justify-between px-4">
              <Badge variant="secondary">{note.tag}</Badge>
              <span className="text-muted-foreground text-xs">{note.date}</span>
            </CardFooter>
          </Card>
        ))}
      </Masonry>
    </div>
  );
}
