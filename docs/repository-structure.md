# ともたよむ リポジトリ構成表

最終確認日：2026-11-14
対象リポジトリ：tomotaday/tomotayomu
対象ブランチ：main
現行アプリ基準版：v3.8.1【2026/11/14】
正本：ルートの `index.html`

冒頭の旧一覧は過去時点の構成記録を含む。現行の主要パスは末尾の「2026-11-14 現行ツリー・機能接続の追記」を参照し、ファイルの移動・追加・削除時はGitHub mainの実体を再確認すること。

## 1. リポジトリ全体

| パス | 役割・内容 | 備考 |
|---|---|---|
| `index.html` | ともたよむ本体 | GitHub Pagesの正本。IndexedDBを利用 |
| `register.html` | なろう作品登録の入口 | Shortcut等から `register.html?ncode=...` で呼び出すためルート固定 |
| `kakuyomu_add.html` | 旧カクヨム登録ページ | 現行登録Shortcutの入口ではない。参照元を確認するまで保持 |
| `note_magazine_add.html` | noteマガジン登録の入口 | 現役Shortcutの呼び出し先。ルート固定 |
| `README.md` | リポジトリ概要 | 現状は最小限の内容。今回の整理では変更しない |
| `.github/workflows/` | GitHub Actions | main上に7本存在。存在と現役運用・実行成功は区別して確認 |
| `app/` | アプリ内の管理・補助画面 | 機能別に分類 |
| `data/` | アプリが参照するデータ | JSON等。用途ごとに分類 |
| `docs/` | 説明資料・ガイド | GitHub Pagesのアプリ本体とは分離 |
| `scripts/` | Actions等から実行するスクリプト | 本番処理と診断処理を分離 |
| `tools/` | 手動利用する診断・出力ツール | 現行mainには `diagnostic/` と `export/`。`maintenance/` は存在しない |
| `archive/delete_pending/` | 削除候補の一時保管場所 | 退避中。削除未実施 |

## 2. app（管理・補助画面）

| パス | 主なファイル | 役割 |
|---|---|---|
| `app/author/` | `author.html` | 作者管理 |
| `app/kakuyomu/` | `kakuyomu_write.html`, `kakuyomu_edit.html` | カクヨム新規登録・作品情報編集 |
| `app/memo/` | `tomota_memo.html` | ともた用メモ |
| `app/register/` | `work_add.html` | 検索除外作品等の手動登録 |
| `app/register/` | `search_excluded_compare.html` | 取得失敗Nコード照合 |
| `app/register/` | `search_excluded_edit.html` | 検索除外作品情報の編集 |
| `app/settings/` | `color_studio.html` | 表示カラー設定 |
| `app/shelf/` | `shelf_manager.html` | 本棚管理 |
| `app/shelf/` | `synopsis_repair.html` | あらすじ修復 |

## 3. docs（説明資料）

| パス | 主なファイル | 役割 |
|---|---|---|
| `docs/guides/` | `kakuyomu_guide.html` | カクヨム利用ガイド |
| `docs/guides/` | `narou_register_guide.html` | なろう登録ガイド |
| `docs/guides/` | `note_magazine_guide.html` | noteマガジン登録ガイド |
| `docs/` | `repository-structure.md` | 本ファイル。リポジトリ構成表 |
| `docs/` | `narou-translator-lab.md` | なろう通常作品の通訳レジスターLab設計・検証記録 |
| `docs/` | `database-structure.md` / `database-structure.html` | DB構成表・接続一覧 |

## 4. data（アプリ参照データ）

| パス | 内容 | 備考 |
|---|---|---|
| `data/author-list.json` | 作者一覧 | 作者管理・Atom対象作者情報 |
| `data/atom/author-feeds.json` | 作者Atomフィード取得結果 | GitHub Actionsが更新 |
| `data/kakuyomu-toc/` | カクヨム目次データ | 作品ID単位のJSON |
| `data/kakuyomu-toc-requests/` | カクヨム登録実行の結果・一時TOC | request_id単位のJSON。蓄積ファイルの整理要否は別途確認 |
| `data/note-index-*.json` | noteマガジン目次データ | マガジン単位のJSON |

