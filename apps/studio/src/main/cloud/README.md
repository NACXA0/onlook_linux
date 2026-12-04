# 云提供方

Onlook 的账户、团队和其它托管服务来自一个单独构建并在构建时插入的提供方模块。源码构建插入 `local.ts`，它什么都不做，也不要求登录。

## 提供方 API

`provider-api.ts` 是提供方可以导入的 `main/` 下唯一模块。它按名字重新导出契约类型、状态发布器、报告错误，以及状态文件夹和文件服务，其它什么都没有；`main/` 下的其它一切可以不经通知地改变。编辑器本身从不导入它（`check:imports`）。

当某项改动会破坏针对前一版本构建的提供方时，`PROVIDER_API_VERSION` 就提高：删除或重命名一个名字，或改变一个签名。新增名字不会提高它。提供方将其与自己编写时对应的版本比较，不匹配时让自己的构建失败。`provider-api.test.ts` 固定导出的名字和该模块打包的文件。

`provider-fake.ts` 在内存中为测试实现契约：`createFakeProvider()` 按测试的设置作答，并记录每次调用。

## 提供方导出的内容

`@onlook/cloud-provider` 槽位在构建时解析；没有运行时选择。`apps/studio/electron.vite.config.ts` 中的 `createStudioConfig({ providerEntry, edition, defines })` 围绕一个提供方构建 Onlook，无选项时即为源码构建。

- `createOnlookClient(options)` 返回一个 `OnlookClient`（`client.ts`），带一个不含 token 的 `session` 和一个实时的 `me` 快照。主进程持有一个实例；标签页通过桥接订阅。画框不获得云桥接或凭据。
- `identity: CloudIdentity` 负责浏览器登录、会话恢复、刷新和凭据存储。主进程接收身份元数据、是否存在会话以及变更通知，绝不接收 token。`signIn(method)`、`signOut()` 和 `deleteAccount()` 与后端无关。
- `capabilities` 命名提供方能做什么：`account`、`teams`、`github`、`report`、`survey`、`updates`、`links`。缺失的名字就是它不具备的能力。主进程对每个视图读取一次，并传入该视图的加载查询（`packages/events/src/tab-birth.ts`），渲染进程通过 `capable()`（`renderer/src/capabilities.ts`）读取它们，因此提供方无法服务的界面永远不会被绘制。没有 `capabilities` 导出的提供方获得 `capabilities.ts` 中的默认值。
- `flag(key)` 可选地回答功能开关。主进程在任何渲染进程挂载前对 `FLAGS` 中的每个键询问一次，并在本次启动中保留答案。`flagOn` 依次解析 `STUDIO_FLAGS`（`key` 开、`-key` 关）、提供方的答案、构建默认值。已退役的键不决定任何事（`RETIRED_FLAGS`）。
- `checkLaunchSession(signal)` 可选地报告存储的会话是 `valid`、`unavailable` 还是 `ended`（`expired`、`revoked` 或 `ended`）。只有确定的答案才可以是 `ended`；网络失败、超时或错误响应都是 `unavailable`。该检查绝不删除凭据。在 `ended` 时，主进程记录 `session_ended_at_launch` 并清除存储的身份（`launch-session.ts`）。
- `onSignInFailure` 报告提供方已吸收的登录失败。它携带一个方法和来自 `SIGN_IN_FAILURE_CODES` 的代码，其它什么都没有，主进程在到达时检查两者。
- `submitReport` 携带一张经过验证的图片发送报告表单。

## 身份与存储的账户

Onlook 的身份不指名任何供应商：`{ email, name?, source, subject?, previousSubject?, pictureUrl? }`。`subject` 是提供方对该账户的 id，也是遥测的 distinct id。较旧的提供方交出以供应商命名的字段；只有 `main/identity/store.ts` 和 `main/identity/provider-shape.ts` 读取它们并转换成中性的名称。

记录是 `account.json`（未打包的 macOS 构建为 `account-development.json`）。较旧的构建只读写 `identity.json`，因此：

- 写入先写旧版文件，再写带 `mirrored: true` 的 `account.json`。
- 读取绝不写入。可读的旧版记录与 `account.json` 不同时以旧版为准，因为只有较旧的构建会单独写该文件。`mirrored` 记录若其旧版文件已消失，说明是被较旧的构建退出了登录。
- 退出登录和删除账户会擦除两者，先擦旧版文件。
- 由更新版本写入的文件绝不被替换或擦除。

存储的记录只是一个声称。只有当服务器的 `me` 同意时，它才命名会话的账户，而删除需要服务器当前的回答。遥测也以同样方式等待：事件在服务器命名账户前排队且没有 distinct id，若第一次刷新前仍无回答，则以本次启动自己的 id 发出。`unreadable` 的会话变化不是退出登录，因此元数据在它之后仍然存在。

## 旧构建

主进程把构建的提交计数（来自 `scripts/version.ts`）传给提供方。当服务不再支持该构建时，客户端发布 `updateRequired`，渲染进程用更新界面覆盖编辑器。本地不会重置任何东西。
