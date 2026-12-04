# CODING.md

## 技术栈

Electron。基于 Turborepo 的 TypeScript monorepo；Bun 负责安装与运行脚本，应用运行在 Electron 自带的 Node 上。React 19，由 React Compiler 编译，另有 React Flow；Astryx 和 StyleX，不用 Tailwind。`packages/events` 中的类型化 IPC。Claude Agent SDK 与 Codex 的 app-server 在一个 `AgentBackend` 之后。PostHog 用于分析。Electron、Agent SDK、Astryx 和 StyleX 锁定到精确版本，升级是一次刻意且经过测试的改动。替换技术栈的任何部分都要先在 issue 中讨论，再开 PR。

## 护栏

打破其中任何一条通常都会静默失败。

- `apps/studio` 的运行期 `dependencies` 只放无法打包的外部依赖；其它一切，包括 workspace 包，都是 Vite 打包的 `devDependency`。新增一个意味着要检查 `asarUnpack`。
- SDK 的导入留在 `main/agent-host` 内部（`check:imports`）。
- React Compiler 会重写渲染进程、其旁边的 lab 以及它们打包的各个包，`apps/studio/build/react.ts` 中的 `studioReact()` 是两种构建获得 React 的地方，因此组件在两者中会被同样地重写。它的规则运行在这些同样的源码上（`check:lint`），它无法编译的函数列在 `scripts/check-react-compiler.baseline.txt` 中，每行一条 `file | function | category | reason | count`，遵循导入基线的规则：列表只会缩短，`bun run check:react-compiler --prune-baseline` 会删掉已消失的行并调低已下降的计数。手写的 `useMemo`、`useCallback` 和 `memo` 保持原样（ONL-3452）。
- 渲染进程代码按层导入，不遵守的导入清单只会缩短（`check:imports`；Structure，Renderer layers）。
- 从组件样式表写入 class 的文件要导入该样式表，不这么做的文件清单只会缩短（`check:imports`；Structure，Component sheets）。
- 每一条被渲染的字符串都是目录中的 `t()`，每个键前缀一个 JSON 文件，位于 `packages/i18n/src/locales/en/` 下；当渲染它的最后一处消失时，键也随之删除。`check:strings` 只找出孤立和放错文件的键；某条被渲染的字符串是否走了目录，则由评审来抓。
- 账户与团队文案只存在于 `account.json` 和 `teams.json`，由 `packages/i18n/src/edition/cloud.ts` 加载，源码构建会将其替换为 `edition/source.ts`，因此源码构建不携带其中任何内容（ONL-2665）。
- 目录文案要为每种语言排版，而不只是英文。容纳它的盒子随内容增大或换行；按英文定死的宽度、行数或说明文字会裁掉更长的译文。一行必须缩短时，缩短其中的名称或值，绝不缩短句尾，因为日语把动词放在那里。日语通过 `styles.css` 中的 `:root:lang(ja) { word-break: auto-phrase }` 在短语间断行；Astryx 带 `maxLines` 的 `Text` 和 `Heading`，以及它的工具提示，会在其上设置自己的 `word-break`，因此除非它们的样式再次设置 `auto-phrase`，否则日语会在词中截断（ONL-3139）。
- 遥测永远看不到代码库：不含路径、内容、提示词、仓库或分支名。`workspaceTelemetryId()` 哈希工作区的仓库身份，而非 cwd，并作为 `project_id` 发送。
- 日志和错误同理。日志行只携带标量，绝不携带协议、轮次、工具或提示词对象。每个被捕获的错误都标明其归属，只有 `ours` 才会作为 issue 上报。`apps/studio/src` 中的 `console.*` 会导致 `check:imports` 失败，测试除外：通过 `main/log/` 记录日志，只通过 `probeOutput()` 写 stdout。
- 没有 `ANTHROPIC_AUTH_TOKEN` 的 `ANTHROPIC_BASE_URL` 会把用户自己的订阅 OAuth token 发往该主机。任何将智能体指向代理的配置，两项要么都设置，要么都不设置。
- Onlook 智能体从不在用户的检出目录中运行：会话的 cwd 是项目的工作区，由 Onlook 以 `--no-track` 创建，或由用户明确作为链接 worktree 导入；`main/agent-host` 拒绝未注册的目录，且无法覆盖。导入会拒绝一个检出目录、worktree 内嵌套的路径、非 git 目录，以及仓库已不存在的 worktree。
- Onlook 智能体通过 shell 改动项目文件，频率不亚于通过 Read、Write 和 Edit 工具。因此 Onlook 从智能体工作中显示、记录或触发的一切，都不能只依据文件编辑工具事件，无论是 hook、画框状态、状态行还是遥测事实；它读取实际发生的变化（ONL-2974）。
- 接受 `CanvasDoc` 并遍历 `doc.nodes` 的函数，要在名称或签名中声明其页面范围。
- 工件（Artifact）比任何项目活得都久：其记录位于 `stateRoot()/artifacts/` 下，绝不在 `workspaceRoot()` 下，`teardownProject()` 不碰它，也没有任何东西清理它。只有设计师删除它才会移除一个。该目录旁边的索引说明存在哪些工件，其中的每个字段也都在清单中，因此索引可以重建。
- 只有当 `main/frames/` 将访客页面识别为开发画框（`http:`、`https:`、`about:blank`）时，它才会获得 Onlook 的 preload 和画框会话；其它任何内容都在 `persist:studio-artifacts` 中加载，没有桥接。`main/artifacts/session.ts` 是唯一在该会话上注册 `webRequest` 的模块，因为每个会话每个事件只有一个监听器生效，而工件 CSP 是常量，绝不从请求构建。在 scheme 上设置 `bypassCSP` 会毁掉这一切。
- 面向编码智能体的工具是一个库，而不是包脚本：运行中的应用通过诊断网关、类型化桥接和 `@studio/fixtures` 访问。Fixtures 通过调用产品自身的代码创建状态，绝不复制它。
- 编码智能体在任务中途写的一次性脚本放在其 worktree 的 `.scratch/` 中，或者在它导入渲染进程模块或 React 时放在所属 workspace 包的 `.scratch/` 中（ONL-2376）。该目录被 Git 忽略，因此脚本永远不需要清理。`check:scratch` 拒绝名字像一次性脚本的已跟踪文件，以及 `tests/e2e/` 或 `tests/live/` 下没有运行器后缀且不属于其库的脚本。把这类脚本移到 `.scratch/`；不要把它改成运行器会收集的后缀。
- 诊断网关暴露应用状态和渲染进程的操作，只在未打包的构建中打开。`main/diagnostics/gate.ts` 决定此事，其它任何东西都不决定；打包构建不添加调试开关、不注册处理器、也不携带网关标志。它不是安全边界：Chromium 自带的 `--remote-debugging-port` 仍会打开已签名构建的整个 preload 桥接，没有 Electron fuse 能关掉它。
- 每个检查在本地和 CI 中都运行。