## 5. scripts（実行スクリプト）

| パス | 主なファイル | 役割 |
|---|---|---|
| `scripts/atom/` | `publish_author_atom_feeds.py` | 作者Atomフィードの本番取得・公開 |
| `scripts/diagnostics/atom/` | `benchmark_atom_conditional_get.py` | Atom条件付きGETの診断 |
| `scripts/diagnostics/atom/` | `benchmark_author_atom_fetch.py` | 作者Atom取得の診断 |
| `scripts/diagnostics/atom/` | `benchmark_author_atom_fetch_full.py` | 作者Atom全件取得の診断 |

本番スクリプトと診断スクリプトは混在させない。
本番Workflowから参照されるスクリプトの移動時は、Workflow側のパスも必ず確認する。

## 6. .github/workflows（GitHub Actions）

2026-11-14にGitHub mainの再帰ツリーで存在を確認したWorkflow一覧：

| ファイル | 役割・区分 |
|---|---|
| `publish-author-atom-feeds.yml` | 作者Atomフィード本番取得・公開 |
| `note-magazine-index.yml` | noteマガジン目次更新 |
| `kakuyomu-toc.yml` | カクヨム目次取得 |
| `benchmark-atom-conditional-get.yml` | Atom条件付きGETの検証 |
| `benchmark-author-atom-fetch.yml` | 作者Atom取得の検証 |
| `benchmark-author-atom-fetch-full.yml` | 作者Atom全件取得の検証 |
| `measure-author-atom-window.yml` | 作者Atom取得範囲・時間の計測 |

上記7本すべてのファイル実在を確認した。管理設定棚・現行ガイドから参照される `publish-author-atom-feeds.yml`、`note-magazine-index.yml`、`kakuyomu-toc.yml` は現行機能の接続先として個別確認済み。残る4本はファイル実在のみ確認し、現役運用・直近実行成功までは確認していない。

Workflowを変更・移動する場合は、参照するスクリプトのパス、トリガー、権限、生成データの保存先を確認する。
診断用Workflowは本番Workflowと区別し、実行確認が済んでいないものを正常確認済みと扱わない。

## 7. tools（手動利用ツール）

| パス | 主なファイル | 役割 |
|---|---|---|
| `tools/diagnostic/` | `bookmark_migration_audit.html` | しおり移行監査 |
| `tools/diagnostic/` | `ncode_batch_test.html`, `ncode_extract.html` | Nコード一括試験・抽出 |
| `tools/diagnostic/` | `restore_test.html`, `storage_inventory.html` | 復元試験・保存領域調査 |
| `tools/diagnostic/` | `work_db_production_card_audit.html`, `work_shelf_id_check.html` | 新DB作品カード監査・棚ID確認 |
| `tools/export/` | `export_ncodes.html` | Nコード出力 |

`tools/maintenance/` は2026-11-14のmainツリーに存在しない。

## 8. archive/delete_pending（削除保留ファイル）

削除候補を一時退避している場所。2026-11-05時点で合計19ファイル。

| パス | 件数 | 状態 |
|---|---:|---|
| `archive/delete_pending/html/` | 10 | HTML旧版・実験用ページ |
| `archive/delete_pending/scripts/` | 4 | Atom等の診断・実験用スクリプト |
| `archive/delete_pending/workflows/` | 5 | 旧診断用Workflow |
| **合計** | **19** | **削除未実施・保留中** |

注意：
- 退避ファイルは現役処理から切り離した削除候補であり、現役ファイルとして使用しない。
- 退避Workflowには古いスクリプトパスを参照するものがある。再利用する場合は、そのまま実行せず内容と参照先を再確認する。
- 削除は依存関係・必要性を確認し、別途判断してから行う。

## 9. ルートに残す入口ファイル

次のファイルは、外部から直接URLで呼び出されるため、原則としてルートに置く。

