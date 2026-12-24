# 新ともたよむ 開発記録

最終更新：2026-12-06  
対象リポジトリ：`tomotaday/tomotayomu`  
開発領域：`new/`  
状態：開発基盤作成済み・既存DB監査完了・データフロー設計中

## 1. 開発方針

- 現行版と同じGitHubリポジトリ内に `new/` を設け、新版を独立して開発する。
- 現行版のルート `index.html` と関連ファイルは、並行開発・比較検証・実機確認が終わるまで維持する。
- 現行コードを安易にコピーせず、確定した仕様・画面要件・デザイン上の知見を引き継いで、実装は整理された構造で作り直す。
- 新版に関するコード・CSS・画像・manifest・service worker・テスト・資料は原則 `new/` 配下に置く。

## 2. 既存DBを活かす方針

「新アプリを作る」ことは「DBを作り直す」ことではない。進行中の既存DBと保存データを維持し、そのまま新版から利用する。

| 用途 | 継続利用する既存DB | 資料上の想定 |
|---|---|---|
| 作品・棚 | `tomotaYomuWorksDB` | v2（`works` / `shelves`） |
| 作者Atom | `tomotaYomuAtomDB` | v1 |
| ともためも | `tomotaMemoDB` | v1（`items`） |

上表は既存資料・現行コードから読み取った想定であり、実スキーマ調査完了までは実機確認済みの事実として扱わない。

- 旧DB `tomotaYomuDB` には新版から接続しない。旧DBから取得・移行するデータは0件とし、旧DB向けの移行ページ・取り込み処理・互換処理を作らない。
- `tomotaYomuWorksDB`・`tomotaYomuAtomDB`・`tomotaMemoDB` は旧DBからの移行先ではなく、現在利用中の既存正本DBとして新版から直接利用する。
- `siteData.legacyFields` は作成・参照・更新しない。
- サイト別情報は正本の `siteData` に整理し、作品共通情報・読書状態・しおり等は定義済みの正本フィールドを使う。
- API由来データはそのまま保存せず、新版で定めた正本スキーマへ変換する。
- 既存DBのversion変更・ストア追加・データ移行・一括更新・削除は、今回の新版開発開始時点では行わない。

## 3. 初回DB確認の安全条件

- 最初は読み取り専用で、DB名・version・objectStore・keyPath・autoIncrement・index・件数・主要フィールド構造を確認する。
- DBの存在確認には `indexedDB.databases()` を使い、一覧で存在を確認できたDBだけを開く。
- `indexedDB.databases()` が利用できない環境では、DBを開かず安全停止する。存在確認なしの `indexedDB.open(name)` は、存在しないDBを新規作成する可能性があるため使用しない。
- version指定による自動アップグレードを行わない。アップグレード要求が発生した場合は中止する。
- 全トランザクションをreadonlyに限定し、レコード追加・更新・削除をしない。
- サンプルレコードはフィールド名と値の型だけを記録し、タイトル・本文などの値はレポートに出さない。
- 実データ構造と既存資料の差異を記録してから、データアクセス層を設計する。

### 調査ページ

`new/diagnostics/indexeddb-audit.html`

- 対象：`tomotaYomuWorksDB`、`tomotaYomuAtomDB`、`tomotaMemoDB`
- DB一覧APIで存在を確認した後にのみopenする。
- DB version、objectStore一覧、keyPath、autoIncrement、index定義、件数、各ストア先頭最大8件のフィールド構造を表示する。
- サンプル値は表示・出力しない。
- 旧DB `tomotaYomuDB` には接続しない。
- 結果は画面上でコピーできる。利用者がiPhone等の実機で実行し、結果を開発スレッドへ共有する。
- GitHub Pages workflow #47515290124 は2026-12-05にsuccess。main commit `c850596234d2ba6d02ebcebd7cd056735f813b62` をデプロイ対象として完了。
- 公開URL候補は `https://tomotaday.github.io/tomotayomu/new/diagnostics/indexeddb-audit.html`。この環境からPagesのURL実取得は確認できていないため、URL実取得・iPhone実機実行は利用者側で確認待ち。

## 4. 新版の基本設計

