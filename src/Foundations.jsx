import React, { useState } from "react";
import items from "./data/foundations.json";
import papers from "./data/papers.json";
import { ordered } from "./foundations.js";
const all = ordered(items);
const url = (id) => "#/foundations" + (id ? "/" + id : "");
export function FoundationLink({ paper }) {
  const count = all.filter((x) => !paper || x.papers[paper]).length;
  if (!count) return null;
  return (
    <a className="foundation-entry" href={url(paper)}>
      前置知识库 · {count} 个知识点 <span>查看学习顺序 →</span>
    </a>
  );
}
function Path({ nodes }) {
  return (
    <ol className="foundation-path">
      {nodes.map((x) => (
        <li key={x.id}>
          <a href={url(x.id)}>{x.title}</a>
        </li>
      ))}
    </ol>
  );
}
export default function Foundations({ id, Text }) {
  const item = all.find((x) => x.id === id);
  const paper = papers.find((x) => x.id === id);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("");
  const [topic, setTopic] = useState("");
  if (item) {
    const before = ordered(items, [id]).slice(0, -1),
      next = all.filter((x) => x.requires.includes(id));
    return (
      <>
        <p>
          <a href={url()}>← 全部知识点</a>
        </p>
        <article className="panel">
          <span className="eyebrow">
            {id}　/　{item.topic}　/　{item.kind}
          </span>
          <h2>{item.title}</h2>
          <p className="checkpoint">{item.question}</p>
          {before.length > 0 && (
            <>
              <h3>先学这些</h3>
              <Path nodes={before} />
            </>
          )}
          <Text>{item.body}</Text>
          <h3>教学示例</h3>
          <Text>{item.example}</Text>
          <p className="muted small">
            本条为辅助理解的补充材料。章节标记指向应用场景，示例和推导由教学整理。
          </p>
          {next.length > 0 && (
            <>
              <h3>学完可以继续</h3>
              <div className="tags">
                {next.map((x) => (
                  <a key={x.id} href={url(x.id)}>
                    {x.title}
                  </a>
                ))}
              </div>
            </>
          )}
        </article>
        <section className="panel">
          <h2>关联论文</h2>
          {papers
            .filter((p) => item.papers[p.id])
            .map((p) => (
              <div key={p.id} className="map-node">
                <a href={"#/papers/" + p.id}>
                  {p.id} · {p.name} {item.papers[p.id]} ↗
                </a>
                <a href={url(p.id)}>本篇知识清单 →</a>
              </div>
            ))}
        </section>
      </>
    );
  }
  const list = all.filter(
    (x) =>
      (!paper || x.papers[id]) &&
      (!kind || x.kind === kind) &&
      (!topic || x.topic === topic) &&
      JSON.stringify(x).toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <section className="panel resume">
        <h2>{paper ? paper.name + " 的前置知识" : "按需补基础，再回到论文"}</h2>
        <p>
          这里收录原文略过的基础推导和课外例子。列表按依赖排序，打开任一条目可查看完整的先修顺序。工程拓展可选读。
        </p>
        <div className="tags">
          <a aria-current={!paper ? "page" : undefined} href={url()}>
            全部论文
          </a>
          {papers.map((p) => (
            <a
              aria-current={p === paper ? "page" : undefined}
              key={p.id}
              href={url(p.id)}
            >
              {p.id} · {p.name}
            </a>
          ))}
        </div>
        {paper && <a href={"#/papers/" + id}>返回论文笔记 →</a>}
      </section>
      <div className="toolbar">
        <input
          aria-label="搜索前置知识"
          placeholder="搜索术语、疑问或例子"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="主题"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        >
          <option value="">全部主题</option>
          {[
            ...new Set(
              all.filter((x) => !paper || x.papers[id]).map((x) => x.topic),
            ),
          ].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          aria-label="知识类型"
          value={kind}
          onChange={(e) => setKind(e.target.value)}
        >
          <option value="">全部类型</option>
          <option>基础知识</option>
          <option>工程拓展</option>
        </select>
      </div>
      <div className="split">
        <span role="status" className="muted small">
          {list.length
            ? list.length + " 个知识点 · 先修内容排在前面"
            : "没有匹配的知识点，请调整筛选条件。"}
        </span>
        {(topic || query || kind) && (
          <button
            className="clear-filter"
            onClick={() => {
              setTopic("");
              setQuery("");
              setKind("");
            }}
          >
            清空筛选
          </button>
        )}
      </div>
      <div className="knowledge-grid">
        {list.map((x) => (
          <a className="panel aspect-link" href={url(x.id)} key={x.id}>
            <div className="split">
              <span className="eyebrow">
                {x.id} · {x.topic}
              </span>
              <span
                className={
                  "status " + (x.kind === "基础知识" ? "done" : "reading")
                }
              >
                {x.kind}
              </span>
            </div>
            <h2>{x.title}</h2>
            <p>{x.question}</p>
            <small className="muted">
              {x.requires.length
                ? "先学 · " +
                  x.requires
                    .map((k) => all.find((y) => y.id === k).title)
                    .join("、")
                : "可直接开始"}
            </small>
            <div className="aspect-cta">
              {Object.entries(x.papers)
                .map(([p, s]) => p + " " + s)
                .join("　")}
              <span>→</span>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
