# GLOSSARY.md

Onlook 的核心名词。每个词在 issue、文档、代码和 Onlook 智能体的指令中都只有一个意思。界面文案可能用别的词，每个条目会列出它们。代码中仍在使用旧名称的地方，条目会给出旧名。

## 产品

**Onlook。** 产品，也是本仓库构建的桌面应用。文档、issue、Onlook 智能体的指令和工具文案，以及用户读到的一切，都称它为 Onlook。
- 代码：应用的旧名 Studio 仍保留在代码名称中：`apps/studio`、`@studio/*`、`STUDIO_*`、`StudioEvent` 以及其它类型、id 和文件名（ONL-3169）。
- 不要与以下混淆：“Studio”或“Onlook Studio”。散文和界面称 Onlook。

**工作区（Workspace）。** 一组项目，列在左侧边栏中。用户连接的同名 git remote 的文件夹共享一个工作区；没有 remote 或没有 git 历史的文件夹自成一个工作区。
- 代码：`WorkspaceSummary`，以 `repoIdentity` 为键。遥测的 `project_id` 是工作区的哈希（`workspaceTelemetryId()`）；分析已经在用这个名字，因此保留。
- 不要与以下混淆：项目下所列的存储名称 `workspace*`，或一个 Bun workspace 包。

**项目（Project）。** 工作区内的一项工作：它自己的画布、项目对话，以及用户代码的一份副本，目前是 Onlook 创建的 git worktree。打开项目即打开一个标签页。
- 代码：`ProjectSummary`。`WorkspaceCreated`、`workspacePath` 和 `workspaceName` 也指项目；它们保留名称，因为它们被保存在磁盘上。模块 `main/workspace/` 保留名称，同时容纳工作区和项目。
- 不要与以下混淆：用户自己的文件夹，Onlook 从中拷贝且从不写入（代码中为 `source*`，选择器中的 `PickedFolder`）。

**画布（Canvas）。** 项目内的板子。它有页面，并容纳画框、工件、文本和图像。
- 代码：`CanvasDoc`。其上的每一项都是 `CanvasNode`。

**对象（Object）。** 画布上的任何东西：画框、工件、文本或图像。Onlook 智能体的画布工具使用这个词。
- 代码：`CanvasNode`。

**页面（Page）。** 画布的一页。
- 代码：`CanvasPage`。
- 不要与以下混淆：用户自己网站的一页，那是一个路由；或画框显示的网页，那是画框的页面。

**画框（Frame）。** 画布上显示用户运行中应用实时画面的盒子。
- 代码：`BrowserNode`，存储为 `kind: 'browser'`。渲染进程的节点类型是 `'frame'`。
- 界面上：也称“browser”。
- 画框是嵌入式 webview，绝不是 iframe。

**工件（Artifact）。** 设计师在项目内制作并保留的草图：自己的签发 id、清单和一个页面，存储在每个 git 检出之外，因此比绘制它的项目活得更久。它在画布上以自己的隔离源渲染，没有存储也没有网络。
- 代码：`ArtifactNode`，存储为 `kind: 'artifact'`；记录是 `stateRoot()/artifacts/<artifactId>/` 下清单之上的 `ArtifactSummary`。渲染进程的节点类型是 `'artifact'`，强调色值是 `artifact`。
- 不要与以下混淆：画框，它通过 http 显示用户运行中的应用。
- 移除显示工件的节点不是删除它；只有显式删除才会销毁工件。

**Onlook 智能体（Onlook Agent）。** 用户在项目中通过项目对话协作的 AI。
- 不要与以下混淆：在本仓库工作的编码智能体。上下文通常能区分它们。同时提到两者的文档要分别命名。

**项目对话（Project Chat）。** 用户在一个项目中与 Onlook 智能体的对话。重启后仍然保留。
- 代码：`SessionState`，由 `foldSessionState()` 从记录中折叠而来。
- 界面上：也称“conversation”。
- 会话是项目对话背后 Onlook 智能体的实时运行。任何其它类型的会话总是带限定词：终端会话、Chromium 会话、应用启动。

**Harness。** 运行 Onlook 智能体的产品：通过 Agent SDK 的 Claude，或通过 Codex app-server 的 Codex。
- 代码：`HarnessId`。`AgentBackend` 是运行中的 Harness。`SessionHarness` 中的 `'appserver'` 是 Codex 的存储键，不是第三种 Harness。
- 界面上和 Onlook 智能体的措辞中：Codex 即“ChatGPT”。
- 不要与以下混淆：提供方，即 Harness 背后的模型服务；或 `tests/apparatus` 中的测试 fixtures。

**界面（Screen）。** 应用的完整一屏：项目、画布、引导。Onlook 没有 URL，因此没有路由。
- 代码：`renderer/src/activation/advance.ts` 中的 `Screen`，以及诊断网关的 `screen()`。画布界面在那里的大类是 `'editor'`。
- 不要与以下混淆：登录提示，它不是界面。云构建会在未登录启动时打开的界面之上绘制它（ONL-2950）。

**侧栏（Rail）。** 左侧边栏（项目界面上的工作区，画布上的页面）和右侧边栏（项目对话）。
- 代码：`packages/events/src/tabs.ts` 中的 `rails`。它们的宽度作为 `sidebar`（左）和 `end`（右）保存在 `panels.json` 中。
- 界面上：“Sidebar”和“chat panel”。

## 与我们的术语相似的 Electron 术语

**标签页（Tab）。** 窗口中打开的一个项目，或项目界面。在 Electron 中每个标签页是一个 `WebContentsView`，由 `main/tabs/compose.ts` 组合。不叫“一个视图”。

**嵌入式 webview。** 画框内加载用户应用的 Electron `<webview>` 元素，或工件内加载其页面的元素。不同于 `WebContentsView`。

**节点（Node）。** React Flow 对画布上任何东西的称呼。只在代码中使用。在散文中，说画框、工件、文本或图像，或者用“对象”指代其中任何一个。
