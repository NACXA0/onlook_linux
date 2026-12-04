# 为 Onlook 做贡献

## 报告问题

使用 GitHub issues 报告 bug 或提出改进建议。先搜索已有 issue。报告 bug 时，请写明你期望什么、实际发生了什么、复现步骤、你的 Onlook 版本和操作系统，并在有帮助时附上截图或录屏。不要包含密钥和私有项目文件。

报告安全问题，请遵循 [SECURITY.md](SECURITY.md)。

## 构建 Onlook

[SOURCE_BUILD.md](SOURCE_BUILD.md) 列出所需的工具，并说明在 Mac 上构建、运行和打包 Onlook 的方法。[scripts/README.md](scripts/README.md) 说明运行各项检查的命令。

## 提出改动

对于较大的改动，先开一个 issue 讨论。一个拉取请求只做一件事，说明它解决什么问题，以及你如何验证。

打开之前：

- 运行 `bun run verify`。CI 运行同样的检查。
- 如果你新增或更新依赖，按 [compliance/README.md](compliance/README.md) 所述重新生成清单和 `NOTICE`。只添加许可证允许的材料。
- 用 `bun run changeset` 添加变更集，选择 `@studio/app`：修复用 patch，新功能用 minor，用平实的语言写给使用 Onlook 的人。对于用户看不到的改动，运行 `bun run changeset --empty`。每个拉取请求都需要一个新的变更集。

代码与写作约定见 [CODING.md](CODING.md) 和 [WRITING.md](WRITING.md)。
