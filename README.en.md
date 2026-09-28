# AI-Commit (VS Code Extension)

A lightweight and practical VS Code extension that analyzes your local changes (Working Tree Diff) using Large Language Models (LLMs) and generates standard Conventional Commits messages directly into your Source Control input box (**fill only, no auto-commit**).

---

## 🌟 Key Features

- **Working Tree First**: No need to manually stage changes (`git add`). Click the button to inspect unstaged changes directly (falls back to staged diff if unstaged is empty).
- **Seamless SCM Integration**: Conveniently placed in the Source Control title menu bar with dynamic loading states.
- **Safe & Predictable**: Only fills the generated text into the commit message box without executing commits automatically.
- **OpenAI Compatible**: Supports SiliconFlow by default, and works with DeepSeek, OpenRouter, local Ollama, etc.

---

## 📦 Installation & Setup

### Method 1: Install from VSIX
1. Download the `ai-commit-0.0.1.vsix` package;
2. Press `Ctrl + Shift + P` (or `Cmd + Shift + P` on macOS) in VS Code;
3. Choose **`Extensions: Install from VSIX...`**;
4. Select the `.vsix` file to install.

> Or install via command line:
> ```bash
> code --install-extension ai-commit-0.0.1.vsix
> ```

### Method 2: Development Run
1. Open this repository in VS Code;
2. Install dependencies and compile:
   ```bash
   npm install
   npm run compile
   ```
3. Press `F5` to launch Extension Development Host.

---

## ⚙️ Settings

Search `aiCommit` in VS Code Settings:

| Key | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `aiCommit.apiUrl` | `string` | `https://api.siliconflow.cn/v1/chat/completions` | Full endpoint URL (OpenAI-compatible) |
| `aiCommit.apiKey` | `string` | `""` | API Key (optional when using local Ollama) |
| `aiCommit.model` | `string` | `Qwen/Qwen2.5-Coder-7B-Instruct` | Model name |
