"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { LISTENING_QUESTION_TYPES } from "@/data/other-skills";
import { SkillHubView } from "@/components/common/SkillHubView";

export default function ListeningPage() {
  const { t } = useI18n();
  return (
    <SkillHubView
      title={t.dashboard.skills.listeningTitle}
      subtitle={t.dashboard.skills.listeningDesc}
      basePath="/listening"
      sections={LISTENING_QUESTION_TYPES}
    />
  );
}
