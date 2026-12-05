# 新ともたよむ：アーキテクチャ方針

## 1. 独立性

新ともたよむは現行版と同一リポジトリで管理するが、コードと公開パスは `new/` 配下に分離する。現行版のファイルを直接変更せず、段階的に並行開発する。

## 2. データソースの正本

| 用途 | 正本 | 方針 |
|---|---|---|
| 作品 | 既存 `tomotaYomuWorksDB` v2 / `works` | 作品共通情報・読書状態・しおりとサイト別情報を定義済みフィールドで管理 |
| 棚 | 同DB / `shelves` | 棚マスター |
| 作者Atom | 既存 `tomotaYomuAtomDB` v1 | 作品DBと分離 |
| ともためも | 既存 `tomotaMemoDB` v1 | 作品DBと分離 |
| 表示設定等 | 用途別localStorageキー | 新版用キーの名前空間を設け、現行版の設定を無断変更しない |

## 3. 禁止事項

- `tomotaYomuDB` を `indexedDB.open()` しない。
- 旧DBのストア名（`works_cache`、`reading_position`、`shelf_placement`、`shelf_names`、`authors`）を新版の保存先として使わない。
- `siteData.legacyFields` を作成・参照・更新しない。
- 旧DB `tomotaYomuDB` からデータを取得・移行しない。旧DBから取り込むデータは0件とし、旧DB向けの移行・互換処理も実装しない。
- 既存の正本DB（`tomotaYomuWorksDB`・`tomotaYomuAtomDB`・`tomotaMemoDB`）は、その保存データを維持したまま新版から直接利用する。
- 現行版と新版で同じlocalStorageキーを不用意に共有しない。
- 既存DBのversion・objectStore・index・レコードを、合意なく変更しない。

## 4. 実装原則

- DB接続・トランザクション・CRUDを共通データアクセス層に集約する。
- UIからIndexedDB操作を直接呼び出さない。
- DB名・version・objectStore・必須フィールドを起動時に検証し、不一致時は既存DBを変更せず停止する。
- 登録・更新・編集の全経路で同じ正本スキーマ検証を通す。
- API取得データはそのまま保存せず、仕様に基づき正本フィールドとサイト別 `siteData` に変換する。
- データ削除・移行は通常の画面操作と分離し、監査・バックアップ・明示確認・実行後照合を必須にする。
- 読み取り処理と書き込み処理を分離し、readonly処理から書き込みが発生しない構造にする。

## 5. コードの可読性・保守性

- ファイルは画面・データアクセス・サイト別変換・共通処理など、明確な責務で分割する。
- 関数名は対象と動作が分かる名前にする。例：`normalizeNarouWork()`、`readWorksByShelfId()`。
- 1関数は原則1つの役割を担当し、読み込み・検証・変換・保存・表示を追跡可能な単位に分ける。
- コメントには処理の逐語訳ではなく、設計理由・前提・変更時の注意を残す。
- DB名・store名・正本フィールド名などの定数を各所へ散らさない。
- 設計変更時はコードと資料を同じ作業単位で更新する。
- 詳細ルールは [コード作成・保守ルール](code-style.md) を正本とする。

## 6. URLと公開

同一GitHub Pagesサイト内の `/tomotayomu/new/` を新版の開発URL候補とする。Pages設定、相対パス、manifest、service worker、Shortcut・Workflow連携のURLは公開前に検証する。現行版のルート設定やキャッシュを新版から変更しない。

## 7. 完了判定

機能ごとに次の状態を分けて記録する。

- 仕様確認済み
- 実装済み
- 静的検査済み
- 自動・データ比較検査済み
- iPhone実機確認済み

全機能の移植とデータ整合性が確認されるまで、現行版を本番として維持する。

## 8. 2026-12-05 実機DB構造の初回確認

Braveで通常利用しているともたよむと同じブラウザ環境から、読み取り専用診断ページを実行した結果。

