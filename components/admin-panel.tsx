"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import Link from "next/link";

interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  cover_image_url: string;
}

interface Chapter {
  id: string;
  book_id: string;
  chapter_number: number;
  title: string;
  content: string;
}

export function AdminPanel() {
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newBook, setNewBook] = useState({ title: "", author: "", description: "" });
  const [newChapter, setNewChapter] = useState({
    bookId: "",
    title: "",
    content: "",
  });
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [bookChapters, setBookChapters] = useState<Chapter[]>([]);

  const supabase = createClient();

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    const { data } = await supabase.from("books").select("*");
    setBooks(data || []);
    setIsLoading(false);
  };

  const fetchChapters = async (bookId: string) => {
    const { data } = await supabase
      .from("chapters")
      .select("*")
      .eq("book_id", bookId)
      .order("chapter_number");
    setBookChapters(data || []);
  };

  const handleAddBook = async () => {
    if (!newBook.title || !newBook.author) return;

    const { data, error } = await supabase.from("books").insert([newBook]).select();

    if (error) {
      console.error("Error adding book:", error);
      return;
    }

    setBooks([...books, ...(data || [])]);
    setNewBook({ title: "", author: "", description: "" });
  };

  const handleAddChapter = async () => {
    if (!newChapter.bookId || !newChapter.title || !newChapter.content) return;

    const nextChapterNumber = Math.max(...bookChapters.map((c) => c.chapter_number), 0) + 1;

    const { data, error } = await supabase
      .from("chapters")
      .insert([
        {
          book_id: newChapter.bookId,
          chapter_number: nextChapterNumber,
          title: newChapter.title,
          content: newChapter.content,
        },
      ])
      .select();

    if (error) {
      console.error("Error adding chapter:", error);
      return;
    }

    setBookChapters([...bookChapters, ...(data || [])]);
    setNewChapter({ bookId: "", title: "", content: "" });
  };

  const handleDeleteBook = async (bookId: string) => {
    if (!confirm("Вы уверены?")) return;

    const { error } = await supabase.from("books").delete().eq("id", bookId);

    if (error) {
      console.error("Error deleting book:", error);
      return;
    }

    setBooks(books.filter((b) => b.id !== bookId));
  };

  const handleDeleteChapter = async (chapterId: string) => {
    if (!confirm("Вы уверены?")) return;

    const { error } = await supabase.from("chapters").delete().eq("id", chapterId);

    if (error) {
      console.error("Error deleting chapter:", error);
      return;
    }

    setBookChapters(bookChapters.filter((c) => c.id !== chapterId));
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Панель администратора</h1>
              <p className="text-muted-foreground">Управление книгами и главами</p>
            </div>
            <Link href="/">
              <Button variant="outline">На главную</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Add Book */}
          <Card>
            <CardHeader>
              <CardTitle>Добавить книгу</CardTitle>
              <CardDescription>Создайте новую книгу</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Название</Label>
                <Input
                  value={newBook.title}
                  onChange={(e) =>
                    setNewBook({ ...newBook, title: e.target.value })
                  }
                  placeholder="Название книги"
                />
              </div>
              <div>
                <Label>Автор</Label>
                <Input
                  value={newBook.author}
                  onChange={(e) =>
                    setNewBook({ ...newBook, author: e.target.value })
                  }
                  placeholder="Имя автора"
                />
              </div>
              <div>
                <Label>Описание</Label>
                <Textarea
                  value={newBook.description}
                  onChange={(e) =>
                    setNewBook({ ...newBook, description: e.target.value })
                  }
                  placeholder="Описание книги"
                  className="min-h-24"
                />
              </div>
              <Button onClick={handleAddBook} className="w-full">
                Добавить
              </Button>
            </CardContent>
          </Card>

          {/* Add Chapter */}
          {selectedBook && (
            <Card>
              <CardHeader>
                <CardTitle>Добавить главу</CardTitle>
                <CardDescription>{selectedBook.title}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Название главы</Label>
                  <Input
                    value={newChapter.title}
                    onChange={(e) =>
                      setNewChapter({ ...newChapter, title: e.target.value })
                    }
                    placeholder="Название главы"
                  />
                </div>
                <div>
                  <Label>Содержание</Label>
                  <Textarea
                    value={newChapter.content}
                    onChange={(e) =>
                      setNewChapter({ ...newChapter, content: e.target.value })
                    }
                    placeholder="Содержание главы"
                    className="min-h-48"
                  />
                </div>
                <Button onClick={handleAddChapter} className="w-full">
                  Добавить главу
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Books List */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Книги ({books.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-96 overflow-y-auto">
              {isLoading ? (
                <p className="text-muted-foreground">Загрузка...</p>
              ) : books.length === 0 ? (
                <p className="text-muted-foreground">Книги не найдены</p>
              ) : (
                books.map((book) => (
                  <div
                    key={book.id}
                    className="border rounded p-3 space-y-2"
                  >
                    <div
                      className="cursor-pointer hover:text-blue-500"
                      onClick={() => {
                        setSelectedBook(book);
                        setNewChapter({ ...newChapter, bookId: book.id });
                        fetchChapters(book.id);
                      }}
                    >
                      <p className="font-semibold line-clamp-1">{book.title}</p>
                      <p className="text-sm text-muted-foreground">{book.author}</p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="w-full"
                      onClick={() => handleDeleteBook(book.id)}
                    >
                      Удалить
                    </Button>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* Chapters for selected book */}
        {selectedBook && (
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Главы книги: {selectedBook.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {bookChapters.length === 0 ? (
                <p className="text-muted-foreground">Главы не добавлены</p>
              ) : (
                <div className="space-y-4">
                  {bookChapters.map((chapter) => (
                    <div
                      key={chapter.id}
                      className="border rounded p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold">
                            Глава {chapter.chapter_number}: {chapter.title}
                          </h3>
                          <p className="text-sm text-muted-foreground line-clamp-2">
                            {chapter.content}
                          </p>
                        </div>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteChapter(chapter.id)}
                        >
                          Удалить
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
