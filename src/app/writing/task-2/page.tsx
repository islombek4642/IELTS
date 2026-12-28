"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileUp,
  Lock,
  PlayCircle,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { TASK2_MODULES } from "@/data/task2-modules";
import { pickLocalized, type ModuleStatus } from "@/types/ielts";
import { AppShell } from "@/components/layout/AppShell";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ModuleRuntimeStatus {
  slug: string;
  status: ModuleStatus;
  masteryPercent: number;
}

export default function WritingTask2HubPage() {
  const { locale, t } = useI18n();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMap, setStatusMap] = useState<Record<string, ModuleRuntimeStatus>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/writing/task-2/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { modules?: ModuleRuntimeStatus[] | null } | null) => {
        if (!active || !data?.modules) return;
        const map: Record<string, ModuleRuntimeStatus> = {};
        for (const m of data.modules) {
          map[m.slug] = m;
        }
        setStatusMap(map);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/knowledge/ingest", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { inserted?: number; error?: string };
      if (!res.ok) {
        setUploadMsg(data.error ?? "Upload failed");
      } else {
        setUploadMsg(`${t.writing.pdfUploaded} (${data.inserted ?? 0})`);
      }
    } catch {
      setUploadMsg("Network error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Breadcrumbs
              items={[
                { label: t.nav.dashboard, href: "/dashboard" },
                { label: t.nav.writing, href: "/writing" },
                { label: "Task 2" },
              ]}
            />
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {t.writing.modulesTitle}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t.writing.modulesSubtitle}
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={handlePdfUpload}
              className="hidden"
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
            >
              <FileUp className="h-4 w-4" />
              {uploading ? t.writing.pdfUploading : t.writing.uploadPdf}
            </Button>
            {uploadMsg && (
              <span className="text-xs text-muted-foreground">{uploadMsg}</span>
            )}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {TASK2_MODULES.map((mod) => {
            const live = statusMap[mod.slug];
            const status = live?.status ?? mod.status;
            const masteryPercent = live?.masteryPercent ?? mod.masteryPercent;
            const isLocked = status === "locked";
            const isCompleted = status === "completed";

            return (
              <Link
                key={mod.slug}
                href={`/writing/task-2/${mod.slug}`}
                className="group block"
              >
                <Card
                  className={`h-full transition-colors ${
                    !isLocked
                      ? "border-primary/40 group-hover:border-primary"
                      : "group-hover:border-border/80"
                  }`}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-muted-foreground">
                        0{mod.id}
                      </span>
                      <Badge
                        variant={
                          isCompleted
                            ? "success"
                            : !isLocked
                            ? "default"
                            : "secondary"
                        }
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : !isLocked ? (
                          <PlayCircle className="h-3.5 w-3.5" />
                        ) : (
                          <Lock className="h-3.5 w-3.5" />
                        )}
                        {isCompleted
                          ? t.writing.statusCompleted
                          : !isLocked
                          ? t.writing.statusInProgress
                          : t.writing.statusLocked}
                      </Badge>
                    </div>
                    <CardTitle className="mt-2 text-lg">
                      {pickLocalized(mod.title, locale)}
                    </CardTitle>
                    <CardDescription>
                      {pickLocalized(mod.description, locale)}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 pb-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {mod.lessons.length} {t.writing.lessonsCount}
                      </span>
                      <span>
                        {t.writing.mastery}: {masteryPercent}%
                      </span>
                    </div>
                    <Progress value={masteryPercent} />
                  </CardContent>
                  <CardFooter>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      {t.writing.moduleLessonsTitle}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </CardFooter>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
