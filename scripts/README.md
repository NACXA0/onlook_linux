# 脚本

根 `package.json` 命名每个命令，本文件说明每个命令的用途。打包命令（`build:dmg`、`build:dmg:dir`、`build:windows`）的说明就在 `package.json` 中它们旁边。

## 检查

### `verify`

打开拉取请求前运行此命令。它依次运行 Node 版本检查、`check:secrets`、`check:publication`、`typecheck`、`test:unit`、`test:pty`、`check:strings`、`check:imports`、`check:unused`、`check:scratch`、`check:lint`、`check:react` 和 `build`，并在第一个失败处停止。它需要 `PATH` 上的 Node 24。

CI 在 `.github/workflows/ci.yml` 中以具名步骤运行同样的脚本。只给其中一个添加检查而另一个没有，会让它们失去同步。

### `check:secrets`

用 Gitleaks 扫描已跟踪文件和 Git 历史中的凭据。它下载 `secrets.ts` 中固定的扫描器版本，并在解压前检查归档的 SHA-256。网络、校验和、扫描器以及不完整历史的错误都会使检查失败。只打印计数和脱敏后的位置，密钥不会被发送到任何地方进行验证。

扫描覆盖已跟踪的工作文件、附注标签的消息，以及包含已删除文件、合并差异和提交消息的历史。具体哪些历史取决于 `PREVIOUS_PRODUCT_LAST_COMMIT`，即 `secrets.ts` 中前产品历史结束处的完整 SHA：

- 当该提交是 `HEAD` 的祖先时，扫描覆盖 `<that commit>..HEAD`。其它分支不扫描；要逐个检出以扫描。
- 否则覆盖所有分支和标签上已获取的全部历史。

仅当该提交是 `HEAD` 的祖先且其后的每个提交都已获取时，浅检出才能通过；任何其它浅检出都会失败。被忽略和未跟踪的文件不扫描，因此先把新文件加入 Git。

`.gitleaks.toml` 扩展了扫描器的标准规则。其例外同时匹配路径和值：顺序测试 token、键盘快捷键、公开的 RFC 6455 握手 nonce，以及遥测调用点的分析摄入密钥。摄入密钥可以提交事件，但不能读取数据或管理账户。内联抑制注释和 `.gitleaksignore` 不被认可。没有任何具体规则识别的密钥落到通用规则，该规则会跳过任何包含其停用词（如 `dead` 或 `feed`）的值，因此大约每 500 个随机十六进制密钥中有一个能通过。

通过扫描并不意味着泄漏的凭据安全：即使删除了文件，也要撤销或轮换它。

### `hooks:install`

把此克隆的 `core.hooksPath` 设置为 `.githooks`，其 `pre-push` hook 运行 `check:secrets`、拒绝直接推送到 `main`，并拒绝推送检出 `HEAD` 之外的修订。它拒绝替换另一套 hook 设置；请把检查加入那套设置。要卸载，运行 `git config --local --unset core.hooksPath`。

### `check:publication`

读取已跟踪文件，包括隐藏文件、符号链接目标和资产字节，并在发现个人主目录路径和指向团队工具的私有链接时失败。它还能抓住百分号编码路径、JSON 转义和 UTF-16 元数据。`check-publication.ts` 按精确路径列出隐私测试 fixtures 中允许的虚构用户名。公开的 Figma 连接器源及其 `/mcp` 端点被允许。失败显示位置和类别，绝不显示匹配到的值。未跟踪和被忽略的文件不检查。

它还统计托管服务供应商名称（`VENDOR_NAMES`），不区分大小写，检查已跟踪路径和文本。`check-publication.vendors.txt` 以 `file → name count` 列出当前使用情况。未列出的使用会失败，所列行的使用已消失也会失败，直到 `bun run check:publication --prune-vendors` 调低或删除它。修剪永不新增行或提高计数。`bun.lock`、`NOTICE` 和生成的 `compliance/dependencies.json` 不计入。

该检查不读取 Git 历史、GitHub 讨论、压缩资产的元数据或散文的含义。

### `check:strings`

检查字符串目录。当某个英文键在源文件中没有引用，或放错了区域文件时失败。它会列出（但不失败）每个占位符与英文不同的译文值；这样的值会显示英文，直到下一次 `translate`。当键的裸文本以任何引号出现在源文件中时，即视为被引用。

### `check:imports`

检查源码边界。它把 Claude Agent SDK 留在 agent host 内，把直接的 React effect 挡在画布 shell 之外，让渲染进程的导入沿其分层进行（[CODING.md](../CODING.md)，Renderer layers），并阻止主进程的叶子导入其上层（Main leaves）。使用组件样式表中 class 的渲染进程文件必须导入该样式表（Component sheets）。`check-imports.layers.txt`、`check-imports.leaves.txt` 和 `check-imports.styles.txt` 列出目前违反各规则的文件，这些列表只会缩短。

`--layers` 统计条目。`--prune-baseline` 删除导入已消失的行。该检查匹配文本，因此可能漏掉运行时构建的导入，但它从不报告合法的静态导入。

### `check:unused`

