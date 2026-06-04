# Life Dashboard 40s

40代会社員向けの人生ダッシュボードアプリです。HTML、CSS、JavaScriptのみで作成した静的サイトなので、Vercelにそのまま公開できます。

## ファイル構成

```text
life-dashboard/
├── index.html
├── package.json
├── vercel.json
├── .vercelignore
└── assets/
    ├── app.js
    └── styles.css
```

## Vercelで公開する方法

1. この `life-dashboard` フォルダをGitHubリポジトリに入れます。
2. Vercelで `Add New Project` からそのリポジトリを選びます。
3. Root Directoryを `life-dashboard` にします。
4. Framework Presetは `Other` のままで公開します。

ビルドコマンドと出力先は空欄で問題ありません。

## ローカル確認

Vercel CLIを使う場合:

```bash
npm run dev
```

または、任意の静的サーバーで `index.html` を開いて確認できます。
