# project

- 来自 `project.create.planning`：项目对话中的项目配置进度，每个阶段一行。`{repo}` 是文件夹的名称，显示为芯片；把它放在句子需要的地方，默认不要放在末尾。失败的行命名阶段；`next` 行说明重试为它做什么。
- `project.create.copy.*` 是拷贝失败，每条都以用户接下来做的一件事结束。说明重新选择文件夹的行显示在 `project.create.chooseFolder` 按钮旁边，该按钮打开文件夹选择器；说明点击重试的行显示在 `project.create.retry` 旁边。`project.create.details.show` 和 `.hide` 标签按钮下方打开 Git 自己措辞的控件。
