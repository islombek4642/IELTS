"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  PenLine,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { pickLocalized, type AiFeedbackCard } from "@/types/ielts";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function AiTutorPanel({ feedback }: { feedback: AiFeedbackCard[] }) {
  const { locale, t } = useI18n();
  const firstReviseIdx = feedback.findIndex((f) => f.status === "revise");
  const defaultIdx = firstReviseIdx >= 0 ? firstReviseIdx : 0;
  const [openIndex, setOpenIndex] = useState<number | null>(defaultIdx);

  if (feedback.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-base font-semibold">{t.workspace.tutorTitle}</h3>
        <p className="text-xs text-muted-foreground">{t.workspace.tutorSubtitle}</p>
      </div>

      <div className="space-y-2.5">
        {feedback.map((item, idx) => {
          const isPass = item.status === "pass";
          const isOpen = openIndex === idx;

          return (
            <Card key={`${item.criterion}-${idx}`} className="overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full text-left cursor-pointer"
              >
                <CardHeader className="py-3.5 px-4">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-sm font-semibold">
                      {item.criterion}
                    </CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={isPass ? "success" : "warning"}>
                        {isPass ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <AlertCircle className="h-3 w-3" />
                        )}
                        {isPass ? "OK" : "Revise"}
                      </Badge>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 text-muted-foreground transition-transform duration-200",
                          isOpen && "rotate-180"
                        )}
                      />
                    </div>
                  </div>
                </CardHeader>
              </button>

              {isOpen && (
                <CardContent className="space-y-3 px-4 pb-4 pt-0 text-xs leading-relaxed">
                  {item.sentence && (
                    <div className="rounded-lg border border-border bg-secondary/40 p-2.5 font-mono text-[11px]">
                      “{item.sentence}”
                    </div>
                  )}

                  <p className="text-foreground/90">
                    {pickLocalized(item.explanation, locale)}
                  </p>

                  <div className="rounded-lg bg-accent/60 p-2.5 space-y-1">
                    <p className="flex items-center gap-1.5 font-semibold text-accent-foreground">
                      <HelpCircle className="h-3.5 w-3.5" />
                      {t.workspace.guidingQuestion}
                    </p>
                    <p className="text-accent-foreground/90">
                      {pickLocalized(item.guidingQuestion, locale)}
                    </p>
                  </div>

                  <div className="rounded-lg border border-dashed border-border p-2.5 space-y-1">
                    <p className="flex items-center gap-1.5 font-semibold text-foreground">
                      <PenLine className="h-3.5 w-3.5 text-primary" />
                      {t.workspace.rewriteTask}
                    </p>
                    <p className="text-muted-foreground">
                      {pickLocalized(item.rewriteTask, locale)}
                    </p>
                  </div>
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
