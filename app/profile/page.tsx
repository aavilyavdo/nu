import { createClient } from "@/lib/supabase/server";
import { redirect } from 'next/navigation';
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ProfilePage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: readingProgress } = await supabase
    .from("reading_progress")
    .select("*, books(id, title, author)")
    .eq("user_id", user.id)
    .order("last_read_at", { ascending: false });

  const { data: isAdmin } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <Link href="/">
            <Button variant="ghost">← Вернуться на главную</Button>
          </Link>
          <h1 className="text-3xl font-bold mt-4">Профиль</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Информация профиля</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm text-muted-foreground">Email</label>
              <p className="font-semibold">{user.email}</p>
            </div>
            {profile?.display_name && (
              <div>
                <label className="text-sm text-muted-foreground">Имя</label>
                <p className="font-semibold">{profile.display_name}</p>
              </div>
            )}
            {isAdmin && (
              <Link href="/admin">
                <Button className="w-full">Перейти в панель администратора</Button>
              </Link>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>История чтения</CardTitle>
            <CardDescription>
              Ваши недавно прочитанные книги
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!readingProgress || readingProgress.length === 0 ? (
              <p className="text-muted-foreground">Вы еще ничего не читали</p>
            ) : (
              <div className="space-y-4">
                {readingProgress.map((progress: any) => (
                  <Link
                    key={progress.id}
                    href={`/book/${progress.book_id}`}
                  >
                    <div className="border rounded p-4 hover:bg-accent transition-colors cursor-pointer">
                      <h3 className="font-semibold">{progress.books?.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {progress.books?.author}
                      </p>
                      <p className="text-sm mt-2">
                        Прогресс: глава {progress.current_chapter}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
