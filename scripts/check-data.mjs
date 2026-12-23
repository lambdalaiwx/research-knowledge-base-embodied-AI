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
const site = JSON.parse(read("src/data/site.json"));
const pages = site.navigation.map((n) => n.id);
assert.deepEqual([...pages].sort(), [
  "foundations",
  "innovation",
  "map",
  "models",
  "overview",
  "papers",
  "progress",
  "writing",
]);
assert(
  pages.includes(site.home) && site.navigation.every((n) => n.label.trim()),
);
assert.deepEqual(Object.keys(site.states).sort(), [...status].sort());
assert.deepEqual(Object.keys(site.cardTypes).sort(), [
  "innovation",
  "models",
  "writing",
]);
assert.deepEqual(Object.values(site.cardTypes).sort(), ["I", "M", "W"]);
const blocks = site.overview.blocks;
assert(
  blocks.length &&
    new Set(blocks).size === blocks.length &&
    blocks.every((x) =>
      ["stats", "resume", "areas", "compare", "foundations"].includes(x),
    ),
);
assert(
  Object.keys(site.overview.metrics).every((x) =>
    ["papers", "reading", "I", "M", "W"].includes(x),
  ),
);
assert(
  papers.every(
    (p) =>
      Array.isArray(p.route) &&
      p.route.length &&
      p.route.every((x) => x.trim()),
  ),
);
console.log("Site layout and paper routes checked");
import { ordered } from "../src/foundations.js";
const foundations = JSON.parse(read("src/data/foundations.json"));
for (const k of foundations) {
  register(k.id, /^K\d{3}$/);
  assert(k.title && k.question && k.body && k.example && k.topic);
  assert(["基础知识", "工程拓展"].includes(k.kind));
  assert(
    Object.keys(k.papers).length &&
      Object.entries(k.papers).every(
        ([key, section]) =>
          papers.some((p) => p.id === key) && section.startsWith("§"),
      ),
  );
  assert(
    Array.isArray(k.requires) && new Set(k.requires).size === k.requires.length,
  );
  formulas(k.body);
  formulas(k.example);
}
assert.equal(ordered(foundations).length, foundations.length);
assert.throws(
  () =>
    ordered([
      { id: "a", requires: ["b"] },
      { id: "b", requires: ["a"] },
    ]),
  /循环依赖/,
);
assert.throws(() => ordered([{ id: "a", requires: ["b"] }]), /前置知识缺失/);
console.log(foundations.length + " prerequisite notes checked");
