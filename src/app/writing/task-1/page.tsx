"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { WRITING_TASK1_SECTIONS } from "@/data/other-skills";
import { SkillHubView } from "@/components/common/SkillHubView";

export default function WritingTask1Page() {
  const { t } = useI18n();
  return (
    <SkillHubView
      title={t.writing.task1Title}
      subtitle={t.writing.task1Desc}
      basePath="/writing/task-1"
      sections={WRITING_TASK1_SECTIONS}
      breadcrumbs={[
        { label: t.nav.dashboard, href: "/dashboard" },
        { label: t.nav.writing, href: "/writing" },
        { label: t.writing.task1Title },
      ]}
    />
  );
}
