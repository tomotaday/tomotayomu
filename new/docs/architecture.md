# 新ともたよむ：アーキテクチャ方針

## 1. 独立性

新ともたよむは現行版と同一リポジトリで管理するが、コードと公開パスは `new/` 配下に分離する。現行版のファイルを直接変更せず、段階的に並行開発する。

## 2. データソースの正本

| 用途 | 正本 | 方針 |
|---|---|---|
| 作品 | 既存 `tomotaYomuWorksDB` v3 / `works` | 作品共通情報・読書状態・しおりとサイト別情報を定義済みフィールドで管理 |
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
- API取得データはそのまま保存しない。サイト別取得アダプターから正規化処理へ渡し、確定した許可項目だけで新規レコードを組み立て、正規スキーマ検証に合格したデータだけを保存する。詳細は [データフロー設計](data-flow.md) を正本とする。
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
- 棚参照は既存棚一致474件、棚IDなし3,592件。利用者から「棚IDなしは未分類作品」と確認済み。v1.1.0の追加監査で、3,592件すべて空文字列と確認済み。

利用者と確認した正規化方針：

- authorIdはサイトごとのID形式を保持できるよう、新版ではstringに統一する。数字だけのIDも文字列として扱う。
- `sourceUrl` / `source_url` は新アプリの正規スキーマに含めない。作品ページ参照先は `url`、作者ページ参照先は `authorUrl` とする。既存DB上の旧項目は新しい作品カード完成・参照確認後に削除する。
- なろうの作者区分は `authorId` の形式から判定する。数字のみなら `normal`、英字を含むIDなら `r18` とし、`siteData.authorType` に保存する。これは作品区分とは別の判定であり、カクヨム・noteには適用しない。
- bookmarkは既定仕様（null / 正の整数 / "R"）と現存値の整合を確認する。文字列の内訳とobjectのキー構造を追加監査する。
- readingは廃止済み。新版では項目自体を設けず、既存DBの残存値を引き継がない。

詳細確認ページ：new/diagnostics/indexeddb-profile.html v1.1.0。空のshelfIdと空白のみを分離し、bookmarkの値分類・objectキー構成、site別authorId型/形式、sourceUrl別名の共存・一致、authorTypeの格納位置・一致を件数で集計する。実値は出力せず、readonly cursorのみを使用する。


## 10. 2026-12-05：v1.1.0実機全件監査結果

利用者がBrave実機でv1.1.0を実行。tomotaYomuWorksDB v2のworks 4,066件・shelves 13件を再集計。DB変更なし。

### 確認済みの分布

- site：narou 4,061、kakuyomu 3、note 2。
- shelf：13件すべてshelf_idはユニーク。worksのshelfIdは全4,066件に存在し、既存棚ID一致474件、空文字列3,592件。空文字列が未分類を表す。
- authorId：number 749、string 3,317。narouはnumber 749、数字のみstring 1,049、英数字string 2,263。kakuyomu 3・note 2は英数字string。
- bookmark：null 3,617、正の整数341、文字列R 103、object 5。objectはkakuyomu 3件（episodeId+position+url）、note 2件（episodeId+urlが1、urlのみが1）。ネスト型はepisodeId string 4、position number 3、url string 5。
- authorType：siteDataのみ1,785、トップレベルのみ453、両方あり1,821、両方なし7。両方ある1,821件は全件値一致。存在値はすべてstring。
- source URL別名：narouはsource_urlのみ1,098、sourceUrlのみ645、両方あり2、両方なし2,316。両方ある2件は値不一致。kakuyomuはsourceUrlのみ2、両方なし1。noteは両方なし2。
- siteData.legacyFields：kakuyomu 1件。新版では読み書きせず、既存データも変更しない。
- reading：トップレベル1件。新版では存在件数も内容も利用せず、正規スキーマに含めない。
- siteDataのundefined：narouのgenre 1、isstop 1、keyword 1、userid 51。新版でAPI由来データを保存する際はundefined値の項目を除外する。
- 文字数関連フィールドは新版の正規スキーマに採用しない。

### 正規化方針

- authorIdはstringに統一。数字だけのIDも数値化しない。
- 未分類のshelfIdは空文字列。
- なろうの `siteData.authorType` は `authorId` 形式から再判定する。旧トップレベル `authorType` を補完元として引き継がない。
- bookmarkはサイト別の既存形式を保持し、共通の単一数値型に押し込まない。objectはepisodeId/position/urlを任意項目として扱う方向で設計し、欠損項目を捏造しない。
- `sourceUrl` / `source_url` は新アプリの定義に存在させない。旧DB上の値は、新しい作品カード完成後のDB整理工程で削除する。
- API由来siteDataのundefined値は新版の保存前正規化で除外する。
- 既存DBの一括更新・修復は行わない。


### 共通フィールドの存在状況（4,066作品）