- DB接続・トランザクション・CRUDは共通データアクセス層へ集約し、UIからIndexedDBを直接操作しない。
- DB名・version・store・必須フィールドが期待と異なる場合は、既存DBを変更せず安全停止する。
- 現行版とlocalStorageキーを不用意に共有せず、新版専用名前空間を使用する。
- 現行版のservice worker・manifest・キャッシュを新版から共有しない。
- データ削除・移行は通常操作と分離し、監査・バックアップ・明示確認・実行後照合を必須とする。

## 5. 追加済みファイルとGitHub反映

PR #64「新ともたよむの開発領域と基本設計を追加」を2026-12-05にmainへマージ。

- merge commit：`4dc86818da32d1eed5e313a226cc07a5475fef89`
- `new/index.html`：新版の入口。開発状態と関連資料への導線。
- `new/README.md`：開発領域のルール・段階。
- `new/docs/architecture.md`：アーキテクチャ方針。
- `new/docs/feature-inventory.md`：機能移植台帳の初期版。

PR #65「資料室に新ともたよむの開発記録と管理設定棚を追加」を2026-12-05にmainへマージ。

- merge commit：`0ff018d727f8efe8bffcacad8cda411f366f87b1`
- `docs/new-app-development-record.md`：新版開発記録。
- `docs/development-status.md`：資料室入口・開発状況。
- `docs/repository-structure.md`：リポジトリ構成。
- ルート `index.html`：管理設定用棚に「🧪 新ともたよむ」グループを追加。

今回のDB調査ページ追加は、別PRでmain反映する。PR作成・マージ・Pagesデプロイ・公開URL取得・iPhone実機確認はそれぞれ別の状態として記録する。

開発URL候補：`https://tomotaday.github.io/tomotayomu/new/`

## 6. 開発段階

1. 現行機能・外部連携・画面操作の棚卸しを完成させる。
2. 既存3 DBの実スキーマを読み取り専用で確認し、資料と照合する。
3. 新版のデータアクセス層と正本スキーマ検証を設計する。
4. 新版の基本画面・ナビゲーション・共通UIを実装する。
5. 機能単位で実装し、現行版とデータ・表示・操作を比較する。
6. iPhone実機で確認する。
7. 全機能・データ整合性・外部連携の検証後に公開切替を判断する。
8. 旧アプリ専用ファイルの整理は切替後に別途実施。旧DBの廃止・削除はさらに別工程とする。

## 7. 機能移植台帳

初期台帳：`new/docs/feature-inventory.md`。本棚・棚階層・しおり・更新・なろう・カクヨム・note・作者Atom・ともためも・設定・バックアップ・診断・Shortcut/Actionsを掲載。これは初期項目であり、現行全機能の棚卸し完了を意味しない。

## 8. 運用上の確認事項

- 「仕様確認済み」「実装済み」「静的検査済み」「データ比較検査済み」「iPhone実機確認済み」を区別する。
- PR作成、mainマージ、Pages workflow成功、公開URL実取得、iPhone実機確認を別々に報告する。
- 新版の開発中も現行版と既存DBを不用意に変更しない。
- 公開切替の際は、URL・相対パス・Shortcut/Workflow・manifest・service worker・キャッシュをまとめて検証する。


## 2026-12-05：既存DBの実機構造確認と全件集計ページの追加

### 初回の読み取り専用調査結果（ともた提供）

Braveで通常利用しているともたよむと同じ環境から、`new/diagnostics/indexeddb-audit.html` を実行。DB・store構造と件数を確認した。DBへの追加・更新・削除は行っていない。

| DB / store | version | 件数 | keyPath | index |
|---|---:|---:|---|---|
| `tomotaYomuWorksDB / shelves` | 2 | 13 | `shelf_id` | なし |
| `tomotaYomuWorksDB / works` | 2 | 4,066 | `id` | `authorId`、`shelfId`、`site`、`workId` |
| `tomotaYomuAtomDB / entries` | 1 | 1,117 | `entryId` | なし |
| `tomotaYomuAtomDB / meta` | 1 | 2 | `key` | なし |
| `tomotaMemoDB / items` | 1 | 20 | `id` | `parentId` |

全ストアでautoIncrementはfalse。WorksDBのworksサンプルではauthorIdのstring/number混在、bookmarkのobject/null混在、readingフィールドの残存、siteData.legacyFieldsの残存が見つかった。サンプル最大8件の確認であり、全件の残存数・分布は未確定。

