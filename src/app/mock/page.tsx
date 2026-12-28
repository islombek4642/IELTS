"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  Headphones,
  Mic,
  PenTool,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function FullMockPage() {
  const { t } = useI18n();

  const mockSections = [
    {
      key: "listening",
      title: t.dashboard.skills.listeningTitle,
      desc: t.mock.listeningDesc,
      icon: Headphones,
      active: true,
      countLabel: `115 ${t.mock.testsCount}`,
      durationLabel: `30 ${t.mock.minutes}`,
      href: "/mock/listening",
    },
    {
      key: "reading",
      title: t.dashboard.skills.readingTitle,
      desc: t.mock.readingDesc,
      icon: BookOpen,
      active: true,
      countLabel: `58 ${t.mock.testsCount}`,
      durationLabel: `60 ${t.mock.minutes}`,
      href: "/mock/reading",
    },
    {
      key: "writing",
      title: t.dashboard.skills.writingTitle,
      desc: t.mock.writingDesc,
      icon: PenTool,
      active: true,
      countLabel: `23 ${t.mock.testsCount}`,
      durationLabel: `60 ${t.mock.minutes}`,
      href: "/mock/writing",
    },
    {
      key: "speaking",
      title: t.dashboard.skills.speakingTitle,
      desc: t.mock.speakingDesc,
      icon: Mic,
      active: false,
      countLabel: "Part 1–3",
      durationLabel: `11–14 ${t.mock.minutes}`,
      href: "/speaking",
    },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Breadcrumbs
            items={[
              { label: t.nav.dashboard, href: "/dashboard" },
              { label: t.nav.mock },
            ]}
          />
          <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">
            {t.mock.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t.mock.subtitle}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {mockSections.map((section) => {
            const Icon = section.icon;
            return (
              <Card key={section.key} className="flex flex-col justify-between">
                <CardHeader className="p-4 pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-foreground">
                      <Icon className="h-4 w-4" />
                    </span>
                    <Badge
                      variant={section.active ? "success" : "secondary"}
                      className="px-2 py-0.5 text-[11px]"
                    >
                      {!section.active && <Clock className="h-3 w-3" />}
                      {section.active
                        ? t.dashboard.statusActive
                        : t.dashboard.statusSoon}
                    </Badge>
                  </div>
                  <CardTitle className="mt-2.5 text-base">{section.title}</CardTitle>
                  <CardDescription className="text-xs leading-relaxed">
                    {section.desc}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-2.5 p-4 pt-0">
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{section.countLabel}</span>
                    <span>{section.durationLabel}</span>
                  </div>
                  <Link
                    href={section.href}
                    className="group flex items-center justify-between rounded-lg border border-border/80 bg-secondary/40 px-3 py-2 text-xs font-medium transition-colors hover:border-foreground/20 hover:bg-secondary"
                  >
                    <span>
                      {section.active ? t.mock.chooseTests : t.dashboard.statusSoon}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
