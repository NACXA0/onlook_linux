# workspace

- 来自 `workspace.created.copy`：新项目对话中的第一条消息，说明 Onlook 的副本来自哪里。`{repo}` 是用户的代码库，`{project}` 是新项目的名称，各自绘制为芯片；把它们放在句子需要的地方。它让人安心：用户自己的文件夹是被拷贝的，没有被改动。
- 来自 `workspace.created.branch`：跟在 `workspace.created.copy` 之后。`{branch}` 是 Onlook 为项目创建的 git 分支，`{base}` 是它起始于的用户代码库分支，两者都绘制为芯片。
