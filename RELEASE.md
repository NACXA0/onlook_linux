# Onlook Linux 2.0.0

在无限画布上直接改你自己的代码库——为人设计意图而生，为 AI 实现而生。

**Onlook Linux** 是面向 Ubuntu 的桌面版 Onlook：去掉强制的 Claude / ChatGPT 登录，接上你已有的 OpenAI 兼容接口（含 LM Studio 等本地模型），开箱即可用。

本包与 Onlook 官方无关，Apache-2.0 开源。

---

## 下载与安装

系统：Ubuntu 26.04 amd64（Debian 系亦可）

```bash
sudo apt install ./onlook-linux-2.0.0-amd64.deb
onlook-linux
```

装好即用，无需 Claude 或 ChatGPT 账号。

---

## 这个版本为你准备了什么

### 你的 API，你的模型

把 Onlook 指到任意 OpenAI 兼容端点。云端服务、内网网关、本机 LM Studio——同一套配置。

- 必填只有基础 URL（以 `/v1` 结尾）
- API 密钥与模型名均可留空，本地 LLM 友好
- 密钥只留在本机，不进项目仓库

引导页里的「继续」始终可点；真正发消息时若尚未配置，再提示填写——先逛画布，后接模型。

### 为 Ubuntu 而生

专为 Ubuntu 26.04（Wayland、x86）打磨的 `.deb`：AppArmor 用户命名空间与 Chromium 沙箱已就位，桌面图标、中文界面、与应用顶栏合一的窗口控制，装上就能直接干活。

### 安静、独立、可控

- 遥测默认关闭
- 无强制自动更新——你决定何时升级
- 界面以中文为主，菜单与提示面向日常使用写就

### 设计在代码上发生

选中页面元素、说清意图、看画布实时刷新。智能体通过内置 OpenCode 在独立的 git worktree 里改代码，你的检出目录保持干净。

---

## 适合谁

- 人负责产品象形与交互，AI 负责落地实现的一人团队
- 需要在封闭或受限网络下工作，无法依赖 Claude / ChatGPT 订阅登录
- 已在用或准备用本地 / 自建 OpenAI 兼容模型

---

## 三步上手

1. 安装并启动 `onlook-linux`
2. 打开或导入你的前端项目
3. 配置 API 基础 URL，开始在画布上对话与改稿

---

## 版本信息

| | |
| --- | --- |
| 版本 | 2.0.0 |
| 包文件 | `onlook-linux-2.0.0-amd64.deb` |
| 可执行文件 | `onlook-linux` |
| 项目主页 | https://github.com/NACXA0/onlook_linux |

卸载：`sudo apt remove onlooklinux`

后续版本请关注本仓库 [Releases](https://github.com/NACXA0/onlook_linux/releases)。
