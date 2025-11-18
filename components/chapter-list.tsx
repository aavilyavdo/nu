"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Chapter {
  id: string;
  chapter_number: number;
  title: string;
}

interface ChapterListProps {
  chapters: Chapter[];
  bookId: string;
  currentChapter: number;
}

export function ChapterList({
  chapters,
  bookId,
  currentChapter,
}: ChapterListProps) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="space-y-2">
      <Button
        variant="ghost"
        className="w-full justify-start"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "▼" : "▶"} Оглавление ({chapters.length})
      </Button>

      {expanded && (
        <div className="space-y-1 max-h-96 overflow-y-auto">
          {chapters.map((chapter) => (
            <button
              key={chapter.id}
              onClick={() => {
                // Trigger scroll to chapter in reader
                window.location.hash = `chapter-${chapter.chapter_number}`;
              }}
              className={cn(
                "w-full text-left px-3 py-2 text-sm rounded hover:bg-accent transition-colors",
                currentChapter === chapter.chapter_number
                  ? "bg-primary text-primary-foreground font-semibold"
                  : "text-muted-foreground"
              )}
            >
              Глава {chapter.chapter_number}: {chapter.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