| ファイル | 残す理由 |
|---|---|
| `index.html` | GitHub Pagesの本体URL |
| `register.html` | なろう登録Shortcut等の呼び出し先 |
| `kakuyomu_add.html` | 旧カクヨム登録ページ。現行専用Shortcutの入口ではないため、参照元を確認するまで保持 |
| `note_magazine_add.html` | note登録Shortcutの呼び出し先 |
| `README.md` | GitHubリポジトリの標準説明ファイル |

移動する場合は、Shortcut・外部URL・アプリ内リンクの参照先を洗い出し、利用者側の変更も含めて事前に合意する。

## 10. 今後の整理ルール

1. 既存ファイルを移動する前に、リンク・相対パス・Workflow・Shortcut等の参照元を調べる。
2. 原則として一度に一つのファイルを移動する。
3. 移動先にファイルを作成し、内容を確認してから参照元を更新する。
4. 更新後はGitHub上の最新SHAを使って確認し、動作確認を行う。
5. 本番データ、IndexedDB、GitHub Actions、Shortcut、Atom連携を壊さないことを最優先とする。
6. 構成整理だけではアプリのバージョン番号を変更しない。
7. 古いファイルは即時削除せず、まず `archive/delete_pending/` に退避する。
8. ルートの入口ファイルは、外部呼び出しへの影響を確認せず移動しない。
9. この表は構成変更のたびに更新し、実際のGitHub構成と食い違わないようにする。

## 11. 2026-11-05時点の整理状況

- 現役HTML管理画面・ガイド・ツールの機能別配置：一段落
- Atom本番スクリプトの移動：完了、移動後の本番Workflow実行成功
- Atom診断スクリプト・診断Workflowの配置整理：完了、診断Workflowの実行確認は保留
- 旧ファイル19件の退避：完了、削除は保留
- Atom取得：スケジュール実行・手動実行ともに取得完了を確認。失敗2件は退会作者によるものと確認
- アプリ現行基準版：v3.8.0【2026/11/09】

この時点で、現役ファイルの構成整理はいったん一段落とする。

## 12. 2026-11-09（v3.8.0）更新

- 新DBへの段階移行を開始。`tomotaYomuWorksDB` version 2（`works` / `shelves`）を追加。
- なろう読書位置の読み書きを新DB `works.reading` へ切替。旧読書位置データは削除せず保持。
- note・カクヨムを含む3サイト共通の履歴を実装。最大30件保存、最大10件表示。
- 資料室に `database-structure.html` / `database-structure.md`（DB構成表・接続一覧）を追加。
- 本ページとDB構成表は、GitHub mainの実ファイル・現行コード接続を基準に更新。
- 作者更新表示期間スライダーの初期化タイミングを修正。動的に管理メニューを構築した後にイベントを接続する。

## 13. 2026-11-10 追加確認：診断ページ整理とShortcut入口の保護

- 2026-11-10時点で、役目を終えたHTMLを累計16ファイル削除。削除前SHA照合、削除後404確認を実施した記録がある。削除対象はHTMLのみで、本番DB・localStorage・Atom DB・Memo DBは変更していない。
- `tools/diagnostic/ncode_extract.html` は新DB `tomotaYomuWorksDB` v2からなろう作品3,596件を抽出できることをiPhone / Braveで確認済み。独自の診断機能は残す。
- 残存診断・保守ページの最終整理は未完了。ファイルごとに最新SHA、DB接続先、version、読み書きの有無、用途を確認してから判断する。

### Shortcutから呼び出される入口ファイル

- `register.html`、`note_magazine_add.html` は現役の登録入口。`kakuyomu_add.html` は旧登録ページだが、過去リンクの有無を確認するまで削除・移動しない。
- iPhoneショートカットとの整合性確認は未実施。なろうの作者登録ショートカットでエラーが発生しているが、原因は未特定。他のショートカットも未確認。
- ShortcutのURL、入力形式、保存先、後続処理を照合するまで、入口ファイルの移動・改名・処理変更を行わない。

---

## 2026-11-14 現行ツリー・機能接続の追記

この資料の上部にある2026-11-05時点の一覧は当時の構成記録として保持する。現行のファイル配置はGitHub mainの実ツリーを優先する。以下は2026-11-14に確認した主要な現行パス。

### ルート入口

