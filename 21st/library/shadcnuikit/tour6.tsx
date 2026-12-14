"use client";

import * as React from "react";
import { FolderPlusIcon, FolderIcon, LoaderCircleIcon, PlusIcon, RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Tour,
  TourArrow,
  TourClose,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourProgress,
  TourTitle,
  TourTrigger,
  type TourStep,
} from "@/components/ui/tour";

const steps: TourStep[] = [
  {
    id: "new",
    target: "[data-tour=new-project]",
    title: "Create your first project",
    description: "Click New project to get started.",
    advanceOn: { event: "click" },
  },
  {
    id: "name",
    target: "[data-tour=project-name]",
    initialFocus: "target",
    title: "Give it a name",
    description: "Type at least 3 characters. You can rename it later.",
    advanceOn: {
      event: "input",
      when: (event) => (event.target as HTMLInputElement).value.trim().length >= 3,
      delay: 700,
    },
  },
  {
    id: "create",
    target: "[data-tour=create-project]",
    title: "Looks great",
    description: "Press Create to save your project.",
    advanceOn: { event: "click" },
  },
  {
    id: "done",
    title: "Your project is ready",
    description: "Invite your team or add your first task whenever you like.",
  },
];

export default function TourWaitForAction() {
  const [creating, setCreating] = React.useState(false);
  const [name, setName] = React.useState("");
  const [projects, setProjects] = React.useState<string[]>([]);

  const reset = () => {
    setCreating(false);
    setName("");
    setProjects([]);
  };

  return (
    <Tour steps={steps} className="flex w-full max-w-md flex-col items-center gap-3">
      <div className="bg-background flex min-h-72 w-full flex-col rounded-xl border shadow-xs">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <p className="font-medium">Projects</p>
          <Button data-tour="new-project" size="sm" onClick={() => setCreating(true)}>
            <PlusIcon aria-hidden="true" />
            New project
          </Button>
        </div>
        {creating ? (
          <form
            className="flex flex-col gap-3 p-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!name.trim()) return;
              setProjects((list) => [...list, name.trim()]);
              setCreating(false);
              setName("");
            }}
          >
            <Field>
              <FieldLabel htmlFor="tour-project-name">Project name</FieldLabel>
              <Input
                id="tour-project-name"
                data-tour="project-name"
                placeholder="Website redesign"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </Field>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="ghost" size="sm" onClick={() => setCreating(false)}>
                Cancel
              </Button>
              <Button data-tour="create-project" type="submit" size="sm" disabled={!name.trim()}>
                Create
              </Button>
            </div>
          </form>
        ) : projects.length ? (
          <ul className="flex flex-col gap-1 p-2">
            {projects.map((project) => (
              <li key={project} className="hover:bg-muted flex items-center gap-2 rounded-md px-2 py-2 text-sm">
                <FolderIcon className="text-muted-foreground size-4" aria-hidden="true" />
                {project}
              </li>
            ))}
          </ul>
        ) : (
          <Empty className="flex-1 border-0">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderPlusIcon />
              </EmptyMedia>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyDescription>Projects keep your tasks, files and people together.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
      </div>
      <div className="flex gap-2">
        <TourTrigger onClick={reset}>Guide me</TourTrigger>
        <Button variant="ghost" onClick={reset}>
          <RotateCcwIcon aria-hidden="true" />
          Reset
        </Button>
      </div>
      <TourOverlay />
      <TourContent>
        {({ waiting }) => (
          <>
            <TourArrow />
            <TourHeader>
              <TourTitle />
              <TourClose />
            </TourHeader>
            <TourDescription />
            <TourFooter>
              <TourProgress />
              {waiting ? (
                <span className="text-muted-foreground ms-auto flex items-center gap-1.5 text-xs">
                  <LoaderCircleIcon className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  Waiting for you
                </span>
              ) : (
                <TourNext className="ms-auto">Finish</TourNext>
              )}
            </TourFooter>
          </>
        )}
      </TourContent>
    </Tour>
  );
}
