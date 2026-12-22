# ReClip

[![CI](https://github.com/long-910/chrome-reclip/actions/workflows/ci.yml/badge.svg)](https://github.com/long-910/chrome-reclip/actions/workflows/ci.yml)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/pgkejilkahilhncnighindfakoecmcii?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/reclip/pgkejilkahilhncnighindfakoecmcii)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](README.md) | [日本語 (Japanese)](README.ja.md) | [中文 (Chinese)](README.zh.md)

---

## 概述

**ReClip** 是一个Chrome扩展程序，只需右键点击YouTube视频链接并选择"保存到ReClip"，即可稍后在弹窗中查看保存的视频列表。
还可以在弹窗设置中切换控制台日志输出。

### 主要功能

- 通过右键菜单保存YouTube视频链接（支持Shorts和youtu.be）
- 使用Alt+Shift+S或弹窗按钮保存正在观看的视频
- 在弹窗中查看保存的视频
- 单个或批量删除视频
- 切换日志输出（在设置中）
- 多语言支持（英语、日语、中文）
- 密码保护功能
  - 使用密码保护已保存视频的访问
  - 通过会话管理提高便利性
  - 密码更改功能
  - 可配置会话时长（1分钟至24小时）

### 安装

从[Chrome网上应用店](https://chromewebstore.google.com/detail/reclip/pgkejilkahilhncnighindfakoecmcii)安装ReClip。

### 使用方法

1. 右键点击YouTube视频链接→"保存到ReClip"
2. 打开弹窗查看保存的视频
3. 在右上角设置中更改语言/日志输出
4. 启用密码保护时：
   - 首次访问时设置密码
   - 后续访问需要密码认证
   - 会话期间无需重新认证

---

## 开发与构建

```sh
npm ci
npm run typecheck   # 类型检查
npm test            # 测试(Vitest)
npm run build       # 输出到 build/
npm run zip         # 生成用于商店提交的 reclip-release.zip
```

如需试用本地构建，请打开 `chrome://extensions`，开启**开发者模式**，点击**加载已解压的扩展程序**并选择 `build/`。

每次提交拉取请求或推送到 main 时，GitHub Actions 会运行类型检查、测试和构建。
拉取请求和发布流程见 [CONTRIBUTING.md](CONTRIBUTING.md)，漏洞报告方式见 [SECURITY.md](SECURITY.md)。

---

## 许可证

[MIT](LICENSE)
