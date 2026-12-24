# research-knowledge-base-embodied-AI

Research Atlas · 具身智能论文库。按论文编号保存精读笔记、基础推导、教学代码、少量工程拓展和下一次阅读位置。页面沿用雷达版 Research Atlas 的侧栏、卡片和原有栏目及新增前置知识库。论文编号在本库内独立使用。

| 论文笔记 | 方向 | 阅读位置 |
| --- | --- | --- |
| [P001 · HoloAgent-0](src/content/papers/P001.md) | 空间记忆与任务执行 | §4.4 时间记忆，待状态更新练习 |
| [P002 · OmniEcho](src/content/papers/P002.md) | 视听感知与导航 | 已建档，待从摘要开始精读 |
| [P003 · MimicNow](src/content/papers/P003.md) | 世界模型与全身运动控制 | 已建档，原文待精读 |

## 本地运行

安装 Node.js 22.12+。在项目根目录执行以下命令，打开 Vite 显示的本地地址。

```sh
npm ci
npm run check
npm run dev
```

使用 `npm run build` 生成静态目录 dist，使用 `npm run preview` 预览。页面使用相对资源路径与哈希路由，支持子目录部署。GitHub 仓库内可以直接打开上表的 Markdown 笔记。

## 阅读与归档

- 研究总览、论文知识库、前置知识库、数学模型库、创新方法库、技术路线图、学习进度和论文写作均通过侧栏访问。论文详情可跳转到模型与方法卡片。
- `src/data/papers.json` 存书目、分类、每节进度和断点。done 表示已讨论，reading 表示学习中，pending 表示尚未学习。预览不计入精读。
- `src/content/papers/Pxxx.md` 先记录研究问题、方法和依据。论文公式标出节号与编号，教学推导解释变量、单位和数值。示例代码与官方实现分开。基础知识只补到能理解当前方法，拓展简短，研究设想标记为待验证。
- `src/data/cards.json` 按编号、关联论文、标题、证据来源、内容组织。M 为数学模型，I 为创新方法，W 为写作。保持卡片编号稳定。
- 每次更新同步核对笔记、关联卡片、章节状态与下一步，运行检查和构建。提交后回读远端并记录提交链接。
- 只存公开论文的归纳、公开来源与教学材料。请勿上传原始 PDF、私人对话、密钥或未公开研究资料。

## 网页布局与自动发布

[打开具身智能论文库](https://lambdalaiwx.github.io/research-knowledge-base-embodied-AI/) · [部署记录](https://github.com/lambdalaiwx/research-knowledge-base-embodied-AI/actions/workflows/deploy.yml)

- [site.json](src/data/site.json) 控制品牌、导航、默认页面、状态名称、首页区块、统计指标及路线图说明。调整 navigation 的排列或 label 即可改变栏目顺序或显示名，id 保留原值以维持链接。
- overview.blocks 按顺序展示统计、继续精读、研究方向和路线图入口，可重排或省略。每篇论文的技术路线来自 [papers.json](src/data/papers.json) 的 route 数组，按论文独立维护。
- 在 Settings → Pages 选择 GitHub Actions 作为发布源。推送 main 后会自动安装锁定依赖、验证数据、构建并部署 dist。也可在 Actions 中手动触发 Deploy Embodied AI Atlas。校验失败时不会发布新版本。

## 前置知识库

[浏览知识点](https://lambdalaiwx.github.io/research-knowledge-base-embodied-AI/#/foundations) · [编辑知识数据](src/data/foundations.json)

按需补充论文省略的推导、先修概念与工程拓展。每条 K 编号记录一个问题、解释和教学例子。papers 将论文编号映射到应用章节，requires 只填写直接依赖的知识点编号。多个章节可以复用同一条目。列表按拓扑顺序排列，详情递归展示去重后的先修路径。工程拓展可选读，补充材料不计为论文精读进度。提交时校验关联、依赖环、缺失条目和数学公式。