| DB / store | version | 件数 | keyPath | index |
|---|---:|---:|---|---|
| `tomotaYomuWorksDB / shelves` | 2 | 13 | `shelf_id` | なし |
| `tomotaYomuWorksDB / works` | 2 | 4,066 | `id` | `authorId`、`shelfId`、`site`、`workId` |
| `tomotaYomuAtomDB / entries` | 1 | 1,117 | `entryId` | なし |
| `tomotaYomuAtomDB / meta` | 1 | 2 | `key` | なし |
| `tomotaMemoDB / items` | 1 | 20 | `id` | `parentId` |

補足：

- すべてのDB・storeでautoIncrementはfalse。
- `shelves` の主な確認フィールドは `shelf_id`、`shelf_name`、`display_order`、`work_add_target`。
- `works` の主な共通フィールドとして `id`、`site`、`workId`、`title`、`authorName`、`authorId`、`shelfId`、`url`、`status`、`episodeCount`、`bookmark`、`registeredAt`、`lastPublishedAt` 等を確認。ただしレコード間で存在フィールド・型に差がある。
- サンプルの一部で `authorId` のstring/number混在、`bookmark` のobject/null混在、`reading` の残存、`siteData.legacyFields` の残存を確認。全件の件数・分布は追加の読み取り専用集計で確認する。
- `tomotaYomuAtomDB/entries` は `entryId`、`authorId`、`authorName`、`authorType`、`feedType`、`workNcode`、`title`、`url`、`updated`、`summary`、`read`、`storedAt` 等を持つ。
- `tomotaMemoDB/items` は `id`、`parentId`、`type`、`name`、`body`、`createdAt`、`updatedAt` 等を持つ。

この確認はDBの構造・件数・サンプルフィールド型を調べたものであり、全件のフィールド統一やデータ品質を保証するものではない。実データを変更せず、DB version・store・indexの変更も行っていない。

追加集計ページ：`new/diagnostics/indexeddb-profile.html`。works・shelves全件をreadonly cursorで走査し、サイト別件数、フィールド存在数・型分布、legacyFieldsの存在数、bookmarkの形、readingの存在数（中身は調べない）、shelfId参照整合性を集計する。レコードの実値は出力しない。


## 9. 2026-12-05：works全件集計と正規化前の確認事項

Braveの実機で new/diagnostics/indexeddb-profile.html v1.0.0 を実行した全件集計結果（利用者提供）。

- works：4,066件（なろう4,061・カクヨム3・note2）
- shelves：13件、shelf_idは13件すべてユニーク
- authorId：number 749件、string 3,317件
- bookmark：null 3,617件、number 341件、string 103件、object 5件
- reading：存在1件。新版の正規スキーマには含めず、読み書きしない。既存レコードの残存値は変更しない。
- siteData.legacyFields：カクヨム1件に存在。新版では読み書きせず、既存レコードも変更しない。
- 文字数関連フィールド（character_count / characterCount / characterCountSource / length等）は新版では不要。正規スキーマに含めない。
- 棚参照は既存棚一致474件、棚IDなし3,592件。利用者から「棚IDなしは未分類作品」と確認済み。実際の保存値が空文字列かどうかは追加監査で確認する。

利用者と確認した正規化方針：

- authorIdはサイトごとのID形式を保持できるよう、新版ではstringに統一する。数字だけのIDも文字列として扱う。
- source_url / sourceUrlはsourceUrlを統一名とする方向で整理する。既存worksレコードを一括書き換えせず、読み込み時の正規化方法を設計する。
- トップレベルauthorTypeとsiteData.authorTypeは同じ意味か未確定。追加監査で格納位置・型・両方ある場合の一致状況を確認してから正規位置を決める。
- bookmarkは既定仕様（null / 正の整数 / "R"）と現存値の整合を確認する。文字列の内訳とobjectのキー構造を追加監査する。
- readingは廃止済み。新版では項目自体を設けず、既存DBの残存値を引き継がない。

詳細確認ページ：new/diagnostics/indexeddb-profile.html v1.1.0。空のshelfIdと空白のみを分離し、bookmarkの値分類・objectキー構成、site別authorId型/形式、sourceUrl別名の共存・一致、authorTypeの格納位置・一致を件数で集計する。実値は出力せず、readonly cursorのみを使用する。
