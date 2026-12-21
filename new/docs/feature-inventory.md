# 新ともたよむ：機能移植台帳

この台帳は現行版の機能を新版へ移すための管理表。現行版の実装をそのまま複製する指示ではない。各機能の仕様・保存先・外部連携・実機確認方法を調べてから移植する。

| 分野 | 機能 | 現行版の主な関連先 | 新版の状態 |
|---|---|---|---|
| 本棚 | 作品一覧・カード表示 | ルート `index.html` | 未着手 |
| 本棚 | 棚・親棚子棚・並び順 | `index.html`、`app/shelf/shelf_manager.html`、[本棚設計正本](shelf-design.md) | 設計確定・未実装 |
| 読書 | 読書状態・しおり | `index.html`、各サイト連携 | 未着手 |
| 更新 | 更新確認・更新候補・最終更新日 | `index.html`、関連Workflow | 未着手 |
| なろう | API登録・作品情報更新 | `register.html`、`app/register/` | 未着手 |
| なろう | 検索除外作品の登録・編集 | `app/register/work_add.html`、`search_excluded_edit.html` | 未着手 |
| カクヨム | 作品登録・編集・目次連携 | `kakuyomu_add.html`、`app/kakuyomu/`、Workflow | 未着手 |
| note | マガジン登録・目次連携 | `note_magazine_add.html`、Workflow | 未着手 |
| 作者 | 作者管理・Atom表示・既読状態 | `app/author/`、Atom DB、Workflow | 未着手 |
| メモ | ともためも | `app/memo/tomota_memo.html`、Memo DB | 未着手 |
| 設定 | カラー工房・フォント・表示設定 | `app/settings/color_studio.html`、`index.html` | 未着手 |
| 保全 | 通常バックアップ・復元 | `tools/backup/` | 未着手 |
| 診断 | DB・作品データ診断 | `tools/diagnostic/` | 未着手 |
| 連携 | iOS Shortcut・GitHub Actions | `.github/workflows/`、各登録ページ | 未着手 |

## 本棚機能の移植基準

本棚機能は [本棚・棚階層・表示設計（正本）](shelf-design.md) を確定仕様とする。親棚・子棚の定義、作品所属、未配置、列数、子棚カード表示、展開動作、保存責務、実装上の禁止事項、受け入れテストは同文書を参照する。新版で同じ設計判断を再検討せず、変更が必要な場合のみ理由・データ影響・移行方法を明記して設計正本を改訂する。

## 各機能の移植前チェック

- 現行版での利用者操作と期待結果
- 読み取り元・書き込み先・削除範囲
- 正本フィールドとサイト固有 `siteData` の定義
- API・Shortcut・GitHub Actionsとの入出力契約
- エラー時・重複時・通信失敗時の挙動
- 既存作品データを使った比較テスト
- iPhone実機での確認手順

## 注意

この一覧は初期の棚卸し項目であり、現行版の全機能を網羅した完了版ではない。コードと実際の運用を調査し、抜けを追加する。