- 全件に存在：id、site、workId、title、authorName、authorId、url、status、registeredAt、registeredAtType、shelfId、bookmark、siteData。
- 任意項目：publishedAt 4,061件、lastPublishedAt 4,065件、episodeCount 4,065件（数値4,064・null 1）、synopsis 4,065件、authorUrl 4,060件、authorType（トップレベル）2,274件。
- updatedAtは実機監査時に4件で確認された旧項目。新版では完全に不採用とし、正規スキーマ・読み書き・表示・更新判定に含めない。
- authorKana 1,449件、authorKanaFirst 1,371件、authorKanaChecked 2,579件、authorManageName 104件。作者表示・作者管理機能の仕様と照合して採用可否を決める。
- shelvesは13件すべてdisplay_order・shelf_id・shelf_nameを持つ。work_add_targetは12件のみbooleanで、1件は項目欠損。省略時の意味は別途確認する。


## 11. 2026-12-05：データフロー設計の確定原則

データの入口から画面表示までの一方向の流れを [データフロー設計](data-flow.md) に定義した。以後、実装はこの資料に従う。

- 取得元 → サイト別取得アダプター → サイト別正規化 → 正規スキーマ検証 → 保存用リポジトリ → 既存正本DB。
- 表示は正本DB → 読み取りリポジトリ → 画面用データ整形 → 画面表示の別経路とする。
- 取得データを丸ごとコピーせず、確定した許可項目だけで新しいレコードを組み立てる。受信オブジェクトのspreadで未知項目を引き継がない。
- `siteData` もサイト別の許可項目を定義し、未知のキーを通さない。
- 不採用項目は新アプリの取得・正規化・保存・表示の定義に含めない。
- なろうの作品区分は通常API/R18 APIの取得結果、作者区分はauthorId形式で判定する。両者を混同しない。
- `url` は作品ページ、`authorUrl` は作者ページ。 `sourceUrl` / `source_url` は新アプリに存在させない。
- `updatedAt` は新アプリの正規スキーマ・読み書き・表示・更新判定に含めない。
- 既存DBの旧項目削除は、新しい作品カード等の機能完成と参照動作確認後に実施する。

本節および `data-flow.md` は、過去の調査記録内に残る未決定・旧案の記述より優先する。過去の実機集計値は履歴として残すが、過去の正規化案を現行仕様として再利用しない。


## 12. 2026-12-13：標準作品カードの責務と拡張方針

標準作品カードは、一作品単位のショーケースとする。詳細な決定経緯と画面見本に基づく整理は [開発記録](../../docs/new-app-development-record.md) の2026-12-13節を参照。

- 標準カードは特定サイトの機能を持たない共通の基本形とする。
- 標準から機能を引くのではなく、作品属性・読書状態・サイト固有情報や操作を必要に応じて追加する。
- 作品カードは正本DBから渡された一作品分の情報を表示し、API取得・DB更新・保存を直接担当しない。
- あらすじ／詳細の開閉などカード内で完結する表示状態はカード側で扱う。外部へ影響する操作は担当機能へ要求を渡す。
- 本棚（INDEX）は作品カードの集合を分類・検索・整列して提示する独立機能とする。
- 「API更新」「検索除外にする」はなろう独自の操作であり、標準カードには含めない。検索除外属性の表示と検索除外化の操作は区別する。
- カクヨム・note等の固有情報はサイト別データから補足し、共通情報へ無理に混在させない。
- 詳細を開いた時点で棚移動先と実行／キャンセル操作を表示し、中間の「本棚を移動」ボタンを置かない。実際のDB更新は棚管理／保存機能が担当する。
- 「作品を開く」の右隣は読書状態等の任意追加領域とし、標準形では追加表示なし。作品の性質に応じて続き・未読話数・読了などを追加する。

この節は標準作品カードの現時点の設計基準。具体的な項目一覧や各サイトの差分は別途確定する。

標準作品カードとWorksDB項目の対応は [標準作品カード対応DB項目一覧](standard-work-card-fields.md) を参照する。

## 2026-12-31追記：WorksDBの現行バージョンと将来拡張

- 現行の正本DBは `tomotaYomuWorksDB` v3。作品データの正本は `works`。同じDB内に `shelves`、`authorGroups`、`authorGroupMembers` が存在する。
- 本文中の初期監査結果（v2・works 4,066件等）は2026-12-05時点の履歴。現行DBバージョンを示すものではない。
- 新版は現行v3を既存DBの基準として扱い、サイト別取得アダプターと正規化スキーマを再設計する。v3のストアや既存レコードを、合意なく変更・削除しない。
- v4以上は将来候補。カクヨム・note・アルファポリスの構成再設計の結果、Object Store/index等のDB構造変更が本当に必要な場合に限り、v4以降の設計と移行計画を別途合意する。サイト追加のみを理由にバージョンを上げない。
- 同じ `tomotaYomuWorksDB` を現行版と新版で共有する間は、IndexedDBのversionも共有される。現行版と新版で異なるversionを並行運用できない。