ブラウザが列挙したDB一覧には旧DB・各種LabDBも含まれていたが、今回の調査ページは指定した3 DBだけを対象とし、旧DB `tomotaYomuDB` は開いていない。

### 追加の全件集計ページ

- `new/diagnostics/indexeddb-profile.html` を追加。
- 対象は既存 `tomotaYomuWorksDB` の `works` と `shelves`。
- works全件のsite別件数、トップレベルフィールド存在数・型分布、authorIdの型分布、bookmark/readingの形、siteDataフィールド分布、legacyFields残存数を集計する。
- shelves全件のフィールド構造を集計し、works.shelfIdとshelves.shelf_idの参照整合性も件数で照合する。
- レコード値（タイトル・あらすじ・作者名・URL・作品ID・棚ID・棚名・本文等）は出力しない。棚IDはメモリ内で照合するだけ。
- DB存在確認後にversion指定なしでopenし、アップグレード要求時は中止。全走査はreadonly cursorのみ。
- 診断ページのバージョンと更新日を画面・結果に含める。

### コード可読性ルール

ともたの希望により、後から読んでも役割・処理・設計理由が追えるコードを新版の標準とする。責務ごとのファイル分割、対象と動作が分かる命名、単一責務の関数、設計理由を残すコメント、DBアクセス層への集約、仕様書とコードの同時更新をルール化した。

正本資料：
- `new/docs/code-style.md`：コード作成・保守ルール
- `new/docs/architecture.md`：実機確認したDB構造とアーキテクチャ方針
- `new/README.md`：開発段階と資料案内

### 未完了・次の確認

- 全件集計ページの静的検査とGitHub Pagesデプロイ確認。
- ともたがBraveで全件集計ページを実行し、結果を共有する。
- 集計結果を確認してから、正本スキーマとデータアクセス層を設計する。
- 既存DBのversion・store・index・レコードは変更しない。


### PR #68・GitHub Pages反映状況

- PR #68「新ともたよむの既存works全件集計とコード保守ルールを追加」をmainへマージ。
- merge commit：`8feab742e30ebbe1f8ecf47d4c7fbc15cfb438af`
- GitHub Pages workflow run：#47518005530
- workflow URL：https://github.com/tomotaday/tomotayomu/actions/runs/47518005530
- 2026-12-05 12:08:35Zに `completed / success` を確認。build・upload・deployの各jobがsuccess。
- GitHub上のmainから診断ページ本文を再取得し、対象DB・readonly transaction・DB存在確認後のopen・version未指定・ページバージョンを確認。
- 公開URL候補：`https://tomotaday.github.io/tomotayomu/new/diagnostics/indexeddb-profile.html`
- この環境から公開URLの実取得は確認できていない。Pages workflow successと公開URLの実取得確認は別扱いとする。
- BraveでのiPhone実機実行・集計結果の回収は未実施。


## 2026-12-05：works全件集計結果と追加監査

利用者がBraveの実機で new/diagnostics/indexeddb-profile.html v1.0.0 を実行。tomotaYomuWorksDB v2のworks 4,066件・shelves 13件をreadonlyで全件集計した。

- site別作品数：narou 4,061、kakuyomu 3、note 2
- authorId：number 749、string 3,317
- bookmark：null 3,617、number 341、string 103、object 5
- reading：1件に残存。新版では廃止済みとして使用しない。
- siteData.legacyFields：kakuyomu 1件に残存。新版では読み書きしない。
- 文字数関連項目は不要。新版では採用しない。
- 棚参照：既存棚一致474件、空文字列3,592件。空文字列は未分類作品を表す。

利用者と確認した方針：

- authorIdは新版でstringに統一する。数字のみのIDも文字列として保持する。
- source_url / sourceUrlはsourceUrlに統一する方向で正規化する。
- authorTypeはsiteData.authorTypeを正規位置とする。両方にある1,821件は全件一致。トップレベルのみ453件は読み込み時の補完元として扱う。
- bookmarkはサイト別形式を維持する。なろうはnull / 正の整数 / "R"、カクヨム・noteはobject形式。
- readingは新版の正規スキーマに含めず、読み書きしない。既存DBの残存値は変更しない。
- 旧DB tomotaYomuDBから取得・移行するデータは0件。移行ページ・取り込み処理・旧DB互換処理を作らない。

