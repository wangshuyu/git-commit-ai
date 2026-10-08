import * as vscode from 'vscode';

const outputChannel = vscode.window.createOutputChannel('Git Ai Commit');

export function activate(context: vscode.ExtensionContext) {
    const generateHandler = async () => {
        outputChannel.appendLine(`\n[${new Date().toLocaleTimeString()}] 开始执行生成提交备注...`);

        const gitExtension = vscode.extensions.getExtension('vscode.git')?.exports;
        if (!gitExtension) {
            outputChannel.appendLine('[ERROR] 未检测到 VS Code Git 扩展');
            vscode.window.showErrorMessage('未检测到 VS Code Git 扩展');
            return;
        }

        const git = gitExtension.getAPI(1);
        const repo = git.repositories[0];
        if (!repo) {
            outputChannel.appendLine('[ERROR] 当前工作区没有打开的 Git 仓库');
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
            outputChannel.appendLine('[WARN] 当前本地没有任何代码修改 (未暂存与暂存区均为空)');
            vscode.window.showWarningMessage('当前本地没有任何代码修改！');
            return;
        }

        const config = vscode.workspace.getConfiguration('gitAiCommit');
        const legacyConfig = vscode.workspace.getConfiguration('aiCommit');
        const apiUrl = config.get<string>('apiUrl') || legacyConfig.get<string>('apiUrl') || 'https://api.openai.com/v1/chat/completions';
        const apiKey = config.get<string>('apiKey') || legacyConfig.get<string>('apiKey') || '';
        const model = config.get<string>('model') || legacyConfig.get<string>('model') || '';

        const defaultPrompt = `你是一个专业的代码审查助手。请根据以下代码修改差异（git diff），生成一条清晰、规范的 Git Commit 提交备注。

要求：
1. 语言必须为中文（简体中文）。
2. 遵循 Conventional Commits 规范，例如：
   feat: 增加用户登录接口
   fix: 修复订单金额计算错误
   refactor: 优化商品列表查询性能
3. 概括核心修改内容，直奔主题，只返回备注文本本身，严禁包含任何前言、解释、markdown 标记或多余废话。

代码差异内容如下：
{diff}`;

        const promptTemplate = config.get<string>('prompt') || legacyConfig.get<string>('prompt') || defaultPrompt;

        const maskedKey = apiKey ? `${apiKey.slice(0, 6)}...${apiKey.slice(-4)}` : '(未配置)';
        outputChannel.appendLine(`[CONFIG] apiUrl: ${apiUrl}`);
        outputChannel.appendLine(`[CONFIG] model: ${model || '(未指定)'}`);
        outputChannel.appendLine(`[CONFIG] apiKey: ${maskedKey}`);
        outputChannel.appendLine(`[INFO] diff 字符长度: ${diff.length}`);

        if (!apiKey && !apiUrl.includes('localhost') && !apiUrl.includes('127.0.0.1')) {
            outputChannel.appendLine('[ERROR] 非本地请求必须配置 gitAiCommit.apiKey');
            vscode.window.showErrorMessage('请先在 VS Code 设置中配置 gitAiCommit.apiKey');
            return;
        }

        await vscode.commands.executeCommand('setContext', 'gitAiCommit.isGenerating', true);
        try {
            const message = await generateCommitMessage(apiUrl, apiKey, model, diff, promptTemplate);
            repo.inputBox.value = message;
            outputChannel.appendLine(`[SUCCESS] 成功生成备注并填入输入框: \n${message}`);
        } catch (err: any) {
            const errMsg = err?.message || String(err);
            outputChannel.appendLine(`[ERROR] 生成失败: ${errMsg}`);
            const action = await vscode.window.showErrorMessage(`生成失败: ${errMsg}`, '查看详细日志');
            if (action === '查看详细日志') {
                outputChannel.show(true);
            }
        } finally {
            await vscode.commands.executeCommand('setContext', 'gitAiCommit.isGenerating', false);
        }
    };

    const generatingHandler = () => {
        vscode.window.showInformationMessage('正在分析并生成 Commit 备注，请稍候...');
    };

    const showLogHandler = () => {
        outputChannel.show(true);
    };

    const disposable = vscode.commands.registerCommand('shuyu-ai-commit.generate', generateHandler);
    const legacyDisposable1 = vscode.commands.registerCommand('git-ai-commit.generate', generateHandler);
    const legacyDisposable2 = vscode.commands.registerCommand('ai-commit.generate', generateHandler);

    const dummyDisposable = vscode.commands.registerCommand('shuyu-ai-commit.generating', generatingHandler);
    const legacyDummyDisposable1 = vscode.commands.registerCommand('git-ai-commit.generating', generatingHandler);
    const legacyDummyDisposable2 = vscode.commands.registerCommand('ai-commit.generating', generatingHandler);

    const showLogDisposable = vscode.commands.registerCommand('shuyu-ai-commit.showLog', showLogHandler);
    const legacyShowLogDisposable1 = vscode.commands.registerCommand('git-ai-commit.showLog', showLogHandler);
    const legacyShowLogDisposable2 = vscode.commands.registerCommand('ai-commit.showLog', showLogHandler);

    context.subscriptions.push(
        disposable,
        legacyDisposable1,
        legacyDisposable2,
        dummyDisposable,
        legacyDummyDisposable1,
        legacyDummyDisposable2,
        showLogDisposable,
        legacyShowLogDisposable1,
        legacyShowLogDisposable2,
        outputChannel
    );
}