| パス | 役割 | 注意 |
|---|---|---|
| `index.html` | ともたよむ本体・本棚・管理設定棚 | GitHub Pagesの入口 |
| `register.html` | なろう作品登録入口 | Shortcut等から呼ばれるためルート固定 |
| `note_magazine_add.html` | note登録入口 | Shortcut等から呼ばれる可能性があるためルート固定 |
| `.github/workflows/kakuyomu-toc.yml` | カクヨム目次・作品情報取得Workflow | Shortcutから起動する現行フロー |
| `app/kakuyomu/kakuyomu_write.html` | カクヨム新規登録ページ | UUID付きrequest_idでActions結果を待つ |
| `app/kakuyomu/kakuyomu_edit.html` | カクヨム作品編集 | 新DBを読み書き |
| `kakuyomu_add.html` | 旧カクヨム登録ページ | 現行登録Shortcutの入口として扱わない。削除・移動は参照元確認後 |

### 現行の主要フォルダ

| パス | 主な内容 |
|---|---|
| `app/author/` | 作者管理 |
| `app/kakuyomu/` | カクヨム登録・編集 |
| `app/memo/` | ともためも |
| `app/register/` | 検索除外作品の手動登録・照合・編集 |
| `app/settings/` | カラー工房 |
| `app/shelf/` | 本棚管理・あらすじ補完 |
| `docs/` | 開発状況、構成資料、移行記録、技術記録 |
| `docs/guides/` | なろう・note・カクヨム・診断・バックアップの操作ガイド |
| `data/kakuyomu-toc/` | 作品ID別カクヨム目次JSON |
| `data/kakuyomu-toc-requests/` | request_id別の登録実行結果・一時TOC |
| `tools/diagnostic/` | 読み取り専用診断・監査・復元検証 |
| `tools/export/` | データ出力 |
| `tools/maintenance/` | 2026-11-14のmainツリーには存在しない |
| `scripts/` | Workflow等から呼び出すスクリプト |

### 現行資料室ファイル

- `docs/development-status.md`：資料室入口・開発状況
- `docs/database-structure.md` / `database-structure.html`：DB構成・接続先
- `docs/data-store-usage-inventory.md`：画面・機能別の保存先調査
- `docs/data-migration-log.md`：移行履歴
- `docs/repository-structure.md` / `repository-structure.html`：ファイル構成
- `docs/kakuyomu-toc-registration-investigation.html`：カクヨム登録・目次取得の技術記録
- `docs/guides/diagnostic_center_guide.html`：判定センター運用・判定基準
- `docs/guides/backup_restore_guide.html`：バックアップ・復元手順
- `docs/guides/`：なろう・note・カクヨム等の利用者向けガイド

### 2026-11-14 実在確認した主要ファイル

| パス | 役割・確認範囲 |
|---|---|
| `index.html` | 本棚本体、共通作品DB読込、読書・しおり・更新・履歴・作者Atom |
| `register.html` | なろう登録入口 |
| `note_magazine_add.html` | note登録入口 |
| `kakuyomu_add.html` | 旧カクヨム登録ページ。現行専用Shortcutの入口ではない |
| `app/shelf/shelf_manager.html` | 新DBの棚マスター・作品棚ID管理 |
| `app/author/author.html` | 新DB作品の作者情報管理 |
| `app/kakuyomu/kakuyomu_write.html` | カクヨム新規登録 |
| `app/kakuyomu/kakuyomu_edit.html` | カクヨム作品編集 |
| `app/register/work_add.html` | 手動登録・検索除外作品管理 |
| `app/register/search_excluded_edit.html` | 検索除外作品情報編集 |
| `app/register/search_excluded_compare.html` | 取得失敗Nコード照合 |
| `app/settings/color_studio.html` | カラー工房 |
| `app/shelf/synopsis_repair.html` | あらすじ補完 |
| `app/memo/tomota_memo.html` | ともためも |
| `tools/diagnostic/storage_inventory.html` | IndexedDB・localStorage保存領域診断 |
| `tools/diagnostic/ncode_extract.html` | 新DBからのNコード抽出・判定 |
| `tools/diagnostic/work_db_production_card_audit.html` | 新DB作品カード監査 |

