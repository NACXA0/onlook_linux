# 资产与第三方权利

本仓库的开源许可证（[LICENSE](LICENSE)）覆盖 Onlook 的源代码。
它并不覆盖本仓库中的每个文件。有些资产由第三方授权给 Onlook，有些是 Onlook 品牌资产，我们不授权其被复用。本页列出这些资产，并说明如果你要分叉该怎么做。

**这不是许可证变更。** 它解释现有许可证如何适用。
第三方软件声明见 [NOTICE](NOTICE)。

## 权利表

| 资产 | 所在位置 | 权利持有人 | 是否受开源许可证覆盖？ | 如果你要分叉 |
|---|---|---|---|---|
| Central Icons | `@central-icons-react/round-outlined-radius-1-stroke-1.5`，以及 `apps/studio/src/renderer/src/icons/` 和 `apps/studio/src/renderer/src/tour/centralIcons.ts` 中的字形 | Iconists（David & Storm GbR） | 否 | 获取你自己的 [Iconists 许可证](https://iconists.co/license)，或换用开放许可的图标集 |
| Onlook 名称、Logo 和字标 | `apps/studio/src/renderer/src/icons/OnlookMark.tsx`、`OnlookWordmark.tsx`、`apps/studio/resources/brand/`、`apps/studio/build/icon.png`、`assets/` | Onlook | 否 | 移除它们，使用你自己的名称和品牌 |
| DMG 背景图 | macOS 发行打包 | Onlook | 否 | 换成你自己的图 |
| 音效 | 应用音效 | Onlook | 否 | 换成你自己的音效 |
| 灵感卡片图片 | `apps/studio/src/renderer/src/canvas/ideas/` | Onlook | 否 | 换成你自己的图片 |

## 已授权的图标系统：不能转授

Onlook 的界面使用 Iconists 的 [Central Icons](https://iconists.co/central)。Onlook 持有一个 Central 样式
（`round-outlined-radius-1-stroke-1.5`）的团队许可证。Iconists 的许可证允许这些图标作为产品的一部分出现在 Onlook 的公开源代码和构建中。

该许可证仅覆盖 Onlook 团队，并不延伸到你：

- 这些图标不受本仓库开源许可证的覆盖。
- 未经 Iconists 另行授权，你不得在分叉或其它项目中复用它们。
- 你不得将它们单独再分发为图标库、图标包或下载内容。

你可以在 [iconists.co/license](https://iconists.co/license) 找到 Central Icons 的许可信息。我们感谢 Iconists 的工作，并强烈鼓励你购买许可证以支持他们。

## 如果你要分叉

- [ ] 将 Central icons 替换为你自己的授权副本或开放许可的图标集（例如 Lucide 或 Phosphor）。
- [ ] 移除 Onlook 名称、Logo 和字标，使用你自己的品牌。
- [ ] 替换 DMG 背景图、音效和灵感卡片图片。
- [ ] 对你发布的任何第三方代码，保留 [NOTICE](NOTICE) 中的声明。

关于这些资产的问题：[contact@onlook.com](mailto:contact@onlook.com)。
