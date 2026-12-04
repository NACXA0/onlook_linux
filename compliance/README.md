# 第三方清单

此文件夹存放第三方声明背后的清单。

## 文件

- `dependencies.json` 是依赖清单。每个条目包含包的版本、源 URL、声明的许可证、审查标志、保留的许可证文本以及证据哈希。由 `scripts/third-party.ts` 写入。

## 构建如何使用清单

`apps/studio/build/third-party.mjs` 列出每个生产构建中的包，并将其与 `dependencies.json` 比较。当清单中缺少某个包版本、其许可证或许可证证据不同、或 `NOTICE` 过时时，构建失败。

## NOTICE

根 `NOTICE` 保存随应用发布的第三方声明。`scripts/third-party.ts` 在写入清单的同一次运行中从 `dependencies.json` 渲染它。构建要求根 `NOTICE` 与清单完全一致，并将其复制到构建输出。打包会检查打包后的副本也与清单一致。

## 依赖变化后重新生成

在仓库根目录运行这些命令。没有 `package.json` 脚本包装它们。它们需要网络访问。

```sh
mkdir -p .scratch/cloud-notices
printf '%s\n' \
  "import { createStudioConfig } from '$PWD/apps/studio/electron.vite.config.ts';" \
  "export default createStudioConfig({ providerEntry: '$PWD/apps/studio/src/main/cloud/provider-fake.ts', edition: 'cloud' });" \
  > .scratch/cloud-notices/config.mts
(cd apps/studio && STUDIO_COLLECT_NOTICES=1 bun x electron-vite build --config ../../.scratch/cloud-notices/config.mts)
cp apps/studio/out/main/third-party.json .scratch/cloud-notices/main.json
cp apps/studio/out/preload/third-party.json .scratch/cloud-notices/preload.json
cp apps/studio/out/renderer/third-party.json .scratch/cloud-notices/renderer.json
STUDIO_COLLECT_NOTICES=1 bun run --cwd apps/studio build
bun scripts/third-party.ts .scratch/cloud-notices/main.json \
  .scratch/cloud-notices/preload.json .scratch/cloud-notices/renderer.json
bun run verify
```

第一次构建是围绕 provider fake 的云版本。第二次是源码版本。`STUDIO_COLLECT_NOTICES=1` 让构建把其包列表写入 `third-party.json`，而不与清单比较。`scripts/third-party.ts` 合并两个包列表并写入 `dependencies.json` 和 `NOTICE`。