追加監査ページをv1.1.0へ更新。shelfId空文字列/空白/参照一致・不一致、bookmark文字列/数値/object構造、site別authorId形式、sourceUrl別名の共存と値一致、authorTypeの格納位置と値一致を件数で確認する。レコード実値は出力しない。実機での再実行待ち。


### PR #69・詳細監査ページv1.1.0

- PR #69「新ともたよむの作品データ詳細監査を追加」を2026-12-05にmainへマージ。
- merge commit：e1b48c1fed371eca343f774bf12d98f94308d35f
- 変更ファイル：new/diagnostics/indexeddb-profile.html、new/docs/architecture.md、new/README.md、docs/new-app-development-record.md
- 診断ページをv1.1.0へ更新し、shelfId・bookmark・authorId・sourceUrl・authorTypeの追加分類を実装。
- 静的確認：対象DB、readonly transaction、IndexedDB書き込みAPI不使用、reading内容の非調査、追加集計項目、ページバージョンを確認。
- main上のファイルを再取得し、v1.1.0と旧DB非移行方針の反映を確認。
- GitHub Pages workflowの成功状態は別途未確認。ただし利用者が公開URLからv1.1.0をBrave実機で開き、全件集計を実行したため、公開ページの実取得と実機動作は確認済み。
- Brave実機での再実行・全件集計結果の回収済み（2026-12-05 13:26 JST）。


### v1.1.0実機全件監査結果（2026-12-05 13:26 JST）

利用者がBrave実機でv1.1.0を実行。tomotaYomuWorksDB v2のworks 4,066件・shelves 13件をreadonlyで再集計した。

- site別：narou 4,061、kakuyomu 3、note 2。
- shelfId：全4,066件に存在。既存棚一致474、空文字列3,592。空文字列は未分類。
- authorId：number 749、string 3,317。narouはnumber 749、数字のみstring 1,049、英数字string 2,263。kakuyomu 3・note 2は英数字string。
- bookmark：null 3,617、正の整数341、"R" 103、object 5。objectはkakuyomu 3件（episodeId+position+url）、note 2件（episodeId+urlが1、urlのみが1）。
- authorType：siteDataのみ1,785、トップレベルのみ453、両方あり1,821、両方なし7。両方ある1,821件は全件値一致。存在値はすべてstring。
- source_url/sourceUrl：narouはsource_urlのみ1,098、sourceUrlのみ645、両方あり2、両方なし2,316。両方ある2件は値不一致。kakuyomuはsourceUrlのみ2、noteは両方なし2。
- siteData.legacyFields：kakuyomu 1件。新版では読み書きせず、既存データも変更しない。
- reading：トップレベル1件。新版では利用せず、正規スキーマに含めない。
- siteDataのundefined：narouのgenre 1、isstop 1、keyword 1、userid 51。新版の保存前正規化でundefined項目を除外する。
- 文字数関連項目は新版の正規スキーマに採用しない。

正規化方針：
- authorIdはstring。数字のみのIDも数値化しない。
- 未分類のshelfIdは空文字列。
- authorTypeの正規位置はsiteData.authorType。トップレベルのみ453件は読み込み時の補完元とし、両方ある場合はsiteData側を優先。既存DBは書き換えない。
- bookmarkはサイト別の既存形式を維持し、共通の単一数値型に統一しない。objectのepisodeId/position/urlは任意項目として扱い、欠損項目を捏造しない。
- source_url/sourceUrlはsourceUrlへ統一する候補。ただし両方ある2件が不一致のため優先順位は未決定。意味の確認まで既存値を捨てない。
- API由来siteDataのundefined項目は新版の保存前正規化で除外する。
- 既存DBの一括更新・修復は行わない。

これにより、作品データの主要フィールド分布は確認済み。source URLの不一致2件の意味確認と、bookmarkの画面・操作仕様との照合を残課題とする。


### 共通フィールドの存在状況（4,066作品）

