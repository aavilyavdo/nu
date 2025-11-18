import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Проверьте email</CardTitle>
            <CardDescription>
              На вашу почту отправлена ссылка для подтверждения
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-6">
              Пожалуйста, проверьте ваш email и подтвердите аккаунт, чтобы начать пользоваться приложением.
            </p>
            <Link href="/auth/login">
              <Button className="w-full">Вернуться к входу</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
