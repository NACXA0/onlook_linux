# 错误归属

每个被捕获的错误都标明归属，只有 `owner: 'ours'` 会发送到错误追踪。由用户环境造成的问题，例如连接断开、只读卷或磁盘已满，留在本地日志中。任何无法识别的东西都算我们的：未知的网络代码或损坏的更新器仍可能是 Onlook 的 bug。

环境类情况列在 `packages/events/src/error-classification.ts` 中，由 `failureOwner` 判定。完全匹配的 ResizeObserver 循环提示会在渲染进程发送前被丢弃。

从 `initLog` 起，`main/log/` 在每个构建中都持有 Onlook 自己 stderr 上的 `error` 监听器，因此那里的写入失败是带 `owner: environment` 的本地警告，而不是未捕获异常（ONL-2944）。其它任何地方出现的裸 `EPIPE` 仍然算我们的。

这里不发送路径、文件内容、原始 stderr 或崩溃转储。消息和堆栈经过现有的清洗器，主进程会再次清洗渲染进程的报告。
