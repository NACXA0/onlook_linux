# AGENTS.md

面向在本仓库中工作的任何编码智能体的指引。Claude Code 通过 `CLAUDE.md` 读取本文件；Codex 和 Cursor 直接读取。

开 PR 前先运行 `bun run verify`。如果 PR 开放期间 `main` 有变动，把 `main` 合并进分支并重新运行检查：两个各自通过的 PR 合在一起仍可能弄坏 `main`。当 `main` 改变了某种做法（一次重构、一个新辅助函数、本文档中的一条约定）时，分支上的新代码要遵循它。

新增或修改英文文案的 PR，也要同时在其它每种语言中写入该键（见下文“其它语言”）。

约定，与本文件一起阅读：

@CODING.md
@WRITING.md
@ANTIPATTERNS.md
@GLOSSARY.md

## 变更集（Changesets）

每个合入 `main` 的 PR 都用 `bun run changeset` 新增一个 `.changeset/*.md`。
每个面向用户的变更写一个变更集，用平实的语言，并按界面上显示的叫法命名该功能。
修复用 patch，新功能用 minor。
用户永远看不到的变更写 `bun run changeset --empty`。
永远不要修改或删除别人的变更集。
详见 `CONTRIBUTING.md`。

## 这是什么

Onlook 是一款面向设计师的 Electron 桌面应用。用户的代码库在无限画布上的画框（Frame）中运行，Onlook 智能体通过项目对话在其中做设计工作。

## 命令

在仓库根目录运行。Bun 是包管理器和脚本运行器，Turborepo 运行任务图，应用本身运行在 Electron 自带的 Node 上。

| 命令 | 作用 |
|---|---|
| `bun install` | 安装依赖并下载 Electron。一个 Git worktree 需要自己单独安装：嵌套在仓库根目录下的 worktree 会半解析到根目录的 `node_modules`，并以令人困惑的方式失败。 |
| `bun dev` | 开发服务器和 Electron 窗口，渲染进程支持热重载。 |
| `bun run verify` | PR 必须通过的所有检查：密钥与发布扫描、类型检查、单元与 pty 测试、字符串、导入、未使用代码、临时脚本、lint、React 与编译器放弃编译扫描，以及生产构建。它需要网络访问和完整的 Git 历史。CI 在每次 PR 上运行同样的步骤。 |
| `bun run test` | 先 `test:unit`（Bun），再 `test:pty`（Node）。 |
| `bun test <path>` | 单个单元测试文件或目录。如果某个 git fixture 行为异常，可设置 `GIT_CONFIG_GLOBAL=/dev/null`。 |
| `node --import ./tests/apparatus/node-test-preload.ts --test --test-timeout=30000 <file.pty.ts>` | 单个 pty 测试。 |
| `bun run test:e2e` | 先构建，再针对构建好的 Electron 应用运行 Playwright 套件。直接运行 `playwright test` 测试的是上一次构建，而不是你的改动。 |
| `bun run test:sdk` | 针对真实模型运行测试。会消耗 token，只在有意为之的时候运行。 |
| `bun run showroom <name>` | 在临时状态上渲染单个渲染进程组件（`--list` 列出全部名称）。 |
| `bun run translate` | 把新增或修改的英文文案翻译到 `packages/i18n/src/translate/` 中每个有指南的语言（每次都会附上 `shared.md`），并打印本次运行的花费。`--dry-run` 列出将要发送的内容且不花钱；`--locale`、`--redo <key\|prefix.*>` 和 `--accept` 见 `--help`。它会消耗 token 且需要 `ANTHROPIC_API_KEY`。PR 不必等它：手工写好译文（见下文“其它语言”）。 |
| `bun run build:dmg` | 用 `scripts/cut-dmg.ts` 构建 macOS 安装包。 |

## 结构布局

- `apps/studio/src/main`：Electron 主进程，每个模块一个目录。`preload/` 是渲染进程被允许请求的一切。`renderer/` 是 React 19、React Flow 和 Astryx。
- `packages/events`：主进程、preload、渲染进程和 Playwright 共享的类型。只有类型和纯函数；不引入 `electron`、`window` 或 `node:*` 中的任何东西。`channels.ts` 把每个 IPC 通道声明一次，类型为三种之一：`invoke`（请求，一个答案）、`send`（渲染进程到主进程，无回复）或 `emit`（主进程到渲染进程的流）。每一行声明通道、其类型、主进程接受来自哪些视图、其处理器是否作用于发起视图的项目（`scope`，由主进程在处理器运行前解析并检查），以及每个视图获得的桥接方法。`ipc.ts` 从中推导契约类型和两个桥接接口，preload 从中构建桥接，主进程通过 `main/ipc/bridge.ts` 中的 `handle` 和 `on` 注册处理器。
- `packages/chat-ui`、`onboarding-ui`、`git-ui`：无副作用的 Astryx 组件。`@studio/events` 类型进，JSX 出。每个 README 都说明自己的规则。
- `tests/`：`apparatus/`（fixtures，以及一个启动并附着到应用的库；一个 workspace 包）、`e2e/`（Playwright 套件）、`live/`（消耗 token 的测试）。单元测试与所测模块放在一起。
- `scripts/`：安装包构建（`cut-dmg.ts`、`cut-windows.ts`）以及 `verify` 运行的检查。

