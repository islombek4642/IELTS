import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const EXPORT_ROOT = path.join(process.cwd(), "tg_export");
const MAT_ROOT = path.join(process.cwd(), "materiallar");

function sha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, out);
    } else if (
      entry.isFile() &&
      entry.name.toLowerCase().endsWith(".html") &&
      !/^messages\d*\.html$/i.test(entry.name)
    ) {
      out.push(full);
    }
  }
  return out;
}

function classifyHtml(filePath) {
  const name = path.basename(filePath).toLowerCase();
  const html = fs.readFileSync(filePath, "utf8");
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = (titleMatch ? titleMatch[1] : "").toLowerCase();

  if (
    title.includes("writing") ||
    name.includes("writing") ||
    (/id=["']part-1["']/.test(html) && /writing-part|task\s*1/i.test(html))
  ) {
    return "Writing";
  }
  if (
    title.includes("listening") ||
    name.includes("listening") ||
    /global-audio-player|\.mp3/i.test(html)
  ) {
    return "Listening";
  }
  if (
    title.includes("reading") ||
    name.includes("reading") ||
    /passage-1|passage-text-1|reading-passage/i.test(html)
  ) {
    return "Reading";
  }
  return null;
}

function nextIndexFor(folder) {
  const dir = path.join(MAT_ROOT, folder);
  let maxNum = 0;
  for (const f of fs.readdirSync(dir)) {
    const m = f.match(/^(\d+)-/);
    if (m) maxNum = Math.max(maxNum, Number(m[1]));
  }
  return maxNum + 1;
}

const existingHashes = new Set();
for (const folder of ["Listening", "Reading", "Writing"]) {
  const dir = path.join(MAT_ROOT, folder);
  for (const f of fs.readdirSync(dir)) {
    if (f.endsWith(".html")) {
      existingHashes.add(sha256(path.join(dir, f)));
    }
  }
}

const exportedFiles = walkHtml(EXPORT_ROOT);
const stats = {
  scanned: exportedFiles.length,
  duplicates: 0,
  unclassified: 0,
  added: { Listening: 0, Reading: 0, Writing: 0 },
};

const counters = {
  Listening: nextIndexFor("Listening"),
  Reading: nextIndexFor("Reading"),
  Writing: nextIndexFor("Writing"),
};

for (const fp of exportedFiles) {
  const h = sha256(fp);
  if (existingHashes.has(h)) {
    stats.duplicates++;
    continue;
  }
  const folder = classifyHtml(fp);
  if (!folder) {
    stats.unclassified++;
    continue;
  }
  existingHashes.add(h);
  const idx = String(counters[folder]++).padStart(2, "0");
  const destName = `${idx}-${folder.toLowerCase()}.html`;
  fs.copyFileSync(fp, path.join(MAT_ROOT, folder, destName));
  stats.added[folder]++;
}

console.log("Sync complete:", stats);

