import Foundations, { FoundationLink } from "./Foundations.jsx";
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
import site from "./data/site.json";
const nav = Object.fromEntries(
  site.navigation.map(({ id, label }) => [id, label]),
);
const { states: state, cardTypes: types } = site;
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
  if (page === "foundations") return <Foundations id={id} Text={Text} />;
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
          <FoundationLink paper={p.id} />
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
          <h2>{site.map.title}</h2>
          <div className="knowledge-grid">
            {papers.map((x) => (
              <div className="aspect-tile" key={x.id}>
                <a href={link(x)}>{x.name} ↗</a>
                {x.route.map((s, j) => (
                  <p key={s}>
                    {j + 1}　{s}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </section>
        <section className="panel resume">
          <b>{site.map.label}</b>
          <p>{site.map.description}</p>
        </section>
      </>
    );
  const blocks = {
    foundations: (
      <section className="panel">
        <FoundationLink />
      </section>
    ),
    stats: (
      <div className="stats">
        {Object.entries(site.overview.metrics).map(([key, label]) => {
          const n =
            key === "papers"
              ? papers.length
              : key === "reading"
                ? papers.filter((p) => p.status === "reading").length
                : cards.filter((c) => c[0][0] === key).length;
          return (
            <div key={key} className="panel stat">
              <span>{label}</span>
              <strong>{n}</strong>
            </div>
          );
        })}
      </div>
    ),
    resume: current && (
      <section className="panel resume">
        <span className="eyebrow">继续精读　/　{current.id}</span>
        <h2>{current.name}</h2>
        <p>{current.checkpoint}</p>
        <a href={link(current)}>打开学习笔记 →</a>
      </section>
    ),
    areas: (
      <>
        <h2>{site.overview.areasTitle}</h2>
        <div className="aspect-grid">
          {papers.map((x) => (
            <a
              className="panel aspect-link"
              key={x.id}
              href={link(x) + "-area"}
            >
              <b>{x.area}</b>
              <p>{x.question}</p>
              <div className="aspect-cta">
                {x.id} · {x.name}
                <span>→</span>
              </div>
            </a>
          ))}
        </div>
      </>
    ),
    compare: <a href="#/map">{site.overview.compareLabel}</a>,
  };
  return site.overview.blocks.map((k) => (
    <React.Fragment key={k}>{blocks[k]}</React.Fragment>
  ));
}
export default function App() {
  const [hash, set] = useState(location.hash);
  useEffect(() => {
    document.title = site.brand + " · " + site.subtitle;
    function change() {
      set(location.hash);
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const [, r, id] = hash.split("/"),
    page = Object.hasOwn(nav, r) ? r : site.home;
  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">{site.logo}</div>
          <div>
            <b>{site.brand}</b>
            <small>{site.subtitle}</small>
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
        <div className="side-footer">{site.sideFooter}</div>
      </aside>
      <main>
        <header>
          <div className="eyebrow">
            {site.brand.toUpperCase()}　/　{page.toUpperCase()}
          </div>
          <h1>{nav[page]}</h1>
        </header>
        <Body key={hash} page={page} id={id} />
        <footer>{site.footer}</footer>
      </main>
    </div>
  );
}
