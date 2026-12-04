# @studio/git-ui

git 状态用的 Astryx 组件：chrome、card 和 preview 尺寸的标签，卡片的状行，以及标签的下拉菜单和工具提示。预览标签显示状态标签，不带交互控件，无论有无拉取请求。每个组件都从 `GitPillState` 或 `GitCardStateId`，加上字符串和回调渲染。

## 规则

- **Props 是 `state.ts` 中的状态类型和普通回调。** 绝不是测量值、store 句柄、`window.studio` 或来自 `apps/studio/src/main` 的任何东西；`bun run check:imports` 强制执行这一点。唯一例外是 `derive.ts`，它把 `@studio/events` 中的 `GitMeasurement`、`GitSnapshotRow` 和 `GitPillDefaults` 转换成那些状态。主进程从不导入此包，除非是一个主进程侧测试，断言某个测量值派生为什么，这项检查予以豁免。
- **字符串是一个 prop 包**（`GitStatusStrings`）。应用通过 `t()` 填充它；showroom 使用一个桩。
- **颜色是 `var(--studio-git-*)`**，在应用的 `styles.css` 中声明，并在 `palette.ts` 中映射一次，因为 Astryx 的主题 token 是封闭集合。组件中不带十六进制值。
- **字形是 props。** 该包看不到应用的图标，因此分支、折叠箭头、勾选和注意字形以 `ReactNode` 传入。
- **测试用 `react-dom/server` 静态渲染。** `bun run showroom git` 显示带交互的组件。

Astryx 组件不能在这里 swizzle：swizzle 会生成本仓库不编译的 StyleX 源码，结果会无样式渲染且不报错。
