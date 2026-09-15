# Changelog

## [0.1.3] - 2026-09-15

### Fixed
- 适配 dsh 0.1.2-rc.1 / 0.1.5 API 变更（修复 #3）：
  - `@deepseek-ai/dsh-settings` 移除 `settingsNamespace` 导出 → `ctx.settings.register` 第一参直接传字符串 `'notify'`
  - client 设置分区改为 `ctx.slots.inject('settings.section', () => ctx.slots.register(...))` 等待父 slot 声明后再注册（修复直接 register 抛 `slot "settings.section" is not declared` 导致无法加载）
- 详情见 `dsh-plugins/DEVELOPMENT.md` §9

## [0.1.2] - 2026-08-21

### Fixed
- 通知改为异步子进程执行，不再用 `spawnSync` 阻塞 dsh 事件循环；修复报错/回合结束时语音播报导致 Web UI 卡顿、打断延迟大、无法及时中止的问题

## [0.1.1] - 2026-08-15

### Changed
- 页面 UI 改为 dsh 原生风格（--dsw-alias-* token，明暗自适应）

### Added
- 测试 22 项（mock 14 + 音效文件 8）
