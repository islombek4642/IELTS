import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { JSDOM } from "jsdom";
import pg from "pg";

const { Pool } = pg;

function loadDatabaseUrl() {
  const envPath = path.join(process.cwd(), ".env.local");
  const env = fs.readFileSync(envPath, "utf8");
  const match = env.match(/^DATABASE_URL=(.+)$/m);
  if (!match) {
    throw new Error("DATABASE_URL not found in .env.local");
  }
  return match[1].trim().replace(/^["']|["']$/g, "");
}

function extractBalancedObject(source, startBraceIdx) {
  let depth = 0;
  let inStr = null;
  let inLineComment = false;
  let inBlockComment = false;
  let escaped = false;
  for (let i = startBraceIdx; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];
    if (inLineComment) {
      if (ch === "\n") inLineComment = false;
      continue;
    }
    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i++;
      }
      continue;
    }
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\" && inStr) {
      escaped = true;
      continue;
    }
    if (inStr) {
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === "/" && next === "/") {
      inLineComment = true;
      i++;
      continue;
    }
    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i++;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
      continue;
    }
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return source.slice(startBraceIdx, i + 1);
      }
    }
  }
  return null;
}

function sanitizeDom(el) {
  if (!el) return "";
  el.querySelectorAll(".t-qmark, .t-note").forEach((n) => n.remove());
  el.querySelectorAll("*").forEach((node) => {
    for (const attr of [...node.attributes]) {
      if (/^on/i.test(attr.name)) {
        node.removeAttribute(attr.name);
      }
    }
  });
  return el.innerHTML.trim();
}

function countIeltsMarks(answerKey) {
  let total = 0;
  for (const k of Object.keys(answerKey || {})) {
    const m = k.match(/(\d+)[_-](\d+)/);
    if (m) {
      total += Math.max(1, Number(m[2]) - Number(m[1]) + 1);
    } else {
      total += 1;
    }
  }
  return total;
}

function extractJsObjectVar(html, varNames) {
  for (const name of varNames) {
    const re = new RegExp(`(?:const|let|var)\\s+${name}\\s*=\\s*\\{`, "m");
    const m = re.exec(html);
    if (!m) continue;
    const braceIdx = m.index + m[0].length - 1;
    const objLiteral = extractBalancedObject(html, braceIdx);
    if (!objLiteral) continue;
    try {
      const val = vm.runInNewContext(`(${objLiteral})`);
      if (val && typeof val === "object" && Object.keys(val).length > 0) {
        return val;
      }
    } catch {
      // ignore non-literal objects
    }
  }
  return null;
}

function cleanText(str) {
  return (str || "").replace(/\s+/g, " ").trim();
}

function inferTask2ModuleSlug(prompt) {
  if (/agree\s+or\s+disagree/i.test(prompt)) return "agree-disagree";
  if (/discuss\s+both\s+(views|sides)/i.test(prompt)) return "discuss-both-views";
  if (/advantages\s+and\s+disadvantages|outweigh\s+the\s+disadvantages/i.test(prompt))
    return "advantages-disadvantages";
  if (/causes\s+and\s+effects/i.test(prompt)) return "causes-effects";
  if (/causes[\s\S]{0,40}solutions|why[\s\S]{0,40}solve/i.test(prompt))
    return "causes-solutions";
  if (/problems[\s\S]{0,40}solutions|measures\s+can\s+be\s+taken/i.test(prompt))
    return "problems-solutions";
  if (/positive\s+or\s+negative/i.test(prompt))
    return "positive-negative-development";
  return "two-part-questions";
}

function inferTask1ModuleSlug(prompt) {
  if (/\bmap\b|\bmaps\b|\bplan\b|\blayout\b/i.test(prompt)) return "map";
  if (/\bprocess\b|\bdiagram\b|\bcycle\b|\bstages\s+in\s+the\s+production/i.test(prompt))
    return "process-diagram";
  if (/\bpie\s+charts?\b/i.test(prompt)) return "pie-chart";
  if (/\bbar\s+charts?\b|\bbar\s+graphs?\b/i.test(prompt)) return "bar-chart";
  if (/\btable\b/i.test(prompt)) return "table";
  if (/\bline\s+graphs?\b|\bthe\s+graphs?\s+below\b|\bfrom\s+\d{4}\s+to\s+\d{4}\b/i.test(prompt))
    return "line-graph";
  return "mixed-charts";
}