- 全件に存在：id、site、workId、title、authorName、authorId、url、status、registeredAt、registeredAtType、shelfId、bookmark、siteData。
- 任意項目：publishedAt 4,061件、lastPublishedAt 4,065件、episodeCount 4,065件（数値4,064・null 1）、synopsis 4,065件、authorUrl 4,060件、authorType（トップレベル）2,274件。
- updatedAtは4件のみ。新版の共通更新日時として無条件に依存しない。
- authorKana 1,449件、authorKanaFirst 1,371件、authorKanaChecked 2,579件、authorManageName 104件。作者表示・作者管理機能の仕様と照合して採用可否を決める。
- shelvesは13件すべてdisplay_order・shelf_id・shelf_nameを持つ。work_add_targetは12件のみbooleanで、1件は項目欠損。省略時の意味は別途確認する。


## 2026-12-05：データフロー設計と旧項目の再流入防止

ともたの指示により、新アプリのデータフローを図と段階別の入出力で明文化した。

- 正式資料：`new/docs/data-flow.md`
- 全体経路：機能ユースケース → サイト別取得アダプター → サイト別正規化 → 正規スキーマ検証 → 保存用リポジトリ → 既存正本DB。
- 表示経路：既存正本DB → 読み取りリポジトリ → 画面用データ整形 → 画面表示。
- 各段階について入力・処理・出力・禁止事項を定義。
- 取得データを丸ごとコピーせず、確定した許可項目だけで新しい正規レコードを組み立てる。受信オブジェクトのspread等で未知項目を引き継がない。
- `siteData` もサイト別許可項目だけを受け入れる。正規スキーマ検証に合格したデータだけを保存する。
- 異常データは、機能要求・取得元・正規化・検証・保存・表示の段階をたどって原因を特定できるようにする。診断用情報を作品DBの項目として追加しない。
- Works・Atom・MemoはDBと責務を分離し、データを混在させない。

### ここで確定した項目ルール（過去の案を更新）

- `url` は作品ページの参照先、`authorUrl` は作者ページの参照先。
- `sourceUrl` / `source_url` は新アプリの定義に存在させない。旧登録経路の別名項目を新しいデータフローへ持ち込まない。
- 新しい作品カードが完成し、`url` による参照を確認した後、既存WorksDBに残る `sourceUrl` / `source_url` を削除する。
- `updatedAt` は新アプリのスキーマ・読み書き・表示・更新判定から完全に除外する。
- `reading`、文字数関連項目、`siteData.legacyFields` も新アプリに含めない。不要と確定した項目は互換目的で温存しない。既存DB上の物理削除は対象機能完成後に行う。
- なろうの作品区分は通常API/R18 APIの取得結果で判定する。作者区分は別判定で、`authorId` を文字列化し、数字のみなら `normal`、英字を含むIDなら `r18` として `siteData.authorType` に保存する。この作者区分ルールはなろう限定。
- 過去の監査記録にある「sourceUrlへ統一」「旧authorTypeを読み込み時に補完」等の案は撤回し、現行仕様として使用しない。監査件数は履歴資料として保持する。

### 未確定のまま残すこと

なろう以外の取得経路、各サイトの取得項目、個別更新・一括更新・定期更新の詳細手順は、調査・仕様確定後にデータフロー図へ追記する。未確認の経路やAPIを推測で作らない。


## 2026-12-06：開発ポータルと、なろうAPI取得フローの設計

### 開発ポータル
- `docs/new-app-portal.html` を作成し、新ともたよむの開発状況・開発記録・NEW設計資料・調査ページへのリンクを集約。
- 資料室入口 `docs/development-status.md` からもポータルへ案内する。
- GitHub Pages workflow run #47553780674（commit `63ed91e2ef7b370dd444b888ce2e3fc20979dc2e`）は `completed / success` を確認。
- ポータルURL：`https://tomotaday.github.io/tomotayomu/docs/new-app-portal.html`。workflow成功を確認。公開URLの実取得は別途確認対象。

