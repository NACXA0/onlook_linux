# 设计登记册：设计文件沉默之处

主题（`apps/studio/src/theme/studioTheme.ts`）以及 `apps/studio/src/renderer/src/styles.css` 中的应用本地属性都取自设计文件，设计文件是 Onlook 外观的权威。设计文件并未规定设计系统所需的一切，因此有些地方的值来自别处：生成器默认值、推导、在设计自身阶梯上延伸一级，或一次判断。

本文件列出这些地方。在选择主题没有的值之前，先查这里；当你填补一个新的空白时，添加一行。每一行都对设计决策开放，设计文件与某行冲突时，以设计文件为准。此处未列出的任何内容都可追溯到从设计文件读到的值。

| 状态 | 含义 |
|---|---|
| **FILLED**（已填） | 设计文件沉默；选定了一个值，并说明规则 |
| **LEFT**（保留） | 设计文件沉默且未选值；沿用继承的基础值 |
| **CONFLICT**（冲突） | 设计文件与 Astryx 不一致；说明解决方式 |
| **SUBSTITUTED**（替换） | 设计文件的明确规定为平台所不允许；§8 |
| **open**（待定） | 设计决策仍待做出；说明当前发布的内容 |

---

## 0. 此处的值如何测量

**设计文件在设计工具中实时读取。** 不会从中提取任何值到代码树；此处被引为证据的值都是从文件中读到的。

**设计文件沉默时，记“文件未显示这一点”，绝不要记“设计没有这一点”。** 沉默是关于设计的证据缺失，不是关于设计的证据。前一种措辞会把你引向一次设计决策或此处的一行；后一种读起来像一项发现，并允许你删除东西。在把缺失当作决策之前，先问截图处于什么状态、它不可能画出了什么：悬停、聚焦、激活、禁用、空、错误、加载、溢出、菜单后面的任何东西。静止状态下的画框无法画出悬停时出现的控件，因此没有这些控件的画框并不能说明它们是否存在。一个可用的交互本身也是证据；沉默永远压不过它。

**节点元数据与栅格图像不一致时，以栅格为准。** 节点树给出文件声明的数字；渲染出的画框显示它实际画出的内容。元数据可能描述一个包装层、一个未裁剪的边界，或一个原点并非其墨迹原点的组。只要位置或尺寸要写进代码，就从栅格测量；节点树用于层级、命名、变量引用以及画框未画出的任何东西。

**按饱和度而非亮度来分离有色元素。** 亮度阈值还会抓到窗口的圆角：

```bash
magick frame@4x.png -colorspace HSL -channel G -separate +channel -threshold 40% out.png
```

**两种测量虽数字真实却会误导：**

- **被测的东西不是被看到的东西。** 计算样式是关于那个元素的证据，不是关于表面的证据：`.react-flow` 可能计算出正确的地面颜色，而 `<Background>` 的全出血 SVG 却涂满了每个可见像素。相信一个颜色之前，先采样像素。
- **参照物没有经过同样的处理流程。** 放大会按其自身的抗锯齿把阈值化后的边界框胀大。以参照物的原生比例测量双方。

**拟合出的常量携带着它被拟合时的条件。** 以字符计的省略预算、从栅格读出的内边距、从裁剪图得到的 min-height：只有当字体、密度和截图比例都不变时才成立。在数字旁边记录常量是拟合到什么的，当全局渲染条件变化时把每一个都当作可疑，并在使它们失效的那次改动之外的单独提交中重新调整。视觉读数不能替代测量。

**组件自身的默认值可能破坏它所在的预算。** Astryx 的 `LayoutHeader` 自带块级内边距，因此两个都写成“12px padding”的面板标题会落在不同高度。共享的边需要自己的数字（`REGION.panelHeader`），因为两个组件之间的关系不能由任何一方拥有。

**在实际发布的地方验证改动。** 浏览器渲染无法判断来自 Electron 或操作系统的部分：窗口拖动、交通灯按钮，以及应用自己的字体接线是否工作。一个已经以这些名字提供 `Inter Variable` 或 `JetBrains Mono Variable` 的主机会把损坏的字体配置渲染成正确的，这是一次假通过。在做出断言前，先命名该断言所依赖的表面。

---

## 1. 排版

| Token / 决策 | 状态 | 值 | 应用的规则 |
|---|---|---|---|
| 字号阶梯锚点 | — | `{base: 13, ratio: 1.125}` | `Math.round(base × ratio^step)` 得到 12 / 13 / 15，即设计中的 `mini`、`small` 和引导副标题尺寸。 |
| 标题 1 字号 | **CONFLICT** | 19px（设计显示 18px） | 比例产生 `Math.round(13 × 1.125³) = 19`。把 `--font-size-2xl` 手工钉住会让阶梯与它的比例失步。 |
| 行高 | **CONFLICT** | Astryx 的，13px 时约 1.5385（20px） | 设计规定 13px 为 1.4、12px 为 `normal`；Astryx 自行计算行距，无法产生 18.2px。§7.1。 |
| 标题字重 | — | `medium`（500） | 设计从不高于 Inter Medium；Astryx 默认标题为 semibold。 |
| 等宽字体族 | **SUBSTITUTED** | JetBrains Mono（设计写的是 SF Mono） | SF Mono 既不能打包也不能引用。§8.1。 |

## 2. 圆角

| Token | 状态 | 值 | 应用的规则 |
|---|---|---|---|
| `--radius-element` | — | 4px | 设计的主导圆角。选择 `{base: 4, multiplier: 0.5}` 锚点以恰好落在它上面。 |
| `--radius-container` | **CONFLICT** | 8px（生成器给 6） | Astryx 的阶梯是固定比例的 `inner:element:container:page = 1:2:3:7`；设计的是线性的 4 / 8 / 12。没有 `(base, multiplier)` 对能同时满足两者，因此以设计的值为准。 |
| `--radius-page` | **CONFLICT** | 12px（生成器给 14） | 原因相同。 |
| `--radius-chat` | — | 8px | 设计中唯一一个对话气泡，等于 `--radius-container`。四个角都是圆的。 |
| `--radius-inner` | **LEFT** | 2px（生成的） | 设计中没有 2px 圆角；没有东西依赖它。 |
| 设计偏差 `4.8`、`5` | — | 规范化为 4 | 编辑器图标按钮画的是 `rounded-[4.8px]` 和 `p-[7.2px]`，即对 4 和 6 应用 1.2 比例，另有一个孤立的 5。规范化为 4 / 8 / 12 阶梯，而不是照搬。 |
| 设计中的 `24` | — | `--radius-full` | 23px 高地址胶囊上的 `rounded-[24px]` 是完整胶囊，不是阶梯的一级。 |

## 3. 颜色

### 强调色标记状态

`--color-accent` 是白色（`--color-on-dark`）。它标记状态：运行中、已选中、当前、已勾选、聚焦。聚焦环、勾选和选中状态、主要填充和菜单勾选读作白色，选中填充读作 `--color-background-gray`。一个对应用状态一无所知的控件没有什么可发出的信号，因此强调色永远不是重要性等级。

强调色族在两个作用域上重新指向，绝不在它旁边重绘：

- **画布**（`.react-flow`、`[data-accent='canvas']`）把它重新指向青绿阶梯（`--studio-teal-*`），因此画布上被选中的对象是青绿色。
- **工件**（`[data-accent='artifact']`）把它重新指向蓝色阶梯。蓝色标记种类：工件的选区是蓝色，因此一个标记同时说明该对象是什么以及处于什么状态。§8.2。

分类用的 `--color-*-teal` 族（Beta 芯片、工作区芯片、完成状态）是同一色相的另一处用法。

强调由中性色承载：`--color-background-inverted`（白色，肯定性 CTA）› `--color-background-gray`（#333，中性）› ghost。在设计文件中，青绿标记画布的选区轮廓和手柄、选中的侧边栏行、分支芯片和运行控件，而肯定性 CTA 是 `bg/foreground` 白色。Astryx 的 `Button variant="primary"` 是唯一一个核心组件，其中强调色意为“重要”，因此主题把 `variant:primary` 重新指向反色 CTA。

核心 0.1.9 的两个库事实：

- **不能铸造新的 token 名称。** `TokenName` 是一个从库默认值派生的封闭联合，因此 `tokens:` 中的 `--color-brand-*` 是类型错误。应用自有的值以 `--studio-*` 属性存在于 `styles.css` 中。
- **自定义 Button 变体携带其全部涂装。** `Button.js` 通过一个四键对象解析涂装，因此未知变体不会从库获得背景、墨色、悬停、按下或聚焦轮廓。`variant:outline`（ONL-2961）在 `components.button` 中提供每一项；它的环是 `--color-border-emphasized`（#606060），即最接近设计 #5a5a5a 的一级。

**open —— 禁用的主要按钮。** 一个禁用的白色主要按钮（白色，`--button-disabled-opacity: 0.5`）在 `#1f1f1f` 卡片上的亮度为 143，而一个启用的次要按钮为 51，因此禁用的肯定性按钮压过了可用的中性按钮。不透明度无法解决：低于 51 的值约为 0.09，远低于可读性。设计画出了不同的禁用表面（`bg/disabled` #1a1a1a 配 #606060 墨色）；把它应用于每个主要 Button 是一项主题级决策。

