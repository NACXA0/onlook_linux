# 页面探查

`@studio/fixtures` 中的 `installPageProbe(send, options?)` 和 `withPageProbe(target, use, options?)` 通过 CDP 记录每个 ResizeObserver 的构造位置、它交付的每次回调，以及页面的错误和未处理的拒绝，而不改动产品代码。类型在 `src/page-instrumentation.ts` 中。

```ts
import { installPageProbe } from '@studio/fixtures';

const probe = await installPageProbe((method, params) => session.send(method, params));
try {
  const snapshot = await probe.reload();
} finally {
  await probe.dispose();
}
```

- `send` 的会话必须保持附着，直到 `dispose()` 成功。`withPageProbe` 拥有自己的会话，并在关闭前释放探查器。
- 只记录目标的顶层文档。其它标签页、访客 webview 和子框架需要各自的 target。
- 探查器在每个新文档的脚本运行前对其插桩，也对当前文档插桩，但无法恢复安装前产生的观察器或错误。要覆盖启动过程请重载，或传入 `currentDocument: 'skip'`。每个 target 保留一个探查器。
- `read()` 返回当前文档的快照，如果此探查器尚未对其插桩则返回 `null`，且不清除它。每次导航都从空开始，因此要在导航前读取。
- 缓冲区保留最新的记录，上限为 `PageProbeOptions` 中的限制，并统计丢弃的内容。
- 探查器绝不改变页面所看到的内容：回调获得其原始参数，错误仍到达浏览器，`window.onerror` 不受影响。`dispose()` 恢复 ResizeObserver 构造函数，但期间创建的观察器继续运行，只是不再记录。