### なろうAPI取得フロー
- `new/docs/narou-api-flow.md` を新設し、通常API→正常応答で未返却のNコードだけR18 APIへ照会する二段階方式を定義。
- 通信失敗・タイムアウト・応答形式不正・件数不一致・Nコード照合不一致は未完了とし、R18 APIへ進めず同じAPIを再試行する。
- 正常応答で未返却だった場合と、通信・応答エラーで未完了の場合を明確に区別。
- 要求Nコード集合と返却Nコード集合を照合し、要求外コード・重複コード・形式不正を成功扱いしない。
- バッチ100件・間隔500ms・タイムアウト25秒は既存試験コードの初期値として記録。新版での確定値ではなく、実測して決める。
- API応答の全項目をそのまま正規Worksへ保存しない。保存項目allowlist・共通スキーマ・siteData許可項目は次工程で定義する。
- 2026-12-06に公式マニュアル（通常API・R18 API）を確認。GETのみ、JSONP対応、Nコードのハイフン区切り複数指定、`lim` 最大500、`of` 省略時は全項目・必要項目指定を推奨、応答先頭要素は`allcount`。通常APIとR18 APIの出力項目には差がある。
- 通常APIの公開項目には数値の`userid`がある一方、R18 APIの公開項目一覧には`userid`がない。R18作品の`authorId`取得元は未確定。
- 現行`app/register/work_add.html`の作者ID補完は手入力または作者名・作品R18区分による既存レコード候補検索であり、`authorType`も作品R18区分から設定している。作者区分と作品区分を分ける新仕様とは異なるため、新アプリへ踏襲しない。
- 旧DB `tomotaYomuDB` は引き続き接続禁止。既存正本DBを維持し、DB構造変更・本番作品データ更新は行わない。

### 次の作業
1. なろうAPIの返却項目を整理し、正規Works共通項目と `siteData` のallowlist対応表を作る。通常APIとR18 APIの項目差を分け、R18作品の `authorId` 取得元も確定する。
2. 必須項目・任意項目・欠損値・型変換・作者区分・作品区分を分けて検証ルールを定義する。
3. 項目対応表が確定した後、登録・個別更新・一括更新のフローを定義する。


### なろうAPI項目対応表の作成
- `new/docs/narou-api-field-map.md` を作成。公式APIの通常/R18項目差と、既存Works正規項目への対応候補を整理。
- 共通候補：`ncode → workId`、`title → title`、`writer → authorName`、`story → synopsis`、`general_firstup → publishedAt`、`general_lastup → lastPublishedAt`、`general_all_no → episodeCount`。
- 通常APIの `userid` は `authorId` 候補として文字列化する。R18 APIには公開項目一覧上 `userid` がないため、新規登録時のR18作者ID取得元は未確定。
- `novel_type/noveltype` と `end` の組み合わせで作品状態を作る案は、実際のJSONキーと値型を確認するまで保留。
- `length`・`time`・`updated_at`・`novelupdated_at` は正規保存候補から除外。文字数項目と更新時刻項目を新アプリへ持ち込まない。
- API項目の採用は未確定。表示・検索・更新機能が必要とする項目を照合し、通常/R18それぞれの `of` 指定を決めてから実装する。
- 公式R18 APIマニュアルの年齢制限条件を確認事項として記録。R18情報を扱う画面の年齢制限を公開要件として設計する。


## 2026-12-06：なろう作品健康診断ページの範囲を整理

ともたとの確認により、健康診断ページは機能を膨らませず、診断に必要な情報だけを参照・表示する方針を明確化した。

- 正本参照先は既存の `tomotaYomuWorksDB v2 / works`。ごみばこを除くなろう作品を対象とする。
- 診断項目は、なろう通常/R18 APIによる取得確認と作品区分、保存URL、WorksDBの `siteData.isR18`、WorksDBに保持する検索除外状態との整合性。
- API照会は通常APIを先に行い、正常応答で未返却の場合だけR18 APIへ進む。通信エラー・タイムアウト・応答不正は取得対象なしと混同せず、判定保留とする。
- 検索除外状態はWorksDBを正本とする。localStorageの別一覧を診断ページの参照元にしない。具体的な保存項目・スキーマは別途確定し、診断ページで二重管理を作らない。
- 既存作品カードの「検索除外にする」「検索除外にしない」ボタンによる明示操作を維持する。診断結果から検索除外状態を自動変更しない。必要に応じて、ともたが実際の作品ページを確認して判断する。
- 診断ページは読み取り専用。作品データの修正・登録・削除、自動修復は行わない。
- Atom/AtomDBは診断対象外。Atom API照会やAtom情報の照合は行わない。通常のAPI/Atom更新処理における除外制御も今回の診断ページの範囲外。
- 手動実行とし、結果は「正常」「要確認」「判定保留」を基本に報告する。
- 実行履歴・前回比較・常時監視・定期実行などは現時点の要件に含めない。必要性が生じた時点で検討する。