用 knip 检查未使用的代码。当某个源文件无人导入、某个导出或导出类型无其它文件读取、或某个依赖无人使用时失败。`knip.jsonc` 命名入口点并给出每个例外的原因。测试文件是入口点，因此只有其测试使用的导出视为已使用。保留但不被调用的代码带有 `@parked ONL-xxxx`（[CODING.md](../CODING.md)），不会报告。

### `check:scratch`

检查一次性脚本。当任何位置出现已跟踪的 `.scratch/` 路径或 `.scratch.*` 名称，或 `tests/e2e` 或 `tests/live` 下有该处没有测试运行器收集的脚本文件时失败。它只读取已跟踪文件，且只检查这些位置。

### `check:lint`

oxlint。错误会失败；警告是可见的积压。抑制写在 `.oxlintrc.json` 中，每条都带原因。

### `check:react`

用 react-doctor 做 React 质量扫描。`doctor.config.jsonc` 保存其范围和每个非默认选择。它离线运行：`--no-telemetry` 关闭工具自身的遥测，`CI=1` 让它不等待输入。版本精确固定，提高它意味着要审查新规则。

## 测试

### `test`

依次运行 `test:unit`，然后 `test:pty`，这样失败时能指明来自哪个运行器。

### `test:unit`

单元测试，在 min(cores, 4) 个槽中每个文件一个 Bun 进程。`--jobs N` 设置槽数，其它参数按路径子串过滤。失败会指名其文件和测试。

它设置 `GIT_CONFIG_GLOBAL=/dev/null`：fixtures 构建真实的 git 仓库，全局 `core.hooksPath` 会覆盖它们的 hook 并拖慢每次提交。

### `test:report`

运行单元测试，将结果写为一份 JUnit 报告，输出到 `$JUNIT_REPORT_PATH` 或 `.test-results/unit.xml`。`test:unit` 上的 `--junit <path>` 作用相同。

### `test:focused`

`test:unit` 过滤到你指定的路径，用于快速迭代。它不能替代 `test`。

### `test:pty`

必须在 Node 下运行的测试，因为 Bun 未模拟应用依赖的某些运行时行为。两者不一致时，以 Node 为准。它像 `test:unit` 一样设置 `GIT_CONFIG_GLOBAL=/dev/null`。

### `test:windows`

测试行为属于 Windows 自身的代码：先在 Node 下测开发服务器和更新签名，再在 Bun 下测 GitHub 导入克隆，因为在那里它通过不同的传输方式获取凭据。CI 在 Windows runner 上运行它们。

### `test:wide`

同时运行单元、Node 和浏览器测试以及构建，然后在一个已启动的应用上运行核心流程端到端测试（`tests/e2e/spine.e2e.ts`）。每个子进程都写在一个私有 `TMPDIR` 下，运行失败时会指名它留下的任何进程、端口或路径。它会占满整台机器，因此单独运行。

### `test:sdk`

针对真实模型运行测试。会消耗 token，只在有意为之的时候运行；没有其它命令运行它们。未登录时套件跳过并说明缺少什么。

### `test:e2e`

构建应用，然后用 Playwright 驱动构建好的应用（而非开发服务器）。它以无头模式运行。

### `test:e2e:only`

不带构建的 `test:e2e`，用于处理测试规格本身。

### `test:e2e:packaged`

同样的规格，针对由 `build:dmg` 打包的应用。硬化运行时和 asar 解包失败只会在这里显现。

## 开发者工具

### `showroom`

在临时状态和临时 Chromium 配置上运行一个开发者工具：`showroom <name>[:<category|scenario>]`。`--list` 列出各个展厅，它们位于 `apps/studio/src/renderer/src/dev/showroom/`。

### `scenario`

在临时状态上以具名的首次运行状态打开应用，窗口可见：`scenario <name>`、`--list`、`--stop`。再次运行同名会重置它。脚本改用 `@studio/fixtures` 中的 `openScenario`。

### `dev:lab`

设计实验室：在 `http://localhost:5273`（或下一个空闲端口）的浏览器中显示应用的 chrome，并伪造 `window.studio`。`LAB_PORT` 设置端口。见 `apps/studio/src/renderer/lab/`。

### `reset:identity`

移除已签名应用和开发构建能写入的每个账户记录和会话文件，总是成组移除，因此下次启动会要求你重新登录。它遵循 `STUDIO_STATE_ROOT`。

### `translate`

把新增或修改的英文文案翻译到 `packages/i18n/src/translate/` 中每个有指南的语言，每次在指南前发送 `shared.md`。它直接调用 Anthropic API，需要 `ANTHROPIC_API_KEY`；`--dry-run` 不需要密钥。`i18n.lock` 记录每种语言每个键的译文所依据英文的哈希。占位符返回时已损坏的键重试一次，然后保持原样。

### `codex:schema`

从 Codex 二进制重新生成 Codex app-server 协议的已提交快照：`--bin <path> --out <file>`。`verify` 不运行它，因为仓库不包含该二进制。实验性字段总是包含在内，因此快照显示二进制接受什么，而不是哪些字段需要 `experimentalApi: true`。

### `codex:drift`

比较两份协议快照，以检查 Codex 版本变化。任何差异都会以 1 退出，因此版本变化总是会被阅读。快照旁边的已提交漂移控制文件是它的已知差异输入。
