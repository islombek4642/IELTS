"use client";

import React from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { SPEAKING_SECTIONS } from "@/data/other-skills";
import { SkillHubView } from "@/components/common/SkillHubView";

export default function SpeakingPage() {
  const { t } = useI18n();
  return (
    <SkillHubView
      title={t.dashboard.skills.speakingTitle}
      subtitle={t.dashboard.skills.speakingDesc}
      basePath="/speaking"
      sections={SPEAKING_SECTIONS}
    />
  );
}