正式仕様：`new/docs/narou-health-check.md`（文書版0.2）。

設計原則：**診断目的に必要な情報だけを参照し、必要な結果だけを返す。診断ページは発見・報告に専念する。**


## 2026-12-13：標準作品カードの責務と拡張方針を決定

ともたと画面見本を確認しながら、新ともたよむの「標準作品カード」の基本方針を決定した。対象は新アプリの設計であり、現行版の画面・DB・動作は変更しない。

### 標準作品カードの位置づけ

- 作品カードは一作品単位のショーケースとする。
- カードは正本DBから提供された一作品分の情報を表示する。作品データの取得・更新・保存は担当しない。
- カード内で完結する表示状態（あらすじの開閉、詳細の開閉など）はカード側で扱う。
- DB変更や他の機能領域に影響する操作は、担当機能へ要求を引き渡す。カード自身がDBやAPIを直接操作しない。
- 本棚（INDEX）は作品カードの集合をタブ・条件ごとに分類、検索、整列して提示する機能とし、作品カードとは独立させる。
- 作品詳細・読書機能・棚管理・削除・サイト別取得更新なども、それぞれ独立した責務として扱う。

### 標準カードからの拡張

- 標準作品カードは特定サイトの機能を含まない共通の基本形とする。
- 「標準から何を引くか」ではなく、「標準に何を足すか」を設計原則とする。
- 作品属性（例：検索除外🚫、R18®️）、読書状態（例：続き・未読話数、読了）、サイト固有情報・操作は、必要に応じて標準カードへ追加する。
- 「API更新」「検索除外にする」はなろう独自の操作であり、標準カードには含めない。検索除外の属性表示と、検索除外にする操作は別のものとして扱う。
- カクヨム・note等のサイト固有情報は、共通情報に無理に混ぜず、サイト別データから補足する。
- なろう通常作品・短編の見本では、基本構造は共通し、「作品を開く」の右隣の読書状態表示など、作品の性質に応じた表示差分がある。標準形ではこの右隣の追加表示領域を空にし、必要な場合だけ追加する。

### カード内の棚移動動線

- 詳細を展開した時点で、移動先の棚選択と「移動する」「キャンセル」を表示する。
- 現行画面にある中間の「本棚を移動」ボタンは、新版の設計では設けない。
- カードは操作UIと要求の受け渡しを担当し、実際の棚変更・DB保存は棚管理／保存機能が担当する。

### 責務分離の原則

作品カードは「一作品分の情報を表示し、操作要求を適切な機能へ渡す」ことに専念する。表示上の操作状態を持つことと、業務処理・DB更新を担当することを混同しない。

この方針を標準作品カードの設計基準とし、具体的な共通表示項目・属性表示・読書状態表示・サイト別追加項目は、以後の設計で段階的に確定する。

## 2026-12-13：標準作品カードとWorksDB項目の対応表を作成

ともたとの確認により、標準作品カードの表面に表示する情報だけでなく、画面には表示しない作品管理上の基本項目も含め、既存WorksDBの項目との対応表を作成した。

- 正式資料：`new/docs/standard-work-card-fields.md`
- 表示項目、非表示の基本管理項目、任意・サイト別拡張項目、日付項目、カードの責務外を分類。
- なろうのNコードは `workId` として必須。WorksDBの主キー `id` や作者ID `authorId` と役割を分ける。
- `registeredAt` はともたよむへの登録日時、`lastPublishedAt` はサイト側の最新掲載情報として整理。
- なろう初回掲載日 `publishedAt` はAPIから取得可能な項目だが、現時点で利用目的がないため新アプリの採用対象外とした。必要になった場合に再取得を検討する。既存DBの値はこの判断を理由に変更・削除しない。
- `bookmark` と `siteData` はサイト別の構造を維持し、読書状態やサイト固有属性の詳細は別途確定する。
- 未確定の型・値・変換ルールは推測で補わず、一覧の未確定事項として残した。
- アーキテクチャ設計、開発ポータル、現行版の管理設定用棚から一覧へ移動できるよう案内を追加。

この対応表は設計資料であり、DB・既存レコード・現行版の動作は変更していない。GitHub PagesのデプロイとiPhone実機表示は別途確認する。


## 2026-12-13：標準作品カードの詳細方針を追加確定