※上表はこの作業で個別にGitHub main上の実在を確認した主要ファイルであり、リポジトリ全ファイルの完全な一覧ではない。

### カクヨムWorkflowのデータ経路

- `.github/workflows/kakuyomu-toc.yml` が `workflow_dispatch` で起動される。
- request_id別の結果JSON・TOC JSONを `data/kakuyomu-toc-requests/` に出力する。
- 作品別TOCを `data/kakuyomu-toc/{work_id}.json` に保存する。
- 登録ページ `app/kakuyomu/kakuyomu_write.html` はrequest_idで結果を照合し、検証成功後に新DBへ登録する。
- 既存Shortcut「とよむ+しおり」は別経路として維持する。

### 構成表の更新ルール

1. ファイルを移動・改名・削除する前に、index・Shortcut・Workflow・相対リンクの参照元を確認する。
2. 現在のGitHub mainツリーとこの資料を照合し、実在しないファイルを現役として掲載しない。
3. MarkdownとHTMLの両方がある資料は、更新時に双方の内容とリンクを照合する。
4. 構成整理だけではアプリのバージョン番号を変更しない。
5. 本番DB・localStorage・Shortcut・Actionsを壊さないことを最優先とする。

## 2026-11-14：v3.8.1基準版の更新

- 現行アプリ基準版を `v3.8.1【2026/11/14】`「カクヨム・note連携対応版」とする。
- ルート `index.html` のバージョン表示・ブラウザタイトルを更新した。commit `80d6eb19e1cb7e939e8523ea255a6dfa07d32fef`。
- noteしおりの本番受信処理はルート `index.html` に実装され、登録済み全マガジン目次との一意照合後に新DBへ保存する。
- `experiment/note-bookmark/index.html` は動作確認後に削除済み。既存 `experiment/bookmark/` は維持。


### 2026-11-14 GitHub main再帰ツリー照合結果

GitHub mainの再帰ツリーを取得し、truncated=falseを確認した。照合時点のcommitは `7e326e8bba889c703bc9d2426734742131fcd375`。

- ファイル（blob）：96件
- ディレクトリ（tree）：29件
- 合計：125エントリー
- 主要フォルダ・ルート・docs・Workflow・tools・archiveを含むツリー全体を取得できた。

この件数は照合時点のスナップショットであり、今後の追加・削除で変わる。個々のファイルの現役性・実行状態・安全性を件数だけで判断しない。

#### 今回の照合で補った点

- `app/kakuyomu/kakuyomu_write.html` は現行のカクヨム新規登録ページとして存在。
- `data/kakuyomu-toc-requests/` はrequest_id別JSON・TOC JSONを保持する実在フォルダ。
- `tools/diagnostic/` には、しおり移行監査・Nコード一括試験・棚ID確認の各ページも存在。
- `tools/maintenance/` は現行mainに存在しない。
- `experiment/bookmark/` はREADME・DB処理JS・画面JS・HTML・CSSの5ファイルが存在。
- `archive/delete_pending/` はHTML10件・scripts4件・workflows5件の計19ファイルが存在し、削除未実施の退避領域。

#### 現行ツリーの扱い

この追記はGitHub mainのファイル実在一覧の照合記録である。Shortcutからの参照、Actionsの実行頻度、診断ページの本番データへの書き込み有無など、ファイルツリーだけでは分からない性質は別途コード・設定・実機で確認する。


### 2026-11-14 診断ツールの保存領域・書き込み範囲確認

