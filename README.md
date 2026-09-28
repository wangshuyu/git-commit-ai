# AI-Commit (VS Code 插件)

一款轻量、实用的 VS Code 扩展。基于大语言模型自动分析本地代码变动（Working Tree Diff），智能生成规范的中文 Conventional Commits 提交备注，并自动填入源代码管理输入框（**仅填充，不自动提交，由开发者确认**）。

---

## 🌟 核心特性

- **专注未暂存代码**：无需手动点击 `+` 暂存，直接点击即可基于工作区未暂存修改生成提交备注（若未暂存为空，则自动回退分析暂存区）。
- **无缝集成 SCM**：图标紧贴 VS Code 源代码管理提交框右上角操作栏，状态动态切换（支持生成中 loading 旋转提示）。
- **安全可控**：仅把生成的文本填入提交信息框，绝不代替开发者执行 git commit / push。
- **兼容多服务商**：采用标准 OpenAI 协议格式，默认支持硅基流动（SiliconFlow），亦可无缝切换至 DeepSeek、OpenRouter、本地 Ollama 等。

---

## 📦 安装使用

### 方式 1：通过 VSIX 安装包安装
1. 下载或打包生成的 `ai-commit-0.0.1.vsix`；
2. 打开 VS Code，按快捷键 `Ctrl + Shift + P`（macOS 为 `Cmd + Shift + P`）打开命令面板；
3. 输入并选择 **`Extensions: Install from VSIX...`**；
4. 选择 `ai-commit-0.0.1.vsix` 文件完成安装。

> 也可以直接在终端执行：
> ```bash
> code --install-extension ai-commit-0.0.1.vsix
> ```

### 方式 2：本地源码调试
1. 在 VS Code 中打开本项目；
2. 执行依赖安装与编译：
   ```bash
   npm install
   npm run compile
   ```
3. 按 `F5` 启动“扩展开发主机”（Extension Development Host）；
4. 在新打开的窗口中打开任意 Git 项目即可进行测试体验。

---

## ⚙️ 配置说明

在 VS Code 设置中搜索 `aiCommit` 即可自定义配置：

| 配置项 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `aiCommit.apiUrl` | `string` | `https://api.siliconflow.cn/v1/chat/completions` | API 完整请求地址（兼容 OpenAI 规范） |
| `aiCommit.apiKey` | `string` | `""` | 模型 API Key（若使用本地 Ollama 可留空） |
| `aiCommit.model` | `string` | `Qwen/Qwen2.5-Coder-7B-Instruct` | 模型名称 |

### 常见服务商配置示例

#### 1. 硅基流动（SiliconFlow，默认）
- **apiUrl**: `https://api.siliconflow.cn/v1/chat/completions`
- **apiKey**: 你的硅基流动 API Key
- **model**: `Qwen/Qwen2.5-Coder-7B-Instruct` 或 `deepseek-ai/DeepSeek-V3`

#### 2. 本地 Ollama
- **apiUrl**: `http://localhost:11434/v1/chat/completions`
- **apiKey**: 可留空
- **model**: 本地拉取的模型名（如 `qwen2.5-coder:7b`）

#### 3. DeepSeek 官方
- **apiUrl**: `https://api.deepseek.com/chat/completions`
- **apiKey**: 你的 DeepSeek API Key
- **model**: `deepseek-chat`

---

## 🚀 使用指南

1. 在项目中修改代码；
2. 切换到 VS Code 左侧 **源代码管理 (Source Control)** 面板；
3. 点击提交输入框上方操作栏的 **✨（AI 生成提交备注）** 图标；
4. 等待 1~2 秒，分析生成的结构化 Commit 备注将自动填入输入框；
5. 人工确认无误后，正常点击提交或按快捷键提交即可。
