import { createClient } from "@/lib/supabase/server";
import { BookCard } from "@/components/book-card";
import { redirect } from 'next/navigation';
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  cover_image_url: string;
}

export default async function HomePage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  const { data: books, error } = await supabase
    .from("books")
    .select("*");

  if (error) {
    console.error("Error fetching books:", error);
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Библиотека книг</h1>
            <p className="text-muted-foreground">Погрузитесь в мир чтения</p>
          </div>
          <div className="flex gap-4">
            {user ? (
              <>
                <Link href="/profile">
                  <Button variant="outline">{user.email}</Button>
                </Link>
                <form action="/auth/logout" method="POST">
                  <Button type="submit" variant="destructive">
                    Выход
                  </Button>
                </form>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="outline">Вход</Button>
                </Link>
                <Link href="/auth/sign-up">
                  <Button>Регистрация</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {books && books.length > 0 ? (
            books.map((book: Book) => (
              <BookCard key={book.id} book={book} />
            ))
          ) : (
            <div className="col-span-full text-center py-12">
              <p className="text-muted-foreground mb-4">Книги ещё не добавлены</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
