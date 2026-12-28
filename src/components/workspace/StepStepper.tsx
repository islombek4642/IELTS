"use client";

import React from "react";
import { CheckCircle2, Lock } from "lucide-react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { STEP_ORDER, type LessonStepId } from "@/types/ielts";
import { cn } from "@/lib/utils";

export { STEP_ORDER };

export function StepStepper({
  activeStep,
  onSelectStep,
  unlockedUpToIndex = 0,
}: {
  activeStep: LessonStepId;
  onSelectStep: (step: LessonStepId) => void;
  unlockedUpToIndex?: number;
}) {
  const { t } = useI18n();

  return (
    <div className="w-full overflow-x-auto pb-1">
      <div className="flex min-w-max items-center gap-2">
        {STEP_ORDER.map((stepId, idx) => {
          const isCurrent = activeStep === stepId;
          const isPassed = idx < unlockedUpToIndex;
          const isLocked = idx > unlockedUpToIndex;

          return (
            <button
              key={stepId}
              type="button"
              disabled={isLocked}
              onClick={() => onSelectStep(stepId)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                isLocked
                  ? "cursor-not-allowed opacity-55 border-border bg-secondary/40 text-muted-foreground"
                  : "cursor-pointer",
                isCurrent
                  ? "border-primary bg-primary text-primary-foreground"
                  : isPassed
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                  : !isLocked
                  ? "border-border bg-card text-foreground hover:bg-secondary"
                  : ""
              )}
            >
              {isPassed ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : isLocked ? (
                <Lock className="h-3 w-3 opacity-70" />
              ) : (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary-foreground/20 text-[10px] font-semibold">
                  {idx + 1}
                </span>
              )}
              <span>{t.workspace.steps[stepId]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
