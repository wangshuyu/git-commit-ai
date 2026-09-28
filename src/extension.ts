import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    const disposable = vscode.commands.registerCommand('ai-commit.generate', async () => {
        const gitExtension = vscode.extensions.getExtension('vscode.git')?.exports;
        if (!gitExtension) {
            vscode.window.showErrorMessage('未检测到 VS Code Git 扩展');
            return;
        }

        const git = gitExtension.getAPI(1);
        const repo = git.repositories[0];
        if (!repo) {
            vscode.window.showErrorMessage('当前工作区没有打开的 Git 仓库');
            return;
        }

        // 核心：优先抓取本地未暂存的修改 diff(false)
        let diff = await repo.diff(false);

        // 如果未暂存为空，再检查暂存区 diff(true)
        if (!diff || diff.trim() === '') {
            diff = await repo.diff(true);
        }

        if (!diff || diff.trim() === '') {
            vscode.window.showWarningMessage('当前本地没有任何代码修改！');
            return;
        }

        const config = vscode.workspace.getConfiguration('aiCommit');
        const apiUrl = config.get<string>('apiUrl') || 'https://api.siliconflow.cn/v1/chat/completions';
        const apiKey = config.get<string>('apiKey') || '';
        const model = config.get<string>('model') || 'Qwen/Qwen2.5-Coder-7B-Instruct';

        if (!apiKey && !apiUrl.includes('localhost') && !apiUrl.includes('127.0.0.1')) {
            vscode.window.showErrorMessage('请先在 VS Code 设置中配置 aiCommit.apiKey');
            return;
        }

        await vscode.commands.executeCommand('setContext', 'aiCommit.isGenerating', true);
        try {
            const message = await generateCommitMessage(apiUrl, apiKey, model, diff);
            repo.inputBox.value = message;
        } catch (err: any) {
            vscode.window.showErrorMessage(`生成失败: ${err.message}`);
        } finally {
            await vscode.commands.executeCommand('setContext', 'aiCommit.isGenerating', false);
        }
    });

    const dummyDisposable = vscode.commands.registerCommand('ai-commit.generating', () => {
        vscode.window.showInformationMessage('正在分析并生成 Commit 备注，请稍候...');
    });

    context.subscriptions.push(disposable, dummyDisposable);
}

async function generateCommitMessage(apiUrl: string, apiKey: string, model: string, diff: string): Promise<string> {
    const prompt = `你是一个专业的代码审查助手。请根据以下代码修改差异（git diff），生成一条清晰、规范的 Git Commit 提交备注。

要求：
1. 语言必须为中文（简体中文）。
2. 遵循 Conventional Commits 规范，例如：
   feat: 增加用户登录接口
   fix: 修复订单金额计算错误
   refactor: 优化商品列表查询性能
3. 概括核心修改内容，直奔主题，只返回备注文本本身，严禁包含任何前言、解释、markdown 标记或多余废话。

代码差异内容如下：
${diff.slice(0, 6000)}
`;

    const headers: Record<string, string> = {
        'Content-Type': 'application/json'
    };
    if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
    }
    if (apiUrl.includes('openrouter.ai')) {
        headers['HTTP-Referer'] = 'https://github.com/wangshuyu/ai-commit';
        headers['X-OpenRouter-Title'] = 'Git Ai Commit';
    }

    const res = await fetch(apiUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
            model: model,
            messages: [{ role: 'user', content: prompt }],
            temperature: 0.1
        })
    });

    if (!res.ok) {
        throw new Error(`API 响应错误 [${res.status}]: ${res.statusText}`);
    }

    const data: any = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
        throw new Error('模型未返回有效内容');
    }

    return content.trim();
}

export function deactivate() {}
