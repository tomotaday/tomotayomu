# 新ともたよむ：アーキテクチャ方針

## 1. 独立性

新ともたよむは現行版と同一リポジトリで管理するが、コードと公開パスは `new/` 配下に分離する。現行版のファイルを直接変更せず、段階的に並行開発する。

## 2. データソースの正本

| 用途 | 正本 | 方針 |
|---|---|---|
| 作品 | `tomotaYomuWorksDB` v2 / `works` | 作品情報・サイト別情報・読書状態・しおりを定義済みフィールドで管理 |
| 棚 | `tomotaYomuWorksDB` v2 / `shelves` | 棚マスター |
| 作者Atom | `tomotaYomuAtomDB` v1 | 作品DBと分離 |
| ともためも | `tomotaMemoDB` v1 | 作品DBと分離 |
| 表示設定等 | 用途別localStorageキー | 新版用キーの名前空間を設け、現行版の設定を無断変更しない |

## 3. 禁止事項

- `tomotaYomuDB` を `indexedDB.open()` しない。
- 旧DBのストア名（`works_cache`、`reading_position`、`shelf_placement`、`shelf_names`、`authors`）を新版の保存先として使わない。
- `siteData.legacyFields` を作成・参照・更新しない。
- 旧DB・旧形式からの暗黙の自動移行を実装しない。
- 現行版と新版で同じlocalStorageキーを不用意に共有しない。

## 4. 実装原則

- DB接続・トランザクション・CRUDを共通データアクセス層に集約する。
- UIからIndexedDB操作を直接呼び出さない。
- DB名・version・objectStore・必須フィールドを起動時に検証し、不一致時は既存DBを変更せず停止する。
- 登録・更新・編集の全経路で同じ正本スキーマ検証を通す。
- API取得データはそのまま保存せず、仕様に基づき正本フィールドとサイト別 `siteData` に変換する。
- データ削除・移行は通常の画面操作と分離し、監査・バックアップ・明示確認・実行後照合を必須にする。

## 5. URLと公開

同一GitHub Pagesサイト内の `/tomotayomu/new/` を新版の開発URL候補とする。Pages設定、相対パス、manifest、service worker、Shortcut・Workflow連携のURLは公開前に検証する。現行版のルート設定やキャッシュを新版から変更しない。

## 6. 完了判定

機能ごとに次の状態を分けて記録する。

- 仕様確認済み
- 実装済み
- 静的検査済み
- 自動・データ比較検査済み
- iPhone実機確認済み

全機能の移植とデータ整合性が確認されるまで、現行版を本番として維持する。
