import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import pg from "pg";

const { Pool } = pg;

function loadDatabaseUrl() {
  const envPath = path.join(process.cwd(), ".env.local");
  const env = fs.readFileSync(envPath, "utf8");
  const match = env.match(/^DATABASE_URL=(.+)$/m);
  if (!match) throw new Error("DATABASE_URL not found");
  return match[1].trim().replace(/^["']|["']$/g, "");
}

function classifyListeningBlock(text, html) {
  if (/map|plan|diagram|label\s+the/i.test(text) || /<img\b/i.test(html)) {
    return "map-diagram-labelling";
  }
  if (/drag-item|drop-zone/i.test(html) || /match|from\s+the\s+box|letters?\s+[a-h]\s*[–-]/i.test(text)) {
    return "matching";
  }
  if (/choose\s+(the\s+correct\s+letter|two\s+letters|three\s+letters|the\s+correct\s+answer)/i.test(text)) {
    return "multiple-choice";
  }
  if (/complete\s+the\s+(form|notes|table)/i.test(text)) {
    return "form-note-completion";
  }
  if (/complete\s+the\s+sentences|answer\s+the\s+questions|short.?answer/i.test(text)) {
    return "sentence-short-answer";
  }
  return "form-note-completion";
}

function classifyReadingBlock(text, html) {
  if (/true\s*,?\s*false|yes\s*,?\s*no|not\s+given/i.test(text)) {
    return "true-false-not-given";
  }
  if (/heading|list\s+of\s+headings/i.test(text)) {
    return "matching-headings";
  }
  if (/which\s+paragraph\s+contains|match\s+each|following\s+statements\s+with|correct\s+letter|sentence\s+ending/i.test(text)) {
    return "matching-information";
  }
  if (/choose\s+(the\s+correct\s+letter|two\s+letters|the\s+correct\s+answer)/i.test(text)) {
    return "multiple-choice";
  }
  if (/label\s+the\s+diagram|short.?answer|answer\s+the\s+questions\s+below/i.test(text) || (/<img\b/i.test(html) && !/complete\s+the\s+(summary|notes|table|flow.?chart)/i.test(text))) {
    return "diagram-short-answer";
  }
  if (/complete\s+the\s+(summary|notes|table|flow.?chart|sentences)/i.test(text)) {
    return "summary-completion";
  }
  return "summary-completion";
}

function normalizeKey(k) {
  return k.replace(/^q/i, "").trim().toLowerCase();
}

function extractAnswerSubset(blockEl, fullAnswerKey) {
  const keysInDom = new Set();
  blockEl.querySelectorAll("input, select, textarea").forEach((el) => {
    const k = el.getAttribute("name") || el.getAttribute("id");
    if (k) keysInDom.add(normalizeKey(k));
  });
  blockEl
    .querySelectorAll(".drop-zone, .summary-drop-zone, .heading-drop-zone, .paragraph-drop-zone, .passage-drag-zone")
    .forEach((zone) => {
      const k =
        zone.getAttribute("data-question") ||
        zone.getAttribute("data-question-id") ||
        zone.getAttribute("data-q-start") ||
        zone.getAttribute("data-q") ||
        zone.getAttribute("id");
      if (k) keysInDom.add(normalizeKey(k));
    });

  const subset = {};
  for (const [k, v] of Object.entries(fullAnswerKey || {})) {
    if (keysInDom.has(normalizeKey(k))) {
      subset[k] = v;
    }
  }
  return subset;
}

(async () => {
  const pool = new Pool({ connectionString: loadDatabaseUrl() });

  await pool.query(`
    CREATE TABLE IF NOT EXISTS learning_drills (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      skill TEXT NOT NULL,
      module_slug TEXT NOT NULL,
      title TEXT NOT NULL,
      source_mock_slug TEXT NOT NULL,
      audio_url TEXT,
      passage_html TEXT,
      questions_html TEXT NOT NULL,
      answer_key JSONB NOT NULL DEFAULT '{}'::jsonb,
      question_count INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_learning_drills_skill_module ON learning_drills(skill, module_slug);
  `);

  await pool.query("TRUNCATE TABLE learning_drills");

  const counts = new Map();
  const MAX_PER_SLUG = 15;

  async function insertDrill(skill, moduleSlug, title, sourceMockSlug, audioUrl, passageHtml, questionsHtml, answerKey) {
    const mapKey = `${skill}:${moduleSlug}`;
    const cur = counts.get(mapKey) ?? 0;
    if (cur >= MAX_PER_SLUG) return;
    const qCount = Object.keys(answerKey).length;
    if (qCount === 0) return;

    await pool.query(
      `INSERT INTO learning_drills (skill, module_slug, title, source_mock_slug, audio_url, passage_html, questions_html, answer_key, question_count)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, $9)`,
      [skill, moduleSlug, title, sourceMockSlug, audioUrl, passageHtml, questionsHtml, JSON.stringify(answerKey), qCount]
    );
    counts.set(mapKey, cur + 1);
  }

  // 1. Listening
  const lRows = await pool.query(
    "SELECT slug, title, audio_url, sections, answer_key FROM mock_tests WHERE skill = 'listening' ORDER BY slug"
  );
  for (const row of lRows.rows) {
    for (const sec of row.sections || []) {
      if (!sec.questionsHtml) continue;
      const dom = new JSDOM(`<div>${sec.questionsHtml}</div>`);
      const doc = dom.window.document;

      // Part-level drill (part-1..part-4)
      const partSlug = `part-${sec.partNumber}`;
      const partAnswers = extractAnswerSubset(doc.body, row.answer_key);
      await insertDrill(
        "listening",
        partSlug,
        `${row.title} — Part ${sec.partNumber}`,
        row.slug,
        row.audio_url,
        null,
        sec.questionsHtml,
        partAnswers
      );

      // Question-type blocks
      const blocks = doc.querySelectorAll(".question, .q-group, .question-group");
      for (let i = 0; i < blocks.length; i++) {
        const blk = blocks[i];
        const text = (blk.textContent || "").replace(/\s+/g, " ").trim();
        const typeSlug = classifyListeningBlock(text, blk.outerHTML);
        const subAnswers = extractAnswerSubset(blk, row.answer_key);
        const qHeader = text.match(/Questions?\s+\d+(?:\s*[–-]\s*\d+)?/i)?.[0] || `Part ${sec.partNumber}`;
        await insertDrill(
          "listening",
          typeSlug,
          `${row.title} — ${qHeader}`,
          row.slug,
          row.audio_url,
          null,
          blk.outerHTML,
          subAnswers
        );
      }
    }
  }

  // 2. Reading
  const rRows = await pool.query(
    "SELECT slug, title, sections, answer_key FROM mock_tests WHERE skill = 'reading' ORDER BY slug"
  );
  for (const row of rRows.rows) {
    for (const sec of row.sections || []) {
      if (!sec.questionsHtml || sec.questionsHtml.trim().startsWith("[")) continue;
      const dom = new JSDOM(`<div>${sec.questionsHtml}</div>`);
      const doc = dom.window.document;

      // Passage-level drill (passage-1..passage-3)
      const passSlug = `passage-${sec.partNumber}`;
      const passAnswers = extractAnswerSubset(doc.body, row.answer_key);
      await insertDrill(
        "reading",
        passSlug,
        `${sec.title} (${row.slug})`,
        row.slug,
        null,
        sec.passageHtml || null,
        sec.questionsHtml,
        passAnswers
      );

      // Question-type blocks
      const blocks = doc.querySelectorAll(".q-group, .question-group, .question");
      for (let i = 0; i < blocks.length; i++) {
        const blk = blocks[i];
        const text = (blk.textContent || "").replace(/\s+/g, " ").trim();
        const typeSlug = classifyReadingBlock(text, blk.outerHTML);
        const subAnswers = extractAnswerSubset(blk, row.answer_key);
        const qHeader = text.match(/Questions?\s+\d+(?:\s*[–-]\s*\d+)?/i)?.[0] || `Passage ${sec.partNumber}`;
        await insertDrill(
          "reading",
          typeSlug,
          `${sec.title} — ${qHeader}`,
          row.slug,
          null,
          sec.passageHtml || null,
          blk.outerHTML,
          subAnswers
        );
      }
    }
  }

  const summary = await pool.query(
    "SELECT skill, module_slug, COUNT(*)::int AS cnt FROM learning_drills GROUP BY skill, module_slug ORDER BY skill, module_slug"
  );
  console.log("Extracted learning_drills:", summary.rows);
  await pool.end();
})();