### 填充

| Token | 值 | 应用的规则 |
|---|---|---|
| `--color-border-emphasized` | `#606060` | 设计只定义一种边框色（`border/default` #494949）。#606060 是其无彩阶梯上的上一级。 |
| `--color-overlay-pressed` | `#FFFFFF1C` | 推导。`bg/active` #333333 是 `bg/primary` #1a1a1a 上的按下表面；`26 + 229a = 51` 得出 `a = 25/229` → `0x1C`。 |
| `--color-overlay-hover` | `#FFFFFF0E` | 设计未显示悬停洗色。按惯例取按下洗色的一半。 |
| `--color-overlay` | `#000000CC` | 文件中没有模态或遮罩。 |
| `--shadow-high` | `0 8px 20px #00000080` | 设计有两种高度（`Soft shadow`、`Base Surface`）；这延伸了它们的趋势。 |
| `--shadow-inset-hover`、`--shadow-inset-selected` | `inset 0 0 0 0.5px transparent` | 基础主题用内嵌高光抬升表面；此设计的平面是平的并用细线分隔。用透明而非 `none`，因为这些会组合进多重阴影列表，其中字面的 `none` 会使整个声明失效。 |
| `--color-tint-hover`、`--color-neutral`、`--color-track` | 低透明度白色 / 阶梯值 | 设计从未涉及的 token，设为阶梯值，以免任何东西回退到彩色的基础值。 |
| `--color-skeleton` | `#333333` | 设计的字面 `bg/secondary` #1f1f1f 等于 `--color-background-card`，因此卡片、面板或弹出层上的 Skeleton 会不可见。填充移到下一级；卡片不动，因为它也承载面板和弹出层。任何等于地面 token 的填充 token 都是这个 bug，因此 `studioTheme.test.ts` 断言每个填充 token（`--color-skeleton`、`--color-background-gray`、`--color-track`）都不同于每个地面 token（`--color-background-body`、`-muted`、`-card`、`-popover`）（ONL-2214）。 |
| `--color-error` | `#f66` | 由设计提供：它唯一的破坏性处理，菜单移除项上的原始 `#f66`（ONL-1908）。它占据语义槽位，因为破坏性表面本就读取 `--color-error`。`--color-error-muted` 和 `-red` 族保留基础主题的值，因此错误 Banner 与这个 token 不一致。 |

### 留空

| Token | 原因 | 后果 |
|---|---|---|
| **状态调色板**：`--color-success`、`--color-warning`、每个 `-muted` 和 `--color-on-*` | 设计文件中没有成功或警告状态。 | 它们保留基础主题的鲜艳值，第一次被状态表面使用时，在无彩 UI 上会很吵。**open。** |
| **七种分类色相**：青、绿、橙、粉、紫、红、黄 | 设计只使用青绿、蓝和灰色芯片。 | 如上；它们也是 `light-dark()` 的群体（§6）。 |
| **语法 token**：14 个 `--color-syntax-*` | 主题范围内没有代码高亮表面。 | 代码视图绘制自己的（§25）。 |
| **动效**：`fast`、`medium`、`slow`、缓动 | 静止画框无法说明时长或缓动。 | 基础主题的动效沿用。 |
| **窗口地面 `#262626`** | 设计中的裸十六进制，不匹配任何变量：全宽顶栏的地面，以及其半透明面板合成所依赖的地面。 | **`--studio-ground`**，文档根处的一个角色，位于 `styles.css`。`TokenName` 是封闭的，占用一个未使用的语义槽位会重蹈下文 `text-gray` 的妥协；`--studio-` 前缀使其脱离库的语法并可迁移。 |

### 映射妥协

| 设计 | 映射到 | 为何是妥协 |
|---|---|---|
| `text/tertiary` #929292 | `--color-text-gray` | 设计有五个中性文本层级（#ffffff、#acacac、#929292、#606060、#494949）；Astryx 有三个中性槽位，且 `TokenName` 是封闭的。#929292 是对话记录的色，因此一个分类槽位承载一个中性层级。 |
| `color/Gray/701` #494949 作文本 | 共用 `--color-border` | 设计把边框色用作文本。没有单独的 token。 |
| 青绿阶梯：`Teal/201` #00deba、`Teal/901` #002a23、`Teal/101` #cbfff6、`Teal/1000` #00211c、`Teal/301` #00c1a2 | `--studio-teal-hue`、`-fill`、`-ink`、`-fill-dim`、`-ink-dim` | Astryx 的强调色族有两个槽位，没有 `--color-on-accent-muted`。读取该阶梯的角色（`--studio-on-accent-muted`、`--studio-accent-dim`、`--studio-on-accent-dim`）在根处为中性，并在画布作用域重新指向它。 |
| `bg/secondary` #1f1f1f 作**芯片**填充 | `--color-background-gray` = #333333 | 近黑阶梯有四个值（#000000、#1a1a1a、#1f1f1f、#333333）对应五个角色：页面、凹陷、卡片、卡片上的芯片、激活。卡片与芯片这对必然冲突，因为芯片坐在卡片上：卡片上的中性 Badge 是不可见的胶囊。设计中每个 #1f1f1f 芯片都坐在半透明工具栏面板上，因此文件编码了“芯片比其地面亮一级”。移动的是芯片而非卡片，因为卡片也承载面板和弹出层。仍共用 #333333 的是芯片、激活和骨架；灰色芯片上或按下行内的 Skeleton 是同样的填充等于地面失败，上面的测试不覆盖它。 |
| `bg/toolbar-base` #000000D9 作**控件填充** | `--color-background-surface`，在 `checkbox` 上重新指向 | Astryx 把这个 token 既读作抬升面板（Dialog、Tooltip、HoverCard、AppShell），也读作控件填充（未勾选的 checkbox 和 radio、Switch 滑块、SegmentedControl、Selector）。作为控件填充时，半透明面板配方合成为近黑：#1f1f1f 卡片上未勾选的 checkbox 看起来比它自己的地面更暗。`checkbox` 仅在该组件上把 `--color-background-surface` 重新指向 `--color-background-muted`，保持 Astryx 的勾选和悬停逻辑不变。只有填充移动：`--color-border` 的环会让盒子携带的墨色少于旁边的文本，于是关闭状态的控件不再读作可点。`RadioList` 和 `Switch` 有同样的暴露且没有重新指向。**open：** 面板配方是否应拥有这个 token。 |
| 表单**标签**与它的**描述** | `field-label` 把 `--color-text-secondary` 重新指向 `--color-text-primary` | `FieldLabel` 用一个 token 绘制标签和描述，因此在任何主题中它们都同色。只有标签带 class 且两者是兄弟，因此唯一可能的方向是抬升标签。它重新指向变量而非设置 `color`，因为扁平的 `color` 也会压过禁用标签，而禁用标签没有 class 来恢复。适用于每个 `FieldLabel` 使用者（`Field`、`CheckboxInput`、`Switch`）。` ∙ Optional` 后缀是标签的子元素并继承其墨色。 |

**覆盖重新指向变体指向 token；它绝不重述 token 的值。** `components` 中的硬编码十六进制绝不查询它所复制的 token，因此之后的 token 变更没有效果，也不会有任何错误。`components` 不持有颜色字面量。单站点且无 token 的值是逃生舱；一旦第二个表面需要它，它就是尚未铸造的 token。

## 4. 基础表面：主题无法完全承载的配方

侧面板、下拉菜单和画布工具栏采用一个命名的效果样式。只有它的颜色能放进 token；Astryx 没有模糊 token，因此组件应用其余部分：

```
background:      var(--color-background-surface)   /* #000000D9 */
backdrop-filter: blur(16px)                        /* 仅在漂浮于内容之上时 */
border:          0.5px solid var(--color-border)   /* #494949 */
box-shadow:      var(--shadow-med)                 /* 0 4px 10px #00000080 */
```

- **模糊放在表面漂浮于其它内容之上处**，例如下拉菜单。侧面板和画布工具栏把表面绘制在它们自己的 `--studio-ground` 背衬上（`PANEL_SURFACE`、`panels/surface.ts`），其解析为 #060606，无需模糊。`--studio-band` 为顶栏保持同样的解析值，顶栏位于一个透明视图中，半透明填充会在那里糊成一片。
- **0.5px 细线是承重的。** 此设计用线条而非色调分隔列；填充特意是几乎相同的颜色。1px 细线会显得比预期更重。
- **`--color-background-surface` 是半透明的。** 它保持半透明；必须不透明的表面获得背衬，如面板所做。

### 设计工具的效果半径按属性换算

| 目标属性 | 换算 |
|---|---|
| `box-shadow` | 1:1 |
| `filter: drop-shadow()` | ÷2 |
| `backdrop-filter: blur()` | ÷2 |

文件中的一个 token 产生两种形式：`Soft shadow`（半径 5）在 box-shadow 中是 `5px`，在 `drop-shadow()` 中是 `2.5px`；`Base Surface` 的 32 背景模糊产生 `16px`。

## 5. 间距

设计阶梯是 4 / 8 / 12 / 16 / 32。Astryx 的默认阶梯基于 4，`defineTheme` 不暴露间距输入，因此间距没有覆盖。想覆盖间距是别处出了问题的迹象。

## 6. `light-dark()`

