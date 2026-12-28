"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  const { locale, t } = useI18n();

  const title =
    locale === "uz"
      ? "Sahifa topilmadi"
      : locale === "ru"
      ? "Страница не найдена"
      : "Page not found";
  const desc =
    locale === "uz"
      ? "Siz qidirayotgan sahifa mavjud emas yoki ko‘chirilgan."
      : locale === "ru"
      ? "Запрашиваемая страница не существует или была перемещена."
      : "The page you are looking for does not exist or was moved.";

  return (
    <main className="flex flex-1 items-center justify-center py-16">
      <Card className="w-full max-w-md text-center">
        <CardContent className="space-y-4 p-8">
          <p className="text-4xl font-semibold tracking-tight text-muted-foreground">
            404
          </p>
          <h1 className="text-xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">{desc}</p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/">
                <ArrowLeft className="mr-1.5 h-4 w-4" />
                {t.nav.home}
              </Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/dashboard">{t.nav.dashboard}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}

