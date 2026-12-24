# GitCommitAI - shuyu

GitCommitAI 是一款 VS Code 插件。点击源代码管理面板中的 ✨，AI 会分析本地代码变更，生成符合 Conventional Commits 规范的中文 Git 提交信息并填入输入框。**你可以先检查和编辑，再手动提交。**

**开源仓库** [wangshuyu/git-commit-ai](https://github.com/wangshuyu/git-commit-ai)

---

## 💡 工作流程与核心机制（Code Workflow）

插件的主要逻辑见 [src/extension.ts](https://github.com/wangshuyu/git-commit-ai/blob/main/src/extension.ts)。

1. **依赖检测**：读取 VS Code 内置 `vscode.git` 扩展与当前打开的工作区仓库。 
2. **多源 Diff 整合与均衡机制**：
   - **全面收集**：自动合并工作区已暂存改动 `repo.diff(true)`、未暂存改动 `repo.diff(false)` 及未跟踪新增文件，保证修改一个不漏；
   - **变更清单前置**：自动解析生成所有涉及的【变更文件清单】，强制模型全面覆盖所有文件；
   - **智能按文件均衡截断**：默认限制 20000 字符（可配置），多文件超长时按文件独立分配额度，杜绝后排文件被粗暴砍断。
3. **Prompt 规范要求**：
   - 必须使用中文（简体中文）；
   - 严格遵循 **Conventional Commits** 规范；
   - 多文件修改时首行输出总体概括，并在后续换行逐项列出所有文件的修改要点，严禁遗漏任何文件；
   - 仅输出提交信息纯文本，严禁包含任何前言、解释、Markdown 代码块或多余废话。
4. **模型请求与状态交互**：
   - 点击时设置上下文 `gitAiCommit.isGenerating = true`，按钮变为转圈等待状态（`$(loading~spin)`），防止重复点击；
   - 发送标准 OpenAI 兼容的 `/chat/completions` 请求（`temperature: 0.1` 保证结果稳定规范）；
   - 针对 OpenRouter（若包含 `openrouter.ai`）自动附带 `HTTP-Referer` 与 `X-OpenRouter-Title` 请求头；
   - 完成后写入输入框 `repo.inputBox.value = message`，并在 `finally` 块中复位状态。

---

## ⚙️ 配置项说明（Configuration）

在 VS Code 设置中搜索 `GitCommitAI` 或 `gitAiCommit` 即可查看或修改以下选项：

| 配置项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `gitAiCommit.apiUrl` | `string` | `https://api.openai.com/v1/chat/completions` | 兼容 OpenAI 协议的 API 全路径地址 |
| `gitAiCommit.apiKey` | `string` | `""` | API 密钥（本地 `localhost` / `127.0.0.1` 请求可留空） |
| `gitAiCommit.model` | `string` | `""` | 调用的模型名称（例如 `gpt-4o-mini`、`deepseek-chat`、`Qwen/Qwen2.5-Coder-7B-Instruct` 等） |
| `gitAiCommit.maxDiffLength` | `number` | `20000` | 发送给模型的 Diff 最大字符数限制 |
| `gitAiCommit.prompt` | `string` | 预设的中文 Conventional Commits 模板 | 自定义生成提示词模板。支持 `{diff}` 占位符（若不写则自动追加在末尾） |

> **注意**：如果 `apiUrl` 不是本地地址（不含 `localhost` 或 `127.0.0.1`），插件会校验 `apiKey` 不能为空。插件同时向前兼容旧版 `aiCommit.*` 配置。

### 常见服务商配置示例
 
#### 1. OpenAI 官方
```json
{
  "gitAiCommit.apiUrl": "https://api.openai.com/v1/chat/completions",
  "gitAiCommit.apiKey": "sk-xxxxxxxx",
  "gitAiCommit.model": "gpt-4o-mini"
}
```

---

## 📦 安装与使用

### 安装方式

可直接在 [VS Code 插件市场](https://marketplace.visualstudio.com/items?itemName=MogoVsixRightMenu1.shuyu-ai-commit) 安装，也可以使用以下方式。

#### 方式 A：使用 VSIX 安装包
1. 下载 [GitHub Actions](https://github.com/wangshuyu/git-commit-ai/actions/workflows/publish.yml) 构建产物 `vsix` 并解压，或在本地打包；
2. VS Code 中按 `Ctrl + Shift + P` -> 输入并执行 **`Extensions: Install from VSIX...`**；
3. 选择该 `.vsix` 文件完成安装。

#### 方式 B：本地开发调试
```bash
npm install        # 安装依赖
npm run compile    # 编译打包代码
```
按 `F5` 键启动“扩展开发主机”，在弹出的新窗口中测试。

### 使用步骤

1. 在项目工作区编写或修改代码；
2. 打开左侧“**源代码管理 (Source Control)**”面板；
3. 点击上方操作栏的 **✨（生成 Git 提交信息）** 按钮；
4. 插件将自动生成规范的 Commit Message 并填入提交文本框；
5. 人工核对满意后，正常执行 Commit 即可。

---

## ️ 项目脚本命令

- `npm run compile`：使用 Webpack 单次构建打包扩展到 `dist/extension.js`；
- `npm run watch`：开启 Webpack 增量监听构建；
- `npm run package`：执行生产模式打包压缩并生成隐藏 source-map；
- `npx --yes @vscode/vsce@4.1.1 package --no-dependencies --skip-license --out dist/` 会在 `dist/` 下生成 `.vsix` 离线安装包。打包使用 Node.js 24。

## 自动发布到 VS Code 插件市场

每次向 GitHub 分支推送时，`.github/workflows/publish.yml` 会编译插件并保存 VSIX。只有默认分支的普通推送提高了 `package.json` 中的版本号，才会自动发布。首次创建分支、强制推送和推送标签都不会自动发布。

### 首次配置

1. 把包含工作流的代码推送到 GitHub，确认日常合并代码的分支是仓库默认分支。
2. 打开 [Marketplace 发布者管理页](https://marketplace.visualstudio.com/manage)，选择 `MogoVsixRightMenu1` → **Trusted Publishing** → **Create**。
3. 自定义策略名，**Repository owner** 填 `wangshuyu`，**Repository** 填 `git-commit-ai`，**Workflow** 填 `publish.yml`，**Environment** 留空。[可信发布使用 OIDC](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publish-with-github-actions-and-trusted-publishing)，无需配置 `VSCE_PAT`。
4. 在 GitHub 的 **Actions → Build and publish VS Code extension → Run workflow** 选择默认分支并运行。该操作会尝试发布当前版本，市场上已存在的版本会跳过。私有仓库需要在创建策略后 48 小时内完成首次认证。

### 在 VS Code 终端发布新版本

平时直接提交并推送代码即可。**版本号不变时，推送只会触发编译和打包。** 准备发布新版时再执行以下步骤。

1. 在 VS Code 中打开项目根目录，也就是包含 `package.json` 的文件夹。
2. 选择 **终端 → 新建终端**，或按 `Ctrl` + <kbd>&#96;</kbd> 打开终端。Windows 下可以使用 PowerShell。
3. 运行 `git status -sb`，确认当前分支为 `main`，并检查待提交的文件。`git add .` 会暂存当前目录下所有未被忽略的改动。
4. 在终端逐行执行以下命令。以从 `1.0.8` 升到 `1.0.9` 为例，后续发版时请将提交信息中的版本号改为第一条命令输出的新版本号。

```powershell
npm version patch --no-git-tag-version
git add .
git commit -m "chore: 发布 1.0.9"
git push
```

第一条命令会将补丁版本号加一，并同步更新 `package.json` 和 `package-lock.json`。推送到 `main` 后，GitHub Actions 会自动编译、打包并上传到插件市场。

### 确认发布结果

打开 [GitHub Actions](https://github.com/wangshuyu/git-commit-ai/actions/workflows/publish.yml)，点击对应提交的运行记录。

- `build` 和 `publish` 都成功后，前往 [VS Code 插件市场](https://marketplace.visualstudio.com/items?itemName=MogoVsixRightMenu1.shuyu-ai-commit) 核对版本号。
- 如果 `publish` 显示 `Skipped`，说明本次没有执行发布。检查推送的分支和 `package.json` 中的版本号是否符合发布条件。
- 如果发布失败，打开失败步骤查看日志。解决问题后可在 Actions 中重跑失败的任务，无需再次执行升版命令。