## 结构

- 每个组件都仅凭 props 自行渲染。如果某个导入阻止组件在应用外渲染，就修好那个导入。
- 界面从已加载的数据渲染：挂载时不读取，不做等待请求的导航。
- 如果你需要挂载组件来检查其状态行为，说明状态已移入组件；把它移回外面。
- 文件的大小与其唯一职责所需相当。
- 保留但不被调用的代码带有 `@parked ONL-xxxx`。没有工单就是死代码，应删除。
- 不要上线一个什么都不做的控件。

### 渲染进程分层

`apps/studio/src/renderer/src` 下的每个文件夹和根文件、它旁边的 lab、三个 UI 包以及字符串包，都属于四层之一。文件只能从自己的层及其之前的层导入。一个功能绝不导入另一个功能；两个功能共享的东西属于 kit 或 shell。测试除外。

| 层 | 属于此层的内容 | 成员 |
|---|---|---|
| kit | 不认识任何项目和界面的部件 | `agents`、`assets`、`fan`、`flags`、`icons`、`menu`、`overlay`、`panel`、`perf`、`reorder`、`replay`、`shortcuts`、`theme`；根文件 `AstryxLanguage.tsx`、`FailureDialogBody.tsx`、`RegionErrorBoundary.tsx`、`RenameField.tsx`、`attachments.ts`、`bridge.ts`、`capabilities.ts`、`env.d.ts`、`errors.ts`、`inputModality.ts`、`log.ts`、`mirror.ts`、`nodeLabel.ts`、`reducedMotion.ts`、`refusal.ts`、`restingMock.ts`、`setupStepNames.ts`、`tabIdentity.ts`、`tooltipWarmth.ts`、`useLatestRef.ts`；文件 `settings/derive.ts`；`packages/chat-ui`、`packages/git-ui`、`packages/i18n`、`packages/onboarding-ui` |
| shell | 功能周围的窗口：每个区域都要读取的存储、面板、侧栏、栏 | `activation`、`agent`、`app`、`chrome`、`diagnostics`、`git-status`、`notifications`、`panels`、`rail`、`topbar`、`workspace`；根文件 `ParkedScreen.tsx`、`heldProject.ts`、`layout.ts`；文件 `settings/store.ts`、`sidebar/footStore.ts`、`tips/early.ts`、`tips/lifetime.ts`、`tips/moment.ts`、`tips/onScreen.ts` |
| features | 用户做的一件事 | `agent-setup`、`agentStatus`、`canvas`、`chat`、`cloud`、`code`、`create`、`github-import`、`login`、`onboarding`、`project-setup`、`projects`、`report`、`server`、`settings`、`sidebar`、`task-manager`、`telemetry`、`tips`、`tour` |
| entries | 视图或开发工具的起点，也是功能被组合的唯一场所 | `main.tsx`、`boot.ts`、`Root.tsx`、`App.tsx`、`chrome/entry.tsx`、`task-manager/entry.tsx`、`dev`、`testing`、`renderer/lab` |