標準作品カード対応DB項目一覧をともたと再確認し、基本設計を作り直すのではなく、残っていた詳細を整理した。正式資料は `new/docs/standard-work-card-fields.md`（文書版0.2）。

### ① 登録日時
- `registeredAt` は、ともたよむに実際に登録された日時を日付・時刻まで記録する。
- 目的は「昨日・さっき登録した作品は何か」を振り返ること。
- 登録経由ごとの区別は不要。最初の大量登録時に設けた設定状態も不要とする方向。
- `registeredAtType` は新アプリの必須項目にしない。

### ② 作品状態
- 共通状態は「短編」「連載中」「完結」の3種類。
- 現行ともたよむでは、なろう・カクヨム・noteの作品カードで表示できているため、現行のサイト別受信・変換方式を新アプリへ引き継ぐ。独自の新変換式を作らない。

### ③ 最新話更新日
- 標準項目は `lastPublishedAt`。意味は「最新話更新日」。
- 現行ともたよむで取得・表示できている方式を調査して引き継ぐ。外部情報の受信・変換方法は現行実績を基準とする。

### ④ しおり・読書操作
- 未読・読了・未読話数などの読書状態分類を新たに設ける要件はない。
- 「続きから読む」は、未読でも最終話まで読了していても同じ操作。しおりの位置と、しおりが保持するWEB作品ページURLを使って開く。
- `bookmark` のサイト別既存形式を維持する。読書状態を表す新しいDB項目は追加しない。

### ⑤ サイト別情報
- `siteData` のサイト別allowlistと追加表示項目は、これから検討する。現行の取得情報・保存データと照合して決める。

### ⑥ 標準カード表示
- 現行ともたよむの作品カードデザインと折りたたみ動作を継承する。カード全体を再設計しない。
- 棚移動の表示・操作導線のみ、ともたが別途指定した新方式を採用する。
- 標準カードで必須とした情報が欠けている場合は、任意項目のように黙って省略せず、欠損として原因を調査する。

### 次の作業
- 作品カードの詳細検討の最後の大きな項目として、なろう・カクヨム・noteの `siteData` の保存項目と表示項目を照合・整理する。

この記録は設計方針の文書化のみ。既存DB・本番データ・現行版コードは変更していない。

## 2026-12-25：作者管理とDB共通基盤の作業分担

現行版の作者親子管理を検討する中で、DB構造変更と新ともたよむの基盤設計の役割を整理した。

### 合意事項

- 作者の親子管理は独立DBを新設する規模ではなく、既存正本 `tomotaYomuWorksDB` 内の作者専用Object Storeを利用する方向を第一案とする。ストア名・単一/複数ストアの構成は未確定。
- DBの構造バージョンは、同じDB名・同じオリジン内でひとつ。現行版と新ともたよむが同じDBを共有する場合、別々のバージョンにはならない。
- 同じDBにObject Storeを追加する場合、DB名や保存領域を変更するのではなく、既存ストアを保ったまま構造バージョンを上げる。現在のWorks DBはv2であり、追加時は例としてv3となる。
- 通常接続でバージョンを省略すれば現在のDBバージョンで開ける。ただし、存在確認・意図しないDB新規作成の防止・アップグレード処理・旧接続のversionchange/blocked対応は必要。バージョン指定を省略するだけでストア追加が自動実行されるわけではない。
- 新版では、DB名・バージョン・ストア定義・アップグレード処理・接続処理を共通DB管理／データアクセス層に集約する。各画面からIndexedDBを直接操作しないという既存の新版基本方針を具体化する。
- 現行版では、新版向けの共通DB基盤を先行して大規模導入しない。作者親子管理の共通仕様・データモデルを整理し、現行版で必要な作業は影響を限定して行う。
- 作者管理の共通仕様・データモデルは資料化して新版へ引き継ぐ。新版では新版の正規スキーマとDB管理基盤に合わせて実装する。
- 現行版のDBバージョンを変更した場合、新版が別番号を自由に使えるという意味ではない。同じDBを共有する期間は、実際のDBバージョンも共有される。

### 作業上の境界

この記録時点では、DBバージョン変更・Object Store追加・本番DB書き込み・作者管理機能の実装は行っていない。作者管理のレコード設計、子作者の一意キー、親作者の解消や所属解除の詳細は引き続き設計する。

