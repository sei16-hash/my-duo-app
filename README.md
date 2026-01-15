# 単語テストPWAアプリ

Duolingo風デザインのスマホ専用単語学習PWAアプリです。

## 📱 機能

### ホーム画面
- 今日の学習状況表示
- 単語帳選択（カラフルなカード）
- 6つの単語帳に対応

### テスト機能
- 問題数選択（10/20/30問）
- 4択形式のテスト
- リアルタイムフィードバック
- 結果表示と間違えた単語の確認

### 統計画面
- 全体統計（テスト数、問題数、学習時間、平均正答率）
- 正答率ドーナツグラフ（Chart.js）
- 直近7日間の学習時間棒グラフ
- 学習履歴リスト

### PWA機能
- ホーム画面に追加可能
- オフライン動作
- Service Workerによるキャッシュ

## 🚀 起動方法

1. `start.bat` をダブルクリック
2. ブラウザで `http://localhost:8080` にアクセス
3. スマホからアクセスする場合は、PCと同じネットワークに接続し、`http://[PCのIPアドレス]:8080` にアクセス

## 📂 ファイル構成

```
vocab-pwa/
├── index.html          # ホーム画面
├── test.html           # テスト画面
├── stats.html          # 統計画面
├── manifest.json       # PWAマニフェスト
├── sw.js               # Service Worker
├── start.bat           # サーバー起動スクリプト
├── css/
│   └── styles.css      # カスタムスタイル
├── js/
│   ├── app.js          # ホーム画面ロジック
│   ├── test.js         # テスト機能ロジック
│   ├── stats.js        # 統計画面ロジック
│   ├── storage.js      # localStorage管理
│   └── vocab-data.js   # 単語帳定義データ
├── data/
│   └── vocab/          # 単語JSONファイル
└── icons/              # PWAアイコン
```

## 🎨 デザイン

- Tailwind CSS（CDN）を使用
- Duolingo風のカラフルな配色
- 緑（emerald）を基調としたグラデーション
- スマホ最適化（片手操作）
- 丸みのあるカード、大きなボタン

## 💾 データ保存

- 学習履歴、統計データは localStorage に保存
- アプリを閉じても記録が残る
- 統計画面から履歴をクリア可能

## 🌐 対応ブラウザ

- Chrome（推奨）
- Safari
- Edge
- Firefox

※ PWA機能はHTTPS環境またはlocalhost環境でのみ動作します

## 📱 スマホにインストール

### Android（Chrome）
1. メニュー（︙）→「ホーム画面に追加」
2. 「インストール」をタップ

### iOS（Safari）
1. 共有ボタン（□↑）→「ホーム画面に追加」
2. 「追加」をタップ

## 🔧 カスタマイズ

- `css/styles.css` でデザインを調整
- `js/vocab-data.js` と `data/vocab/` で単語データを管理
- `manifest.json` でアプリ名、カラーを変更

---

## 📝 ライセンス

このアプリは学習目的で作成されました。
