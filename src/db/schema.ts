import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { AiFeedbackCard, LessonStepId, LocalizedText } from "@/types/ielts";

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  fullName: text("full_name").notNull(),
  targetBand: text("target_band").notNull().default("7.5"),
  writingLevel: text("writing_level").notNull().default("beginner"),
  preferredLocale: text("preferred_locale").notNull().default("uz"),
  streakDays: integer("streak_days").notNull().default(0),
  lastPracticeDate: timestamp("last_practice_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    moduleSlug: text("module_slug").notNull(),
    lessonSlug: text("lesson_slug").notNull(),
    currentStep: text("current_step").$type<LessonStepId>().notNull().default("understand"),
    unlockedStepIndex: integer("unlocked_step_index").notNull().default(0),
    status: text("status").notNull().default("in_progress"),
    drafts: jsonb("drafts")
      .$type<Partial<Record<LessonStepId, string>>>()
      .notNull()
      .default({}),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("lesson_progress_user_module_lesson_idx").on(
      table.userId,
      table.moduleSlug,
      table.lessonSlug
    ),
  ]
);

export const writingAttempts = pgTable("writing_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  moduleSlug: text("module_slug").notNull(),
  lessonSlug: text("lesson_slug").notNull(),
  step: text("step").$type<LessonStepId>().notNull(),
  content: text("content").notNull(),
  wordCount: integer("word_count").notNull().default(0),
  passed: boolean("passed").notNull().default(false),
  scores: jsonb("scores").$type<{
    taskResponse: number;
    coherence: number;
    lexical: number;
    grammar: number;
  }>(),
  feedback: jsonb("feedback").$type<AiFeedbackCard[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const grammarMistakes = pgTable(
  "grammar_mistakes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    topicKey: text("topic_key").notNull(),
    topicLabel: jsonb("topic_label").$type<LocalizedText>().notNull(),
    occurrences: integer("occurrences").notNull().default(1),
    lastSeenAt: timestamp("last_seen_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("grammar_mistakes_user_topic_idx").on(
      table.userId,
      table.topicKey
    ),
  ]
);

export const knowledgeChunks = pgTable("knowledge_chunks", {
  id: uuid("id").defaultRandom().primaryKey(),
  skill: text("skill").notNull().default("writing"),
  sourceName: text("source_name").notNull(),
  moduleSlug: text("module_slug").notNull(),
  step: text("step").$type<LessonStepId>().notNull(),
  chunkType: text("chunk_type").notNull(),
  content: text("content").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  embedding: jsonb("embedding").$type<number[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const learningPrompts = pgTable("learning_prompts", {
  id: uuid("id").defaultRandom().primaryKey(),
  skill: text("skill").notNull(),
  taskType: text("task_type").notNull(),
  moduleSlug: text("module_slug").notNull(),
  title: text("title").notNull(),
  promptText: text("prompt_text").notNull(),
  imageUrl: text("image_url"),
  sourceFile: text("source_file").notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const learningDrills = pgTable("learning_drills", {
  id: uuid("id").defaultRandom().primaryKey(),
  skill: text("skill").notNull(),
  moduleSlug: text("module_slug").notNull(),
  title: text("title").notNull(),
  sourceMockSlug: text("source_mock_slug").notNull(),
  audioUrl: text("audio_url"),
  passageHtml: text("passage_html"),
  questionsHtml: text("questions_html").notNull(),
  answerKey: jsonb("answer_key").$type<Record<string, string | string[]>>().notNull().default({}),
  questionCount: integer("question_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export interface MockSectionItem {
  partNumber: number;
  title: string;
  instruction?: string;
  passageHtml?: string;
  questionsHtml?: string;
  promptText?: string;
  imageUrl?: string | null;
}

export const mockTests = pgTable("mock_tests", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  skill: text("skill").notNull(),
  title: text("title").notNull(),
  sourceFile: text("source_file").notNull().unique(),
  durationMinutes: integer("duration_minutes").notNull().default(60),
  audioUrl: text("audio_url"),
  sections: jsonb("sections").$type<MockSectionItem[]>().notNull().default([]),
  answerKey: jsonb("answer_key").$type<Record<string, string | string[]>>().notNull().default({}),
  questionCount: integer("question_count").notNull().default(0),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const mockAttempts = pgTable("mock_attempts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  mockSlug: text("mock_slug").notNull(),
  skill: text("skill").notNull(),
  correctCount: integer("correct_count").notNull().default(0),
  totalCount: integer("total_count").notNull().default(0),
  bandScore: text("band_score").notNull(),
  details: jsonb("details").$type<Record<string, unknown>>().notNull().default({}),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