## 各部分如何协作

- **三部分，各有其职。**
  - **主进程（Main）** 是 Onlook 的后台进程，也是唯一接触计算机的部分：文件、程序、网络、已保存状态。它针对发送请求的标签页检查每个请求。
  - **渲染进程（Renderer）** 绘制 Onlook 的各个界面，每个标签页一个，并持有用户当前的即时状态：选区、布局、尚未保存的文本。任何自身之外的东西都通过桥接（`preload/`）向主进程请求，桥接列出了它能发的每个请求。它绝不自行接触磁盘、网络或其它程序。
  - **画框（Frames）** 运行用户自己的应用，Onlook 并不控制它。每个画框内的 Onlook 脚本（`preload/guest.ts`）绘制轮廓并读取页面，并且只与渲染进程通信，绝不与主进程通信。

  需要从计算机获取东西的功能，会在桥接中新增一个请求，由主进程检查。没有任何东西能让渲染进程绕过桥接。
- **状态由带类型的事件日志驱动。** 主进程把智能体 SDK 的输出转换成 `StudioEvent`（`packages/events/src/events.ts`），渲染进程再把该日志投影为 props。界面永远看不到 SDK 的消息对象。
- **一个接口后面有两个 Harness。** `main/agent-host/` 在一个 `AgentBackend`（`backend.ts`）后面同时承载 Claude Agent SDK 和 Codex 的 app-server 协议。会话按项目划分。
- **Onlook 智能体从不在用户的检出目录中运行。** `main/workspace/` 为每个项目创建 git worktree，`agent-host` 拒绝在工作区注册表之外的任何位置启动。用户依赖这一点：Onlook 从不改动他们连接的文件夹。
- **主进程跟踪用户的开发服务器。** `main/server/` 记录正在运行什么、由谁启动。端口只由 Onlook 智能体的 `server_running` 工具或 `main/starter` 添加。
- **一个窗口，多个视图。** 一个 `BaseWindow` 持有一个 chrome 视图（顶部条带）和每个打开的标签页一个 `WebContentsView`。`main/tabs/host.ts` 是主进程中其它部分唯一调用的对象，`main/tabs/compose.ts` 是唯一知道这些视图如何拼装的模块：它构建其旁边的各部分（`book.ts`、`window.ts`、`view-pool.ts`、`presentation.ts`、`activation.ts`、`project-opens.ts`、`closer.ts`、`opener.ts`、`strip.ts`）并把它们连接起来。主进程中遍历 `BrowserWindow` 的代码接触不到任何这些视图。条带高度是 `packages/events` 中的 `WINDOW_BAR_HEIGHT`。
- **每个开发服务器画框都是一个共享 Chromium 会话中的页面**（`persist:studio-frames`）；工件（Artifact）在自己的会话 `persist:studio-artifacts` 中加载（ONL-2568）。画框页面所做的任何事情都按画框运行一次，并计入其会话的限制，例如每个主机六个 HTTP/1.1 连接。要按画布允许的尽可能多的画框来规划，而不是一个，并把两个会话分开计算（ONL-2472）。
- **面向用户的字符串** 位于 `packages/i18n/src/locales/en/<prefix>.json`（`@studio/i18n`），每个键前缀一个文件，通过此处的 `strings.ts` 做类型约束。每个区域的译者说明放在其旁边的 `notes/` 中。
- **其它语言** 与英文并排放在 `locales/<lang>/` 中。新增或修改英文的 PR 也要手动把该键写入其它每种语言，遵循 `translate/shared.md`、该语言自己的指南以及该区域的译者说明，并保持 `i18n.lock` 不变。`bun run translate --dry-run` 会免费列出所有译文缺失或比英文更旧的键；手写的译文会一直留在该列表中，直到 `bun run translate` 对照整个目录检查它。尚无译文、或占位符此后已变化的键会显示英文，`check:strings` 会列出后一种情况但不失败。
- **翻译指南：** 每次运行都会先发送适用于所有语言的 `translate/shared.md`，然后是该语言自己的指南（`ja.md`、`zh-CN.md`）以及该区域的译者说明。一条适用于多种语言的经验写进 `shared.md`。修改指南不会重新翻译任何内容，直到某次运行用 `--redo` 指明这些键。
- **语言：** 系统语言属于 `SYSTEM_LOCALES`（`packages/i18n/src/locale.ts`）的 Mac 会以该语言打开 Onlook；其它语言则以英文打开。`STUDIO_LOCALE=ja` 或 `zh-CN`（或 `pseudo`）可在任何构建中强制指定一种语言。
- **渲染进程开发工具** 放在 `renderer/src/dev/` 下。每个工具都由自己的 `STUDIO_*` 环境变量控制，并且只能通过主进程加到 URL 上的哈希打开。