生成的主题（`renderer/src/theme/studio.css`）仍携带 `light-dark()` 对。没有一对来自本主题的输入：它不传 `color:` 块，因此 `expandColorScale` 从不运行，每一对都是通过 `extends` 从基础主题继承的字面量。它们是长尾：分类色相、状态调色板和语法 token，即 §3 中的空白。传入 `color:` 会增加更多，因为 `expandColorScale` 发出 27 个 token，其中 25 个是对。

它们解析到暗色一侧，因为 `<html>` 携带 `data-theme="dark"`（`renderer/index.html`），生成的 CSS 将其读作 `color-scheme: dark`。Astryx 的 `useTheme()` 在其上方没有 `<Theme>` 提供者时也读该属性；没有它，库的 JS 侧模式跟随操作系统的外观（ONL-2093）。用扁平的暗色值填充状态和分类调色板会让这些对退役；那是一项设计决策。

## 7. 设计文件与平台冲突之处

### 7.1 行高

设计想要 13px 时为 1.4。Astryx 按分级比例计算 1.5385，对齐到 4px 网格并以 `fontSize + 4` 为下限，任何设置都无法产生 18.2px。主题级覆盖 `--text-*-leading` 会让每个表面放弃网格对齐，因此由每个表面自行决定。**open** 主题级。做出决定的表面：

| 表面 | 行距 | 原因 |
|---|---|---|
| 设置面板 | 1.4（面板容器上的 `--studio-settings-leading`，`settings/rows.tsx`） | 重新指向正文、标签和支持文本的行距，使设计的 18.2px 只在那里落地。 |
| 密集的侧边栏行 | 12px 时 `normal`（`DESIGN_LEADING_12`，`panels/rowGeometry.ts`） | Astryx 在 12px 和 13px 都落在 20px，而差异会沿列表累积。 |
| 欢迎轮次中的散文 | 1.4（`packages/chat-ui/src/WelcomeTurn.tsx`） | 散文按设计的行距阅读。 |
| 编辑器输入 | Astryx 的 22px 行框 | 一个多行输入区域，更松的行距更易于输入。 |

### 7.2 等宽字体

SF Mono 不可达，因此等宽字体是替换。§8.1。

### 7.3 中性文本槽位

Astryx 有三个中性文本槽位，设计有五个层级，且 `TokenName` 无法扩展。对话记录的颜色住在分类槽位中（§3）；替代方案，即逐组件覆盖，对一致性更糟。

---

## 8. 强制的偏离：设计文件明确而平台不允许

此处的每一行都是产品出于技术原因而刻意不同于某个明确设计值之处。每一行都是 **open**：如果替换没问题，该行关闭；如果原值因某个理由被选中，而替换可能无法满足那个理由，则需要更改。

### 8.1 等宽字体：设计写 SF Mono，应用发布 JetBrains Mono

| | |
|---|---|
| **设计要求** | SF Mono，用于所有等宽内容 |
| **应用发布** | JetBrains Mono（`'JetBrains Mono Variable'`，打包，OFL） |

1. **SF Mono 不能打包。** 它不可再分发。
2. **它也不能被引用。** 在构建后的应用中，`ui-monospace`、`"SF Mono"` 和 `SFMono-Regular` 的渲染与一个虚假字体族名完全相同。Chromium 不实现 `ui-*` 通用字体族，macOS 也不以任何名字把 SF Mono 暴露给网页内容；`@font-face { src: local(…) }` 在六个名称变体上都失败。命名 SF Mono 的字体栈会静默降级到 Menlo。

JetBrains Mono 是 OFL，因此打包很干净，且在小 UI 尺寸下绘制良好。SF Mono 可能被选中以感觉与 UI 文本同族，而 JetBrains Mono 做不到（更大的 x-height、更独特的字形、更宽的字符推进）。如果那很重要，答案是更接近的授权字体，因为系统字体无法获得。

等宽字体只用 `--font-family-code`，不用别的：它是唯一的更改点。绝不在组件中命名等宽字体族，也绝不把 `ui-monospace` 或 `"SF Mono"` 放进字体栈：它们解析为空。字体族名带 ` Variable` 后缀，其加载在 `styles.css` 中；任一处不匹配都会静默落到下一个回退。

### 8.2 对话面板

| | 设计 | 发布 | 原因 |
|---|---|---|---|
| 对话记录行间距 | `10px` | `8px`（step 2） | `SpacingStep` 是封闭联合（0 · 0.5 · 1 · 1.5 · 2 · 3 · 4 · 5 · 6 · 8 · 10 → 0/2/4/6/8/12/16/20/24/32/40）；10 位于 step 2 和 3 之间，而存在比例尺时用原始 px 正是 §5 所排除的。 |
| 编辑器底部内边距 | `8px` | `12px` | Astryx 用一个值给编辑器主体加内边距。设计在三边内缩 12、底部 8；12 设置每边的文本内缩，并从 `density="balanced"` 精确落地。 |
| 编辑器上方 | 一条细线 | 一条细线和 12px 模糊遮罩 | 遮罩是 `ChatLayout` 的，位于一个没有 class 或 prop 的内部 div 上。触及它意味着替换 `ChatLayout`，而它拥有对话记录的自动跟随。 |
| 编辑器输入行距 | 1.4 | 22px | §7.1。 |
| 编辑器占位符 | `Type your message...` | `chat.composer.placeholder` | **open。** 我们的说明了 Onlook 用这条消息做什么；设计的是通用对话提示。它是面板中对比度最高的字符串。 |
| 问题表步骤编号和关闭 | 文件未显示此项 | 编号 20×24，关闭 24×24，4px 圆角（`QuestionSheetView.tsx`） | FILLED（ONL-2901）。 |

附件胶囊增加了四个不映射到 Astryx 间距 step 的组件测量，作为应用本地属性，因为 `defineTheme.tokens` 只接受封闭联合：

| Token | 值 | 证据 |
|---|---:|---|
| `--studio-attachment-pill-height` | `22px` | 编辑器和已提交附件胶囊 |
| `--studio-attachment-leading-size` | `16px` | 未提交胶囊的前导视觉 |
| `--studio-submitted-attachment-width` | `232px` | 用户气泡内已提交附件搁架 |
| `--studio-submitted-attachment-marker-size` | `11px` | 已提交元素的标记 |

强调胶囊（ONL-2042）读取三个强调角色，即设计变量而非填充值：

| Token | 根值 | 画布值 | 设计变量 | 使用者 |
|---|---|---|---|---|
| `--studio-on-accent-muted` | `--color-on-dark` | `--studio-teal-ink` #cbfff6 | `color/Teal/101` | 强调胶囊墨色（静止）；侧边栏选中行墨色 |
| `--studio-accent-dim` | `--color-background-muted` | `--studio-teal-fill-dim` #00211c | `color/Teal/1000` | 强调胶囊填充（已提交） |
| `--studio-on-accent-dim` | `--color-text-secondary` | `--studio-teal-ink-dim` #00c1a2 | `color/Teal/301` | 强调胶囊墨色（已提交） |

静止填充已在 `--color-accent-muted` 中有归宿。已提交墨色源自强调色（`Teal/201`），而非静止墨色：它们是独立的角色，从一者推导另一者会看起来足够接近而对得不对。

模型标志是设计自己的（`IconClaudeai`，在授权的图标族中）。设计的图标层名称（`IconPaperclip2`、`IconProgress25`）与该族逐字符匹配，因此不匹配的字形是漂移的副本，而非不同的设计语言。通过渲染确认。

#### 工件强调色：调色板的第二种色相

| 色相 | 标记 | 族 |
|---|---|---|
| 青绿 `#00deba` | **画布上的状态**：选中或悬停的画框、文本或图片 | `--studio-teal-*`，在 `.react-flow` 和 `[data-accent='canvas']` 下重新指向强调色族 |
| 蓝 `#53b8ff` | **种类**：工件 | 五个 `--studio-artifact-*` 角色，重新指向蓝色阶梯 |

蓝色有一个阶梯 `--studio-blue-*`，每个蓝色使用者都重新指向它：工件强调色和 `--studio-git-download-hue`。阶梯锚定于 `#53b8ff`，即 git 标签自己的值，也是唯一可追溯到设计文件的蓝色（ONL-2172）。

| Token | 值 | 依据 | 使用者 |
|---|---:|---|---|
| `--studio-blue-hue` | `#53b8ff` | 设计文件，经 git 标签 | git 下载色相；工件环、手柄、徽标填充 |
| `--studio-blue-fill` | `var(--color-background-blue)` | `color/Blue/901` #002a48，分类蓝 | 工件侧边栏行填充 |
| `--studio-blue-ink` | `#d6ecff` | FILLED：淡色一级，按青绿阶梯 `Teal/101` 的关系 | 工件行墨色 |
| `--studio-blue-fill-dim` | `#00213a` | FILLED：`fill` 之下一级，按青绿 `Teal/1000` 的关系 | 暂无；持有该角色使族完整 |
| `--studio-blue-ink-dim` | `#1f93e6` | FILLED：源自色相，如青绿的 `Teal/301` | 暂无；持有该角色使族完整 |

**三个已填的停止点随 `hue` 移动。** 重新设定色相时一起重新推导它们，否则族将不再是一个族。设计文件中没有工件可供对照。

