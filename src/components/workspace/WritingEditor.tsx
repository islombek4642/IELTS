"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { countWords } from "@/data/task2-modules";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function WritingEditor({
  value,
  onChange,
  onSubmit,
  submitting = false,
}: {
  value: string;
  onChange: (next: string) => void;
  onSubmit: () => void;
  submitting?: boolean;
}) {
  const { t } = useI18n();
  const words = countWords(value);

  return (
    <div className="space-y-3">
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t.workspace.editorPlaceholder}
        className="min-h-[240px] sm:min-h-[300px] resize-y text-base leading-[1.7]"
      />
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {t.workspace.wordCount}:
          </span>
          <Badge variant="secondary" data-testid="word-count-badge">
            {words}
          </Badge>
        </div>
        <Button
          type="button"
          onClick={onSubmit}
          disabled={submitting || words === 0}
        >
          {t.workspace.submitCheck}
        </Button>
      </div>
    </div>
  );
}
