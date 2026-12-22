# ReClip

[![CI](https://github.com/long-910/chrome-reclip/actions/workflows/ci.yml/badge.svg)](https://github.com/long-910/chrome-reclip/actions/workflows/ci.yml)
[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/pgkejilkahilhncnighindfakoecmcii?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/reclip/pgkejilkahilhncnighindfakoecmcii)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

[English](README.md) | [日本語 (Japanese)](README.ja.md) | [中文 (Chinese)](README.zh.md)

---

## 概要

**ReClip**は、YouTube動画のリンクを右クリックして「ReClipに保存」するだけで、後から簡単に動画リストを確認できるChrome拡張機能です。
さらに、ポップアップ内の設定で「コンソールログ出力」をON/OFFできます。

### 主な機能

- 右クリックでYouTube動画リンクを保存(Shorts・youtu.beにも対応)
- 見ている動画をAlt+Shift+Sやポップアップのボタンで保存
- 保存した動画の一覧表示
- 動画の削除・一括削除
- ログ出力ON/OFF（設定で切り替え）
- 多言語対応（英語・日本語・中国語）
- パスワード保護機能
  - 保存した動画へのアクセスをパスワードで保護
  - セッション管理による利便性の向上
  - パスワードの変更機能
  - セッション有効時間の設定（1分〜24時間）

### インストール

[Chromeウェブストア](https://chromewebstore.google.com/detail/reclip/pgkejilkahilhncnighindfakoecmcii)からインストールできます。

### 使い方

1. YouTube動画リンクを右クリック→「ReClipに保存」
2. ポップアップで保存済み動画を確認
3. 言語・ログ出力は右上の設定で切り替え
4. パスワード保護を有効にした場合：
   - 初回アクセス時にパスワードを設定
   - 以降のアクセス時にパスワード認証が必要
   - セッション中は再認証不要

---

## 開発・ビルド

```sh
npm ci
npm run typecheck   # 型チェック
npm test            # テスト(Vitest)
npm run build       # build/ に拡張機能を出力
npm run zip         # ストア提出用の reclip-release.zip を作成
```

ローカルのビルドを試すときは、`chrome://extensions`で**デベロッパーモード**をオンにし、**パッケージ化されていない拡張機能を読み込む**から`build/`を選びます。

プルリクエストとmainへのpushでは、GitHub Actionsが型チェック・テスト・ビルドを実行します。
プルリクエストとリリースの流れは[CONTRIBUTING.md](CONTRIBUTING.md)、脆弱性の報告方法は[SECURITY.md](SECURITY.md)を参照してください。

---

## ライセンス

[MIT](LICENSE)