五个 `--studio-artifact-*` 角色是此阶梯上的重新指向层，每级一个，因此含义（工件）和颜色（蓝）分开阅读：把工件强调色移出蓝色只改五个 `var()`，不改任何使用点。两个没有使用者的停止点存在，是为了下一个需要暗工件填充的表面能找到，而不是在使用点发明一个值。

`--studio-git-download-tint` 保持 `#001b2e` 而非 `fill`：标签的着色位于小文本之后，对比度不同于侧边栏行的填充。当把蓝色设计成一个族时，这是要重新审视的行。在 P3 显示器下蓝色阶梯被推得更宽；`p3.test.ts` 同时持有两者。

### 8.3 首次移植时的常设规则

**让控件幽灵化，绝不捏造它的值，并用明显不同的墨色层级渲染两者。** 设计稿充满了产品尚不具备的值，而像素匹配会奖励捏造它们。发布时让控件可见且禁用，读数为空或只显示标签；全亮度的占位符会被读成事实。在规格中，断言幽灵是禁用的，而不只是可见：一个意外变为可用的幽灵能通过所有“是否可见”的检查。

**绝不用查找表美化真实值。** 查找表会朝自信的错误失败：它不认识的输入会渲染为空或借用邻近的标签。`modelLabel`（`packages/events/src/models.ts`）从会话报告的 id 中读出系列和版本，对不认识的 id 原样返回，因此未知模型降级为一个难看的字符串，而非一个错误的字符串。

**画框的 chrome 随画布缩放缓动反向缩放。** 地址是告诉你正在看哪个画框的标签，因此在你缩小时它保持一个屏幕尺寸。比例是 `1/zoom`，不设限：栏是被读的，不是被抓的（`chromeScale`、`canvas/frame/geometry.ts`）。缩放到 0.18 以下时，只有选中的画框保留其 chrome，因为在微小画框上栏会连成一堵墙（`CHROME_MIN_ZOOM`）。一旦屏幕上与上方画框的间隙闭合，栏也会让开，因为否则它会画在那个画框上；设计师所在的画框——选中的、悬停的、或其中选中了某个元素的——改为把栏压在那个邻居上，因为栏承载画框拥有的每个控件。正在输入的地址，或由栏发起的拖动，也会压过缩放下限：失焦字段会放弃草稿（`frameBarPhase`、`canvas/frame/bar.ts`）。

**设计师读到的和应用导航到的，是两个函数。** `displayUrl`（`packages/events/src/canvas-url.ts`）渲染设计省略后的 `localhost:3000`；`normalizeDevUrl` 拥有导航到的内容并保留 scheme。一个能被喂给导航的格式化器是等待发生的 bug。

**React Flow 的署名芯片被隐藏**（`canvas/Canvas.tsx` 中的 `proOptions`）。设计在那里什么都不画。`@xyflow/react` 是 MIT，其条件是声明随软件发布，而它确实如此；屏幕上的面板是作者的要求，不是义务。

**末端面板是设计的 307**（`REGION.end`）。`ChatMessageBubble` 自己的 `max(80%, 280px)` 下限在该宽度下超过内容盒，因此库的约束不起作用；主题在 `chat-message-bubble` 的 `sender:user` 上设置用户气泡的宽度，而不是围绕组件确定区域大小。

---

## 9. 画框选区手柄

四个手柄，每个位于画框视口盒的一个角（`canvas/NodeResizeHandles.tsx`）：

| | 设计 | 发布 |
|---|---|---|
| 绘制范围 | 9 单位 | `9`，反向缩放为屏幕 px |
| 填充盒 | 7 单位，外描边 | — |
| 描边 | 1 单位 `color/Teal/201` | `var(--color-accent)`，1.25px 反向缩放 |
| 填充 | `bg/primary` #1a1a1a | `var(--color-on-dark)` |
| 角 | 方形 | `var(--radius-none)` |
| 锚点 | 视口角 | 视口角 |
| 绘制顺序 | 手柄覆盖选区线 | `zIndex: LAYER.raised` |

**代码中的 `9` 对设计中的 `7` 不是偏离。** 设计工具在外侧描 7×7 盒，因此 7 是填充、9 是墨迹；React Flow 的手柄是 `box-sizing: border-box`，因此 CSS 承载绘制范围。

填充和描边粗细刻意不同。在深色画布上，深色填充只留下 1px 边框来找手柄，而 1px 强调色边框读起来像深色方块，因此填充是白色、边框是 1.25px。手柄在每个缩放下保持恒定屏幕尺寸，因为它们是抓取目标；它们的抓取区域从边缘向外 7px、向内 3px，因为边缘内的每个像素都是用户点击不进页面的像素。

## 10. 画框导航栏：三种状态

设计画出三个独立状态：默认、悬停、编辑。几乎每个值都映射到一个精确承载它的 token：

| 设计值 | 变量 | Token | |
|---|---|---|---|
| 地址文本，静止 `#acacac` | `text/default` | `--color-text-secondary` | 精确 |
| 地址文本，悬停和编辑 `#ffffff` | `text/primary` | `--color-text-primary` | 精确 |
| 导航图标 `#929292` | `icon/default` | `--color-icon-secondary` | 精确 |
| `↗` `#ffffff` | `icon/active` | `--color-icon-primary` | 精确 |
| 地址字体，Inter 400 / 12px | `Onlook Styles/mini` | `--font-size-sm`（0.75rem） | 精确 |
| 容器圆角 24，位于 23 高的胶囊上 | — | `--radius-full` | 等价 |

| 值 | 状态 | 发布 | 应用的规则 |
|---|---|---|---|
| 地址容器填充，悬停和编辑 | **FILLED** | `--color-background-gray`（#333333），不透明（`canvas/frame/FrameToolbar.tsx`） | 设计画的是半透明的 10% 白，编辑时在画框内容之上会显得透明。#333333 是设计对“比其地面亮一级”的阶梯值（§3），且不透明。`--color-background-surface` 设计上就是半透明的，绝不被借用来让某物不透明。胶囊承载填充；内部输入保持透明。静止时保持无 chrome，如三种状态都画的那样。 |
| 侧边栏的重命名输入 | — | 透明 | 它坐在侧边栏自己的基础表面上，并替换标签盒中的标签，因此绝不透明于可变内容，而一个与标签齐平的实心盒会是设计未画的填充。 |
| 长地址旁的 `↗` | **FILLED** | 地址文本上对称预留 `--spacing-5`，包含静止状态 | 图标位于容器右边缘内 5，而设计只画了不冲突的情况。预留让每个地址长度都保 5px 净空，且 `↗` 出现时 URL 不移动；长地址会比容器能容纳的更早截断。 |
| 栏宽 | — | 跨越其画框 | 设计的编辑器中画面把栏画满画框；三个状态研究对内含的一切成立。 |
| 地址容器宽 | — | 上限 `342`（`ADDRESS_MAX_WIDTH`，`canvas/frame/geometry.ts`） | 研究中的 342 是对胶囊封顶，而非描述它，因此胶囊在宽画框上保持绘制尺寸。 |
| URL 中心 | — | 画框的中心 | 两侧组均分剩余空间。 |
| 重新加载和 `↗` 字形 | — | 14 | 介于 `Icon` 的 `xsm` 12 和 `sm` 16 之间；几何属于组件，外观属于主题。 |
| 容器的 `gap: 10` | — | 不构建 | 在三个状态中都无作用：两个子元素都是绝对定位，或文本是唯一在流子元素。 |
| 地址行高 | **LEFT** | 主题的 | `Onlook Styles/mini` 声明 `lineHeight: 100` 无单位，而设计工具的代码导出把同一文本渲染为 `leading-[normal]`。该歧义属于文件整个字号阶梯。 |
| 编辑状态的文本 | — | 完整 URL，含 scheme | 设计在三个状态中都画同样的裸 `localhost:3000/…`。`displayUrl` 去掉 scheme，因此用它作为草稿初值会使未修改的 `https://` 画框上按 Enter 将其重定向到 `http://`。编辑显示导航到的值。 |

## 11. 窗口区域

| | 设计 | `REGION`（`renderer/src/layout.ts`） |
|---|---|---|
| 顶栏 | 全宽，一切之上 | `REGION.topBar` = `WINDOW_BAR_HEIGHT`（36，`packages/events`） |
| 侧边栏宽 | 259 | `REGION.sidebar` 259，从 4x 栅格剖面 |
| 末端面板宽 | 307 | `REGION.end` 307 |

条带和区域几何属于 `REGION`，绝不属于主题：主题拥有外观，布局拥有几何。断言高度的主题覆盖是 bug。

项目菜单研究画出 **复制副本 · 在访达中显示 · 设置 · 移除** 在重命名旁边。设置未构建：控件在它能行动时才发布（ONL-2329）。移除先通过原生对话框询问：文件中没有任何地方显示模态或遮罩，因此确认遵循应用其它由用户发起的破坏性确认。绘制的确认会替换它。

## 12. 项目视图：卡片网格

设计文件两次声明网格，两者不一致：声明是四个 `1fr` 列，而栅格把卡片画成固定 273 宽并带 `justify-self: start`，因此第四张卡片溢出内容右内边距。不一致是机制，不是值：较窄 `1fr` 轨道中的固定宽度子元素正好渲染出那种溢出。在窗口边缘如此精确的边距不对称是残留，而只有声明能在可调整大小的窗口中存活。

