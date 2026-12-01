# Chemistry Atlas 上线集成说明（Organic L26 & Physical L23）

由于当前沙盒环境未开启外网权限，无法直接执行 `git push` 推送到 GitHub。所有新页面、样式、WebP 配图、测验题库与索引补丁均已通过校验（`TOTAL PROBLEMS: 0`），并按仓库目录结构打包。

## 1. 直接复制的文件
将压缩包内以下目录直接合并复制到本地仓库根目录（如 `chemistry-atlas/`）：
- `organic/dist/lesson-26.html`
- `organic/dist/org26.css`
- `organic/dist/assets/lecture-26/*.webp`（共 21 张）
- `quiz/data/org-l26.json`（及 `quiz/dist/data/org-l26.json`）
- `physical/dist/lesson-23.html`
- `physical/dist/pchem23.css`
- `physical/dist/assets/lecture-23/*.webp`（共 12 张）

## 2. 增量合并项
1. **侧栏与首页卡片**：
   - 在 `organic/dist/` 全部页面侧栏的 `lesson-24.html` 后添加：`<a href="lesson-26.html"><span>26</span>红外光谱与质谱</a>`，并在 `organic/dist/index.html` 添加第 26 课卡片。
   - 在 `physical/dist/` 全部页面侧栏的 `lesson-21.html` 后添加：`<a href="lesson-23.html"><span>23</span>表面化学（一）：表面张力与弯曲液面</a>`，并在 `physical/dist/index.html` 添加第 23 课卡片。
2. **索引与词条**：
   - 将 `organic/dist/data/notes_patch_26.json` 和 `terms_patch_26.json` 追加到对应 `notes.json` / `terms.json`。
   - 将 `physical/dist/data/notes_patch_23.json` 和 `terms_patch_23.json` 追加到对应 `notes.json` / `terms.json`。
3. **题库目录**：
   - 在 `quiz/data/index.json`（及 `quiz/dist/data/index.json`）注册 `ORG-L26`（`path: "data/org-l26.json"`, `mode: "fixed"`）。
4. **Service Worker 缓存版本递增**：
   - `organic/dist/sw.js`：缓存版本号 `vNN` 加 1，并将 `lesson-26.html`、`org26.css` 与 `assets/lecture-26/*.webp` 加入 `SHELL`。
   - `physical/dist/sw.js`：缓存版本号 `vNN` 加 1，并将 `lesson-23.html`、`pchem23.css` 与 `assets/lecture-23/*.webp` 加入 `SHELL`。
