# astryx

- 来自 `astryx.dialog.close`：设计系统组件内置的标签，Onlook 以用户的语言交付。多数只被屏幕阅读器读取；`astryx.dialog.close` 是对话框 X 按钮上的工具提示，`astryx.banner.dismiss` 是通知 X 上的工具提示，因此这两个能被看到。
- 来自 `astryx.toast.dismiss`：弹出通知上的 X。`astryx.toast.viewport` 命名这些通知出现的区域。
- 来自 `astryx.codeBlock.copyCode`：代码块上的复制按钮；点击后它会短暂显示 `astryx.codeBlock.copied`。`astryx.codeBlock.code` 命名语言未知的代码块。
- 来自 `astryx.chatSendButton.send`：对话输入框末端的按钮：发送消息，或在智能体回复运行时停止它。
- 来自 `astryx.chat.composerInput.label`：用户输入的对话输入框。`astryx.chat.composerDrawer.label` 命名其上方的附件元素、画框和图片行。
- 来自 `astryx.chat.pastedText.expand`：长粘贴文本在对话输入框中折叠为芯片；此按钮完整显示它。
- 来自 `astryx.chatMessage.messageFrom.user`：屏幕阅读器对对话中每条消息朗读的内容：用户写的，或来自智能体的（`astryx.chatMessage.messageFrom.assistant`）。
- 来自 `astryx.contextMenu.label`：右键打开的菜单。
- 来自 `astryx.link.newTab`：在链接自身文字之后朗读，让屏幕阅读器用户知道它会在别处打开。
- 来自 `astryx.markdown.table`：智能体回复中的表格，或清单（`astryx.markdown.taskList`）。
- 来自 `astryx.resizable.handle.label`：两个面板之间的可拖拽边缘，例如侧边栏或对话面板与画布之间。
