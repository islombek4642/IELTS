"use client";

import React from "react";
import { BookMarked, Layers, Sparkles } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { pickLocalized, type ToolkitChunk } from "@/types/ielts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ToolkitPanel({ chunk }: { chunk: ToolkitChunk }) {
  const { locale, t } = useI18n();

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-semibold">{t.workspace.toolkitTitle}</h3>
        <p className="text-xs text-muted-foreground">
          {t.workspace.toolkitSubtitle}
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Layers className="h-4 w-4 text-primary" />
            {t.workspace.structure}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4">
          <ul className="space-y-1.5 text-xs text-muted-foreground">
            {chunk.structure.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Sparkles className="h-4 w-4 text-primary" />
            {t.workspace.starters}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-2">
          {chunk.starters.map((starter) => (
            <div
              key={starter}
              className="rounded-lg border border-border bg-secondary/40 px-3 py-2 text-xs"
            >
              {starter}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="flex items-center gap-2 text-sm">
            <BookMarked className="h-4 w-4 text-primary" />
            {t.workspace.vocabulary}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-2">
          {chunk.vocabulary.map((v) => (
            <div
              key={v.term}
              className="flex flex-col gap-0.5 rounded-lg border border-border px-3 py-2 text-xs"
            >
              <span className="font-semibold text-foreground">{v.term}</span>
              <span className="text-muted-foreground">
                {pickLocalized(v.meaning, locale)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

