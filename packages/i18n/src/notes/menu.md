# menu

- 来自 `menu.file`：应用菜单，由主进程而非组件读取。只有 Onlook 添加的项目需要在这里给词；剪切、拷贝、粘贴等标准项目采用操作系统自己的词。英语用标题式大写，如 macOS 菜单；其它语言遵循该语言的 macOS 菜单。侧栏的 Logo 菜单手工重复了三个标准项目，因此它们在这里有自己的键。
- 来自 `menu.view.zoomToFit`：标签包含其键盘快捷键（⇧1 / ⇧2），因为 macOS 菜单无法在项目旁显示仅 Shift 的快捷键，而菜单正是 Mac 用户寻找快捷键的地方。
- 来自 `menu.app.zoomToFit`：Windows 应用菜单在项目旁显示快捷键，因此这些标签省略它。
- 来自 `menu.exit`：Windows 把退出称为“Exit”，在应用菜单和 Logo 菜单中都是。
- 来自 `menu.help`：两个项目都打开报告表单，因此都以省略号结尾。
- 来自 `menu.resetStudio`：重置 Onlook；仅在预发布和开发构建中显示。省略号遵循 macOS：项目在执行前打开确认。
