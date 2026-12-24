# GitCommitAI 开发、编译与发布指南

[插件安装与使用](./README.md) · [工作流配置](./.github/workflows/publish.yml) · [GitHub Actions 运行记录](https://github.com/wangshuyu/git-commit-ai/actions/workflows/publish.yml)

## 在哪里执行命令

用 VS Code 打开仓库根目录，即包含 `package.json` 和 `package-lock.json` 的文件夹。选择 **终端 → 新建终端**，或按 `Ctrl` + <kbd>&#96;</kbd> 打开终端。以下命令可以在 Windows PowerShell 中逐行执行。

本地开发需要 Git、Node.js 和 npm。建议使用与 GitHub Actions 相同的 Node.js 24。

## 本地编译和调试

首次拉取项目或依赖有变化时，先根据锁文件安装依赖，再编译插件。

```powershell
npm ci
npm run compile
```

在 VS Code 的 **运行和调试** 中选择 `Run Extension (No Debug)`，按 `F5` 启动扩展开发主机。在新窗口打开一个测试仓库，按 [README](./README.md) 配置模型并测试。

| 命令 | 用途 |
| --- | --- |
| `npm run compile` | 单次编译到 `dist/extension.js` |
| `npm run watch` | 监听源码变化并增量编译 |
| `npm run package` | 生成压缩后的生产代码和隐藏的 source map |

## 本地打包 VSIX

需要离线安装包或想在发布前检查包内容时，执行以下命令。

```powershell
npx --yes @vscode/vsce@4.1.1 package --no-dependencies --skip-license --out dist/
```

`vsce` 会通过 `vscode:prepublish` 自动执行 `npm run package`。安装包位于 `dist/shuyu-ai-commit-<版本号>.vsix`。也可以从 GitHub Actions 的运行详情页下载 `vsix` 构建产物并解压。

## 推送与自动发布

本仓库默认分支是 `main`。[发布工作流](./.github/workflows/publish.yml) 比较推送前后 `package.json` 的版本号，按下表决定是否发布。

| 操作 | 工作流行为 |
| --- | --- |
| 普通推送到 `main`，版本号升高 | 编译、打包并发布到 VS Code 插件市场 |
| 版本号未升高、推送到其他分支、首次创建分支或强制推送 | 只编译和打包 |
| 只推送标签 | 不触发此工作流 |
| 在 Actions 手动运行并选择 `main` | 尝试发布当前版本，跳过市场中已有的版本 |

### 发布一个补丁版本

1. 执行 `git status -sb`，确认当前分支为 `main`，检查本次要发布的文件。本地测试通过后再升版。
2. 执行以下命令，自动增加补丁版本号，并同步更新 `package.json` 和 `package-lock.json`。

```powershell
npm version patch --no-git-tag-version
```

3. 确认变更后再提交。下面以 `1.0.10` 升到 `1.0.11` 为例，请将提交信息中的版本号替换为上一步的实际输出。`git add .` 会暂存当前目录下的所有可提交改动，如有无关文件，请改用 `git add 文件名` 逐项暂存。

```powershell
git add .
git diff --cached --stat
git commit -m "chore: 发布 1.0.11"
git push origin main
```

4. 打开 [GitHub Actions](https://github.com/wangshuyu/git-commit-ai/actions/workflows/publish.yml)，查看本次提交的运行记录。`build` 生成 VSIX，`publish` 将同一份安装包上传到市场。两项成功后，在[插件市场](https://marketplace.visualstudio.com/items?itemName=MogoVsixRightMenu1.shuyu-ai-commit)核对版本号。

### 发布未执行或失败

- **publish 显示 Skipped**：检查是否推送到默认分支，以及版本号是否高于推送前的版本。如果需要发布已推送的版本，在 Actions 选择 **Build and publish VS Code extension → Run workflow**，选择 `main` 运行。
- **发布任务失败**：展开失败的步骤查看日志。若是网络或授权问题，解决后可重跑失败的任务，无需再次升版。若修改了代码，请基于新提交重新构建。
- **版本已存在**：工作流会跳过重复版本。需要更新已发布的插件时，请提高版本号后重新发布。

## 首次配置或恢复市场授权

本仓库已配置 [Marketplace 可信发布](https://code.visualstudio.com/api/working-with-extensions/publishing-extension#publish-with-github-actions-and-trusted-publishing)。日常发布无需重复配置，也无需保存 `VSCE_PAT`。

在 [Marketplace 发布者管理页](https://marketplace.visualstudio.com/manage) 选择 `MogoVsixRightMenu1`，打开 **Trusted Publishing**，在 **Manage** 核对策略。策略缺失时点击 **Create**。

| 字段 | 值 |
| --- | --- |
| Policy name | `GitCommitAI` |
| Repository owner | `wangshuyu` |
| Repository | `git-commit-ai` |
| Workflow | `publish.yml` |
| Environment | 留空 |

发布任务使用 `id-token: write` 权限获取 OIDC 凭据。修改仓库名、工作流文件名或发布环境时，请同步检查可信发布策略。若使用私有仓库，创建策略后需在 48 小时内完成首次认证。
