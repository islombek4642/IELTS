"use client";

import React from "react";
import { useParams } from "next/navigation";
import { MockExamRunner } from "@/components/mock/MockExamRunner";

export default function MockExamPage() {
  const params = useParams<{ skill: string; slug: string }>();
  const skill = params?.skill ?? "listening";
  const slug = params?.slug ?? "";

  return <MockExamRunner skill={skill} slug={slug} />;
}