| ページ | 接続・保存先 | 操作の分類 | 旧DB削除との関係 |
|---|---|---|---|
| `tools/diagnostic/bookmark_migration_audit.html` | `tomotaYomuWorksDB` v2 / `works` | 読み取り専用。DB存在・version・storeを確認してからreadonly transaction | 旧DB・localStorage・他DBに触れない旨を画面にも明記 |
| `tools/diagnostic/work_db_production_card_audit.html` | `tomotaYomuWorksDB` / `works` | 読み取り専用。既存DBのみ開き、readonly transactionで取得 | 旧DB・Atom DB・Memo DB・localStorageに触れない旨を画面にも明記 |
| `tools/diagnostic/work_shelf_id_check.html` | `tomotaYomuWorksDB` v2 / `works` | 読み取り専用。readonly transactionで作品を取得 | 追加・変更・削除、localStorage、他DBへの接続なしと画面に明記 |
| `tools/diagnostic/ncode_extract.html` | `tomotaYomuWorksDB` v2 / `works`、localStorageの判定進捗キー | DBは読み取り専用。API判定の進捗・監査結果をlocalStorageへ保存・削除 | 旧DBの削除処理ではない。診断用localStorageキーの扱いは別途確認対象 |
| `tools/diagnostic/storage_inventory.html` | 旧DBを含む既知DB一覧、localStorage | DBの存在・ストア構成・件数をreadonlyで調査。バックアップ出力機能を含む | 削除前の棚卸し用。DB削除操作とは区別する |
| `tools/diagnostic/restore_test.html` | バックアップ内のDB・localStorage | 専用接頭辞と識別子を付けたテスト領域へ作成・書き込み・照合・テスト領域削除 | 本番DB名や本番localStorageキーへ復元する処理ではない。現行バックアップを用いた実機試験は別途必要 |
| `tools/diagnostic/ncode_batch_test.html` | なろう通常API・R18 API、localStorage `tomotaYomu_search_excluded_ncodes_v1`（一括判定時に読み取り） | API照会と検索除外リストの照合。DB書き込みなし | IndexedDB削除処理なし。検索除外リストも読み取りのみ |
| `app/register/search_excluded_compare.html` | localStorage `tomotaYomu_search_excluded_ncodes_v1` | 取得失敗Nコードとの照合・画面表示。コピー操作時のみクリップボード出力 | 作品DB・棚・しおり・読書位置・更新判定は変更しない |

※これは2026-11-14に各HTMLのコードを確認した結果。画面に書かれた安全説明だけでなく、DB名・transaction mode・書き込み先をコードで照合した。実機での動作保証や、バックアップファイル自体の完全性を保証するものではない。

#### 旧DB削除へ進む前の最小確認

1. 旧DB `tomotaYomuDB` の参照元を、現行コード・Shortcut・Workflow・診断ページから再確認する。
2. 現行DB `tomotaYomuWorksDB` と独立DB `tomotaYomuAtomDB` / `tomotaMemoDB` の最新バックアップを取得し、ファイルを別途保管する。
3. `restore_test.html` で、その時点のバックアップをテスト領域へ復元し、全ストア・全レコード・キー・インデックス・localStorageの照合結果を確認する。
4. 旧DBを削除する場合は、削除対象DB名を `tomotaYomuDB` に限定し、実行前に旧DBの最終件数・ストア構造を記録する。
5. 削除実行は、ともたの明示確認を得てから行う。旧DB削除後も、旧DBバックアップは復元確認と一定期間の保全が済むまで保持する。

この順序は旧DB削除の準備手順であり、現時点で削除を実施したものではない。


### 2026-11-14 現行画面の旧DB名参照チェック

GitHub main上の主要な現行画面13ファイルをコード検索し、旧DB名 `tomotaYomuDB` の文字列参照を確認した。対象は `index.html`、なろう・note登録入口、作品手動登録・検索除外編集、本棚管理、作者管理、カクヨム登録・編集、ともためも、あらすじ補完、カラー工房、Nコード出力。

- 対象13ファイル内に、旧DB名 `tomotaYomuDB` の直接参照は見つからなかった。
- `index.html` は `tomotaYomuWorksDB` v2を既存DBとして開き、worksをreadonlyで読み込む。Atom情報は独立した `tomotaYomuAtomDB` に保存する処理がある。
- なろう・note・カクヨムの登録画面、本棚管理、作者管理、あらすじ補完、Nコード出力は新DB `tomotaYomuWorksDB` を参照するコードを確認した。
- ともためもは独立DB `tomotaMemoDB` v1を使用する。
- カラー工房・本棚管理・手動登録ページ等にはlocalStorageの読み書きがあるが、これらは旧DBの直接参照とは別にキー単位の用途確認が必要。

