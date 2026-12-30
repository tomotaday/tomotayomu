# 新ともたよむ

このディレクトリは、新ともたよむの独立開発領域です。既存DBと保存データを維持しながら、アプリケーションコードを整理して新しく構築します。

## 基本方針

- 現行版（リポジトリ直下の `index.html` と既存ファイル）は、並行稼働・比較検証用として維持する。
- 新版の関連ファイルは原則としてすべて `new/` 配下に置く。
- 現行版のコードを安易にコピーせず、確定した機能仕様・画面要件・デザイン上の知見を引き継ぐ。
- 新版は旧DB `tomotaYomuDB` に接続しない。旧DBから取得・移行するデータは0件とし、移行ページ・取り込み処理・旧DB向け互換処理も作らない。
- `tomotaYomuWorksDB`・`tomotaYomuAtomDB`・`tomotaMemoDB` は現在利用中の既存正本DBとして、そのまま新版から利用する。
- `siteData.legacyFields` を新設・読み書きしない。
- 作品の正本は既存 `tomotaYomuWorksDB` v3 の `works`、棚の正本は同DBの `shelves` とする。作者親子管理ストア `authorGroups` / `authorGroupMembers` も同じDBに存在する。
- Atomとともためもは既存の独立DBを利用し、それぞれの責務を分離する。
- 既存DBのversion・store・index・レコードを、合意なく変更しない。

## ディレクトリ

- `index.html` — 新版の入口（開発中の仮ページ）
- `diagnostics/` — 読み取り専用のDB調査・データ集計ページ
- `docs/` — 新版の設計・機能移植・検証・コード保守ルール
- `js/` — 新版のJavaScript（アプリ実装時に責務別に作成）
- `css/` — 新版のスタイル（アプリ実装時に責務別に作成）

## 設計・開発資料

- [アーキテクチャ方針](docs/architecture.md)
- [本棚・棚階層・表示設計（正本）](docs/shelf-design.md)
- [データフロー設計](docs/data-flow.md)
- [なろうAPI取得フロー](docs/narou-api-flow.md)
- [bookmark・総話数の保存と更新フロー](docs/bookmark-episode-flow.md)
- [なろうAPI項目対応表](docs/narou-api-field-map.md)
- [機能移植台帳](docs/feature-inventory.md)
- [コード作成・保守ルール](docs/code-style.md)
- [なろうお気に入りJSON受信・照合ページ](tools/narou-favorites-import.html)（読み取り専用・DB書き込みなし）
- [既存DBの実スキーマ調査](diagnostics/indexeddb-audit.html)
- [作品データ構造の全件集計](diagnostics/indexeddb-profile.html)

## 開発段階

1. 現行機能・連携の棚卸し
2. 既存DBの実スキーマ・全件フィールド分布の確認
3. 正本スキーマとデータアクセス層の設計
4. 新版の基盤実装
5. 機能単位の移植・比較検証
6. iPhone実機検証
7. 公開切替判断

設計・実装・コード検査・データ比較・実機確認を別々に記録し、未確認の項目を完了扱いにしない。


## 正本DBバージョンの現行基準（2026-12-31）

- 現行の正本は `tomotaYomuWorksDB` v3 / `works`。本README内や初期資料に残るv2は、2026-12-05の初期監査時点の歴史的記録であり、現行バージョンではない。
- 新ともたよむの設計・実装担当はv3を既存DBの基準とする。v4以上は、サイト別構成の再設計によりDB構造変更が必要と確定した場合の候補であり、未決定。
- 現行版と同じDB名・オリジンを共有する場合、DBバージョンも共有する。新版だけ独立した番号にはできない。
- 詳細な共通方針は `../docs/database-structure.md` と `../docs/new-app-development-record.md` の2026-12-31追記を参照。
