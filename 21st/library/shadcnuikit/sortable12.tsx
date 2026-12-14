"use client";

import * as React from "react";
import { CirclePlayIcon, FileTextIcon, type LucideIcon, PuzzleIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Sortable, SortableContent, SortableItem, SortableItemHandle } from "@/components/ui/sortable";

const lessons: Record<string, { title: string; duration: string; icon: LucideIcon }> = {
  welcome: { title: "Welcome to the course", duration: "2 min", icon: CirclePlayIcon },
  setup: { title: "Set up your workspace", duration: "8 min", icon: CirclePlayIcon },
  glossary: { title: "Design glossary", duration: "5 min", icon: FileTextIcon },
  grids: { title: "Layout grids", duration: "12 min", icon: CirclePlayIcon },
  spacing: { title: "Spacing scales", duration: "9 min", icon: CirclePlayIcon },
  "layout-quiz": { title: "Layout quiz", duration: "6 min", icon: PuzzleIcon },
  tokens: { title: "Color tokens", duration: "10 min", icon: CirclePlayIcon },
  contrast: { title: "Checking contrast", duration: "7 min", icon: FileTextIcon },
};

const modules: Record<string, string> = {
  basics: "Getting started",
  layout: "Layout",
  color: "Color",
};

const initialLessons: Record<string, string[]> = {
  basics: ["welcome", "setup", "glossary"],
  layout: ["grids", "spacing", "layout-quiz"],
  color: ["tokens", "contrast"],
};

export default function SortableCourseCurriculum() {
  const [moduleOrder, setModuleOrder] = React.useState(Object.keys(modules));
  const [lessonOrder, setLessonOrder] = React.useState(initialLessons);

  return (
    <Sortable
      handle
      value={moduleOrder}
      onValueChange={setModuleOrder}
      getItemLabel={(id) => modules[id]}
      className="max-w-md"
    >
      <p className="mb-3 text-sm font-medium">Course curriculum</p>
      <SortableContent aria-label="Course modules" className="gap-3">
        {({ order }) =>
          order.map((moduleId) => (
            <SortableItem key={moduleId} value={moduleId} className="bg-card rounded-xl border">
              {({ index }) => (
                <>
                  <div className="flex items-center gap-2 border-b p-2 pe-3">
                    <SortableItemHandle />
                    <p className="flex-1 text-sm font-medium">
                      <span className="text-muted-foreground me-1.5 tabular-nums">{index + 1}.</span>
                      {modules[moduleId]}
                    </p>
                    <Badge variant="secondary" className="tabular-nums">
                      {lessonOrder[moduleId].length} lessons
                    </Badge>
                  </div>
                  <Sortable
                    handle
                    value={lessonOrder[moduleId]}
                    onValueChange={(next) =>
                      setLessonOrder((current) => ({ ...current, [moduleId]: next }))
                    }
                    getItemLabel={(id) => lessons[id]?.title}
                    className="p-2"
                  >
                    <SortableContent aria-label={`${modules[moduleId]} lessons`} className="gap-1">
                      {({ order }) =>
                        order.map((lessonId) => {
                          const lesson = lessons[lessonId];
                          const Icon = lesson.icon;
                          return (
                            <SortableItem
                              key={lessonId}
                              value={lessonId}
                              className="bg-card hover:bg-accent/60 flex items-center gap-2 py-1 ps-1 pe-3"
                            >
                              <SortableItemHandle />
                              <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden="true" />
                              <span className="min-w-0 flex-1 truncate text-sm">{lesson.title}</span>
                              <span className="text-muted-foreground text-xs tabular-nums">{lesson.duration}</span>
                            </SortableItem>
                          );
                        })
                      }
                    </SortableContent>
                  </Sortable>
                </>
              )}
            </SortableItem>
          ))
        }
      </SortableContent>
    </Sortable>
  );
}
