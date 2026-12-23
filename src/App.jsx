import React, { useState, useEffect } from "react";
import Markdown from "react-markdown";
import math from "remark-math";
import gfm from "remark-gfm";
import katex from "rehype-katex";
import papers from "./data/papers.json";
import cards from "./data/cards.json";
const notes = import.meta.glob("./content/papers/*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});
const note = (p) => notes["./content/papers/" + p.id + ".md"];
const nav = {
  overview: "研究总览",
  papers: "论文知识库",
  models: "数学模型库",
  innovation: "创新方法库",
  map: "技术路线图",
  progress: "学习进度",
  writing: "论文写作的语言技巧",
};
const state = { done: "已讨论", pending: "待学习", reading: "学习中" };
const types = { models: "M", innovation: "I", writing: "W" };
const link = (p) => "#/papers/" + p.id;
function Text({ children }) {
  return (
    <div className="markdown">
      <Markdown remarkPlugins={[gfm, math]} rehypePlugins={[katex]}>
        {children}
      </Markdown>
    </div>
  );
}
function Badge({ s }) {
  return <span className={"status " + s}>{state[s]}</span>;
}
function Library({ area }) {
  const [q, query] = useState(""),
    [a, filter] = useState(area || "");
  const results = papers.filter(
    (p) =>
      (!a || a === p.area) &&
      (JSON.stringify(p) + note(p))
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
  );
  return (
    <>
      <div className="toolbar">
        <input
          aria-label="搜索"
          placeholder="搜索论文、术语、公式或笔记"
          value={q}
          onChange={(e) => query(e.target.value)}
        />
        <select
          aria-label="研究方向"
          value={a}
          onChange={(e) => filter(e.target.value)}
        >
          <option value="">全部方向</option>
          {[...new Set(papers.map((p) => p.area))].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </div>
      {!results.length && (
        <p role="status">没有匹配结果，请调整关键词或方向。</p>
      )}
      {results.map((p) => (
        <a className="panel paper-card" href={link(p)} key={p.id}>
          <div className="split">
            <b className="eyebrow">
              {p.id} · {p.area}
            </b>
            <Badge s={p.status} />
          </div>
          <h2>{p.title}</h2>
          <p className="muted">{p.by}</p>
          {p.question}
          <div className="tags">
            {p.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </a>
      ))}
    </>
  );
}
function Body({ page, id }) {
  const p = papers.find((x) => x.id === id),
    current = papers.find((x) => x.status === "reading") || papers[0];
  if (page === "papers" && p)
    return (
      <>
        <div className="panel resume">
          <div className="split">
            <a href="#/papers">← 论文目录</a>
            <a href={p.url}>阅读原文 ↗</a>
          </div>
          <p>{p.title}</p>
          <small>{p.by}</small>
          <p className="checkpoint">{p.checkpoint}</p>
          <div className="tags">
            {cards
              .filter((c) => c[1] === id)
              .map(([k, , t]) => (
                <a
                  key={k}
                  href={
                    "#/" +
                    Object.keys(types).find((x) => types[x] === k[0]) +
                    "/" +
                    k
                  }
                >
                  {k} {t}
                </a>
              ))}
          </div>
        </div>
        <article className="panel">
          <Text>{note(p)}</Text>
        </article>
      </>
    );
  if (page === "papers")
    return <Library area={papers.find((x) => x.id + "-area" === id)?.area} />;
  if (types[page])
    return (
      <>
        {id && (
          <p>
            <a href={"#/" + page}>← 查看全部</a>
          </p>
        )}
        <div className="knowledge-grid">
          {cards
            .filter((c) => c[0][0] === types[page] && (!id || id === c[0]))
            .map(([k, ref, title, src, body]) => (
              <article className="panel" key={k}>
                <small className="eyebrow">
                  {k} · {src}
                </small>
                <h2>
                  <a href={"#/" + page + "/" + k}>{title}</a>
                </h2>
                <Text>{body}</Text>
                <a href={"#/papers/" + ref}>关联论文 · {ref} →</a>
              </article>
            ))}
        </div>
      </>
    );
  if (page === "progress")
    return papers.map((x) => (
      <section className="panel" key={x.id}>
        <h2>
          <a href={link(x)}>
            {x.id} · {x.name}
          </a>
        </h2>
        <div className="checkpoint">{x.checkpoint}</div>
        <ul className="milestones">
          {x.steps.map(([t, s]) => (
            <li key={t}>
              {t}
              <Badge s={s} />
            </li>
          ))}
        </ul>
      </section>
    ));
  if (page === "map")
    return (
      <>
        <section className="panel">
          <h2>空间信息怎样进入行动决策？</h2>
          <div className="knowledge-grid">
            {papers.map((x, i) => (
              <div className="aspect-tile" key={x.id}>
                <a href={link(x)}>{x.name} ↗</a>
                {(i
                  ? ["FOA 与图像", "空间编码与语义音频", "声源定位与导航"]
                  : [
                      "位姿、深度与图像",
                      "三维实例与场景图",
                      "目标核验与技能调度",
                    ]
                ).map((s, j) => (
                  <p key={s}>
                    {j + 1}　{s}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>
        <section className="panel resume">
          <b>跨论文研究设想 · 待验证</b>
          <p>
            把带置信度和时间戳的声源方向关联到历史视角，优先检索可能看见目标的图像。比较视觉基线与加入声音后的检索召回率、导航成功率和延迟。另设静音与干扰声条件，检验错误声源是否误导检索。
          </p>
        </section>
      </>
    );
  return (
    <>
      <div className="stats">
        {[
          ["论文", papers.length],
          ["学习中", papers.filter((p) => p.status === "reading").length],
          ["数学模型", cards.filter((c) => c[0][0] === "M").length],
          ["创新方法", cards.filter((c) => c[0][0] === "I").length],
        ].map(([t, n]) => (
          <div key={t} className="panel stat">
            <span>{t}</span>
            <strong>{n}</strong>
          </div>
        ))}
      </div>
      <section className="panel resume">
        <span className="eyebrow">继续精读　/　{current.id}</span>
        <h2>{current.name}</h2>
        <p>{current.checkpoint}</p>
        <a href={link(current)}>打开学习笔记 →</a>
      </section>
      <h2>研究方向</h2>
      <div className="aspect-grid">
        {papers.map((x) => (
          <a className="panel aspect-link" key={x.id} href={link(x) + "-area"}>
            <b>{x.area}</b>
            <p>{x.question}</p>
            <div className="aspect-cta">
              {x.id} · {x.name}
              <span>→</span>
            </div>
          </a>
        ))}
      </div>
      <a href="#/map">比较两篇论文的技术路线 →</a>
    </>
  );
}
export default function App() {
  const [hash, set] = useState(location.hash);
  useEffect(() => {
    function change() {
      set(location.hash);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const [, r, id] = hash.split("/"),
    page = Object.hasOwn(nav, r) ? r : "overview";
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">R</div>
          <div>
            <b>Research Atlas</b>
            <small>具身智能论文库</small>
          </div>
        </div>
        <nav>
          {Object.entries(nav).map(([k, t], i) => (
            <a key={k} className={page === k ? "active" : ""} href={"#/" + k}>
              <span>0{i + 1}</span>
              {t}
            </a>
          ))}
        </nav>
        <div className="side-footer">EMBODIED AI　/　2026</div>
      </aside>
      <main>
        <header>
          <div className="eyebrow">RESEARCH ATLAS　/　{page.toUpperCase()}</div>
          <h1>{nav[page]}</h1>
        </header>
        <Body key={hash} page={page} id={id} />
        <footer>Research Atlas · 具身智能 · 阶段性学习记录</footer>
      </main>
    </div>
  );
}
