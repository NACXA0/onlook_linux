# @studio/chat-ui

对话用的 Astryx 组件：`@studio/events` 类型进，JSX 出。

## 规则

- **Props 只使用 `@studio/events` 类型**：`StudioEvent`、由它们派生的投影（`TranscriptItem`、`ToolCallView`、`SessionState`）以及普通回调。绝不是 Agent SDK 消息对象、Electron `IpcRenderer` 或 store 句柄。
- **无副作用。** 无 IPC、无 `window.studio`、无 fetch、无比一次渲染活得更久的定时器。需要数据的组件接收 prop；接线位于 `apps/studio/src/renderer` 中。
- **字符串是一个 prop 包**（`strings.ts` 中的 `ChatStrings`）。应用通过 `t()` 填充它，因此组件中不写任何被渲染的字符串。
- **只用 Astryx 和 StyleX。** 不用 Tailwind、不用单独的 CSS 文件、不用重复 token 的内联样式。
- **每个组件都能自行渲染**，不依赖应用的其余部分。

Astryx 组件不能在这里 swizzle：swizzle 会生成本仓库不编译的 StyleX 源码，结果会无样式渲染且不报错。