`check:imports` 在 `scripts/check-imports.ts` 中以 `RENDERER_LAYERS` 和 `OUTSIDE_LAYERS` 保存此表。新增的文件夹或根文件在拥有对应行之前会使检查失败，因此其所在层在添加时就被选定。

目前打破分层的导入列在 `scripts/check-imports.layers.txt` 中，每行一条 `from → to`。列表只会缩短：不在其中的导入会失败，某行对应的导入已消失也会失败。`bun run check:imports --prune-baseline` 删除已消失的行，且永不新增一行。`bun run check:imports --layers` 按层对和文件夹对统计剩余项。

### 组件样式表

组件旁边的样式表持有该组件的规则；`renderer/src/styles.css` 和 `renderer/src/theme/studio.css` 被每个页面加载，并持有其余规则。把组件样式表中的 class 交给 `className` 或 `classList` 的文件，要自己导入该样式表，这样无需另一个模块先加载样式表，它也能获得样式。两个样式表都命名的 class 在两处都合适。测试除外，只出现在查询、测试 id 或注释中的 class 不算数。

`check:imports` 在 `scripts/check-imports.styles.txt` 中列出目前违反此规则的文件，每行一条 `file → sheet`，遵循分层列表的规则：列表只会缩短，`--prune-baseline` 删除已消失的行。新增导入可能会让某个样式表在构建后的 CSS 中提前；对比构建前后的样式表。

### 主进程叶子模块

`main/state`、`main/log`、`main/flags` 和 `main/telemetry` 是主进程的叶子，按从低到高排列。叶子的文件从应用源码中只导入基础文件、自己所在的文件夹以及之前的叶子。叶子需要从其上层次获得的东西，都作为参数由 `main/index.ts` 传入。测试除外。

`check:imports` 在 `scripts/check-imports.ts` 中以 `MAIN_LEAVES` 保存顺序，以 `MAIN_BASE` 保存基础文件。目前违反此规则的导入列在 `scripts/check-imports.leaves.txt` 中，并遵循分层列表的规则：列表只会缩短，`--prune-baseline` 删除已消失的行。

## 性能

大多数改动不需要考虑速度。少数几类改动一次性看不出代价，但在重复出现或随项目增长时会累积：

- 在每个轮次、按键、指针移动、缩放步进或画框上运行的工作；
- 一个定时器、轮询或监视器，在用户什么都不做时持续产生开销；
- 遍历每个节点、画框或文件的循环，在 fixture 上很快，在真实项目上很慢；
- 任何加入启动或打开项目流程的东西。

当改动属于其中一类时，在一个大项目上试一下，留意是否有任何地方感觉更慢，并在 PR 中说明你看到的情况（ONL-2974）。

## 分析

改变用户能做什么或能做到多远的的功能，要在上述遥测规则之内一并发布分析事件。事件定义在 `apps/studio/src/main/telemetry/events.ts` 中。

事件记录发生了什么，其属性是观察到的内容：计数、枚举、哈希。结论在 PostHog 中得出，在那里定义可以在不发布新构建的情况下更改，并且仍然适用于所有已发送的事件。当某个值无法发送时，应用发送由它派生的事实，而非结论。事实只覆盖它能看到的范围，之后的任何查询都无法恢复它错过的内容：`files_changed` 统计编辑工具的目标，因此智能体通过 shell 命令写入的文件不计入任何地方（ONL-2974）。
