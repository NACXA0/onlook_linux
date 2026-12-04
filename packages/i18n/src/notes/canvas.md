# canvas

- 来自 `canvas.toolbar.label`：画布工具组。`toolbar` 和 `tools` 只被屏幕阅读器读取，从不显示。
- 来自 `canvas.text.editor.label`：放置在画布上的文本框的可访问标签；画布自己绘制文本。
- 来自 `canvas.page.first`：每个项目开始时都有的第一页的名称。
- 来自 `canvas.text.size.label`：仅选中文本时其上方的尺寸栏。`label` 为屏幕阅读器命名该栏；三个名称是文本框可拥有的尺寸。
- 来自 `canvas.image.pastedName`：画布上的图片。一次拖入多个文件时，每个无效文件被单独拒绝，而有效文件被放置。
- 来自 `canvas.artifact.untitled`：画布上的工件（草图）。移除节点和删除工件是不同的操作，各自的文案说明它做哪一个。
- 来自 `canvas.artifact.sharedTitle`：只在另一个草图有相同标题时显示，因此标签是唯一不同之处。
- 来自 `canvas.run.start`：故意以三个句点结尾，如设计中那样，而非单个省略号字符。
- 来自 `canvas.run.stopping`：Stop 的待处理一半；其省略号和语气与 `canvas.run.starting` 匹配。
- 来自 `canvas.mode.label`：设计 / 预览模式切换。`label` 为屏幕阅读器命名该组，从不显示。
- 来自 `canvas.region.label`：画布区域的可访问名称。空画布不显示任何东西，因此这是它唯一的名称。
- 来自 `canvas.recenter`：不是空状态：此按钮只在画布有画框且没有一个在视图中时出现。
- 来自 `canvas.help`：浮动帮助按钮的可访问名称及其工具提示。该按钮不显示文字，因此这是它唯一的名称。
- 来自 `canvas.node.menu.label`：画布上任何东西的一组操作菜单，可从画布或设计列表打开。操作说“设计”，而不是“画框”，因为画布也容纳文本和图片。
- 来自 `canvas.node.menu.openElement`：在画框自身操作之上。“元素”和“组件”是设计师在面板标签中看到的词，因此菜单使用同样的两个词。
- 来自 `canvas.run.preview.start.everywhere`：工具栏运行按钮上的悬停卡片，在画布有画框时显示。一句话画成两行，在 `\n` 处断开；把断点放在该语言读起来自然的地方，每行简短（约 9 个全角字符）。
- 来自 `canvas.tool.text.sample`：文本工具悬停卡片输入到一个小盒子（宽约 96px，16px 字号）里的词。最多 5 个全角字符，否则末尾会被裁掉。它不必是“Inspiration”的翻译：任何设计师可能输入的、表示想法的简短日常用语都行。
- 来自 `canvas.setupFailure.install.body`：画布上应用未能配置时覆盖的卡片。智能体会调查，然后要么修复，要么报告阻碍；两者都平实地说明，用智能体自己的动作，不带谦辞或敬语形式。
