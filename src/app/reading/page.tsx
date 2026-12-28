"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { READING_QUESTION_TYPES } from "@/data/other-skills";
import { SkillHubView } from "@/components/common/SkillHubView";

export default function ReadingPage() {
  const { t } = useI18n();
  return (
    <SkillHubView
      title={t.dashboard.skills.readingTitle}
      subtitle={t.dashboard.skills.readingDesc}
      basePath="/reading"
      sections={READING_QUESTION_TYPES}
    />
  );
}
