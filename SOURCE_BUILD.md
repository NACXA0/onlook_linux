# 在 Mac 上构建 Onlook 源码

Onlook 源码可在本地运行，无需 Onlook 账户、邮箱、云密钥或 `.env` 文件。若要对话，请在配置过程中连接你自己的 Claude Code 或 Codex 账户。这些提供方有各自的账户与订阅要求。

## 先决条件

- Apple 芯片或 Intel 的 macOS。
- Xcode Command Line Tools：如果尚未安装，运行 `xcode-select --install`。
- `PATH` 上有 Git、Node.js 24 和 Bun 1.4.2 或更新版本。仓库固定 1.4.2 以便复现检查；更新的 Bun 版本也能构建它。打包工具需要 Node，尽管构建脚本由 Bun 运行。
- 能访问网络以下载依赖并连接你的编码智能体。

用 `git --version`、`node --version` 和 `bun --version` 检查工具。

如果编译原生依赖时在 Mac SDK 中报告 `unknown architecture arm64e.x1`，在安装或打包前把构建指向一个兼容且已安装的 SDK，例如：

```sh
export SDKROOT=/Library/Developer/CommandLineTools/SDKs/MacOSX26.5.sdk
```

仅当该 SDK 已安装时才使用该路径；否则安装兼容的 Xcode Command Line Tools。

## 克隆、安装并打开

```sh
git clone https://github.com/onlook-dev/onlook.git
cd onlook
bun install --frozen-lockfile --cpu='*'
bun run build
bun dev
```

安装包含打包所需的两种 Mac 架构。构建不需要密钥；保持 `STUDIO_CLOUD_BUILD` 未设置。每个检出，包括 Git worktree，都需要各自安装依赖。

安装 Electron 并重建原生依赖可能需要几分钟。加上 `--verbose` 查看进度或排查问题。

首次启动时，选择是否共享使用数据。无论选哪个都会继续进入配置，在那里你连接 Claude Code 或 Codex 并创建项目。之后可以在设置中更改该选择。

## 打包应用

```sh
bun run build:dmg
```

这会构建两种 Mac 架构，并在 `release/` 下创建 `Onlook Source` 应用、DMG 和 ZIP。它不需要 Onlook 签名凭据。没有 Developer ID 时，结果只适合你自己的 Mac，不是可信任地分发给他人。要只构建应用包而不构建安装器，使用 `bun run build:dmg --dir`。

`release/` 需要约 2.3 GB，另加检出和已安装的依赖。打包还需要临时空间，输出大小随版本而异。当你不再需要打包应用和安装器时，可以删除 `release/`。

安装器文件名使用 `apps/studio/package.json` 中的应用版本，打包命令会打印它。根 `package.json` 的版本属于 workspace，而不是应用。

打开匹配你 Mac 的应用：

```sh
# Apple 芯片
open 'release/mac-arm64/Onlook Source.app'
# Intel
open 'release/mac/Onlook Source.app'
```

如果 macOS 阻止你构建的未签名应用，请遵循 macOS 的“隐私与安全性”指引。不要全局禁用 Gatekeeper。

## 与官方 Onlook 区分

Onlook Source 使用 bundle ID `com.onlook.studio.source`，数据存储在 `~/Library/Application Support/Onlook Studio Source`。它不读取官方 Onlook 的数据，也不安装其更新。要更新源码构建，拉取仓库、重新安装依赖并重新构建。

官方构建使用独立的云构建配置，添加登录、云服务和更新。签名或打包源码构建并不会使它成为官方构建。

## 使用数据

源码构建在发送任何使用数据前会询问。选择 **Yes, share usage data** 以共享使用事件和基本设备信息，或选择 **Don’t share** 在不共享的情况下继续。你可以随时在 **Settings → Global → Privacy → Share usage data** 中更改。源码事件标记为 `build_kind: source`，与官方事件在同一分析项目中，且从不包含会话录制、诊断日志、错误报告、代码、文件路径或聊天消息。要完全排除遥测，请用 `STUDIO_TELEMETRY=0 bun run build` 构建。该构建没有遥测问题、摄入密钥、分析代码或会话录制 SDK，即使运行时提供了密钥也不会发送任何内容。
