# ともたよむ DB構成表・接続一覧

最終確認日：2026-11-14  
対象：GitHub main / アプリ基準版 v3.8.1【2026/11/14】  
コード上の正本：ルート `index.html` と各接続先HTML  
画面別の読み書き一覧：`data-store-usage-inventory.md`

> 本資料はコードから確認できるDB構造・接続を記録する。ブラウザ内の実件数・端末ごとの残存DB・localStorage全件は、対象端末で診断しない限り断定しない。コード確認とiPhone実機確認を区別する。

## 1. IndexedDB一覧

| DB名 | version | Object Store | 主キー・index | 用途・状態 |
|---|---:|---|---|---|
| `tomotaYomuWorksDB` | 3以上（現行実機確認：v3） | `works` | keyPath `id`。index `site` / `workId` / `authorId` / `shelfId`（非unique） | なろう・note・カクヨム共通の作品データ正本 |
| 同上 | 3以上（現行実機確認：v3） | `shelves` | keyPath `shelf_id` | 共通棚マスター |
| 同上 | 3以上（現行実機確認：v3） | `authorGroups` | keyPath `groupId` | 親作者マスター |
| 同上 | 3以上（現行実機確認：v3） | `authorGroupMembers` | keyPath `memberKey`。index `groupId` | 子作者の所属関係 |
| `tomotaYomuAtomDB` | 1 | `entries` | keyPath `entryId` | 作者Atom取得結果・既読状態 |
| 同上 | 1 | `meta` | keyPath `key` | 作者Atom取得時刻等の補助情報 |
| `tomotaMemoDB` | 1 | `items` | keyPath `id`。index `parentId`（非unique） | ともためも。作品DBとは独立 |
| `tomotaYomuDB` | 1（過去の診断記録） | `shelf_names` / `shelf_placement` / `works_cache` / `authors` / `reading_position` | ストアごとの詳細は過去の実機診断記録を参照 | 移行前の旧DB。現行通常画面の正本として扱わない。保持中 |
| `tomotaYomu_rebuild` | 端末・時点依存 | 診断対象 | 現行アプリからの利用は確認できていない | 過去の再構築作業に関係する可能性があるため、削除判断を保留 |

### 作品レコードの共通形

- 主キー `id` の例：`narou:N1234AB`、`note:...`、`kakuyomu:...`。
- 共通識別：`site` / `workId`。
- 共通情報：`title` / `authorName` / `authorId` / `shelfId` / `url` / `updatedAt` / `synopsis` 等。
- 読書状態：現行コードではなろう作品の `reading.position` / `reading.isRead` を使用している（移行前の構造）。
- しおり：今後はなろう作品の読書状態を `bookmark` に一本化する方針。詳細は「なろう作品のbookmark仕様」を参照。
- note・カクヨムの `bookmark` は現在のサイト別形式を維持し、今回のなろう向け仕様をそのまま適用しない。

### なろう作品のbookmark仕様（データ整理済み・カード切替前）

本仕様は、なろう作品（通常・R18）の読書状態を `works.bookmark` に一本化するためのルール。2026-11-15に合意し、同日、本番 `works` ストアのbookmarkデータ整理を実機実行・再確認済み。**bookmarkを正本としてカードが読む／書くコードへの切替は未実施。現行カードは引き続き `works.reading` を参照する。**

| `bookmark` の値 | 意味 | 対象・カード表示 |
|---|---|---|
| 未設定（空白） | 未読 | 全作品共通。「未読」と表示 |
| 文字列 `"R"` | 読了 | 短編作品のみ。「読了」と表示 |
| 正の整数（`1`以上） | しおり位置 | 連載中・完結作品。「位置/全話数話」と表示 |

#### 値の意味と禁止事項

1. `"R"` は `Read` の略で、短編作品の読了を表す専用コード。数値ではなく文字列として保存する。
2. `"R"` は短編作品だけに使用する。連載中・完結作品には使用しない。
3. 正の整数は連載中・完結作品のしおり位置（話数）を表す。1話にしおりがあれば `1/全話数話` と表示する。
4. `0` はbookmarkの値として使用しない。未読を表す値でも、短編の読了を表す値でもない。
5. 未読は `0` ではなく、値を設定しない（空白）ことで表す。
6. JavaScriptのtruthy/falsy判定だけに依存せず、未設定・文字列 `"R"`・正の整数を明示的に区別する。
7. 短編の操作は、未読にすると `bookmark` を未設定にし、読了にすると文字列 `"R"` を保存する。
8. 連載中・完結作品は、しおり位置の正の整数を保存し、しおりを外す／未読に戻す場合は `bookmark` を未設定にする。

