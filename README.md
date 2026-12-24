# GitCommitAI - shuyu

在 VS Code 的源代码管理面板点击 **✨ 生成 Git 提交信息**，GitCommitAI 会分析当前仓库的变更，生成中文提交信息并填入输入框。你可以修改内容，确认后再手动提交。

[安装插件](https://marketplace.visualstudio.com/items?itemName=MogoVsixRightMenu1.shuyu-ai-commit) · [GitHub 仓库](https://github.com/wangshuyu/git-commit-ai) · [English](./README.en.md)

## 主要功能

- **汇总代码变更**：一起分析已暂存、未暂存的修改和 Git 检测到的新增文件，无需先执行 `git add`。
- **生成中文提交信息**：默认采用 Conventional Commits 格式。简单修改可以只写一行，多文件改动则先概括，再逐项说明。
- **处理较长的差异**：优先保留变更文件清单，按文件分配可用篇幅，减少后面的文件被截掉的情况。
- **自定义生成方式**：支持兼容 OpenAI Chat Completions 的云端或本地模型，可以自定义提示词。

例如，修复生成按钮一直转圈的问题后，提交信息可以是

```text
fix: 请求失败后立即恢复提交信息生成按钮

- src/extension.ts: 收到非 200 响应时停止等待，允许立即重试
- README.md: 补充请求失败时查看日志的方法
```

## 安装

使用 VS Code 1.80 或更高版本，确保已安装 Git 并启用 VS Code 内置的 Git 扩展。

- **插件市场**：按 `Ctrl+Shift+X`，搜索 `GitCommitAI - shuyu`，点击 **安装**。也可以搜索完整标识符 `@id:MogoVsixRightMenu1.shuyu-ai-commit`。
- **离线安装**：已有 `.vsix` 文件时，按 `Ctrl+Shift+P`，执行 `Extensions: Install from VSIX...` 并选择安装包。

## 配置模型

按 `Ctrl+,` 打开 VS Code 设置，在**用户**设置中搜索 `gitAiCommit`。先填写服务地址、模型名称和密钥，其余选项可保留默认值。

| 设置项 | 默认值 | 如何填写 |
| --- | --- | --- |
| `gitAiCommit.apiUrl` | `https://api.openai.com/v1/chat/completions` | 填写完整的聊天接口地址，包含服务商要求的路径 |
| `gitAiCommit.model` | 空 | 填写服务商或本地服务提供的模型 ID |
| `gitAiCommit.apiKey` | 空 | 填写 API 密钥。使用 `localhost` 或 `127.0.0.1` 时可留空 |
| `gitAiCommit.maxDiffLength` | `20000` | 用于分配代码差异篇幅的字符数，文件清单和每个文件的最低保留量可能使实际长度超出此值 |
| `gitAiCommit.prompt` | 内置中文模板 | 用 `{diff}` 指定插入变更内容的位置。省略时插件会把变更追加到末尾 |

也可以在命令面板执行 `Preferences: Open User Settings (JSON)`，将以下示例中的设置合并到现有配置，替换密钥和模型名称。

```json
{
  "gitAiCommit.apiUrl": "https://api.openai.com/v1/chat/completions",
  "gitAiCommit.apiKey": "替换为你的密钥",
  "gitAiCommit.model": "gpt-4o-mini"
}
```

> **数据发送范围**：点击生成时，插件会把文件清单和代码差异发送给配置的模型服务，其中可能包含尚未暂存的新文件内容。请先检查变更中是否包含敏感信息，不要把 API 密钥提交到项目仓库。

## 生成提交信息

1. 打开 Git 仓库，修改或新增文件后保存。
2. 按 `Ctrl+Shift+G` 打开 **源代码管理**。如果打开了多个仓库，找到要提交的仓库。
3. 点击该仓库标题栏的 **✨**，等待生成结果填入提交输入框。
4. 核对提交信息与本次要提交的文件是否一致。若只提交部分文件，请删去无关说明，再按平时的方式提交。

## 常见问题

**明明改了文件，为什么没有检测到变更？**

先保存文件，确认该文件出现在目标仓库的源代码管理面板中。新增文件还要检查 `.gitignore` 和 `git.untrackedChanges` 设置，确保文件未被忽略或隐藏。

**生成失败时如何排查？**

点击错误通知中的 **查看详细日志**，或在命令面板执行 `GitCommitAI: 查看输出日志`。检查请求地址、模型名称和 HTTP 状态码。接口需直接返回 HTTP 200，遇到重定向时请填写最终的接口地址。

---

维护者请参阅[开发、编译与发布指南](./PUBLISHING.md)。
