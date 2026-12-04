# 遥测属性

## 性能

输入摘要只把 Event Timing 条目归属于同一测量窗口内被捕获的、非合成中的键盘交互。指针交互以及不匹配或已退役的条目不会进入输入分桶。慢交互保留计时和布局测量，但无脚本归因。

资源读数每五分钟运行一次。第一次读数立即发送；后续报告汇总最多十二次读数或一小时，关闭时发送部分报告。现有的内存、CPU、进程数、标签页数和 webview 数字段保存中位数；其 `_min` 和 `_max` 同伴保存极值。`sample_count` 统计成功读数，`window_ms` 汇总其测量的持续时间。机器状态标签描述最新一次读数。

`tab_mb_max` 和 `tab_mb_median` 是一次读数中最大和居中标签页的值，每个标签页连同其画框一起计算，并且在一份报告中保持该含义；`tab_mb_max_min` 和 `tab_mb_max_max` 约束整个窗口内最大标签页的范围。因此标签页类别自己的 `tab_mb` 不带 `_min` 或 `_max`，因为对其取 `_max` 会得到名为 `tab_mb_max` 的字段已经持有的值。

一次读数总是从 `app.getAppMetrics()` 在进程内获取 Electron 自己的进程（包括画框）。macOS 和 Linux 还会读取 `/bin/ps` 以获取 Onlook 在 Electron 之外启动的进程。Windows 不读进程列表，因为它提供的每个列表都要为每次读数运行一个程序，而一次测量不能有这个代价：在那里 `claude_cli_*`、`codex_*` 和 `terminal_*` 为 `null`，绝不是 `0`，`dev_server_*` 覆盖 Onlook 启动的监督器而非它运行的命令，`total_mb` 和 `total_cpu_pct` 只覆盖 Electron 的进程。报告中窗口内没有任何读数能进行的测量，在其 median、`_min` 和 `_max` 中保持 `null`。只有固定的进程类别进入遥测；没有命令行、路径或进程名进入。

取消退出会让采样保持活跃。接受退出会在遥测关闭前刷新部分报告。关闭分析会停止采样并丢弃未上报的读数；重新开启会开始新的 CPU 基线和报告窗口。

工具进程退出携带白名单内的 `utility_service`，绝不是原始服务名。画布报告保留每个窗口的 p50、p95 和 p99 帧间隔。每个窗口的百分位数无法精确重建跨窗口的合并百分位数。

## 工作区属性

关于工作区的事件携带两个属性。两者都不包含仓库名、URL、路径或账户 id。

| 属性 | 定义 | 用途 |
| --- | --- | --- |
| `project_id` | `sha256(repoIdentity)` 的前 16 个小写十六进制字符 | 跨安装按仓库分组活动。它既不标识项目，也不标识安装。 |
| `workspace_instance_id` | `sha256(installId + repoIdentity)` 的前 16 个小写十六进制字符 | 统计每次安装中不同的工作区。同一次安装中同一工作区的项目共享它；同一仓库在另一次安装上得到不同的值。 |

`repoIdentity` 是工作区的规范身份；对于 git 导入，是规范化后的主机、组织和仓库。`installId` 是 Onlook 持久化的 `install-id`，不是分析的 distinct id、账户 id 或会话 id，因此登录或退出不会改变它。

当你拥有工作区记录时使用 `workspaceTelemetryProperties(repoIdentity)`，包括注册前和移除后；对于已注册的项目使用 `resolveWorkspaceTelemetryProperties(workspacePath)`；对于未知路径它不返回任何属性。在同一事件上发送两者。渲染进程发送其 worktree 引用，主进程解析这些值；主进程绝不从渲染进程接受任何一个值。`workspace_instance_id` 出现之前的事件不会被回填。

## 开关属性

开关解析后捕获的每个事件都携带 `FLAGS`（`packages/events/src/flags.ts`）中每个键的 `$feature/<key>`，即本次启动解析出的值。更早捕获的事件以及身份事件不携带任何开关。值在事件排队时随事件存储，因此在下一次启动时发送的一批事件保留那次启动自己的答案。

## 网站归因

`onlook://web-link` 和 `onlook://attribution` 把网站访客关联到此安装，但不合并分析人物：两者都不改变 Onlook 的 distinct id，也不标识、别名或合并网站 id。云发送 `onlook://web-link`。

`attribution.ts` 验证查询并设置限制。每个 scheme 只接受自己的键名：`onlook://web-link` 按它设置的 person 属性命名每个值（`ph_id`、`first_utm_source`、…、`first_landing_page`），而 `onlook://attribution` 和登录回调使用 `ph_id`、`utm_*`、`initial_referrer`、`initial_referring_domain` 和 `landing_page`。未知或重复的键以及格式错误的值会被拒绝，URL 被缩减为源和路径。携带 `first_*` 键的登录回调会整体被拒，无效归因绝不会导致登录失败。

在 `web-attribution-link` 开关关闭时，Onlook 发送 `web_attribution_candidate`，关闭 person 处理。开启时，Onlook 设置 `website_person_id` 和首次接触值一次（`$set_once`），然后发送 `web_attribution_linked`。每次安装保留第一个有效的网站 id，绑定到已验证账户的链接不能被另一个使用。回执在事件排队前写入，因此状态文件无法写入意味着没有链接，而不是每次启动一个链接。

## 引导

`onboarding_screen_shown` 和 `onboarding_screen_passed` 命名界面（`packages/events/src/onboarding.ts` 中的 `ONBOARDING_SCREENS`）。只有当登录提示没有覆盖该界面时，该界面才算被显示。`visit` 大于 1 表示用户用“返回”回来了。`is_first_launch` 与 `app_opened` 上的读数相同。

`onboarding_survey_answered` 携带来自 `FOUND_US_OPTIONS` 的问题键和选项键；任何其它答案在这里都不发送。为“其他”输入的文本会随答案发送给提供方，绝不作为使用数据发送；只有 `has_detail` 记录它存在。person 属性 `found_us` 保留第一个答案。调查界面仅在提供方声明 `survey` 能力时出现，且答案只对已登录账户记录。