#### readingからの一回限りの移行方針

- 連載中・完結作品は、既存 `bookmark.position` と `reading.position` の有効な正の整数を比較し、大きい方を `bookmark` に正の整数として保存する。
- 短編作品は、既存の `reading.isRead` が読了を示す場合、`bookmark` に文字列 `"R"` を保存する。未読の場合は `bookmark` を未設定にする。
- bookmarkの数値0（直接値または `bookmark.position`）は未設定へ整理する。`reading.position` の数値0はプロパティを削除する。`reading.isRead` 等、その他のreading情報は残す。
- 短編は `reading.isRead === true` または既存 `bookmark === "R"` なら `"R"`、それ以外は未設定とする。短編以外の `bookmark === "R"` は異常として自動変更しない。
- 未設定・`"R"`・正の整数以外の値を含むデータの扱いは、実行ページの処理仕様と実機結果を参照。
- 移行前に作品ストア全件のJSONバックアップを取得し、移行後に全件を再読込してbookmark・reading.positionの0残存と異常件数を確認する。
- 過去のしおり位置が移行に伴って一度ずれる可能性は許容し、今後の単純で保守しやすいデータ構成を優先する。
- 今回はbookmarkデータの整理のみ実施。`reading` はカード切替まで保持する。カードの読み書きをbookmarkへ切り替えた後、参照経路を監査してからreading廃止を別工程で判断する。

- サイト固有情報：`siteData`。
- 棚未所属は空の `shelfId`。未分類専用の作品棚IDは作らない。

### 棚レコード

| 項目 | 用途 |
|---|---|
| `shelf_id` | 棚ID・主キー |
| `shelf_name` | 表示名 |
| `display_order` | 表示順 |
| `work_add_target` | 新規登録先の指定 |

登録先として選択するのは通常棚。通常棚の `work_add_target===true` がある場合、その棚IDを新規作品へ設定する。通常棚にチェックがない場合は空の `shelfId` とし、未分類表示へ集約する。これは新規登録時の規則で、既存作品の棚IDを更新時に変更するものではない。

## 2. 現行画面・処理の接続

| 画面・処理 | 読み取り | 書き込み |
|---|---|---|
| `index.html` 本棚・カード | 新DB `works` / `shelves` | 新DB `works`（読書状態・しおり等） |
| なろう読書状態（現行カード） | 新DB `works.reading` | 新DB `works.reading` |
| なろうbookmark（整理済み・カード未接続） | 現行カードからの参照なし | 新DB `works.bookmark`（2026-11-15に一回整理） |
| note・カクヨム作品 | 新DB `works` | 新DB `works` |
| 棚移動・本棚管理 | 新DB `works` / `shelves` | 新DB `works.shelfId` / `shelves` |
| 作者管理 | 新DB `works` | 新DB `works` の作者関連フィールド |
| なろう登録 | 新DB `shelves` / `works` | 新DB `works` |
| noteマガジン登録 | 新DB `shelves` / `works` | 新DB `works` |
| カクヨム登録・編集 | 新DB `shelves` / `works`、GitHub Actions結果・TOC JSON | 新DB `works` |
| 作者Atom | 新DB `works` のなろう作者情報、公開JSON、Atom DB | Atom DB `entries` / `meta` |
| ともためも | Memo DB `items` | Memo DB `items` |
| 保存領域診断 | 既知DB一覧・各ストア・localStorage | 診断結果の画面表示 |

個々のファイル名・操作別の詳細は `data-store-usage-inventory.md` に集約する。

## 3. localStorage・sessionStorage

### localStorage

