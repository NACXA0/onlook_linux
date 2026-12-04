## 改了什么

<!-- 用一两句话说明问题和改动。如果有相关 issue，请链接它。 -->

## 你如何验证

- [ ] `bun run verify`
- [ ] `bun run test:e2e`，如果这改变了应用中的某个流程
- [ ] `bun run test:e2e:packaged`，针对由 `bun run build:dmg` 构建的应用，如果这涉及主进程、原生模块或 `dependencies`

## 检查清单

- [ ] 新增变更集（`bun run changeset`，或 `bun run changeset --empty`）
- [ ] 每条新增或修改的英文文案都已写入 `packages/i18n/src/locales/` 下的每种语言
- [ ] `apps/studio` 的 `dependencies` 中没有新增项，除非它无法打包；如果是，已检查 `electron-builder.yml` 中的 `asarUnpack`
- [ ] 代码、日志或提交的环境文件中没有密钥或凭据

## 给评审者的说明

<!-- 你做出的、别人可能会合理做出不同决定的任何事项。 -->
