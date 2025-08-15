# Apple Music Playlist Adder - Edge拡張機能

Apple MusicのプレイリストにJSONファイルから楽曲を自動追加するMicrosoft Edge拡張機能です。

## 機能

- JSONファイルから楽曲リストを読み込み
- Apple Musicのプレイリストに自動で楽曲を追加
- 詳細なエラーログとプログレス表示
- 楽曲間の待機時間設定
- 処理結果の統計表示

## インストール方法

1. このフォルダをローカルに保存
2. Microsoft Edgeを開く
3. `edge://extensions/` にアクセス
4. 右上の「開発者モード」をオンにする
5. 「展開して読み込み」をクリック
6. このフォルダを選択

## 使用方法

1. Apple Musicにログインして music.apple.com を開く
2. 拡張機能のアイコンをクリック
3. プレイリスト名を入力（デフォルト: spotify-chill）
4. JSONファイルを選択
5. 楽曲間の待機時間を設定
6. 「楽曲追加を開始」をクリック

## JSONファイル形式

以下の形式のJSONファイルに対応：

```json
[
  {
    "name": "ceiling duty",
    "artist": "lilibu",
    "album": "ceiling duty"
  },
  {
    "name": "Dandelion", 
    "artist": "nate2timez",
    "album": "Dandelion"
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

- Apple Musicのページでのみ動作します
- 楽曲が見つからない場合は次の楽曲に自動的に進みます
- 処理中はブラウザタブを閉じないでください
- プレイリストは事前に作成しておく必要があります

## ログとデバッグ

詳細なログはブラウザの開発者ツール（F12）のコンソールで確認できます。

## ファイル構成

- `manifest.json` - 拡張機能の設定
- `popup.html/popup.js` - ユーザーインターフェース
- `content.js` - Apple Musicページでの楽曲追加処理
- `background.js` - バックグラウンド処理
- `input/spotify-playlist.json` - サンプルJSONファイル
- `complete_workflow.js` - 元のコンソール用スクリプト