因此卡片是**流式的**。`gridTrack.ts` 的下限是 220，而非设计的 273：在 273 时网格降到三列，把卡片钉在那里会重新引入溢出。缩略图把设计的 273:140 保持为宽高比而非固定像素。

## 13. 项目视图：导航

完成引导后，项目界面是根，因此它不需要退出路径：出路是打开一个项目，而条带中的文件夹控件是回来的路。每次启动都打开项目界面；窗口自己的标签页在它旁边恢复（`main/location/state.ts`，ONL-2090，ONL-2208）。

## 14. 面板调整边界

设计文件以单一宽度画出每个面板，未显示调整大小，因此默认值有证据而边界没有：

| 值 | 状态 | 数字 | 规则 |
|---|---|---|---|
| 侧边栏默认 | — | 259 | 设计的宽度（`REGION.sidebar`） |
| 对话默认 | — | 307 | 设计的宽度（`REGION.end`） |
| 侧边栏最小–最大 | **FILLED** | 200–480 | 判断 |
| 对话最小–最大 | **FILLED** | 280–800 | 判断 |

边界位于 `packages/events/src/panels.ts`（`PANEL_LIMITS`），是主进程读取验证和渲染进程拖动钳制的唯一来源。超出它们的持久化值被丢弃到默认值，绝不钳制（`main/panels/state.ts`）。

## 15. 元素选择器的轮廓墨色

| 值 | 状态 | 数字 | 规则 |
|---|---|---|---|
| 选择器轮廓墨色 | **FILLED** | `color(display-p3 0.98 0 0.229)` | 品牌红，`P3 HSL 346 100 49` 换算为 Display P3 坐标 |

- **它不是主题 token，也不住在主题中。** 它由用户页面内的访客 preload 绘制，后者无法读取主题的自定义属性。它位于 `packages/events/src/elements.ts` 中作为 `PICKER_INK`，是双方共享的唯一模块。
- **是 P3，不是 sRGB。** `hsl(346 100% 49%)` 在 sRGB 中读起来是更暗、不同的红；广色域值才是该颜色的要点。
- **它不是强调色**，强调色标记画框自己的选区环。

轮廓宽度是悬停 1px、选中 2px，由画布缩放缓动反向缩放，因此在任何缩放下保持一个屏幕像素。

## 16. Toast、工具提示和次要 Button

设计文件不画 toast。**每个 toast 状态都用应用的默认背景和前景渲染**：错误不红、成功不绿、警告不黄。语义颜色属于刻意的产品设计，而彩色 toast 背后没有这样的设计，因此由文字和提供的操作承载状态。这也普遍适用于产品的外观。

| 值 | 状态 | 数字 | 规则 |
|---|---|---|---|
| toast 地面，所有状态 | **FILLED** | `var(--color-background-popover)` | toast 是浮动表面，采用每个浮动表面采用的 token。`--color-background-inverted` 和 `--color-background-error-inverted` 仅在 `toast` 上重新指向它，因此 `type` 仍选择 `role="alert"` 或 `role="status"`，对涂装毫无改变。 |
| `onLight` / `onDark` | **FILLED** | 应用自己的深色调色板 | 见下 |

`MediaTheme` 通过翻转 `color-scheme` 来反色，这只移动 `light-dark()` 对，加上核心 `onMediaTokens.ts` 中三个手写的重新指向。在扁平的深色主题中没有任何东西是对，因此其它一切在组件绘制的任何地面上都保留其深色 UI 值：`#929292` 的幽灵操作在白色上测得 3.2:1。答案不是反色：两个块都把 `color-scheme` 和主要颜色返回到暗色一侧，让其它每个 token 继承，因此媒体上下文读起来与别处一样。`--color-accent` 重新指向 `--color-text-accent`，因为核心的默认把它坍缩为 on 色，会在深色地面上画出黑色聚焦环。`Toast` 和 `OverlayScrim` 是核心 0.1.9 仅有的 `MediaTheme` 使用者。这些规则无法到达文档根：`<html>` 也是 `@scope` 根，而 `@scope` 内的裸复合选择器从不匹配作用域根。

### 工具提示

核心通过为错误工作借用两个 token 来给工具提示反色：`--color-text-primary` 成为地面，`--color-background-surface` 成为墨色（`useTooltip.tsx`）。

| 值 | 状态 | 数字 | 规则 |
|---|---|---|---|
| 工具提示地面 / 墨色 / 边缘 | **FILLED** | `--color-background-card`、`--color-text-primary`、`0.5px --color-border`、`--shadow-med` | 下拉菜单的配方，因此工具提示读起来像同类的浮动对象。设为 CSS 属性而非重新指向两个 token，后者还会重绘其中任何 `<Text color="primary">`。用 `card` 而非 `popover`：同样是 #1f1f1f，但 `popover` 在对话编辑器内部是 `transparent`，工具提示在那里会透明。 |
| 工具提示最大宽度 | **FILLED** | 层盒上 `240px` | 条带最长文案在支持字号下的一行。它位于层盒上，因为内盒在流中并以这里设置的宽度换行。`Tooltip` 不接受 `className`、`style` 或 `xstyle`，因此上限是全局的：对核心 300px 的一次收紧（ONL-2485）。 |
| 工具提示边距 | **FILLED** | `8px` | 对所有工具提示全局。 |

### `secondary` Button 的墨色

`variant:secondary` 在其 #333333 芯片上绘制 `--color-text-primary`（12.6:1）。设计的 Back 按钮是 `bg/active` #333 配白色墨色；库的 `--color-icon-secondary` 测得 4.1:1，低于 AA。没有悬停颜色步进：静止墨色已是白色，而 Astryx 自己的 `secondary` 用 `--color-overlay-hover` / `--color-overlay-pressed` 给芯片洗色。

## 17. 透传的智能体文本

产品不撰写且无法限定的散文，例如智能体或安装的失败消息，可能携带一段无空格的超长文件系统路径，宽于任何面板。该文本用 `overflow-wrap: anywhere` 在 token 中间断开，它只在 token 放不下时断开，并让普通散文在空格处换行。

`Text` 的 `wordBreak` prop 不是这个工具：它只在 `maxLines > 0` 时生效，因此在未截断的文本上它能通过类型检查却什么都不做。

## 18. Git 状态标签和卡片（ONL-2172）

颜色对是设计值，因此这些是普查行；胶囊高度和缺失的阶梯是 FILLED。全部作为 `--studio-git-*` 属性存在于 `styles.css` 中：`defineTheme.tokens` 是封闭的，而主题的状态槽位刻意中性化（§16），因此把 git 色相涂进它们会重绘每个 Badge、Banner 和 StatusDot。彩色状态只存在于 git 作用域。

色相是边框、文本和字形；着色是填充。

| Token | 值 | 设计角色 | 使用者 |
|---|---:|---|---|
| `--studio-git-error-hue` / `-tint` | `#ff8ba7` / `#3e000f` | 错误 | 解决冲突、修复检查；卡片检查失败、冲突 |
| `--studio-git-ready-hue` / `-tint` | `#00c441` / `#00240c` | 可合并 | 标签和卡片 |
| `--studio-git-upload-hue` / `-tint` | 青绿阶梯的 `ink-dim` / `fill-dim`（#00c1a2 / #00211c） | 上传 | 上传更改；卡片未上传 |
| `--studio-git-download-hue` / `-tint` | `--studio-blue-hue` / `#001b2e` | 下载 | 下载更改；卡片有更新 |
| `--studio-git-merged-hue` / `-tint` | `#c174ff` / `#29004b` | 已合并 | 标签和卡片 |
| `--studio-git-primary-ink` / `-border` / `-fill` | `#000000` / `#929292` / `#ffffff` | 主要（白色芯片） | 创建 PR、推送 |
| `--studio-git-neutral-hue` / `-tint` | `#929292` / `#1a1a1a` | 中性（推导） | 检查运行中、草稿 PR、PR 已关闭、信任状态、工作边框 |
| `--studio-git-menu-fill` / `-border` | `#1a1a1a` / `#494949` | 下拉和工具提示表面 | 标签的下拉菜单 |
| `--studio-update-fill` / `-ink` | `#ffffff` / `#000000` | 立即更新（白色胶囊，黑色标签） | 条带的更新胶囊 |

| Token | 值 | 证据 |
|---|---:|---|
| `--studio-git-pill-height` | `26px` | chrome 胶囊 |
| `--studio-git-card-label-size` | `11px` | 卡片级标签和状态词；字号阶梯没有 11 这一级 |
| `--studio-git-menu-min-width` | `160px` | 标签的下拉菜单，从设计打开的菜单实例测得 |
| `--studio-git-divider-gap` | `10px` | 标签分段分隔线两侧，使 PR 胶囊的外缘与其内部间隙一致；间距阶梯有 8 和 12。折叠箭头的分隔线用 6（`--spacing-1-5`） |
| `--studio-git-skeleton-width` | `56px` | FILLED：设计不画首次绘制加载状态。拟合到 Inter Medium 12 渲染的“创建 PR”，因此标签落定时胶囊几乎不移动。条的高度是 `--text-supporting-size` |

