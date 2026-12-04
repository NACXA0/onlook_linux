# 指令

Onlook 发给智能体模型的每一句话都住在这个目录里，只有两处例外：Onlook 各工具的说明（`main/agent-host/studio-tools.ts`）和每个启动器的简报（`main/starter/adapters/`）。

文本以三种方式之一到达模型：

- **简报。** `context.ts` 中的 `briefing()` 从它导入的模块组合而成。它被追加到系统提示词之后：Claude SDK 的 `systemPrompt.append`，Codex 的 `developer_instructions`。
- **随提示词附带的上下文。** 附着在一条消息上的文本，只有模型能看到；由 `main/agent-host/index.ts` 决定何时附加。
- **Onlook 代表用户发送的提示词**，带有 `origin: 'studio'`。

这些都是纯字符串模块。这里没有任何东西从 `main/` 或 `renderer/` 导入，因此两个进程都能使用它们。

## 文本的规则

**说用户想要什么，而不是怎么做。** 提示词陈述什么应当成立，把方法留给智能体，因为它能读仓库而 Onlook 不能。提示词中写方法曾把智能体带入死循环（ONL-2065）。

**补充用户的设置，不要替换它。** Onlook 的指令与项目自身的约定并存。Claude 把项目的指令、技能、命令和智能体提示词作为文本读取，但不读其设置、hook、MCP 启动设置或可执行的 frontmatter，项目的命令也不运行 shell 预处理器。Codex 开始时把项目标记为不受信任。打开文件夹绝不运行其中的程序。

**每个问题都附带建议。** 智能体提出的问题以它会做什么开头，这样赶时间的用户一点就能回答。playbook 的 `ask` 有 `recommend` 字段。两个 Harness 的措辞只在 `harness.ts` 的提问行上不同。
