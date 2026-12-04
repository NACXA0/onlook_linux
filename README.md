# Onlook Linux

面向 **Ubuntu 26.04（amd64）** 的非官方 [Onlook](https://github.com/onlook-dev/onlook) 分支。

Apache-2.0。上游的 LICENSE 与 NOTICE 均已保留。本项目与 Onlook 官方无关。

## 为什么做这个

AI 时代，很多人和项目倾向让 AI 直接产出 HTML 原型。体验过的人——尤其是非 UI/UX 设计师——大多会有同感：产出往往并不如意。根源在于 LLM 本身并不真正理解对象形与交互体验。

于是有两个替代做法都比“一句提示词直出”更有效：

- **相比告诉 AI“参考 XX 风格”，直接操作界面元素，更能直观表达意图。**
- **相比 Figma 这类纯设计软件，把设计成果直接传递给前端，更适合当下 OPC（一人全揽）的开发模式。**

可以说，Dreamweaver、Webflow 这类“设计 + 前端”平台，在 AI coding 时代的价值主张已经从过去的“低代码”转向利好 OPC：**人擅长产品象形和交互，AI 擅长程序实现**。

Onlook 正是这类工具，也是我所知道的做得不错、并且开源的一个。

实际使用中遇到了一些环境问题，于是尝试改源码并重构了一份，主要做了三件事：

1. **去除强制的 Claude / ChatGPT 登录**，改为自定义 API（coding agent 基于 [OpenCode](https://github.com/anomalyco/opencode)）。
2. **适配 Ubuntu 26.04**（Debian 系 + Wayland，x86）。
3. **关闭遥测**。

如果你和我的环境一样——处于内地封闭网络、无法连接 Claude / ChatGPT，或系统是 Debian 系——可以直接下载这份构建好的程序。

## 与上游的差异

1. **自定义 OpenAI 兼容 API** —— 不使用 Claude / ChatGPT 订阅登录。只需配置基础 URL（`…/v1`）；API 密钥和模型可选（适合 LM Studio 等本地 LLM）。智能体通过打包的 [OpenCode](https://github.com/anomalyco/opencode) CLI 经 ACP 运行。
2. **Linux / Ubuntu 26.04** —— 提供 `.deb`，内含 AppArmor 的 `userns` 配置，使 Chromium 沙箱在 `kernel.apparmor_restrict_unprivileged_userns=1` 下仍可工作。
3. **关闭遥测** —— 以 `STUDIO_TELEMETRY=0` 构建（分析代码在编译期被替换）。生成的运行时配置中已关闭 OpenCode 的分享与遥测。
4. **无自动更新** —— 这是独立构建，不检查上游更新；「关于」里显示 `版本 · Linux`。

应用 id：`com.onlook.studio.linux` · 产品名：`OnlookLinux`（安装路径 `/opt/OnlookLinux`，无空格） · 可执行文件：`onlook-linux`。

## 安装

如果你不想自己构建，直接下载发布页里构建好的 `.deb` 即可——开箱即用，无需 Claude / ChatGPT 账号。

```bash
sudo apt install ./onlook-linux-*-amd64.deb
onlook-linux
```

首次启动不必立刻填写 API：引导里的「继续」始终可点。真正发消息时若尚未配置，会弹出提示。必填只有 API 基础 URL（以 `/v1` 结尾）；密钥和模型可留空。

适用环境：

- 内地封闭网络，无法连接 Claude / ChatGPT；
- Debian 系发行版（已在 Ubuntu 26.04 amd64 上验证）；
- Wayland 会话。

## 构建 `.deb`

需要 Node 24+、Bun 1.4+、git，以及 Ubuntu 26.04 amd64（或匹配的容器）。

```bash
bun install --frozen-lockfile
bun run fetch:opencode   # 将 OpenCode 1.19.6 固定到 apps/studio/resources/opencode/
bun run build:deb        # STUDIO_TELEMETRY=0 → release/onlook-linux-*.deb
```

构建产物是 `release/onlook-linux-*-amd64.deb`，按上面的“安装”步骤安装即可。面向下载用户的产品说明见 [RELEASE.md](./RELEASE.md)。

## 开发

```bash
bun install --frozen-lockfile
bun run fetch:opencode   # 可选；或将 `opencode` 放入 PATH / 设置 STUDIO_OPENCODE_BIN
STUDIO_TELEMETRY=0 bun dev
```

未打包的 Linux 构建会添加 Chromium 的 `--no-sandbox`，因为 `node_modules` 中的 Electron 路径没有 AppArmor 配置。打包后的 `.deb` 通过 AppArmor + `chrome-sandbox` 保留沙箱。

## 目录说明

| 部件 | 位置 |
| --- | --- |
| ACP 客户端 | `apps/studio/src/main/agent-host/acp/` |
| API 设置 | `apps/studio/src/main/opencode/` |
| Deb postinst / AppArmor | `apps/studio/build/linux/` |
| 打包的 CLI | `apps/studio/resources/opencode/`（拉取所得，不提交） |

上游桌面版文档：https://docs.onlook.com/