首次绘制条在元素上把 `--color-skeleton` 重新指向 `--studio-git-neutral-hue`，而非设置背景，因为库的 prefers-contrast 规则读取 `--color-skeleton`。卡片级复用 `--studio-attachment-pill-height`（22px）。chrome 标签是 `--text-supporting-size`，不是 `--text-body-size`，后者在本主题中解析为 13px。内边框和分隔线读取 `--border-width`（0.5px）。

设计把工具提示放在胶囊下方 6px；git 工具提示采用应用的全局 8px（§16）。陈旧保留其色相并降到变暗处理：色相通过 `color-mix` 取 50%，无填充。绝不用元素不透明度，那在卡片地面上测得 2.5:1。

## 19. 窗口标签栏：尺寸下限（ONL-2205）

设计把每个标签钉在 `min-w-[200px] max-w-[200px]`，因此文件只画一种标签宽度：上限。长名称增长到 200 然后淡出。下限不在文件中。

| 值 | 选择 | 状态 |
|---|---|---|
| `TAB_WIDTH` | `200px` | 设计自己的宽度 |
| `MIN_TAB_WIDTH` | `128px` | **FILLED**，推导如下 |

**真实名称的八个字符在下限处可读。** 在标签的计算字体 Inter Variable 500、12px 下测量，设计自己标签名中最宽的八字符前缀是 60.68px：

```
25.00  两个 12px 内边距 + 标签的两条 0.5px 线
40.00  ✕ 的 24，加上遮罩在到达零之前占用的 16
60.68  最宽的八字符前缀，Inter Variable 500 12px
------
125.68  →  MIN_TAB_WIDTH = 128
```

退化字符串（`WWWWWWWW`）不是输入；规则说的是真实名称。如果标签的字体或淡出长度改变，重新推导下限（`chrome/tabs/geometry.ts`）。

**标签的溢出是渐变遮罩，不是省略号**，这是对设计 `text-ellipsis` 的刻意偏离：应用溶解尾部。遮罩在覆盖层的前缘而非标签自己的前缘达到完全透明，因此 ✕ 覆盖在淡出的尾部上而不是从中取走宽度；标签跑满标签页的整个内部宽度，悬停显示 ✕ 时什么也不移动（`chrome/tabs/Tab.tsx`）。

**`+` 钉在右侧控件旁**，如设计所画。标签条之后栏的间隔是 `flex: 1 0 0`：它填满较空的栏，在满栏下收拢为零。它属于栏，不属于标签条，因此标签条对右侧放什么一无所知。

**LEFT：标签条的地面。** 设计的标签行坐在 `bg/background`（#000000）上，其条带坐在 `bg/toolbar-base`（#000000d9）上。本主题没有 `toolbar-base` 的等价物，因此标签条继承条带的 `--studio-band`，溢出的标签条用遮罩淡出标签本身，而非绘制遮罩层（`chrome/tabs/TabStrip.tsx`）。

## 20. 条带的控件：设计的小数值，四舍五入（ONL-2236）

条带把其图标按钮画成 32.4 × 32.4，带 `p-[7.2px]` 和 `rounded-[4.8px]`，围绕 18 × 18 字形：对 27 / 6 / 4 / 15 一组应用 1.2 比例。文件对其中任何一个都没有 token。

| 设计值 | 发布 | 状态 |
|---|---|---|
| 按钮宽 `32.4` | `32` | **FILLED**：最近的整数点，向下 |
| 字形 `18 x 18` | Astryx `size="md"` = 20 | **CONFLICT**：图标阶梯没有 18 |
| 按钮圆角 `4.8px` | `var(--radius-element)` | **FILLED**：现有 token |
| 按钮内边距 `7.2px` | 不设置；盒子居中其字形 | **LEFT** |

**字形。** Astryx 的图标阶梯是 `xsm 12 / sm 16 / md 20 / lg 24`；16 和 20 到 18 等距。`md` 因一致性胜出：它是库的默认，而 `sm` 会让条带的字形成为应用中最小的图标，且设计没有给出理由。**open：** 如果 18 是有意的，修法是增加 token，而不是硬编码 18，那会是第一个在阶梯之外设定尺寸的图标。

条带的内缩和条带级项目之间的间隙是文件中的 8，按绘制发布。

---

## 21. `neutralTheme` 的调色板如何推导（ONL-2394）

`neutralTheme`（`apps/studio/src/theme/neutralTheme.ts`）是 `studioTheme` 的基础，只覆盖不同于 Astryx 核心默认值的 token。其中没有东西来自设计文件：它是生成的调色板，§3 的空白行（分类色相、状态调色板、语法 token）正是 `studioTheme` 原样继承它的地方。

### 主轴和色调停止点规则

灰度主轴是一个常见工具 CSS 框架的中性色阶，色度 0：

```
50:#fafafa  100:#f5f5f5  200:#e5e5e5  300:#d4d4d4  400:#a3a3a3  500:#737373
600:#525252 700:#404040  800:#262626  900:#171717  950:#0a0a0a
```

彩色调色板由 OKLCH 推导，在色相环上均匀分布。token 色调停止点，亮/暗：**bg T90/T20，border T80/T30，icon 和 text T30/T80。**

### 每个色相的来源

| 色相 | H | 来源 |
|---|---|---|
| 红 | 22 | `#eb183a` |
| 橙 | 55 | `#d57113` |
| 黄 | 90 | `#f8c723` |
| 绿 | 144 | `#358a3a` |
| 青绿 | 180 | `#0c7365` |
| 青 | 215 | `#0c6f82` |
| 蓝 | 255 | `#0074e2` |
| 紫 | 320 | `#980fb2` |
| 粉 | 355 | `#b10e69` |

灰是分类中性，色度 0。

### 两个变换

分类族的逐 token 停止点：**bg** 亮 T87–90 粉彩 / 暗 T70 色相、24% 透明度；**border** T80 / T60；**icon 和 text** T30 / T70–80。

- **亮粉彩**使用逐色相色度表，使各色相在同等感知饱和度而非同等数值色度下阅读。
- **暗槽位**由每行源十六进制经 HCT 推导：**色度 × 0.85，色调提升 +5，在 80–95 间递减。**

三种色相偏离规范阶梯，都是为了绿-青-黄的亮度过冲，即某色相在共享 L 下比邻居更响：

| 色相 | 偏离 | 原因 |
|---|---|---|
| 黄 | 亮粉彩在 **H=85 C=0.085 L=0.90** | 黄位于亮度峰值；暗色保持规范 |
| 青绿 | 亮粉彩在 **L=0.87 C=0.065**，比其它色相低一级 | 同样的过冲 |
| 青 | 与青绿相同的 **L=0.87 C=0.065** | 同样的过冲 |

**蓝 T50 `#0074e2` 被保留**给填满的 Info 徽标、进度条和内嵌悬停；它不是分类停止点。

### 状态对在模式间反转

`--color-X` 是饱和的文本/图标停止点，`--color-X-muted` 是它所在的地面，该对在亮暗之间反转，因此亮粉彩绝不在深色正文上发光。暗色 `-muted` 值是带色相的透明覆盖（`3D` = 24%），不是实心面板，因此表面合成到它所坐的任何东西上。分类族采用同样的反转。

### 背景

扁平，只有一个抬升表面。暗色模式把 card / popover / muted 坍缩到正文 T10，并用阴影和内嵌高光而非色调抬升它们。`--color-background-surface` 亮一级，因为开关、单选、复选框、对话框和应用外壳都把它读作位于画布之上的控件或面板填充。

### 语法调色板

14 个 `--color-syntax-*` token 是分类阶梯的 OKLCH **T30（亮）/ T80（暗）** 停止点，即 `--color-icon-*` 携带的同样颜色：关键字和类型 → 紫；字符串 → 绿（饱和 T30 / 粉彩 T80）；数字和常量 → 橙；函数 → 蓝 H=255；标签 → 红；属性 → 黄；性质 → 青绿；变量 → 近黑/近白；注释、运算符和标点 → 中性。

### 非颜色推导

| 块 | 推导 |
|---|---|
| 排版 | 正文、标题和显示用 Figtree；等宽保留平台默认。阶梯 `base=14 ratio=1.2`，h3/h4 加粗以体现子节层级。 |
| 动效 | 比核心默认更利落，符合常见组件库惯例。 |
| 圆角 | 稍大于核心默认。 |
| 阴影 | 暗色模式增加一处四周 1px 白色内嵌，因为单独的投影无法把表面从深色画布上抬起。内嵌层是 `light-dark(transparent, …)`，因此亮色模式不受影响。`studioTheme` 把两个内嵌都归零（§3）。 |
| 标题和文本 | 由 `typography.scale` 生成；无覆盖。 |

### 每个组件覆盖存在的原因

