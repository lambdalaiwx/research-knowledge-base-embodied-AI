import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import katex from "katex";
const read = (p) => readFileSync(p, "utf8");
const papers = JSON.parse(read("src/data/papers.json"));
const cards = JSON.parse(read("src/data/cards.json"));
const ids = new Set();
function register(id, pattern) {
  assert.match(id, pattern);
  assert(!ids.has(id), id + " duplicated");
  ids.add(id);
}
function formulas(text) {
  for (const [, eq] of text.matchAll(/\$([^$\n]+)\$/g))
    katex.renderToString(eq, { throwOnError: true });
}
const status = ["done", "reading", "pending"];
for (const p of papers) {
  register(p.id, /^P\d{3}$/);
  assert(
    p.checkpoint &&
      p.area &&
      p.question &&
      p.tags.length &&
      p.title &&
      p.url.startsWith("https://"),
  );
  assert(
    status.includes(p.status) &&
      p.steps.length &&
      p.steps.every(([t, s]) => t && status.includes(s)),
  );
  const note = read("src/content/papers/" + p.id + ".md");
  for (const t of [
    p.id,
    p.name,
    p.url,
    "论文主线",
    "基础补充",
    "工程拓展",
    "教学",
    "```python",
  ])
    assert(note.includes(t), p.id + " " + t);
  assert(!/chatgpt\.com|libfile_|sandbox:/.test(note));
  formulas(note);
}
for (const [id, ref, title, source, body] of cards) {
  register(id, /^[MIW]\d{3}$/);
  assert(papers.some((p) => p.id === ref) && title && source && body);
  formulas(body);
}
console.log(papers.length + " papers, " + cards.length + " cards checked");
