"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart2, FileText } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function WritingHubPage() {
  const { t } = useI18n();

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Breadcrumbs
            items={[
              { label: t.nav.dashboard, href: "/dashboard" },
              { label: t.nav.writing },
            ]}
          />
          <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">
            {t.writing.hubTitle}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.writing.hubSubtitle}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link href="/writing/task-1" className="group block">
            <Card className="h-full transition-all group-hover:border-foreground/30">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                    <BarChart2 className="h-5 w-5" />
                  </span>
                  <Badge variant="success">{t.dashboard.statusActive}</Badge>
                </div>
                <CardTitle className="mt-4 text-xl">
                  {t.writing.task1Title}
                </CardTitle>
                <CardDescription>{t.writing.task1Desc}</CardDescription>
              </CardHeader>
              <CardFooter className="justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t.dashboard.openSection}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-foreground">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </CardFooter>
            </Card>
          </Link>

          <Link href="/writing/task-2" className="group block">
            <Card className="h-full transition-all group-hover:border-foreground/30">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-foreground">
                    <FileText className="h-5 w-5" />
                  </span>
                  <Badge variant="success">{t.dashboard.statusActive}</Badge>
                </div>
                <CardTitle className="mt-4 text-xl">
                  {t.writing.task2Title}
                </CardTitle>
                <CardDescription>{t.writing.task2Desc}</CardDescription>
              </CardHeader>
              <CardFooter className="justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  {t.dashboard.openSection}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </CardFooter>
            </Card>
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