| 组件 | 覆盖 | 原因 |
|---|---|---|
| `badge` 语义变体 | 字面十六进制填充 | 下游主题无法按 token 重新指向它们；它在选择变体的调用点取代它们。分类变体引用逐色相 token 并跟随调色板。 |
| `badge` `variant:neutral` | 取自灰色相 token | 一次 token 变更同时移动它和灰色分类变体。 |
| `statusdot` | 重定向到填满的徽标停止点 | 该组件把每个变体映射到原始语义 token，在亮色模式下那是本用作粉彩上文字的暗停止点；作为实心点时读起来浑浊。重定向使一个点和它的徽标说同一种状态语言。 |
| `banner` | 来自 `--color-{X}-muted` 的带色相地面，来自 `--color-text-{hue}` 的墨色 | 两半都跟随调色板。 |
| `switch` | 关闭态轨道借用 ProgressBar 轨道的表面 | 两个通道在正文上的组件都读作已定义的通道而非一片洗色。 |
| `progressbar` 基础 | 重新指向 `--color-background-muted` | 轨道否则读取正文背景并融入其中。 |
| `progressbar` 变体 | 鲜艳停止点 | 匹配填满的语义徽标填充。 |
| `card`、`section` | 通过公开内边距 token 收紧内边距 | — |

---

## 22. 内联元素气泡（ONL-2455）

文件未显示此表面，因此该表面类型的惯例尽其所承载，此处选择的每个值都是一行。

| 值 | 状态 | 选了什么 | 原因 |
|---|---|---|---|
| 气泡宽 | **FILLED** | `280px` | 顶层盒子按收缩适配，因此没有确定宽度时气泡会在每次按键时重排。280 是对话面板的最小宽度，因此两者读作一族。`canvas/inlinePlacement.ts` 中的 `INLINE_BUBBLE_WIDTH` 持有它，因为画布在表面存在可测之前把表面留在其画框内。 |
| 气泡圆角 | **FILLED** | 单行卡片的一半，`(22px + 8px) / 2 + 6px`，随卡片增长保持；`--radius-page` 是编辑器的回退 | 卡片在单行时读作胶囊（`.inline-morph-content`、`canvas/canvas.css`）。打开卡片的角采用 `corner-shape: superellipse(1.5)`，如画布工具栏那样。 |
| 表面 | **FILLED** | 变形形状上不透明的 `--color-background-card` 地面和 `0.5px` `--color-border` 细线，带 `drop-shadow(0 8px 10px #00000080)` | 主题把编辑器的填充设为透明，使对话面板读作一个表面；气泡继承了那一点并透出了页面。形状承载地面、细线和圆角，因此它们在变形的每一帧上都精确。 |
| 增长上限 | **LEFT**，待定 | 库的 8 行 `maxRows` | 此处未选；280px 浮动气泡上的 8 行可能太高。 |
| 元素到气泡的间隙 | **LEFT** | `8px` 屏幕，跨缩放保持（`INLINE_BUBBLE_GAP`） | 没有间距 token 能到达视口变换之外绘制的值，因此它除以相机缩放，如画框环的描边那样。`--spacing-2` 是同样的 8px。 |
| 翻转预留 | **LEFT** | 窗格的 `96px`（`INLINE_BUBBLE_RESERVE`） | 一侧在气泡占用它之前需要的空间：静止气泡、间隙和一行芯片。从静止编辑器测得，因此若增长上限改变它也会移动。 |
| 手势容差 | **LEFT** | `3px` 指针移动（`GESTURE_TOLERANCE`，`canvas/Canvas.tsx`） | React Flow 的点击距离和拖动阈值用一个数字，它们发布为 0 和 1；两个值会打开一个画框移动同时又触发选择的带。 |
| 布局 | **FILLED** | 一行：输入取宽度，发送位于其末端；草稿换行后，发送落到右下 | 编辑器的标准两行给一行提示留下一个又高又大多空的卡片。 |
| 光球和输入的变形 | **FILLED** | 一个持久表面，始终卡片大小；一个形状元素的宽高乘着保留速度的弹簧（`useOrbMorph`）。打开：宽 `k 640, ζ 0.80` 领先高 `k 380, ζ 0.90`，因此它在填满前先拉伸变宽。关闭：高 `k 800, ζ 0.80` 领先宽 `k 700, ζ 0.80`，因此它在收起前先降到胶囊。输入的裁剪和不透明度以及闪光的淡出和旋转是形状尺寸的函数，不是计时器。反向保留动量；减少动效时瞬移。 | 拼接的关键帧在每段重新开始其速度，两个互换的元素在交接处绝不匹配，而独立计时器会漂移。一个有派生通道的物理系统没有这些接缝。 |
| 进入和退出动效 | **FILLED** | 进入：`220ms` `cubic-bezier(0.34, 1.3, 0.64, 1)`，从 `translateY(6px toward the element) scale(0.96, 0.9)` 开始，不透明度在 `110ms` 内。退出：取消以 `120ms` ease-in 沉回元素；发送向它收拢，然后在 `170ms` 内抬离 `9px`。减少动效：仅不透明度。 | 气泡属于一个元素，因此它从那个元素的侧面生长。过冲约为 1% 缩放，足以落位而不明显弹跳。两种退出区分发送与取消而无须 toast。退出时长只活在一处，`INLINE_CHAT_EXIT_MS`。没有针对弹簧的动效 token，因此这些是裸值。 |

## 23. 项目卡片缩略图：到达（ONL-2471）

设计把合成图像画在位置上，无法画出它到达的那一刻。槽位的其余部分已有答案：比例是 §12 的 273:140，12px 边距烘焙进存储图像，地面是占位符的 `--color-background-muted`，顶部圆角来自卡片的 `overflow: hidden` 配 `--radius-container`。

| 值 | 状态 | 选了什么 | 原因 |
|---|---|---|---|
| 缩略图淡入 | **FILLED** | `--duration-fast-max`（165ms）`cubic-bezier(0.24, 1, 0.4, 1)`，仅不透明度，以图像的 `load` 为键；减少动效时立即不透明 | 图像是懒加载的，因此挂载和绘制是不同的时刻，挂载时的淡入会在空盒上播放。165ms 是主题快速族的顶部：长到足以读作到达，短到一网格的它们不会起波纹。曲线是应用其它淡入使用的。 |

## 24. 画布界面的图标侧栏和代码视图（ONL-2563）

| 值 | 状态 | 选了什么 | 原因 |
|---|---|---|---|
| 侧栏位于存储面板宽度之外 | **FILLED** | 存储宽度是面板主体的；aside 是侧栏加上它 | 把侧栏折进存储宽度会从每个已保存的宽度中减去它的宽度，而 `restingFitOptions` 读取那个数字来放置画框以避开面板。 |
| 代码视图默认宽度 | **FILLED** | `440px`（`REGION.code`，`PANEL_DEFAULTS.code`） | 稿子自己的数字。 |
| 代码视图最小–最大 | **FILLED** | `280–900`（`PANEL_LIMITS.code`） | 最小值匹配对话面板；最大值是判断：代码面板以设计列表从不需要的宽度阅读，因此它有自己的上限。 |
| 文件和代码字形 | **FILLED** | 该族的 `IconFiles` 和 `IconCode` | 从稿子自己的导入转录。 |
| 侧栏头部中的标志 | **FILLED** | Onlook 标志（`icons/OnlookMark.tsx`），`currentColor`，在 `20px` 处裁剪到它自己的圆 | 稿子自己的绘制。裁剪路径取 `useId`，因为 SVG id 是文档全局的。 |
| 标志下的分隔线 | **FILLED** | 宽 `24px` 的 `Divider` | 稿子的数字。它把标志与各个视图分开，而标志不是其中一个视图；横跨侧栏全宽的一条线会读作面板自身边框旁的第二条边框。 |
| 代码视图的空行 | **FILLED** | `code.panel.empty`，居中，支持字号，次要墨色 | 空白面板读作失败而非空。 |
| 浮动画布控件从什么测量 | **FILLED** | 两个面板之间的画布，不是窗口 | 设计/预览切换在那段跨度上居中。以窗口居中时，在任何超过窗口一半的代码宽度下它都会坐进左侧面板，而面板是覆盖层，因此没有别的东西能把它移出。 |
| 角落何时让开 | **FILLED** | 画布低于 `480px`（`CORNER_YIELDS_BELOW`，`canvas/cornerPlacement.ts`）时，不画指南的邀请 | 工具条在同一画布上居中且按内容定尺寸，因此在窄画布上它会触及角落。坐在选择工具上的邀请比没有更糟。一个判断的数字，不是画出的。 |

## 25. 代码视图的语法调色板（ONL-2563）

主题让其语法 token 保持继承（§3）。代码视图需要调色板，稿子提供一个作为映射到文本族的方案。属性以 `--studio-syntax-*` 存在于 `styles.css` 中，因为 `TokenName` 是封闭的。

它们按角色命名，绝不按色相：读者需要知道一个颜色标记哪个角色，而色相名在值移动的那一刻就过时了。

| 值 | 状态 | 选了什么 | 原因 |
|---|---|---|---|
| 关键字 | **FILLED** | `--color-text-teal` | 稿子的映射。关键字是读者最先扫描的结构。 |
| 类型 | **FILLED** | `--color-text-blue` | 稿子的映射。类型和组件是另一个被扫描的东西，而蓝色已在产品别处标记名称。 |
| 字符串 | **FILLED** | `--color-text-orange` | 稿子的映射。温暖而不发红，红保留给失败。 |
| 数字 | **FILLED** | `--color-text-purple` | 稿子的映射。十六进制颜色也取这一种，因此色板打开的值被标记为一个值。 |
| 调用 | **FILLED** | `--color-text-yellow` | 稿子的映射。像字符串一样温暖，因为两者都是叶子而非结构。 |
| 注释 | **FILLED** | `--color-text-secondary`，斜体，`opacity: 0.7` | 稿子的映射，包含不透明度（`code/codeTheme.ts`）。 |
| 普通 | **FILLED** | `--color-text-primary` | 未标记的代码是普通文本。 |
| 映射行的着色 | **FILLED** | `--studio-teal-fill` 作为行背景 | 背景而非边框：边框会在着色范围内的每次编辑时重排行。 |
| 行高 | **FILLED** | `20px` | 稿子自己的数字。 |
| 行号槽的地面 | **FILLED** | `--color-background-surface`，面板自己的 | CodeMirror 用 `position: sticky` 钉住行号槽，因此横向滚动的长行会从它下面经过；透明的行号槽会在行号上画出代码。 |

