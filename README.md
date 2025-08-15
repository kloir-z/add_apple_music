# Apple Music Playlist Adder - Edge 拡張機能

Apple Music のプレイリストに JSON ファイルから楽曲を自動追加する Microsoft Edge 拡張機能です。

## 機能

- **2 つの入力方法**: JSON ファイルアップロード または JSONテキスト直接貼り付け
- Apple Music のプレイリストに自動で楽曲を追加
- リアルタイム JSON 検証と楽曲カウント表示
- 詳細なエラーログとプログレス表示
- 楽曲間の待機時間設定（1-5 秒）
- 処理結果の統計表示

## インストール方法

1. このフォルダをローカルに保存
2. Microsoft Edge を開く
3. `edge://extensions/` にアクセス
4. 右上の「開発者モード」をオンにする
5. 「展開して読み込み」をクリック
6. このフォルダを選択

## 使用方法

1. Apple Music にログインして music.apple.com を開く
2. 拡張機能のアイコンをクリック
3. プレイリスト名を入力（デフォルト: spotify-chill）
4. JSON データを入力：
   - **📁 ファイル**: JSON ファイルを選択
   - **📝 テキスト**: JSON 文字列を直接貼り付け
5. 楽曲間の待機時間を設定
6. 「楽曲追加を開始」をクリック

## JSON ファイル形式

以下の形式の JSON ファイルに対応：

```json
[
  {
    "name": "Song Title",
    "artist": "Artist Name"
  }
]
```

または

```json
[
  {
    "title": "Song Title",
    "artist": "Artist Name"
  }
]
```

## 注意事項

- Apple Music のページでのみ動作します
- 楽曲が見つからない場合は次の楽曲に自動的に進みます
- 処理中はブラウザタブを閉じないでください
- プレイリストは事前に作成しておく必要があります

## 入力方法の詳細

### 📁 ファイルモード

- JSON ファイル（`.json`拡張子）をアップロード
- ファイル選択後、自動的に楽曲数を表示
- 従来通りの使い方

### 📝 テキストモード

- JSON 文字列を直接テキストエリアに貼り付け
- リアルタイム JSON 検証と楽曲カウント表示
- 手動での JSON 編集や作成が可能

どちらの方法でも同じ処理が行われます。

## ログとデバッグ

詳細なログはブラウザの開発者ツール（F12）のコンソールで確認できます。

## ファイル構成

- `manifest.json` - 拡張機能の設定
- `popup.html/popup.js` - ユーザーインターフェース
- `content.js` - Apple Music ページでの楽曲追加処理
- `background.js` - バックグラウンド処理

## 技術仕様

- Vanilla JavaScript (ビルドプロセス不要)
- Microsoft Edge (Manifest V3)
- 権限: `activeTab`, `storage`, `scripting`