async function importListening(pool) {
  const dir = path.join(process.cwd(), "materiallar", "Listening");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html")).sort();
  let count = 0;

  for (const file of files) {
    const html = fs.readFileSync(path.join(dir, file), "utf8");
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const audioMatch = html.match(/https?:\/\/[^"'\s<>]+\.(?:mp3|wav|ogg|m4a)/i);
    const audioUrl = audioMatch ? audioMatch[0] : null;
    let answerKey = extractJsObjectVar(html, ["correctAnswers", "answers", "answerKey"]) ?? {};
    if (Object.keys(answerKey).length === 0) {
      const akNode = doc.querySelector("#answer-key");
      if (akNode?.textContent) {
        try {
          answerKey = vm.runInNewContext(`({${akNode.textContent}})`);
        } catch {}
      }
    }

    const sections = [];
    for (let p = 1; p <= 4; p++) {
      const partEl = doc.querySelector(`#part-${p}`);
      if (!partEl) continue;
      const header = cleanText(partEl.querySelector(".part-header")?.textContent) || `Part ${p}`;
      const qTarget = partEl.querySelector(".questions-container") ?? partEl;
      const qHtml = sanitizeDom(qTarget);
      sections.push({
        partNumber: p,
        title: `Part ${p}`,
        instruction: header,
        questionsHtml: qHtml,
      });
    }

    const base = path.basename(file, ".html");
    const slug = `listening-${base.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
    const title = `IELTS Listening ${base}`;
    const questionCount = countIeltsMarks(answerKey) || 40;

    await pool.query(
      `INSERT INTO mock_tests (slug, skill, title, source_file, duration_minutes, audio_url, sections, answer_key, question_count, metadata)
       VALUES ($1, 'listening', $2, $3, 32, $4, $5::jsonb, $6::jsonb, $7, $8::jsonb)
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title,
         audio_url = EXCLUDED.audio_url,
         sections = EXCLUDED.sections,
         answer_key = EXCLUDED.answer_key,
         question_count = EXCLUDED.question_count,
         metadata = EXCLUDED.metadata`,
      [
        slug,
        title,
        `Listening/${file}`,
        audioUrl,
        JSON.stringify(sections),
        JSON.stringify(answerKey),
        questionCount,
        JSON.stringify({ partsCount: sections.length }),
      ]
    );
    count++;
  }
  return count;
}

async function importReading(pool) {
  const dir = path.join(process.cwd(), "materiallar", "Reading");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html")).sort();
  let count = 0;

  for (const file of files) {
    if (file.toLowerCase().includes("authentic mock reading 15")) continue;
    const html = fs.readFileSync(path.join(dir, file), "utf8");
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    let answerKey = extractJsObjectVar(html, ["correctAnswers", "answers", "answerKey"]) ?? {};
    const sections = [];

    // Variant A: #passage-text-1..3 (50 Full Reading files)
    const pText1 = doc.querySelector("#passage-text-1");
    if (pText1) {
      const qContainers = [...doc.querySelectorAll(".questions-container")];
      for (let p = 1; p <= 3; p++) {
        const pEl = doc.querySelector(`#passage-text-${p}`);
        if (!pEl) continue;
        const pTitle =
          cleanText(pEl.querySelector("h1, h2, h3, .passage-title")?.textContent) ||
          `Passage ${p}`;
        const qHtml = sanitizeDom(qContainers[p - 1]);
        sections.push({
          partNumber: p,
          title: pTitle,
          passageHtml: sanitizeDom(pEl),
          questionsHtml: qHtml,
        });
      }
    } else if (doc.querySelector("#passage-1")) {
      // Variant B: #passage-1..3 (CDI Reading Practice)
      for (let p = 1; p <= 3; p++) {
        const pEl = doc.querySelector(`#passage-${p}`);
        if (!pEl) continue;
        const pTitle =
          cleanText(pEl.querySelector(".passage-title")?.textContent) || `Passage ${p}`;
        const qEl = doc.querySelector(`#questions-${p}`) ?? doc.querySelector(".questions-panel");
        sections.push({
          partNumber: p,
          title: pTitle,
          passageHtml: sanitizeDom(pEl),
          questionsHtml: sanitizeDom(qEl),
        });
      }
    }

    const base = path.basename(file, ".html");
    const slug = `reading-${base.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`.replace(/-+$/, "");
    const pageTitle = cleanText(doc.querySelector("title")?.textContent) || `IELTS Reading ${base}`;
    const questionCount = countIeltsMarks(answerKey) || 40;

    await pool.query(
      `INSERT INTO mock_tests (slug, skill, title, source_file, duration_minutes, audio_url, sections, answer_key, question_count, metadata)
       VALUES ($1, 'reading', $2, $3, 60, NULL, $4::jsonb, $5::jsonb, $6, $7::jsonb)
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title,
         sections = EXCLUDED.sections,
         answer_key = EXCLUDED.answer_key,
         question_count = EXCLUDED.question_count,
         metadata = EXCLUDED.metadata`,
      [
        slug,
        `${base} — ${pageTitle}`.slice(0, 140),
        `Reading/${file}`,
        JSON.stringify(sections),
        JSON.stringify(answerKey),
        questionCount,
        JSON.stringify({ passagesCount: sections.length }),
      ]
    );
    count++;
  }
  return count;
}

