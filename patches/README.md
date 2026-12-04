# 补丁

Bun 在安装时应用这些补丁；根 `package.json` 中的 `patchedDependencies` 列出它们。

- `@astryxdesign/core@0.1.9`：当 `globalThis.__astryxTooltipIsWarm()` 返回 true 时，工具提示无延迟打开。`apps/studio/src/renderer/src/tooltipWarmth.ts` 设置该 hook，因此从一个工具提示移到相邻的另一个时不会再等待。
- `@xyflow/react@12.11.2`：节点尺寸观察器收集其更新，并在下一个动画帧中应用一次，并在卸载时取消待处理的帧。画布节点的测量随后在观察器自身的传递之外稳定下来。
- `electron-vite@5.0.0`：当 stdout 不是终端时，`clearLine` 提前返回，因为那里不存在 `process.stdout.moveCursor`。
