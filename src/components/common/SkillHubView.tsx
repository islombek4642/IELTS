"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { pickLocalized } from "@/types/ielts";
import type { SkillSubSection } from "@/data/other-skills";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function SkillHubView({
  title,
  subtitle,
  basePath,
  sections,
  breadcrumbs,
}: {
  title: string;
  subtitle: string;
  basePath: string;
  sections: SkillSubSection[];
  breadcrumbs?: BreadcrumbItem[];
}) {
  const { locale, t } = useI18n();

  const resolvedBreadcrumbs: BreadcrumbItem[] = breadcrumbs ?? [
    { label: t.nav.dashboard, href: "/dashboard" },
    { label: title },
  ];

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <Breadcrumbs items={resolvedBreadcrumbs} />
          <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {sections.map((section) => (
            <Link
              key={section.slug}
              href={`${basePath}/${section.slug}`}
              className="group block"
            >
              <Card className="h-full transition-all group-hover:border-foreground/30">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      {section.code}
                    </span>
                    <Badge variant="success">
                      {t.dashboard.statusActive}
                    </Badge>
                  </div>
                  <CardTitle className="mt-3 text-lg">
                    {pickLocalized(section.title, locale)}
                  </CardTitle>
                  <CardDescription>
                    {pickLocalized(section.description, locale)}
                  </CardDescription>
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
          ))}
        </div>
      </div>
    </AppShell>
  );
}

