import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";

interface BookCardProps {
  book: {
    id: string;
    title: string;
    author: string;
    description?: string;
    cover_image_url?: string;
  };
}

export function BookCard({ book }: BookCardProps) {
  return (
    <Link href={`/book/${book.id}`}>
      <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
        <CardContent className="p-0 pb-4">
          {book.cover_image_url && (
            <div className="relative h-48 w-full bg-muted overflow-hidden rounded-t-lg">
              <Image
                src={book.cover_image_url || "/placeholder.svg"}
                alt={book.title}
                fill
                className="object-cover"
              />
            </div>
          )}
        </CardContent>
        <CardHeader>
          <CardTitle className="line-clamp-2">{book.title}</CardTitle>
          <CardDescription className="line-clamp-1">{book.author}</CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground line-clamp-2">
            {book.description || "Описание недоступно"}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
