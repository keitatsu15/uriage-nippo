# 売上日報

飲食店の売上をスマホで毎日入力し、月末にExcelで出力するツールです。
打ち込みは1回だけで、集計とExcel作りは自動で行います。

- **ログイン不要**：アプリ版のデータは、スマホの中だけに保存されます
- **外部ライブラリなし**：1つのHTMLファイル（`index.html`）で動きます
- **Androidアプリ版あり**：同じHTMLをWebViewで表示するAPKです

## 主な機能

- 複数店舗の切り替え、テーマの色
- 売上の入力：伝票ごと（現金／電子決済）、または1日の合計
- 人件費、イベント（売上・参加人数）、メモの記録
- 朝7時までは前日の営業日として入力
- 月末の経費入力（科目ごと）
- 10日毎報告、カレンダー形式の月の集計
- Excel出力：日別売上、10日毎報告、経費明細、科目別経費、月の収支
- バックアップの保存と復元
- アプリ内の使い方ガイド

## 使い方

| 使う場所 | 方法 |
|---|---|
| ブラウザ | `index.html` をダウンロードして開く |
| Android | `uriage-nippo.apk` をスマホに入れて開く（ストア外のアプリのため、インストールの許可が必要） |

## 使っている技術

- HTML / CSS / JavaScript（フレームワークなし）
- Java（Android WebView、ファイルの保存と選択、戻るボタンの処理）
- Playwright（動作確認）

## フォルダーの中身

| 場所 | 内容 |
|---|---|
| `index.html` | ツール本体 |
| `uriage-nippo.apk` | Androidアプリ |
| `android-app/` | アプリを作るためのファイル |
| `tests/` | 動作確認のスクリプト |

## 開発者向け

### 動作確認

[Playwright](https://playwright.dev/) が必要です。

```
python -m http.server 8765
node tests/tfix98.js
```

### APKを作る

署名の鍵は、このリポジトリに含まれていません。自分の鍵を `android-app/release.jks`（別名 `uriage`）に置き、パスワードを環境変数 `URIAGE_KS_PASS` に入れてから実行します。

- Windows：`powershell -ExecutionPolicy Bypass -File android-app\build.ps1`（必要なツールと置き場所は、スクリプトの先頭を参照）
- Linux：`bash android-app/build.sh`

別の鍵で作ったAPKは、配布中のアプリには上書きできません。