| キー | 用途 | 現行の扱い |
|---|---|---|
| `tomotaYomu_v211_update_baseline` | 作品ごとの更新基準 | 更新管理用 |
| `tomotaYomu_v211_reading` | 旧読書位置互換キー | 現行読書状態の正本は新DB。旧キーは保全対象 |
| `tomotaYomu_v211_last_check` | 更新確認時刻 | 更新管理用 |
| `tomotaYomu_v214_global_baseline` | 全体更新確認の基準時刻 | 更新管理用 |
| `tomotaYomu_v214_update_candidates` | 更新候補 | 更新棚・🆙表示の判定 |
| `tomotaYomu_v214_latest_works` | 最新作品情報 | カード表示の補完情報 |
| `tomotaYomu_v330_reading_history` | 3サイト共通の閲覧履歴 | 最大30件保存、最大10件表示 |
| `tomotaYomu_pending_note_bookmark_v1` | 受信したnote記事URL | 一意照合と新DB保存の成功後に削除する一時保留 |
| `tomotaYomu_search_excluded_ncodes_v1` | なろう検索除外Nコード | 作品本体と分離した独立リスト |
| `tomotaYomu_mixed_shelf_order_v1` | 棚・システム棚の表示順 | UI設定 |
| `tomotaYomu_memo_shelf_label_v1` | ともためも棚の表示名・マーク | UI設定 |
| `tomotaYomu_atom_display_days` | 作者Atom表示期間 | UI設定 |
| `tomotaYomu_font_size` / `tomotaYomu_font_family` | 文字サイズ・フォント | UI設定 |
| `tomotaYomu_custom_colors_v1` / `tomotaYomu_theme` | 配色・テーマ | UI設定 |

上表はルート `index.html` で確認した主なキーであり、全ページ・全ブラウザのキーを網羅するものではない。

### sessionStorage

| キー | 用途 |
|---|---|
| `tomotaYomu_atom_wait_after` | 作者AtomのActions実行前の取得時刻 |
| `tomotaYomu_atom_wait_started` | 作者AtomのActions起動待ち開始時刻 |

### 移行前キー

- `tomotaYomu_note_magazines_v1`、`tomotaYomu_kakuyomu_works_v1` 等は移行前の保存形式として過去資料に記録されている。
- 現行の作品本体・しおりは新DB `works` を使用する。
- 旧キーが各端末に残存しているかはコードだけでは断定しない。旧DB・旧キーの削除は別途の参照経路確認・保全判断・承認が必要。

## 4. GitHub上のJSON・外部データ

| パス | 用途・接続 |
|---|---|
| `data/author-list.json` | 作者一覧関連データ |
| `data/atom/author-feeds.json` | 作者Atom公開JSON。ルート本体が取得してAtom DBへ反映 |
| `data/note-index-*.json` | noteマガジン目次。note記事URL照合に利用 |
| `data/kakuyomu-toc/{work_id}.json` | カクヨム作品別目次 |
| `data/kakuyomu-toc-requests/{request_id}.json` / `.toc.json` | カクヨム登録要求ごとの処理結果・一時目次 |

## 5. 旧DB・保全上の注意

- 旧DB `tomotaYomuDB` は現行通常画面の作品・棚・作者の正本ではない。過去の移行監査で旧ストアと新DBの照合を行った記録がある。
- 旧 `reading_position` に、旧作品・棚配置に対応しない孤立レコード3件（N1351MD：10話、N5420MC：42話、N8546MG：13話）が残ると2026-11-10の実機調査で確認した。2026-11-14、これらは新DBへ移行せず、旧DB退役時に削除する方針を決定。現時点では旧DB内に残存しており、削除操作は未実施。
- 旧DB・旧localStorageキー・再構築用DBは、参照経路・保全要否・復元方法が確定し、別途承認されるまで削除・変更しない。
- `tools/diagnostic/storage_inventory.html` は既知DB（Works / 旧DB / Atom / Memo / rebuild）とlocalStorageを調査する。DBが存在しない場合は `onupgradeneeded` でupgrade transactionを中止し、新規DBを作らない実装である。

## 6. 実機確認の位置づけ

- 2026-11-09時点で新DB works 3,600件、shelves 14件（なろう3,596 / note2 / カクヨム2）の確認記録がある。
- 2026-11-10、iPhone Braveで判定センターから新DBのなろう作品3,596件を抽出し、形式不正0・重複Nコード0を確認した記録がある。
- これらは当時の確認値であり、2026-11-14現在の件数を保証しない。最新件数は実機診断で確認する。

