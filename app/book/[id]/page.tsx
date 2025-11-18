import { createClient } from "@/lib/supabase/server";
import { ChapterReader } from "@/components/chapter-reader";
import { ChapterList } from "@/components/chapter-list";
import { redirect } from 'next/navigation';
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface BookPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function BookPage({ params }: BookPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  const { data: book, error: bookError } = await supabase
    .from("books")
    .select("*")
    .eq("id", id)
    .single();

  if (bookError || !book) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Книга не найдена</h1>
          <Link href="/">
            <Button>Вернуться к галерее</Button>
          </Link>
        </div>
      </div>
    );
  }

  const { data: chapters } = await supabase
    .from("chapters")
    .select("*")
    .eq("book_id", id)
    .order("chapter_number", { ascending: true });

  let currentChapterNumber = 1;
  if (user) {
    const { data: progress } = await supabase
      .from("reading_progress")
      .select("current_chapter")
      .eq("user_id", user.id)
      .eq("book_id", id)
      .single();
    
    if (progress) {
      currentChapterNumber = progress.current_chapter;
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <Link href="/">
            <Button variant="ghost">← Вернуться</Button>
          </Link>
          <div className="mt-4">
            <h1 className="text-3xl font-bold">{book.title}</h1>
            <p className="text-muted-foreground">Автор: {book.author}</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <aside className="lg:col-span-1">
            <div className="sticky top-8">
              <h2 className="font-bold mb-4">Главы</h2>
              <ChapterList 
                chapters={chapters || []} 
                bookId={id}
                currentChapter={currentChapterNumber}
              />
            </div>
          </aside>

          <div className="lg:col-span-3">
            <ChapterReader 
              bookId={id}
              chapters={chapters || []}
              currentChapterNumber={currentChapterNumber}
              userId={user?.id}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