この検索結果は対象13ファイルの直接文字列検索であり、動的に組み立てられたDB名、Shortcut、外部サービス、古いHTML・退避コード、ブラウザ内に残るデータの参照有無まで否定するものではない。旧DB削除の最終判断には、Shortcutの参照先とバックアップ復元確認も必要。


### 2026-11-15 なろう通訳レジスターLab資料の追加

- `docs/narou-translator-lab.md` を新規作成。なろう通常作品の通訳レジスターを独立LabDBで設計・検証する方針、現行 `register.html` のコード確認結果、未確定事項、開発手順を記録した。
- `docs/development-status.md` から本資料へリンクし、現在の優先作業に追加した。
- `docs/data-store-usage-inventory.md` に現行 `register.html` の取得・読み取り・書き込み・一時保持の確認結果を追記した。
- 今回は資料のみ更新。実験ページ `narou_translator_lab.html` は未作成。本番 `register.html`、本番DB、localStorage、Shortcut、GitHub Actionsは変更していない。


### 2026-11-15 なろう通訳レジスターLab追加

- `experiment/narou-translator/narou_translator_lab.html`：なろう10作品サンプルを独立LabDBへ原形保存し、一覧・詳細を確認する実験ページ。
- `experiment/narou-translator/README.md`：安全境界・使い方・開発段階。
- LabDBは `tomotaYomuNarouTranslatorLabDB` v1。iPhone実機確認・実取込は未実施。


## 2026-12-05 新ともたよむ開発領域

| パス | 役割 | 状態・注意 |
|---|---|---|
| `new/` | 新版専用の独立開発領域 | 現行版と同一リポジトリ内で並行開発。新版関連ファイルは原則この配下へ置く |
| `new/index.html` | 新版の仮入口 | 「開発中」案内のみ。DB接続・データ変更なし |
| `new/README.md` | 開発領域の基本ルール・段階 | 新版の作業開始時に参照 |
| `new/docs/architecture.md` | DB正本・禁止事項・実装原則 | 旧DB・legacyFieldsを持ち込まない |
| `new/docs/feature-inventory.md` | 現行機能の移植台帳 | 初期項目。全機能網羅済みではない |
| `docs/new-app-development-record.md` | 資料室側の開発経緯・決定事項 | 新版開発の経緯・進行状況の記録 |

### 新版の開発・データ保全ルール

- 現行版（ルート `index.html` と既存ファイル）は、新版の並行開発・比較検証が完了するまで維持する。
- 既存 `tomotaYomuWorksDB` v2、`tomotaYomuAtomDB` v1、`tomotaMemoDB` v1を活用する。既存データを消去・初期化・再構築しない。
- 初回のDB構造確認は読み取り専用。存在しないDBを誤って新規作成しないよう、DB存在確認を先に行う。
- DB version変更、objectStore変更、データ書き込み・削除は、必要性・影響・バックアップ・検証方法を明確にし、利用者の確認を得てから別工程で行う。
- 新版のコード・CSS・画像・manifest・service worker・テスト・資料は原則 `new/` 配下に置き、現行版のルート資産やキャッシュを不用意に共有しない。
- 機能移植は仕様確認、実装、静的検査、データ比較、iPhone実機確認を分けて記録する。
- 新版の公開切替と旧DBの廃止・削除は別判断とする。


## 2026-12-05 新ともたよむ追加ファイル

| パス | 役割 | 状態・注意 |
|---|---|---|
| `new/diagnostics/indexeddb-profile.html` | WorksDBのworks/shelves全件を読み取り専用で集計 | site別件数、フィールド存在数・型、legacyFields残存数、bookmark/reading形状、棚ID参照を集計。レコード値は出力しない |
| `new/docs/code-style.md` | 新版のコード作成・保守ルール | 責務分割、命名、単一責務、コメント、DB安全ルール、検査手順を定義 |

新ともたよむの入口 `new/index.html` から、既存DB構造調査・作品データ全件集計・コード作成ルールへ移動できる。新版の詳細な開発段階・DB実機確認結果は `new/docs/architecture.md` と `docs/new-app-development-record.md` を正本とする。