async function importWriting(pool) {
  const dir = path.join(process.cwd(), "materiallar", "Writing");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".html")).sort();
  let mockCount = 0;
  let promptCount = 0;
  const seenTask1 = new Set();
  const seenTask2 = new Set();

  await pool.query("DELETE FROM learning_prompts WHERE skill = 'writing' AND source_file LIKE 'Writing/%'");

  for (const file of files) {
    const html = fs.readFileSync(path.join(dir, file), "utf8");
    const dom = new JSDOM(html);
    const doc = dom.window.document;

    const part1El = doc.querySelector("#part-1");
    const part2El = doc.querySelector("#part-2");

    const imgEl = part1El?.querySelector("img");
    const imageUrl = imgEl ? imgEl.getAttribute("src") : null;

    const getPromptText = (el) => {
      if (!el) return "";
      const clone = el.cloneNode(true);
      clone.querySelectorAll("textarea, button, .part-title, .part-subtitle, script, style").forEach((n) => n.remove());
      return cleanText(clone.textContent);
    };

    const task1Prompt = getPromptText(part1El);
    const task2Prompt = getPromptText(part2El);
    const base = path.basename(file, ".html");
    const slug = `writing-${base.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;

    const sections = [
      {
        partNumber: 1,
        title: "Writing Task 1",
        instruction: "You should spend about 20 minutes on this task. Write at least 150 words.",
        promptText: task1Prompt,
        imageUrl,
      },
      {
        partNumber: 2,
        title: "Writing Task 2",
        instruction: "You should spend about 40 minutes on this task. Write at least 250 words.",
        promptText: task2Prompt,
      },
    ];

    await pool.query(
      `INSERT INTO mock_tests (slug, skill, title, source_file, duration_minutes, audio_url, sections, answer_key, question_count, metadata)
       VALUES ($1, 'writing', $2, $3, 60, NULL, $4::jsonb, '{}'::jsonb, 2, $5::jsonb)
       ON CONFLICT (slug) DO UPDATE SET
         title = EXCLUDED.title,
         sections = EXCLUDED.sections,
         metadata = EXCLUDED.metadata`,
      [
        slug,
        `IELTS Writing ${base}`,
        `Writing/${file}`,
        JSON.stringify(sections),
        JSON.stringify({ hasChartImage: Boolean(imageUrl) }),
      ]
    );
    mockCount++;

    if (task1Prompt && !seenTask1.has(task1Prompt.toLowerCase())) {
      seenTask1.add(task1Prompt.toLowerCase());
      await pool.query(
        `INSERT INTO learning_prompts (skill, task_type, module_slug, title, prompt_text, image_url, source_file, metadata)
         VALUES ('writing', 'task-1', $1, $2, $3, $4, $5, $6::jsonb)`,
        [
          inferTask1ModuleSlug(task1Prompt),
          `Task 1 (${base})`,
          task1Prompt,
          imageUrl,
          `Writing/${file}`,
          JSON.stringify({ origin: "html-import" }),
        ]
      );
      promptCount++;
    }

    if (task2Prompt && !seenTask2.has(task2Prompt.toLowerCase())) {
      seenTask2.add(task2Prompt.toLowerCase());
      await pool.query(
        `INSERT INTO learning_prompts (skill, task_type, module_slug, title, prompt_text, image_url, source_file, metadata)
         VALUES ('writing', 'task-2', $1, $2, $3, NULL, $4, $5::jsonb)`,
        [
          inferTask2ModuleSlug(task2Prompt),
          `Task 2 (${base})`,
          task2Prompt,
          `Writing/${file}`,
          JSON.stringify({ origin: "html-import" }),
        ]
      );
      promptCount++;
    }
  }

  return { mockCount, promptCount };
}

(async () => {
  const pool = new Pool({ connectionString: loadDatabaseUrl() });
  try {
    const l = await importListening(pool);
    const r = await importReading(pool);
    const w = await importWriting(pool);
    console.log("Import complete:", { listeningMock: l, readingMock: r, writing: w });
  } finally {
    await pool.end();
  }
})();

