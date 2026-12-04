# @studio/onboarding-ui

引导用的 Astryx 组件：带标志的智能体磁贴、Claude 和 ChatGPT 各种状态的配置对话框，以及对话框版和对话版的登录卡片。每个都从 `state.ts` 中的状态类型，加上字符串、字形和回调渲染。

## 规则

- **Props 是 `state.ts` 中的状态类型和普通回调。** 绝不是探查结果、store 句柄、`window.studio` 或来自 `apps/studio/src/main` 的任何东西；`bun run check:imports` 强制执行这一点。
- **字符串是一个 prop 包**（`OnboardingUiStrings`）。应用通过 `t()` 填充它（`renderer/src/onboarding/uiStrings.ts`）；该包的测试使用 `fixtures.ts` 中的桩。
- **字形和标志是 props。** 该包看不到应用的图标，因此智能体标志、头像字形和加载指示器以 `ReactNode` 传入。磁贴标志使用主题的彩色图标 token。
- **智能体的键是 `HarnessId`**（`'claude' | 'codex'`）。用户读到的是“ChatGPT”；键保持 `codex`。
- **测试用 `react-dom/server` 静态渲染**，对话框内联。`bun run showroom onboarding-ui` 显示模态框。

Astryx 组件不能在这里 swizzle：swizzle 会生成本仓库不编译的 StyleX 源码，结果会无样式渲染且不报错。