## 26. 项目侧栏中的发现卡片（ONL-2443）

文件未显示此表面，因此该表面类型的惯例尽其所承载。卡片是项目侧栏底部版本行上方的增长提示，因此每个值都被选为使它读作侧栏元素而非漂浮其上的面板。

| 值 | 状态 | 选了什么 | 原因 |
|---|---|---|---|
| 卡片地面 | **FILLED** | `variant="transparent"`，侧栏自己的地面 | 侧栏地面是 `--studio-ground` #262626。每个更暗的填充都读作切进侧栏的凹陷：`Card` 默认的 `--color-background-card` 是 #1f1f1f，`muted` 更暗。`gray` 画 #333333，即星标操作解析到的值，而填充等于其自身控件是 §3 记录的陷阱。关于填充“与侧栏同坐”的说法通过采样绘制像素来检查（§0）。 |
| 卡片圆角 | **FILLED** | `--radius-element`（4px） | 侧栏自己的行在这一级取圆角（`rowGeometry.ts`）。`Card` 默认的 `--radius-container` 是卡片网格的值，在侧栏中读作浮动卡片。 |
| 卡片内边距 | **FILLED** | step `3`（12px） | `Card` 默认 step `4` 是卡片网格的值，在自身内缩已为 24px 的侧栏内太宽裕。 |
| 边框 | **FILLED** | `0.5px solid var(--color-border)` | 没有填充时，细线才是使卡片成为对象的东西。`packages/onboarding-ui/src/HarnessTile.tsx` 使用同样的组合：`variant="transparent"` 加边框。 |
| 文案块 → 操作间隙 | **FILLED** | step `2`（8px） | 比侧栏的分区间隙紧一步，使标题、其下的行和操作读作一个对象。 |
| 标题 → 正文间隙 | **FILLED** | step `0.5`（2px） | 两行是一条消息。 |
| 星标操作 | **FILLED** | `variant="secondary"`、`size="sm"`、前导 `IconStar` | `secondary` 解析为 #333333，比侧栏地面亮一级，即芯片惯例（§3）。`size="sm"` 是 28px，侧栏的 `ROW_HEIGHT`。字形使该行读作号召。`primary` 会重新指向反色白色，使一个增长提示成为界面上最响的东西。 |
| 强调色 | **LEFT** | 无 | 强调色标记状态，绝不标记重要性（§3），而增长提示是重要性。表面上唯一的强调色是 `:focus-visible` 环，那是状态。 |
| 时机 | **FILLED**，待定 | 只在至少存在一个项目时显示 | 空的首次运行界面会在产品给出任何东西之前索要星标。`discoverCardVisible` 要求任何工作区中有一个项目。其它时机，例如首次项目对话之后，需要产品决策。 |

## 27. 菜单、选择器和类菜单弹出层上的指针（ONL-3181）

没有画框显示光标，因此此处的每个值都是一行。Astryx 的 `Item` 通过 StyleX 设置 `cursor: pointer`，只有 `app` 层能压过它，因此规则为产品中的每个菜单决定此事（`styles.css`）。

| 值 | 状态 | 选了什么 | 原因 |
|---|---|---|---|
| 菜单、列表盒或 `menu-surface` 行上的光标 | **FILLED**，待定 | `default`（箭头） | macOS 菜单、弹出按钮和源列表保持箭头；手形是网页里链接的惯例。一个背后没有参照的选择，全应用范围。 |
| 这些表面内 `button` 或 `a` 上的光标 | **LEFT** | 库自己的值 | 真正的控件在菜单内仍是控件。 |
| 这些表面内字段上的光标和选择 | **FILLED** | `text`，可选 | 正面陈述，因此选择器内的搜索字段绝不继承行的处理。 |
| 这些表面内的文本选择 | **FILLED** | `none` | 行是被按下的，从不被读取。 |
| 其中被读取的一行 | **FILLED** | `menu-selectable` 重新选择 `text` | 账户菜单的已登录邮箱不是行，而人会拷贝它。选择加入保持默认诚实，而不是把例外刻进规则。 |
| 规则覆盖什么 | **FILLED** | `[role='menu']`、`[role='listbox']`、`.astryx-dropdown-menu`、`.menu-surface` | 角色优先，因此新菜单或选择器在写下的那天就被覆盖。`menu-surface` 是没有这两种角色的类菜单弹出层的选择加入；添加代码库弹出层（`role="dialog"`）在 ONL-3182 中采用它。模态对话框在其之外：它的正文是阅读材料。 |

## 28. 组件覆盖：横幅、对话面板和控件

文件未显示这些状态，或库绘制它们的方式不同于产品其余部分。每一行都是主题中的一条 `components` 条目。

| 值 | 状态 | 选了什么 | 原因 |
|---|---|---|---|
| Banner，每个状态 | **FILLED** | 应用自己的表面和前景：四个 `*-muted` 地面在 `banner` 上重新指向 `--color-background-popover`，每个 `status:*` 变体设置墨色，`banner-icon` 把四个状态颜色重新指向 `--color-icon-primary` | §16 的 toast 规则，应用于 Banner：文字承载状态。核心用一种每状态的 `*-muted` 地面绘制标题，并用状态颜色给字形上色；主题一个都不设置，因此每个都会落到基础主题的浅红和浅绿。`status` 仍选择 `role="alert"` 或 `role="status"`。它适用于应用中的每个 Banner，而不适用于下方对话记录的错误墨色。 |
| 对话面板强调色 | **FILLED** | 单色：在 `chat-layout` 上四个强调槽位重新指向中性（`--color-accent` → `--color-background-gray`；`--color-on-accent`、`--color-text-accent` 和 `--color-icon-accent` → 主要色），以及 `--color-success` → `--color-text-secondary` | 强调色已在 chrome 中标记状态（§3）；对话内的第二次使用会让面板变吵，因此那里的颜色是选择加入的。重新指向位于 `.astryx-chat-layout` 上，因此它们到达面板内的每个组件，而面板外什么都不变。#333333 是设计的顶层，因此主要操作仍读作填满的控件。 |
| 对话面板错误墨色 | **LEFT** | 不重新指向 `--color-error` | 失败是对话记录中在被读之前就该突出的唯一东西。 |
| 对话面板芯片 | **LEFT** | 不重新指向分类阶梯 | `Chip` 按含义从蓝和青绿族取地面和墨色，因此欢迎轮次保留其颜色。单色规则覆盖每轮次渲染的内容。 |
| 对话面板 `warning` 和 `error` Badge | **open** | 无；没有对话表面使用任一 | Astryx 把两个变体都编译为字面 `background-color`，重新指向无法到达（ONL-1939）。修法属于选择其一的调用点；`components.badge` 是全局的。 |
| 助手气泡（`variant:ghost`） | **FILLED** | `--color-text-gray` 墨色，无内联内边距 | 内联内边距在透明地面上不标记任何东西；块级内边距仍把轮次分开。 |
| 用户气泡角 | — | 四个角都是 `--radius-chat` | 草图把发送方一角画方；在气泡的宽度下那读作被裁掉的边缘而非尾巴。 |
| Button 动效 | **FILLED** | `button` 以及其它带状态颜色的控件上 `transition: none` | 状态变化立即落地。核心的基础过渡同时过渡五个属性，会把切换的持续选中填充与悬停洗色交叉淡化。 |
| 中性按钮墨色（`variant:ghost`） | **FILLED** | 静止 `--color-icon-secondary`，悬停和激活 `--color-icon-primary` | 这些大多是图标按钮，因此它们取图标阶梯。`primary` 和 `destructive` 保留自己的墨色；`secondary` 见 §16。 |
| 不确定复选框 | **FILLED** | 控件填充配强调色边框和强调色短横 | 核心把勾选和不确定走同一样式，因此混合框取实心强调填充并读作全选。 |
| 菜单项聚焦 | **FILLED** | `:focus` 什么都不画；`:focus-visible` 和 `:hover` 取悬停洗色和 `--color-on-dark` 墨色 | 菜单打开时库聚焦第一项，因此普通 `:focus` 规则会画出用户没有做出的选择。 |
| `Kbd` | **FILLED** | 无底边框；键帽只有其填充 | 库的 2px `--color-border-emphasized` 键边是菜单面板上最亮的线，而 1px 的仍读作游离的下划线。 |
| 工具提示字体和内缩 | **FILLED** | `--text-supporting-size`，内缩比间距 step 紧一步，`--radius-element` | 工具提示装两三个词；核心默认用正文字号设置它。边距和最大宽度见 §16。 |
