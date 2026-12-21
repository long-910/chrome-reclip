# ReClip

[English](README.md) | [日本語 (Japanese)](README.ja.md) | [中文 (Chinese)](README.zh.md)

---

## 概述

**ReClip** 是一个Chrome扩展程序，只需右键点击YouTube视频链接并选择"保存到ReClip"，即可稍后在弹窗中查看保存的视频列表。
还可以在弹窗设置中切换控制台日志输出。

### 主要功能

- 保存YouTube视频链接
- 在弹窗中查看保存的视频
- 单个或批量删除视频
- 切换日志输出（在设置中）
- 多语言支持（英语、日语、中文）
- 密码保护功能
  - 使用密码保护已保存视频的访问
  - 通过会话管理提高便利性
  - 密码更改功能
  - 可配置会话时长（1分钟至24小时）

### 使用方法

1. 在Chrome扩展管理页面加载`build`目录
2. 右键点击YouTube视频链接→"保存到ReClip"
3. 打开弹窗查看保存的视频
4. 在右上角设置中更改语言/日志输出
5. 启用密码保护时：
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

每次提交拉取请求或推送到 main 时，GitHub Actions 会运行类型检查、测试和构建。

---

## 许可证

MIT