async function generateCommitMessage(apiUrl: string, apiKey: string, model: string, diff: string, promptTemplate: string): Promise<string> {
    const slicedDiff = diff.slice(0, 6000);
    let prompt = promptTemplate;
    if (prompt.includes('{diff}')) {
        prompt = prompt.replace('{diff}', slicedDiff);
    } else {
        prompt = `${prompt}\n\n代码差异内容如下：\n${slicedDiff}`;
    }

    const headers: Record<string, string> = {
        'Content-Type': 'application/json'
    };
    if (apiKey) {
        headers['Authorization'] = `Bearer ${apiKey}`;
    }
    if (apiUrl.includes('openrouter.ai')) {
        headers['HTTP-Referer'] = 'https://gitee.com/wangshuyu/ai-commit';
        headers['X-OpenRouter-Title'] = 'AI Commit';
    }

    const payload = {
        model: model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1
    };

    outputChannel.appendLine(`[REQUEST] 发起 POST 请求至: ${apiUrl}`);

    let res: Response;
    try {
        res = await fetch(apiUrl, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
        });
    } catch (networkErr: any) {
        outputChannel.appendLine(`[ERROR] 网络请求连接失败: ${networkErr.message}`);
        throw new Error(`网络连接失败: ${networkErr.message}（请检查 apiUrl 是否可直连或需代理）`);
    }

    if (!res.ok) {
        let errorDetail = '';
        try {
            errorDetail = await res.text();
            outputChannel.appendLine(`[RESPONSE ERROR] HTTP ${res.status} ${res.statusText}\n${errorDetail}`);
        } catch (_) {
            errorDetail = res.statusText;
        }

        // 尝试从返回的 JSON 中提取清晰的错误消息
        let parsedMessage = '';
        try {
            const parsed = JSON.parse(errorDetail);
            parsedMessage = parsed?.error?.message || parsed?.message || errorDetail;
        } catch {
            parsedMessage = errorDetail;
        }

        throw new Error(`[HTTP ${res.status}] ${parsedMessage}`);
    }

    const data: any = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
        outputChannel.appendLine(`[RESPONSE] 返回载荷无 choices[0].message.content: ${JSON.stringify(data)}`);
        throw new Error('模型未返回有效内容，请检查所用模型是否支持 /chat/completions');
    }

    return content.trim();
}

export function deactivate() {}
