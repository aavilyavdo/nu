"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Chapter {
  id: string;
  chapter_number: number;
  title: string;
  content: string;
}

interface ChapterReaderProps {
  bookId: string;
  chapters: Chapter[];
  currentChapterNumber: number;
  userId?: string;
}

export function ChapterReader({
  bookId,
  chapters,
  currentChapterNumber,
  userId,
}: ChapterReaderProps) {
  const [chapter, setChapter] = useState<Chapter | null>(
    chapters.find((c) => c.chapter_number === currentChapterNumber) || chapters[0] || null
  );
  const [isUpdating, setIsUpdating] = useState(false);

  const supabase = createClient();

  const handleChapterChange = async (newChapter: Chapter) => {
    setChapter(newChapter);

    if (userId) {
      setIsUpdating(true);
      try {
        await supabase.from("reading_progress").upsert({
          user_id: userId,
          book_id: bookId,
          current_chapter: newChapter.chapter_number,
          last_read_at: new Date().toISOString(),
        });
      } catch (error) {
        console.error("Error updating progress:", error);
      } finally {
        setIsUpdating(false);
      }
    }
  };

  const handlePrevious = () => {
    if (!chapter) return;
    const prevChapter = chapters.find(
      (c) => c.chapter_number === chapter.chapter_number - 1
    );
    if (prevChapter) {
      handleChapterChange(prevChapter);
    }
  };

  const handleNext = () => {
    if (!chapter) return;
    const nextChapter = chapters.find(
      (c) => c.chapter_number === chapter.chapter_number + 1
    );
    if (nextChapter) {
      handleChapterChange(nextChapter);
    }
  };

  if (!chapter) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Главы не найдены</p>
      </div>
    );
  }

  return (
    <Card className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Глава {chapter.chapter_number}</h2>
        <h3 className="text-xl text-muted-foreground">{chapter.title}</h3>
      </div>

      <div className="prose prose-sm max-w-none dark:prose-invert mb-8">
        <div className="text-base leading-relaxed whitespace-pre-wrap text-foreground">
          {chapter.content}
        </div>
      </div>

      <div className="flex gap-4 justify-between">
        <Button
          onClick={handlePrevious}
          disabled={chapter.chapter_number === 1 || isUpdating}
          variant="outline"
        >
          ← Предыдущая
        </Button>

        <div className="flex items-center text-sm text-muted-foreground">
          Глава {chapter.chapter_number} из {chapters.length}
        </div>

        <Button
          onClick={handleNext}
          disabled={chapter.chapter_number === chapters.length || isUpdating}
          variant="outline"
        >
          Следующая →
        </Button>
      </div>
    </Card>
  );
}