## 7. 変更・保全ルール

1. DB名・version・Object Store・keyPath・indexを変更する前に、接続する全画面・Workflow・データ形式を確認する。
2. 作品本体、読書状態、しおり、更新候補、閲覧履歴、Atom、Memo、表示設定を同一視しない。
3. 旧DB・旧localStorageの削除や書き込み停止は、参照経路・保全対象・復元方法を確定してから別途承認を得る。
4. 診断は読み取り専用で行い、本番DB・localStorageを調査目的で初期化・変更しない。
5. コード確認と実機確認を分け、未確認の値を推測で補わない。

## 8. 関連資料

- 画面別の読み書き先：`data-store-usage-inventory.md`
- 移行の経緯・照合結果：`data-migration-log.md`
- ファイル配置：`repository-structure.md`
- 現在の作業状況：`development-status.md`


## 2026-12-26追記：作者の親子管理に伴うDB v3（当時の移行計画・履歴）

- 対象DB：`tomotaYomuWorksDB`。既存version 2からversion 3への更新を予定。
- v3で追加するObject Store：
  - `authorGroups`：keyPath `groupId`。親作者の表示名・ふりがな等を保存。
  - `authorGroupMembers`：keyPath `memberKey`。親作者との所属関係を保存。非unique index `groupId` を追加。
- 既存の `works` / `shelves` のストア定義・レコードは移行処理から読み書きしない。
- 更新ページ：`tools/author/author-db-upgrade-v3.html`。既存DBの存在、version 2、`works` / `shelves` の存在を確認してからversion 3を開く。既存DBがない場合は新規作成せず停止する。
- 更新後は4ストアの存在を確認する。すでにv3で必要ストアが存在する場合は再実行可能。
- **当時の状態記録。** この追記時点では本番DB未更新だった。その後の実機移行完了は `development-status.md` の「2026-12-26追記：作者親子管理の公開・実機確認」を正とする。
- INDEXと作者管理関連ページはv3を要求するため、公開時は更新ページを先に案内し、他のともたよむタブを閉じてから更新する手順を明示する。

### 2026-12-26 追加検証
- Playwright Chromiumの隔離IndexedDBテストでv2→v3更新を実行し、works 2件・shelves 1件のテストレコードが完全一致すること、追加2ストアとindex、再実行、DB未存在時の新規作成防止を確認。GitHub Actions run `51942359228` はsuccess。
- この結果は代表テストデータでの自動ブラウザ検証であり、利用者端末の本番DB更新・全件保持確認を意味しない。


## 2026-12-31更新：正本WorksDBの現行バージョンと今後の変更方針

- 現行の正本DBは `tomotaYomuWorksDB`。正本作品ストアは引き続き `works`。**現行の実機DBバージョンは v3** であり、v2ではない。
- v3には既存の `works` / `shelves` に加えて、`authorGroups`（親作者マスター）と `authorGroupMembers`（子作者所属関係）がある。v3への実機移行完了は `development-status.md` に記録済み。
- 本表の「3以上」は、現行アプリが v3以上を受け入れるコード条件を表す。v4以上へ既に移行したという意味ではない。
- 新ともたよむの構成組み直しで、現行の正本DBをそのまま利用する場合は v3 を前提に監査・設計する。v2を現行仕様として参照しない。
- v4以上への変更可能性はある。カクヨム・note・アルファポリスのサイト別データ構造や共通スキーマの再設計により、Object Store・index・スキーマ管理等のDB構造変更が必要と判断された場合は、v4以降を候補とする。ただし、サイト追加や画面再構築だけを理由に機械的にバージョンを上げない。
- DBバージョンは同一DB名・同一オリジンで共有される。現行版と新ともたよむが同じ `tomotaYomuWorksDB` を使う限り、両者が別々のバージョン番号を持つことはできない。
- v4以上を実施する場合は、事前バックアップ、旧v3からの明示的アップグレード、既存 `works` / `shelves` / 作者ストアの保持検証、現行版との互換性、ロールバック／復旧方針、iPhone実機検証を別途設計・合意する。合意前に本番DBの構造変更を行わない。
