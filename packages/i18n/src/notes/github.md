# github

- 来自 `github.waiting.body`：组织在浏览器中的 GitHub 上批准访问。用户回到此界面时，Onlook 会自行再次检查。
- 来自 `github.approval.body`：一个对话框，GitHub 访问只用一个词：每个提到访问或权限的 `github.*` 句子都用同一个词。
- 来自 `github.tokenLifetime`：GitHub 没有把 Onlook 所需的短期访问交给它；对用户来说，这是一次未成功的 GitHub 连接，值得稍后再试。
- 来自 `github.existing`：主语是用户选择的仓库：它已在此计算机上克隆，因此改为打开现有工作区。
- 来自 `github.error.destination`：选择器不提供保存位置，因此文件夹是 Onlook 自己的，用户唯一的动作是再试一次。
- 来自 `github.error.existing`：Onlook 无法读取这台计算机上已有那些项目，因此无法说明该仓库是否是其中之一。没有克隆任何东西。
- 来自 `github.error.cleanup`：克隆失败，其半完成的副本无法移除。不要求用户做任何事：Onlook 下次启动时会移除它。
- 来自 `github.repositories`：仓库列表本身的名称，键盘到达时朗读。不是屏幕上的标题。
- 来自 `github.cloneProgress`：进度条的名称，朗读且从不显示。它命名进度条测量什么，因为其上方的屏幕上已有“克隆中…”。
- 来自 `github.access`：该按钮在浏览器中打开 GitHub，用户在那里选择 Onlook 能看见哪些仓库。同一个按钮出现在连接界面、克隆失败之后以及列表末尾。
- 来自 `github.connect.body` 和 `github.noConnection`：有人可能在半完成导入后离开再读到这些，因此它们说明用户处于什么位置，以及按下按钮会做什么。
- 来自 `github.slow`：克隆是健康的，只是很大。它几秒后出现，且绝不替换失败消息。
- 来自 `github.accountChanged`：克隆运行时登录 Onlook 的账户变了，因此该克隆已消失，其仓库不属于此账户可列出。它只显示给替换了克隆停止账户的那个账户，覆盖在选择器所显示内容之上，并一直保留到用户按下什么；下一步该做什么已在那个界面上，因此该行只说明发生了什么。
- 来自 `github.blocked.sso` 和 `github.blocked.approval`：组织策略阻止克隆本身，不同于 `github.archived`，后者只是警告。标签位于行右边缘并保持简短。
- 来自 `github.import`：对话框的标题。
- 来自 `github.archived.body`：已归档的仓库仍可克隆。GitHub 阻止推送更改；这不是导入失败。
- 来自 `github.open`：该操作对已在此计算机上的仓库是“打开项目”，而不是再次克隆。
- 来自 `github.ready`：通知在仓库的新项目完成启动时命名该仓库。保持 `{repository}` 不变。
