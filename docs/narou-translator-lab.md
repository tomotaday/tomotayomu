# なろうトランスファー／Translator Lab 設計記録

最終更新日：2026-11-19  
対象リポジトリ：tomotaday/tomotayomu  
対象ブランチ：main  
位置づけ：本番導入を前提に、なろう通常作品の取得データを共通 `works` 形式へ変換する仕組みを設計・検証する開発資料。

> この資料は設計・検証の記録であり、本番登録ページや本番DBを変更する指示ではない。未確認の仕様を確定事項として扱わず、実装可能性・取得可能性・運用負荷を確認してから採用する。

## 1. 開発の目的

既存のなろう登録経路を調査・参考にしながら、なろう通常作品の取得データを、ともたよむの共通 `works` 項目へ適切に変換する「通訳レジスター」を整備する。

単に現在の登録処理を移植するのではなく、共通項目・サイト固有項目・取得できない項目を区別し、将来の保守と他サイトへの展開を考慮した理想形を追究する。

## 2. 基本方針（合意済み）

1. **入口はショートカットURL。** ショートカットから登録ページへ対象情報を渡す。
2. **通訳ページは通過点。** 取得・変換・登録に必要な処理を行うが、作品データを永続保存しない。
3. **出口は `works` のみ。** 変換後の作品レコードを作品DBの `works` へ登録する。通訳ページや別の中間保存先を作品情報の正本・参照先にしない。
4. **変換ルールはサイト別に明確化する。** なろう固有の取得形式・値を確認し、共通項目へ変換する。無理な共通化はしない。
5. **実験は本番から隔離する。** 実験用ページ `narou_transfer_lab.html` と独立したLabDBを使い、本番DB・本番localStorage・現行Shortcutの実データ経路を変更しない。
6. **現行本番ページは保護する。** 既存 `register.html` は現行登録経路として残し、調査・参照対象とする。実験中は変更しない。
7. **実現可能性を先に確かめる。** API取得可否、データの有無、変換方法、実行環境、処理負荷を確認し、実行できない要件を積み上げない。
8. **本番導入時に名称を整理する。** `_lab` は開発・実験中の識別子。本番導入時は外す想定だが、最終ファイル名・配置・Shortcut URLの切替は完成後に判断する。

## 3. 現行 `register.html` のコード確認結果

2026-11-15にGitHub mainの `register.html` を読み取り専用で確認した。

### 現在の処理

- URLクエリの `ncode` または `code` を受け取り、Nコードを正規化する。
- なろう通常APIを先に呼び、取得できない場合はR18 APIも確認する。
- JSONPでAPIデータを取得し、`fetchedWork` というJavaScript変数に保持する。
- 取得情報を画面に表示する。
- 新DBの `shelves` を読み、`work_add_target` がtrueの棚を登録先として選ぶ。該当棚がなければ空の `shelfId` として扱う。
- 新DBの `works` で同一IDを確認し、既存作品があれば上書きせず登録を拒否する。
- 新規の場合、作品レコードを組み立て、`works.add(record)` で `works` に登録する。
- 登録結果をクエリに付けて `index.html` へ戻す。

### 現在の保存・参照について

- 作品情報の中間データをsessionStorage/localStorageへ永続保存する処理は、確認した `register.html` 内には見当たらない。
- `fetchedWork` はページ内のJavaScript変数として扱われ、作品レコードの登録先は `works`。
- ただし、現行ページは登録先選択のため `shelves` を読み、重複確認のため既存 `works` を読む。したがって「出口はworksのみ」は作品データの保存先を指し、登録処理に必要な読み取りまで禁止する意味ではない。
- 現在のレコードでは、タイトル・作者名・作者ID等の一部を共通項目に設定する一方、取得したAPIデータ全体を `siteData.legacyFields` に保持している。
- 現在のコードが共通項目へ設定していない候補（例：`episodeCount`、`publishedAt`、`updatedAt`、`status`、`synopsis`、`url`）は、今後の変換設計で取得元・値の意味・欠損状況を確認する。ここでは変換仕様をまだ確定しない。

## 4. 実験環境

| 項目 | 方針 |
|---|---|
| 実験ページ | `narou_translator_lab.html` |
| 実験DB | 本番と独立したLabDB |
| 初期検証データ | なろう10作品のサンプルJSON |
| 本番 `register.html` | 読み取り・参考のみ。実験中は変更しない |
| 本番 `tomotaYomuWorksDB` | 接続・書き込みをしない |
| 本番localStorage / sessionStorage | 使用・変更しない |
| 本番Shortcut / GitHub Actions | 変更しない |
| 本番カード表示 | 変更しない |

実験ページの具体的なDB名・ストア構造・サンプル投入方法は、実装前に独立性を確認して決める。

## 5. 検証に使う既存サンプル

- なろう10作品：連載中・完結・短編、しおりあり／なし、R18、未分類、削除棚等の異なる状態を含む。
- カクヨム3作品・note2作品のサンプルも別ファイルとして存在する。今回のなろう通訳Labの初期対象には混ぜず、将来サイト別通訳を設計する際の比較資料として扱う。

サンプルJSONの内容を実際のAPI取得結果と同一視しない。APIの現在の応答、取得できる項目、欠損の理由は別途検証する。

## 6. 開発手順

1. なろうAPIの取得項目・値・欠損状況を確認する。
2. API取得項目と共通 `works` 項目の対応表を作る。
3. 共通項目にしないなろう固有情報の保持方針を決める。
4. 変換後レコードの形を定義する。
5. 独立LabDBへ登録する実験ページを構築する。
6. サンプルデータと実際の取得データで、変換結果・欠損・重複・異常値を検証する。
7. 本番導入の可否を判断し、現行登録経路との差分・切替手順を別途整理する。

各段階で「取得できた」「コードで確認した」「実機で確認した」を区別して記録する。

## 7. 未確定・未着手

- 共通 `works` の最終採用フィールドと必須／任意の区分
- なろうAPI各項目から共通項目への具体的な変換ルール
- 公開日時・最終更新日時の意味と欠損時の扱い
- 作品状態・話数・作品URL・作者情報の正規化ルール
- `siteData` に残すなろう固有情報の範囲
- LabDBの具体的なDB名・ストア構造
- 実験ページのUI・エラー処理・登録結果表示
- 本番導入時のファイル名、配置、Shortcut URL切替手順

これらは調査・検証後に決める。現段階で本番コード・本番データを変更しない。

## 8. 関連資料

- 開発状況入口：`development-status.md`
- DB構造：`database-structure.md`
- 保存先・画面利用関係：`data-store-usage-inventory.md`
- なろう登録・更新・復旧ガイド：`guides/narou_register_guide.html`


## 9. 実験環境の初期実装（2026-11-15）

### 作成したファイル

- `experiment/narou-transfer/narou_transfer_lab.html`
- `experiment/narou-transfer/README.md`

### LabDB

- DB名：`tomotaYomuNarouTranslatorLabDB`
- version：1
- Object Store：`sourceWorks`
- keyPath：`id`
- 保存対象：選択したサンプルJSON内の作品レコードを、変換せず原形のまま保存する。

### ページの機能

- 利用者がファイル選択したJSONを読み込む。
- `format` / `formatVersion` / 作品数10件 / なろうサイト / 必須ID・タイトル / ID重複を検証する。
- 検証成功後、10件を1トランザクションでLabDBへ保存する。
- 保存件数・作品一覧・各レコードのJSONを画面で確認する。
- 同一IDの再取込は追加重複を作らず、対象レコードを更新する。

### 安全境界（コード確認）

- 接続するIndexedDB名は `tomotaYomuNarouTranslatorLabDB` のみ。
- 本番DB・旧DB・Atom DB・Memo DBへの接続コードなし。
- localStorage / sessionStorageへのアクセスコードなし。
- 外部API・Shortcut・GitHub Actionsへの通信コードなし。
- 本番 `register.html` への変更なし。
- 本番DBへの書き込み・変換後の本番登録機能なし。

### 現在の確認状態

- GitHub mainへのファイル作成：完了。
- コード上の隔離構造：実装済み。
- iPhone Brave/SafariでのGitHub Pages実機確認：未実施。
- サンプルJSONの実取込・10件照合：未実施。
- 変換処理：未着手。

実機確認前に「実験環境の動作確認済み」と扱わない。次はiPhoneでページを開き、サンプルJSONを選択してLabDBへ取り込み、10件の一覧と詳細を照合する。


## 10. トランスファーLabの現行実装・日付項目（2026-11-15）

### 現在の実験ページとDB

- 実験ページ：`experiment/narou-transfer/narou_transfer_lab.html`
- LabDB：`tomotaYomuNarouTranslatorLabDB` version 4
- 使用ストア：`cleanWorks`、`labShelves`
- 旧 `sourceWorks` ストアはDB version 4への更新時に削除済み。
- 本番DB `tomotaYomuWorksDB` には接続しない。実験対象はLabDBのみ。

### 共通worksの日付項目（仕様確定）

| 項目 | 意味 | 扱い |
|---|---|---|
| `publishedAt` | 初回登録日 | 値を取得できない場合も空文字で項目を保持 |
| `lastPublishedAt` | 最終更新日 | 値を取得できない場合も空文字で項目を保持 |

- 旧 `updatedAt` は最終更新日の旧項目名として扱い、値があれば `lastPublishedAt` へ移行して削除する。
- `publishedAt` と `lastPublishedAt` は、API取得可否とは独立して共通worksの項目枠として維持する。
- APIから値を取得できるか、値の意味がサイトごとに一致するかは別途検証事項。項目枠の存在を取得成功と混同しない。

### 作品カード

- Labのなろう作品カードに「初回登録」「最終更新」の2欄を追加。
- 初回登録は `publishedAt`、最終更新は `lastPublishedAt` を参照。
- 値がない場合は `—` を表示する。
- 項目診断にも両方のworks項目を追加。

### コード確認記録

- 2026-11-15、Lab HTMLを更新。commit：`6a199cfcfb5fca89dcaadf69c738d41b9d8fa54e`
- 更新後のGitHubファイルを再取得し、次を確認した。
  - 新規取込時に `publishedAt` と `lastPublishedAt` の項目枠を確保する。
  - 既存レコードの `publishedAt` と `lastPublishedAt` を保持する。
  - 旧 `updatedAt` を `lastPublishedAt` へ移行する。
  - 既存LabDBレコードにも2項目を補完する移行処理がある。
  - カード表示と項目診断が2項目を参照する。
- **コード確認済み。iPhone実機での更新・カード表示・10作品診断は未確認。**
- 実機確認が終わるまでは完成・実機確認済みと扱わない。

### 安全境界

今回変更したのは `experiment/narou-transfer/narou_transfer_lab.html` のみ。なろう本番登録ページ、INDEX、本番DB、Shortcut、GitHub Actionsは変更していない。


## 11. 2026-11-17：Transfer／Translatorの共通works変換方針

### 11-1. 全体のデータ経路（仕様方針）

```text
WEBサイト
  ↓ URLを共有
iOSショートカット（URLを受け取る）
  ↓ 対象URLを渡す
サイト別Translator（取得・項目名統一・形式変換・整理）
  ↓ 共通works形式のレコード
works（作品情報の正本）
  ↓ 読み取り・参照
作品カード
```

- **Transfer**：各サイトの作品データを、ともたよむ共通形式へ受け渡す一連の仕組み。
- **Translator**：サイト固有のAPI・データ項目を読み取り、意味が同じ情報は共通works項目へ変換・整理するサイト別処理。
- **Register**：変換済みデータを本棚へ登録する最終処理。今回の実験室には持ち込まず、Translator／Transferの実験対象から分離する。実際の本番接続・登録経路は別途検証する。
- **works**：作品情報の正本。サイト別の違いをTranslatorで吸収し、作品カードは共通works項目を参照する。
- なろう用のTranslatorに続き、将来はカクヨム・note等もサイト別Translatorを用意し、共通worksへ渡す構想。

### 11-2. なろうTranslatorページに必ず記載する説明

ページを開いたときに、少なくとも次の目的が分かるようにする。

> このページは、小説家になろうの全年齢API・R18 APIから取得した作品データを調査し、項目名やデータ形式の違いを吸収して、ともたよむ共通works形式へ変換・整理するためのページである。

ページ内または隣接する資料に、次を記載する。

- 対象：なろう全年齢API・R18 API
- 入力：ショートカットから渡される元URL、およびURLから特定した作品のAPIデータ
- 処理：API項目の照合、共通項目へのマッピング、値の正規化、独自情報の保護
- 出力：共通works形式の作品レコード
- 保存先：works
- 対象外：本番登録・本番DBへの書き込み（Lab段階では行わない）
- 変換対応表、除外項目と理由、未確定項目、更新履歴

### 11-3a. API項目監査の実測記録（2026-11-17）

ユーザー提供の保存済みAPI生データを比較した結果。

| 比較 | 全年齢API | R18 API |
|---|---:|---:|
| 調査レコード数 | 8作品 | 2作品 |
| 1レコードあたりの項目数 | 38項目 | 35項目 |
| 共通項目 | 34項目 | 34項目 |
| API固有項目 | `userid`・`biggenre`・`genre`・`isr15` | `nocgenre` |

- 全体の項目名の和集合は39項目。
- `keyword` は全年齢8/8件、R18 2/2件で存在を確認。
- `biggenre`・`genre` は全年齢APIで確認。R18 APIには存在しない。
- `nocgenre` はR18 APIで確認。全年齢APIには存在しない。
- `length`・`time`・`novelupdated_at`・`updated_at` は両APIに存在。
- この監査は提示された10レコードの実測であり、API仕様上の全作品・全状況で必ず存在することまでは保証しない。

#### 作者IDの確認事項

- 全年齢APIの `userid` は作者IDとして扱える。
- 今回確認したR18 API生データには `userid` も `XID` も存在しなかった。
- R18作品のcleanWorksにある `authorId`（例：`X7455BI`）は、作者登録Shortcutで手動登録した値であり、R18 APIから取得した値ではない。
- R18の作者IDはAPIから推測・生成しない。既存の手動登録値を保護する。

#### 話数差の記録

- R18作品N0175GWでは、cleanWorks取込時の話数210と、その後に取得したAPIの話数211に差があった。
- これは取込後に作品が更新されたためであり、項目変換の不具合とは判断しない。

### 11-3. 共通works項目の対応（2026-11-17時点）

| works項目 | 全年齢API | R18 API | 変換・保持方針 |
|---|---|---|---|
| `id` | 取得しない | 取得しない | ともたよむ専用の一意キー。Translator側でサイト識別子と作品IDを使って扱う。既存作品の更新時は変更しない |
| `site` | API項目ではない | API項目ではない | Translatorがサイト識別子を設定 |
| `workId` | `ncode` | `ncode` | サイト側の作品ID |
| `url` | Shortcutから受け取る元URL | Shortcutから受け取る元URL | URLを生成・加工せず、最初に受け取ったURL全体を保存 |
| `title` | `title` | `title` | API由来。APIの値で更新 |
| `synopsis` | `story` | `story` | API由来。APIの値で更新 |
| `authorName` | `writer` | `writer` | API由来。APIの値で更新 |
| `authorId` | `userid` | APIに項目なし | 全年齢はAPI値。R18は作者登録等で手動登録した値を維持。取得できないIDを推測しない |
| `publishedAt` | `general_firstup` | `general_firstup` | 初回掲載日 |
| `lastPublishedAt` | `general_lastup` | `general_lastup` | 最新話更新日 |
| `characterCount` | `length` | `length` | **取り込まない**。文字数のみで、現時点で利用目的がない |
| `episodeCount` | `general_all_no` | `general_all_no` | 全話数。API由来情報として更新 |
| `keywords` | `keyword` | `keyword` | 両APIの空白区切り文字列を分割し、文字列配列として共通worksへ取り込む（仕様確定） |
| `status` | `novel_type`＋`end` | `novel_type`＋`end` | 両API共通の判定条件で「短編」「完結」「連載中」に変換 |
| `genres` | `biggenre`・`genre`・属性フラグ・`isr15` | `nocgenre`・属性フラグ | ジャンルと属性を単一配列へ格納。元API項目名と元の値を保持し、今は表示用の変換を行わない |
| `authorKana` / `authorKanaFirst` / `authorKanaChecked` | APIの今回のサンプルでは確認できず | APIの今回のサンプルでは確認できず | 現在の値を消さない。別経路から流れ込んだ値は受け取る。Transferで取得機能を追加せず、ゆったり見守る |



#### キーワードの変換（2026-11-17 仕様確定）

- 全年齢API・R18 APIの `keyword` を共通worksの `keywords` に取り込む。
- APIの `keyword` は空白区切りの文字列であるため、空白で分割して文字列配列に変換する。
- 例：`"異世界転生 白い結婚 美貌の公爵家"` → `["異世界転生", "白い結婚", "美貌の公爵家"]`
- API側の項目名 `keyword` と、共通works側の項目名 `keywords` を区別する。
- `keyword` が空文字・null・空白のみの場合は、キーワード内容なしとして扱う（空の文字列をキーワード要素として登録しない）。
- 既存作品の更新時に `keyword` が空文字・null・空白のみの場合は、既存の `keywords` を上書きせず、そのまま保持する。
- 区切り文字が空白以外で現れた場合の扱いは、実データで確認して別途定義する。

#### statusの判定

| `novel_type` | `end` | 共通worksの `status` |
|---:|---:|---|
| 2（短編） | 0 | `短編` |
| 1（連載形式） | 0 | `完結` |
| 1（連載形式） | 1 | `連載中` |

全年齢API・R18 APIで同じ条件を使用する。想定外の値・組み合わせは誤判定せず、調査対象として扱う。

#### genresの共通構造（配列形式の方針確定）

共通worksには、ジャンルと属性をまとめる単一の `genres` 配列を設ける。目的は、将来必要になったときに元情報を取り出しやすくしておくこと。現段階では表示名への変換や画面表示を行わない。

- 全年齢APIの `biggenre`・`genre`、R18 APIの `nocgenre` を同じ `genres` 配列に格納する。
- BL・GL・残酷描写・異世界転生・異世界転移等の属性フラグ、および `isr15` も同じ配列に格納する。
- 各要素は元API項目名（`source`）と元の値（`value`）を組にして保持する。値を独自に `true` / `false` へ変換せず、APIから受け取った値・型を保つ。
- 表示名への変換、ジャンル辞書、属性の表示処理は今回の対象外。取り出しやすく、元情報を失わない保存を優先する。

### 11-4. API項目の採否

#### 取り込まないことを確認済み

| API項目 | 扱い | 理由 |
|---|---|---|
| ポイント・評価・ブックマーク数・感想数・レビュー数等 | 取り込まない | ともたが不要と判断 |

#### APIに存在することを確認済みの項目と採否

| API項目 | 確認内容 | 採否・扱い |
|---|---|---|
| `keyword` | 全年齢・R18の両APIに存在 | **仕様確定：共通worksの `keywords` に文字列配列として取り込む** |
| `biggenre`・`genre` | 全年齢APIに存在 | **方針確定：共通worksの単一 `genres` 配列に、元項目を識別できる形で格納する** |
| `nocgenre` | R18 APIに存在 | **方針確定：共通worksの単一 `genres` 配列に、元項目を識別できる形で格納する** |
| `length` | 両APIに存在 | **方針確定：共通worksに取り込まない（単なる文字数であり、現時点で利用目的がないため）** |
| `time` | 両APIに存在 | **方針確定：共通worksに取り込まない（利用目的がないため）** |
| `novelupdated_at` | 両APIに存在 | **方針確定：取り込まない。共通worksの日付は `publishedAt` と `lastPublishedAt` の2項目に限定する** |
| `updated_at` | 両APIに存在 | **方針確定：取り込まない。共通worksの日付は `publishedAt` と `lastPublishedAt` の2項目に限定する** |
| `isstop` | 両APIに存在 | **取り込まない**（更新停止情報は不要） |
| `gensaku` | 両APIに存在 | **取り込まない**（原作情報は不要） |
| `kaiwaritu` | 両APIに存在 | **取り込まない**（会話率は不要） |
| `sasie_cnt` | 両APIに存在 | **取り込まない**（挿絵数は不要） |

※「APIにある」「worksへ取り込む」「取り込まない」は別々の判断として記録する。採否が決まるまでは、除外確定リストに入れない。

### 11-5. API情報とともたよむ独自情報の更新権限

- サイト由来の作品情報（作品名・あらすじ・作者名・話数・ジャンル・掲載日等）は、APIを正として更新する。
- ともたよむ独自情報（内部 `id`、本棚 `shelfId`、しおり `bookmark`、検索除外等）はAPIで上書きしない。
- R18の手動登録作者IDや、作者かな等の手動・別経路情報も、APIに項目がないことを理由に消さない。
- R18 APIから作者ID（`userid`・`XID`）を取得できない作品は、`authorName` を保存し、`authorId` は未設定のまま作品データを取り込めるようにする。作品登録を作者IDの取得待ちにしない。
- `authorId` は初回登録時に通常APIの `userid` を設定する。R18作品は作者登録機能で後から手動登録・紐付けする。いったん値が設定された `authorId` は、通常のAPI更新で変更・削除しない。作者名だけから作者IDを推測・生成しない。
- `authorKana`・`authorKanaFirst`・`authorKanaChecked` は、既存レコードに記録があればそのまま維持する。Translatorへこれらのデータが渡された場合は取り込む。新たな自動取得機能は追加しない。
- APIに項目自体がない場合は既存値を維持する。
- API項目が空文字・null・空白のみの場合は、その項目を上書きしない。既存値があれば維持し、既存値もなければ未設定のままとする。意図的な削除はAPIの空値とは別の操作として扱う。
- `id` はともたよむ専用。APIから取り込まず、既存作品の更新時にも変更しない。
- 作者名と作者IDは別々に扱う。R18 APIに作者IDがない場合、作者名からIDを推測・生成しない。

### 11-6. API取り込み設計の仕上げチェック

| 項目 | 確定内容・残作業 |
|---|---|
| `keyword` → `keywords` | 空白区切りを文字列配列へ変換。空文字・null・空白のみは内容なしとし、既存作品では既存値を維持 |
| `biggenre`・`genre`・`nocgenre` | 単一の `genres` 配列へ格納し、元項目名と元の値を保持 |
| 属性フラグ・`isr15` | `genres` 配列へ元項目名と元の値を保持。0/1をBooleanへ変換しない |
| `length`・`time` | 取り込まない |
| `novelupdated_at`・`updated_at` | 取り込まない。日付は `publishedAt`・`lastPublishedAt` の2項目 |
| `isstop`・`gensaku`・`kaiwaritu`・`sasie_cnt` | 取り込まない |
| `authorId` | 初回取得時に通常APIの `userid` を使用。R18はAPIに項目がないため未設定で取り込み可。いったん登録した作者IDは通常のAPI更新で変更・削除しない |
| `authorKana` 一式 | 既存記録を維持。Translatorへ投入データが渡された場合は取り込む。自動取得機能は追加しない |
| URL | Shortcutから受け取った元URL全体をそのまま保存。生成・加工しない |
| API項目の欠落・空文字・null | 上書きしない。既存値を維持し、既存値もなければ未設定のまま |
| `publishedAt`・`lastPublishedAt` | 対応元は確定済み。Labで実データを使った取得・値の確認は実装・検証段階で行う |
| API項目監査の範囲 | 2026-11-17にユーザー提供の全年齢8作品・R18 2作品を比較。これは10件の実測であり、API全作品での存在保証ではない |
| 実際のworks書き込み・本番登録 | 今回のAPI設計仕上げ対象外。Lab検証後に別途判断 |

API項目の採否・変換方針の設計はここで一区切りとする。実データを使ったコード変換・Lab検証は次工程で行う。

### 11-7. Lab段階の安全境界

- 本番DB・本番localStorage・現行Shortcut・GitHub Actions・本番登録ページは変更しない。
- LabDBで項目対応・変換結果・既存独自情報の維持を検証する。
- 変換ルールと項目対応表はこの資料を正本として更新する。
- なろうTranslatorページ自体にも「何のデータを、何に変換するページか」を常設表示する。ページ説明・変換対応表・除外項目・更新履歴を残し、実装と資料が食い違わないようにする。
- カクヨム・note等の他サイトのデータを、なろうAPIの検証データに混ぜない。
- 警告棚構想は判定センターとの共同開発候補として別管理し、今回のTranslator項目対応表・Lab実験には混ぜない。


## 12. 2026-11-18：API生データ監査とTranslator変換プレビュー実装

### 12-1. 現在の実験ページ・DB構成

- 実験ページ：`experiment/narou-transfer/narou_transfer_lab.html`
- LabDB：`tomotaYomuNarouTranslatorLabDB` version 6
- Object Store：
  - `sourceWorks`：初期サンプル原本用ストア。現行Translatorプレビューの入力には使用しない
  - `cleanWorks`：既存作品との照合に使う整理版データ
  - `labShelves`：Lab内の棚情報
  - `apiRawResponses`：通常API・R18 APIの生JSON、API種別、取得日時
- 旧資料にあるversion 1・version 4の構成説明は当時の履歴。現行構成はversion 6とする。

### 12-2. API生データの実測

- ユーザー提供のAPI生データは通常API8作品・R18 API2作品、合計10作品。
- 生JSONは `apiRawResponses` に保存し、項目監査と一括コピー機能で内容を確認できる。
- API生データの取得日時 `fetchedAt` と、API内の `updated_at` は別物として扱う。後者を共通worksの日付へ取り込まない。
- 属性フラグの現行採用リスト（`isr15`、`isbl`、`isgl`、`iszankoku`、`istensei`、`istenni`）は、この10件の標本で確認できた項目に限る。API全体の網羅リストと断定しない。

### 12-3. Translator変換プレビュー

Lab画面に「8. Translator変換プレビュー（読み取り専用）」を追加した。

- `apiRawResponses` と `cleanWorks` をreadonlyトランザクションで取得する。
- Nコードで既存cleanWorksを照合する。
- 純粋変換関数 `translateNarouToCommonWork(raw, existingWork, originalUrl?)` でメモリ上に共通works形式を生成する。
- 作品ごとの変換結果・照合状況・診断メッセージを表示する。
- 全作品の変換結果をJSONとして一括コピーできる。
- 変換プレビュー処理からLabDBへの書き込みは行わない。変換結果をcleanWorksへ保存する処理も未実装。

### 12-4. 現行プレビューの変換内容

| 共通works | API | 実装内容 |
|---|---|---|
| `workId` | `ncode` | 大文字化 |
| `title` | `title` | API値を反映 |
| `synopsis` | `story` | API値を反映 |
| `authorName` | `writer` | API値を反映 |
| `authorId` | 全年齢 `userid` | 既存値があれば保持。既存値がない場合だけ有効なuseridを採用。R18で未取得なら未設定 |
| `publishedAt` | `general_firstup` | 初回掲載日 |
| `lastPublishedAt` | `general_lastup` | 最新話更新日 |
| `episodeCount` | `general_all_no` | 全話数 |
| `status` | `novel_type`・`end` | 確定済み3パターンを短編／完結／連載中へ変換 |
| `keywords` | `keyword` | 空白分割して文字列配列化 |
| `genres` | ジャンル・標本で確認した属性フラグ | `source` と元の `value`・型を保持 |

### 12-5. 既存情報の保護・欠損時の扱い

- 既存作品の内部 `id`、元URL、`shelfId`、`bookmark`、`searchExcluded`、`authorKana`、`authorKanaFirst`、`authorKanaChecked` 等は既存値を保持する。
- `authorId` は一度値が設定されていれば、通常APIの `userid` が異なる場合でも既存値を保持する。既存値がない初回相当の変換でのみ通常APIの `userid` を採用する。
- R18 APIに作者IDがない場合は作者名から推測せず、既存作者IDがあれば維持し、なければ未設定とする。
- API項目が欠落・null・空文字・空白のみの場合は既存値を上書きしない。既存値もなければ未設定のままとする。
- APIに元URLは含まれない。既存URLがあればそのまま維持し、なければShortcutから渡された元URLがある場合だけ利用する。現在のLabにはShortcutからのURL受け渡しがないため、URLを生成せず診断に表示する。
- 新規作品の内部 `id` はともたよむ側の採番項目であり、プレビューでは生成しない。
- `genres` の既存配列に今回の対象外のsourceがある場合は保持する。標本で確認できなかったAPI属性候補は自動追加せず診断する。

### 12-6. コード確認と残作業

- Lab HTML更新：Translator変換プレビュー追加。commit `3b70887291fb17e2683873993b33a0f2fbff05b7`。
- 追加確認で、既存 `authorId` が通常APIの `userid` によって上書きされないよう修正。commit `3660d4099311b178bab5894932abb2871c1e39cb`。
- GitHubから更新後HTMLを再取得し、JavaScript構文を確認。
- 変換関数の単体確認で、既存内部ID・URL・棚・しおり・検索除外・作者ID・作者かな情報の保持、status変換、keywords分割、genresの値型保持を確認。
- 変換プレビュー関数内にDB書き込み処理がないことをコードで確認。
- **iPhone実機でのTranslatorプレビュー実行・10作品の出力確認は未実施。**
- 次はiPhone実機でプレビューを実行し、通常API8件・R18 API2件の出力を実際に確認する。特に既存作者ID、URL、空値時の保持、genres、status、話数を照合する。
- Shortcutから元URLを渡す接続方法は未実装。URL受け渡しは別工程とし、RegisterはLabに含めない。
- 本番DB・本番登録ページ・INDEX・Shortcut・GitHub Actionsへの変更なし。

### 12-7. 資料の位置づけ

- 本設計記録：変換方針・項目対応・検証結果の正本。
- `experiment/narou-transfer/README.md`：Labの現行構成・操作・安全境界・実機確認手順。
- `experiment/narou-transfer/narou_transfer_lab.html`：現行Lab実装。
- READMEと実装の現状が異なる場合は、現行コードを確認したうえで本設計記録とREADMEを同期する。


## 13. 2026-11-18：Translator変換関数の事前点検

- `translateNarouToCommonWork` のコードを設計表と照合した。
- 当時は `publishedAt`・`lastPublishedAt` の空欄時に項目枠を空文字で維持する実装だった。この扱いは2026-11-19の第14節で必須日付エラーへ変更し、旧仕様として扱う。
- 短編判定を `novel_type === 2 && end === 0` に限定し、設計表と一致させた。
- 修正commit：`906ed7c6a5304037388fe5d1b7d626fb87b993ab`
- README記録commit：`2a8985f220f8a7892e6438ec2cb8bdc3429f8570`
- この修正は変換関数のみ。LabDBへの保存処理・本番DB・Shortcut・GitHub Actionsは変更していない。
- **iPhone実機での10作品変換結果は未確認。** 次工程は実機プレビューで、日付項目・status・作者ID・既存管理情報・URL未生成を照合する。


## 14. 2026-11-19：必須日付のエラー判定とJST書式統一

### 日付項目の意味
- `publishedAt`：初期登録日（API `general_firstup`）
- `lastPublishedAt`：最新話登録日（API `general_lastup`）

### 共通worksの保存形式
- 日付は `YYYY/MM/DD HH:mm`（例：`2026/10/10 19:00`）。作品カードと同じく分まで表示し、秒は保存形式に含めず、表示もしない。
- 年・月・日はゼロ埋めする。この形式なら文字列の昇順・降順ソートが暦日順と一致する。
- 時刻を持つ元データは、日付を確定する前に日本時間（JST、UTC+9）を適用する。
- タイムゾーン表記のないなろうAPI日時（例：`2026-11-19 00:00:00`）はJSTの壁時計時刻として扱う。単純にUTCとみなして+9時間しない。
- `Z` または `+09:00` 等のUTCオフセットが明示された日時（Atom等）は、その瞬間をJSTへ変換してから `YYYY/MM/DD HH:mm` にする。

### エラー判定
- `general_firstup` または `general_lastup` が欠落・null・空文字・空白のみの場合は変換エラー。
- 日付形式が想定外、または実在しない日付・時刻の場合も変換エラー。
- エラー値を空文字に置き換えて正常扱いにしない。
- 既存作品に有効な日付があれば、異常値で上書きせず既存値を保持する。ただし今回の取得値に対するエラー診断は必ず残す。
- プレビューでは日付エラー件数を表示し、該当作品カードにエラー内容を明示する。変換プレビューは引き続き読み取り専用で、LabDB・本番DBへ書き込まない。

### 実装
- `normalizeNarouDate` を追加し、API日時を検証して `YYYY/MM/DD HH:mm` に正規化する。
- `translateNarouToCommonWork` は `diagnostics` と別に `errors` を返す。
- 日付エラーはプレビューの作品別エラー欄と全体件数に反映する。
- 実装commit：`611bc9f7b22750d3ae643f5a06bc8f381ffd0730`（日付変換・エラー判定）
- 設計表更新commit：`013628ce463e2951b7f76d530775e55d640c2e12`
- 正規表現修正commit：`24cd9b69ec0c7bd72bf741834884dec651d2c7f8`
- README・本設計記録を同期。iPhone実機での10作品確認は未実施。


## 15. 2026-11-19：API＋Atom統合取得と正規URLへの段階移行

### 15-1. 前提の再確認

- 共通 `works` の理想形は完成済み。
- 共通 `works` と既存の本番作品カードとの連携も実装済み。
- Transfer Labは本番環境から独立した実験環境として稼働している。
- 現在の中心課題は、設計の再検討や本番カードの再接続ではなく、Transfer／Translatorを使って入力データを共通 `works` 形式へ変換し、Labで保存・表示まで検証すること。
- Transferの入口は、各投稿サイトのTranslator（なろう・カクヨム・note等）と、ともたよむ独自データTranslatorの2系統。いずれも最終的に共通 `works` へ統合する。RegisterはTranslator Labに持ち込まない。

### 15-2. なろうの取得経路：API＋Atom

- なろうTranslatorはAPIだけで完結させず、**APIとAtomを組み合わせる**。
- なろうAPIから作品メタデータ（タイトル・作者・あらすじ・話数・日時・状態・ジャンル等）を取得する。
- APIレスポンスに含まれない作品URLはAtomから取得して補完する。
- APIデータとAtomデータをTranslator内でNコード等の作品識別情報により対応づけ、共通 `works` に統合する。
- Atomは取得先への負荷に配慮し、**1回あたり最大100件**とする。100件を超える対象は複数回に分けて処理する。
- Atomから取得したURLは返却値そのものを使う。NコードからURLを生成・推測しない。
- 以前の検証でAtomを20・50・100件単位で確認し、運用上は100件単位とする方針になった。100件を超える一括要求は行わない。

### 15-3. 正規URLへの移行背景

- 現在のともたよむが保持する `url` の一部、特にR18作品で、全年齢作品と同じURL組み立て方式によるものと見られる例がある。
- そのURLでもNコードを使うことで自動接続がスムーズに行われる事例が確認されたが、接続できることと、そのURLが投稿サイトの正規URLであることは別である。
- Nコードの内部仕様や全年齢・R18をまたぐ一意性の仕組みは推測の域を出ないため、確定仕様として断言しない。
- 正規URLはNコードから組み立てず、Atomから取得したURLを採用する。

### 15-4. URL項目の二段階移行方針

移行中は既存URLを保持し、Atom由来の正規URLを新設項目へ保存する。

| 項目 | 移行中の役割 | データの出所 |
|---|---|---|
| `url` | 旧URL。検証完了まで保持 | 現在のともたよむが保持している値 |
| `newUrl` | 新URL。作品カードの新しい接続先候補 | Atomが返した正規URL |

- `newUrl` はAtomから返されたURLをそのまま保存する。URLを自作・加工しない。
- `url` は移行中の保全用として残す。Atom取得失敗や新URLの検証未完了を理由に旧値を消さない。
- 全件取得・検査・実機確認が済むまでは、旧 `url` を削除しない。
- 最終的に作品カードの接続先は `newUrl` とする。旧 `url` の削除は、正規URLで問題なく接続できることを確認し、バックアップを確保した後の別工程とする。
- 最終的なURL項目名は `newUrl` とし、旧 `url` の削除後も `newUrl` を維持する。

### 15-5. 段階的な検証手順

1. LabDBに既存データを保持したまま、新しい `newUrl` 項目を扱えるようにする。
2. 対象作品のNコード・作者ID等を使ってAtomを100件以下の単位で取得する。
3. Atomの返却データとAPI生データを作品単位で対応づける。
4. Atomから取得した正規URLを `newUrl` に格納する。既存 `url` は変更しない。
5. 取得件数、未取得、重複、URL形式、通常作品・R18作品の区別を検査する。
6. Lab作品カードの接続先を `newUrl` に切り替える。
7. iPhoneで通常作品・R18作品を実際に開き、正規のサイト・作品へ接続することを確認する。
8. 問題がなければ旧 `url` のバックアップを確保し、旧項目の削除を別工程として実施する。

Atom取得失敗時の再取得方法、未取得作品が残る場合のカード表示・切替条件はLabで確認して決める。失敗時に旧URLを破棄することはしない。

### 15-6. 次の実装：LabDB works保存と作品カード表示

- 現在のTranslatorは変換プレビューが中心であり、変換結果を保存するLabDBの独立した `works` ストアと、保存データを読み出すLab作品カード表示は未完成。
- 次は既存の通常API8作品・R18 API2作品の計10作品を使い、API取得→Atom URL補完→Translatorで共通形式へ変換→LabDB `works` へ保存→保存データを読み出してLab作品カードに表示、の一連の経路を通す。
- 保存時は既存の内部ID・しおり（`bookmark`）・棚情報（`shelfId`）・作者情報などの独自情報を保持し、APIやAtomの空値で消さない。
- 変換エラーがある作品は保存しない。
- APIで不足するURLをAtomで補完し、Atom由来の正規URLを `newUrl` に保存する。既存 `url` は移行完了まで旧URLとして保持し、失敗・不一致時にも消さない。
- 最初の10作品の保存・表示実験はLabDB内で完結させる。本番DB `tomotaYomuWorksDB`、本番本棚、Register、INDEX、Shortcut、GitHub Actionsには接続・変更しない。

### 15-7. 10作品の日付表示確認

- `publishedAt` は初期登録日、`lastPublishedAt` は最新話登録日。
- 保存・表示形式は `YYYY/MM/DD HH:mm`。秒は含めない。タイムゾーンなしのなろうAPI日時はJSTとして扱い、Z／UTCオフセット付き日時はJSTへ変換する。
- 必須日付の欠落・空値・不正値は変換エラーとする。
- 10作品の実データをiPhoneで確認し、日時表示は現時点で違和感なし。日付表示の実機確認は完了したが、Translator全項目・Atom URL補完・LabDB保存・作品カード表示の総合確認はこれから。

### 15-8. 安全境界

- この段階のコード変更・データ保存・カード表示はLab専用に限定する。
- 本番DB・本番作品カード・本番本棚・Registerには接続しない。
- 本番localStorage／sessionStorage、既存Shortcut、GitHub Actions、INDEXを変更しない。
- 本番移行はLabでの全件検証、バックアップ、復元可能性の確認を終えた後の別工程とする。


## 16. 2026-11-19：LabDB version 7・独立worksストア追加

### 16-1. DBスキーマの追加

- `tomotaYomuNarouTranslatorLabDB` をversion 6からversion 7へ更新。
- 既存の `sourceWorks`、`cleanWorks`、`labShelves`、`apiRawResponses` は削除・初期化しない。
- 新しい `works` ストア（keyPath: `id`）を追加。共通works形式へ変換したデータのLab専用保存先とする。
- 本番DB `tomotaYomuWorksDB` には接続しない。

### 16-2. 保存・カード表示UI

- Lab画面に「9. Translator結果の保存・共通worksカード表示」を追加。
- 保存条件は、通常API8作品・R18 API2作品の計10作品、変換エラーなし、既存内部 `id` あり、Atom由来の有効な `newUrl` あり。
- 保存処理は `works` が空の場合だけ `add` で新規登録する。既存レコードがある場合は上書きせず中止する。
- カード表示は `works` ストアから読み出したレコードを使い、作品リンクは `newUrl` のみを参照する。`newUrl` 未設定の場合はリンクを無効として表示する。
- `url` は移行中の旧URLとして保持し、`bookmark`・`shelfId`・作者情報等は変更しない。
- 変換プレビューは引き続き読み取り専用。保存は第9節の明示操作に分離する。

### 16-3. 実装・未確認事項

- 対象ファイル：`experiment/narou-transfer/narou_transfer_lab.html`
- 実装commit：`1aed4d06f2c69c69a04d0aa23d241c06f4b74739`
- GitHub上のコードで、DB version 7、新規 `works` ストア追加、既存ストア削除処理がないこと、保存時の全件検査・重複上書き防止、カードリンクが `newUrl` のみを使うことを確認。
- **iPhone実機でのDB version 7更新・既存データ保持・新規ストア作成確認は未実施。**
- Atom取得前のため、`works` ストアへの作品保存はまだ実行していない。保存ボタンは10作品すべての有効な `newUrl` が揃うまで無効。
- 次工程はAtomの実際の取得方法と100件単位の扱いを確定し、10作品の `newUrl` を用意すること。

### 16-4. 既存Atomスナップショットの制約

- リポジトリの `data/atom/author-feeds.json` は `scripts/atom/publish_author_atom_feeds.py` により生成される作者別Atomフィードのスナップショット。
- スクリプトはエントリーを直近7日分に絞って保存するため、全作品の正規URLを網羅するデータではない。
- 2026-11-19に今回の10作品を既存スナップショットとNコード照合した結果、一致したのは2作品。スナップショットにない作品を「Atomに存在しない」と判定してはならない。
- 対象作者のAtom取得元、通常／R18フィードの選択、取得上限100件、Nコード照合、返却URLの取り扱いをLabで確認する。


## 17. 2026-11-19：Atom URLを正本とする方針・取得失敗のエラー化（仕様確定）

### 17-1. URLの正しさを決める主体

- URLの正しさを決めるのは小説家になろう側であり、ともたよむ側ではない。
- Atomから返されたURLを、なろうが提供する正本URLとして採用する。
- 既存 `url` とAtom由来URLを比較して、ともたよむがどちらの正誤を判定する処理は設けない。
- ともたよむ側で確認するのは、Atom取得処理が正常に完了したか、対象Nコードに対応するエントリーを一意に取得できたか、返却URLをそのまま受信・保存できたか、という処理上の成否である。

### 17-2. Atom取得失敗時の扱い

次のいずれもフォールバックせず、エラーとして記録する。

- Atomフィードの取得・通信に失敗した
- 対象Nコードに一致するエントリーが見つからない
- 同じNコードに一致するエントリーが複数ある
- 対象作品のURLをAtomから取得できない
- 返却値の保存・照合に失敗した

**取得できなかった場合に旧 `url` を使って処理を続行しない。** 旧URLは移行中のバックアップとして保持するが、代替URLとして利用しない。エラーを未取得・警告だけで済ませず、当該作品の移行処理は失敗として扱う。

### 17-3. 移行成功の条件

- 対象となる全作品について、AtomからURLを取得できること。
- Nコードとの対応が一意であること。
- Atomの返却URLそのものを `newUrl` に保存できること。
- 取得失敗・不一致・重複・保存失敗が1件も残っていないこと。
- 取得エラーが残る場合は原因を調査・解決し、全件成功するまでURL移行完了としない。

### 17-4. 旧URLの保全とカード切替

- 既存 `url` は移行中のバックアップとして保持する。
- Atom由来URLを `newUrl` に保存し、Lab作品カードは `newUrl` のみを接続先として使用する。
- 旧 `url` を取得失敗時の代替リンクとして表示・利用しない。
- 全件の取得・保存とLabでの確認後、カード参照先を `newUrl` に切り替える。
- 旧 `url` の削除は、バックアップを確保したうえで別工程として実施する。

### 17-5. 旧記述との関係

第15節等にある「Atom取得失敗時に旧URLを保持して利用する」「未取得作品が残る場合のカード切替条件を検討する」という記述は、当時の検討履歴である。2026-11-19の本節で仕様を確定し、**取得失敗はエラー、旧URLへのフォールバックなし**に改める。旧記述は履歴として残し、現行仕様の根拠にはしない。

## 18. 2026-11-22：全件トランスファー専用Translatorのworks正規化

### 18-1. ページの役割

- `app/transfer/narou_translator.html` は、なろう全作品の再取得データを共通worksへ移すための一括トランスファー専用ページとする。
- 新規作品登録用ページ・Shortcut・現行Registerとは役割を分ける。
- 入力元は `tomotaYomuNarouReacquire_` で始まる再取得DB。API生データは再取得DBに保存済みの `api[selectedSource].raw` を使い、ここでAPIを再取得しない。
- Atom URLは再取得DBの作品レコード最上位 `row.url` を使用する。
- 再取得DBはreadonlyで開く。出力はJSONファイルのみ。本番works DB・localStorage・Shortcut・GitHub Actionsへの書き込みや変更は行わない。

### 18-2. worksへの確定マッピング

- `url`：Atomから返された正規URLを最終値として設定する。既存スナップショットの旧 `url` は引き継がず、`newUrl` は作らない。Atom URLの取得失敗、Nコードとの不一致、API区分とホストの不一致はエラーとする。旧URLへのフォールバックは禁止。
- `publishedAt`：API `general_firstup`（初回登録日）。
- `lastPublishedAt`：API `general_lastup`（最新話登録日）。
- 日付は `YYYY/MM/DD HH:mm`（JST、秒なし）。正しいAPI項目が欠落・不正ならエラーとし、別の日付項目から補完しない。
- `keywords`：API `keyword` を空白区切りで配列化する。空値は既存値を保持し、空文字要素を作らない。
- `genres`：全年齢APIの `biggenre`・`genre`・属性フラグ・`isr15`、R18 APIの `nocgenre`・属性フラグを、`{source, value}` の配列で保持する。元の値と型を変更しない。既存の対象外sourceも保持する。出力時にgenres配列がない作品はエラー。
- `authorId`：既存の有効値を維持。未設定の場合だけ通常APIの有効な `userid` を採用する。作者名から推測しない。R18 APIに作者IDがなくても作品の変換を止めない。
- `id`・`shelfId`・`bookmark`・`searchExcluded`・作者かな情報等のともたよむ独自情報は、既存スナップショットから引き継ぐ。
- `bookmark`：唯一の読書位置・状態。未設定・欠落は `null` に正規化。許可値は `null`・`"R"`・正の整数。0・負数・その他の値はエラー。数値がepisodeCountを超える場合もエラー。

### 18-3. 出力から除く旧項目

以下は最終worksに残さない。

- `updatedAt`、`createdAt`、`reading`、`characterCount`、`newUrl`
- `siteData.legacyFields`

日付は `publishedAt` と `lastPublishedAt` の2項目だけとする。`reading` を参照してbookmarkを補正しない。bookmarkが正本である。

### 18-4. 全件検査と出力形式

- 再取得DB全体・meta件数・対象件数を照合する。
- 対象は通常API 1,453件、R18 API 2,204件、合計3,657件。
- Nコード重複、API生データとのNコード不一致、元スナップショットとのNコード不一致、Atom URL欠落・形式不正・ホスト不一致、内部id不一致、必須日付エラー、bookmark不正、genres欠落を検査する。
- エラーが1件でもあれば全件JSONを出力しない。
- 出力形式を `tomotayomu-narou-works-transfer-v2`（formatVersion 2）、ファイル名を `narou-works-transfer-3657-v2.json` とする。

### 18-5. 実装・確認状態

- 対象ファイル：`app/transfer/narou_translator.html`
- 実装commit：`2131668f1c2096934ae6b663b8775861bdd85719`（works正規化・v2出力）、`f2276cf50b02c2ee2e93b066a8b81c25ed64ed7f`（Atom URL・ジャンル・bookmark検査）
- GitHubから更新後ファイルを再取得し、Atom URLを `url` に設定すること、旧URLを引き継がないこと、旧項目削除、`siteData.legacyFields` 削除、bookmark欠落のnull化、genres検査、Atom URLホスト検査、v2出力を静的に確認した。
- 既存のユーザー提供JSON（3,657件）の事前監査では、bookmarkの許可値違反0件、genres配列欠落0件、keywords欠落5件（APIキーワード空値に相当）を確認した。既存JSONには旧項目が残るが、今回の修正後Translatorが再出力時に除去する対象であり、元JSONは変更していない。
- 修正後Translatorによる3,657件のv2形式JSONが提出され、複数回のファイル監査を実施。最新提出ファイルの構造監査結果は第18-8項に記録する。再取得DBとの全項目突合・元API/Atomデータとの内容照合・本番works移行は未完了。
- 本番works DBへの登録・移行は未実施。今後、v2 JSONを実機で出力・検査し、バックアップと復元方針を確認する別工程とする。

### 18-6. bookmarkの短編・連載別制約（2026-11-22追加）

- `bookmark: "R"` は `status === "短編"` の場合だけ許可する。
- 正の整数bookmarkは短編では許可せず、連載中・完結作品の話数位置として扱う。
- 数値bookmarkが `episodeCount` を超える場合はエラーとする。
- 既存v1 JSONの実測では、`"R"` 70件は全件 `status: "短編"`・`episodeCount: 1`。数値bookmark 340件は全件「完結」または「連載中」で、短編の数値bookmark・短編以外のRは0件だった。
- 上記をTranslatorの全件検査へ追加。実装commit：`fe9ac6d6e4be5e9be7ab7cb728e0471cbde212d3`。
- これは変換時の検査追加のみ。元JSON・再取得DB・本番DBは変更していない。


### 18-7. keywords欠落作品の空配列正規化（2026-11-21追加）

- v2 JSONの実データ監査で、API側にキーワード設定がなく、既存works側にもキーワード配列がない作品が5件見つかった。
- ユーザーが先頭作品を投稿サイト上で確認し、keyword設定なしであることを確認した。
- キーワードが存在しないことはデータ欠損・変換失敗ではなく、正当な「キーワードなし」と扱う。
- 共通worksでは全作品に `keywords` 配列を必ず持たせる。
  - キーワードあり：API `keyword` を空白区切りで分割した文字列配列。
  - キーワードなし：`keywords: []`。
  - APIキーワードが空値で、既存worksに有効な配列がある場合は既存配列を保持する。
  - 既存値がnullまたは未設定の場合は空配列にする。
  - 既存値が配列以外の不正な型の場合は変換エラーとし、黙って上書きしない。
- Translator実装を更新。commit：`6c282bb1f7cc26303688b5b448c8b56a74d1b17c`。
- この変更は変換ルールのみ。本番DB・再取得DB・元v1 JSON・Shortcut・GitHub Actionsは変更していない。
- 変更後のTranslatorで再変換し、3,657件すべての `keywords` が配列であることを次の実機確認・JSON監査で検証する。


### 18-8. v2 JSONの再提出・構造監査（2026-11-21〜22）

#### 対象ファイル

- 初回提出：`narou-works-transfer-3657-v2.json`
- 再提出：`narou-works-transfer-3657-v2(1).json`
- 後続確認：`narou-works-transfer-3657-v2(2).json`
- これらは提出されたJSONファイルの監査対象名であり、元の再取得DBや本番worksを書き換えたものではない。元ファイルは保持する。

#### 最新提出ファイルの監査結果

- 作品レコード数：3,657件。
- `keywords`：全作品で配列として存在。空配列は5件。これはキーワード設定のない作品を表す正当な値であり、不正・欠損として扱わない。
- `genres`：全作品で配列として存在。
- Nコード重複：検出なし。
- 日付項目：形式上の異常を検出せず。
- URLと通常／R18の区分：ホスト・区分の不整合を検出せず。
- bookmark：許可値・短編／連載の制約に反する異常を検出せず。
- 除去対象の旧項目：出力JSONに残存する異常を検出せず。

#### keywordsに関する確認経緯

- 先頭作品をユーザーが小説家になろう上で確認し、キーワード設定がないことを実地確認した。
- したがって、`keywords: []` は「取得失敗」ではなく「キーワードなし」を表す。
- 5件すべてについて、キーワードがない理由を投稿サイト上で個別確認したという意味ではない。ファイル監査では5件が空配列であることを確認し、先頭作品について投稿サイト上の設定なしを確認した。

#### 監査の範囲と次に確認すること

- 上記はJSONの件数・構造・形式・内部整合性を中心とする監査結果。
- 今回の目的は、古い元データと新しい出力JSONを完全一致させることではない。APIで最新情報を再取得し、Atomから正規URLを取得したうえで、新しい共通works形式へ更新・変換することが目的である。したがって、タイトル・あらすじ・話数・更新日時・URLなどが旧スナップショットと異なること自体は不一致・不具合ではない。
- 次工程では、元データとの同一性ではなく、**各出力項目が定められた情報源から取得され、仕様どおりに変換されているか**を確認する。
  - API由来項目：再取得時のAPI生データを基準に、取得値・変換結果・欠損時の扱いを確認する。
  - URL：Atom返却URLを正本とし、Nコードとの対応、取得成功、出力への格納を確認する。URLの正しさそのものを旧URLとの一致で判定しない。
  - ともたよむ独自情報：内部ID・shelfId・bookmark・searchExcluded・作者かな等、引き継ぐと定めた値が保持されているか確認する。
  - 正規化・除外項目：日付、keywords、genres、status等が変換仕様どおりで、除去対象の旧項目が出力されていないか確認する。
- 作品カード表示・LabDBへの取り込み・本番worksへの移行は未実施。
- 本番DB、既存IndexedDB、localStorage、Shortcut、GitHub Actionsへの書き込み・変更は行っていない。

#### 次の作業

1. 最新提出JSONを基準ファイルとして固定し、旧版と混同しない。
2. API生データ・Atom返却結果・既存スナップショットを、それぞれの役割に応じた参照元として整理する。
3. API由来項目の再取得値と変換結果、Atom URLの取得・Nコード対応・格納結果、引き継ぐ独自情報の保持を作品単位で確認する。旧スナップショットとの値の違いは、最新化による正当な差分か、変換・保全の誤りかを区別する。
4. 差異・取得失敗・欠損があれば作品Nコードと項目名、参照元、出力値、判定を記録する。
5. 確認完了後、別途バックアップ・復元方針を確認してからLabDB／本番移行の手順を決める。

### 18-9. Atom URLのNコード一致検査を追加（2026-11-22）

- 18-8の検証方針をコードへ反映するため、TranslatorのAtom URL検査を強化。
- 従来はHTTPS・通常/R18別ホストの一致を検査していたが、URLパスに含まれるNコードと処理対象作品のNコードが一致するかを明示的に検査していなかった。
- `app/transfer/narou_translator.html` に、URL pathnameの末尾スラッシュを除去して大文字化し、`/${ncode}` と完全一致するかを確認する処理を追加。不一致の場合は作品NコードとURLパスをエラーに記録し、その作品を変換対象から除外する。
- 更新commit：`80869368bffad8509757440f995fdb45e0d48d78`。
- GitHub mainから再取得し、追加したコードを確認済み。これはコード確認であり、iPhone実機で3,657件を再実行した確認ではない。
- 次はiPhone実機でTranslatorを再読み込みし、再取得DBをreadonlyで読み込んで全3,657件を再変換する。エラー0件を確認し、新しいJSONを出力して構造監査を再実施する。
- 本番DB・IndexedDB・localStorage・Shortcut・GitHub Actionsには変更なし。


## 19. 2026-12-02：ジャンル・キーワードを共通worksへ持たせない方針（最新決定）

本節は、過去の第11節および第18-2・18-7・18-8節に記録された `genres` / `keywords` の採用方針を、2026-12-02時点で改めた最新決定である。過去の記録は当時の履歴として残すが、今後の実装・移行判断には本節を優先する。

- ともたは、ジャンル・キーワードをこれまで活用したことがなく、作品選びではあらすじを見ていると確認した。
- そのため、`genres` と `keywords` は新worksの標準項目として移行・保存しない。
- 旧 `genre` / `genre_text` / `keyword` も復元・変換・移行しない。
- `synopsis`（あらすじ）は維持する。
- 将来ジャンル・キーワードが必要になった場合は、その時点で取得元・保存先・表示／検索用途を設計し、新たな受け入れ口を整える。

この決定は本番DBの既存値をこの時点で削除したことを意味しない。Translatorの出力・既存作品更新・登録処理から不要項目を除くコード変更、および既存works内の値の削除は、参照箇所の調査・バックアップ・別途の実施確認を経て行う。

**今後の標準works仕様では、過去のgenres/keywords採用記録より本節を優先する。**


### 19-1. 不要項目を再生成しないコード変更（2026-12-02）

第19節の決定を、なろう作品の登録・更新・取込経路へ反映した。

対象：
- `index.html`：作品カードのAPI更新で `keywords` / `genres` を再生成しない。既存値も削除する。siteData内の旧ジャンル・キーワード項目、`genreText`、`disclosure` も更新時に除去。
- `register.html`：APIからの通常登録時にジャンル・キーワード・各属性フラグを作品データへ保存しない。
- `app/register/work_add.html`：検索除外作品の手動登録でジャンル・キーワードを解析・保存しない。保存レコードに含めない。
- `app/register/search_excluded_edit.html`：ジャンル編集UIを削除。変更登録時に既存 `genres` / `keywords` を引き継がず、siteData内の旧項目も除去。
- `app/transfer/narou_import.html`：一括取込マッピングから `keywords` / `genres` を除外し、既存値・siteData内の旧項目も出力作品へ残さない。
- `app/transfer/narou_translator.html`：再取得DBからの変換時にジャンル・キーワードを生成・検査せず、既存値も出力から除去。

#### 確認範囲

- 上記6ファイルのscript構文検査：すべて成功。
- 各ファイルの作品保存マッピングに、`keywords:` / `genres:` / `.keywords =` / `.genres =` の生成処理が残っていないことを確認。
- これはGitHub上の静的コード確認。iPhone実機での新規登録・変更登録・API更新・Translator出力・一括取込の動作確認は未実施。
- 本番IndexedDB・localStorage・Shortcut・GitHub Actionsへの書き込みなし。既存本番作品データの削除も未実施。


### 19-2. 未使用API補助項目の保存停止（2026-12-02）

詳細監査の候補照合と現行コード参照を確認し、次のsiteData項目を現行画面・更新処理で参照していないことを確認したため、なろうの登録・更新・Transferで新たに保存しない方針を反映した。

- `isstop`
- `novelupdated_at`
- `api_fetched_at`
- `userid_source`（作者IDは共通項目 `authorId` を使用）

対象は `index.html`、`register.html`、`app/register/work_add.html`、`app/register/search_excluded_edit.html`、`app/transfer/narou_import.html`、`app/transfer/narou_translator.html`。既存レコードを元にする処理では、これらの旧siteData項目も引き継がず除去する。

一方、`siteData.isR18`、`siteData.noveltype`、`siteData.end` は現行INDEXのR18区分・短編判定・作品状態表示で参照されるため、今回削除しない。`siteData.sourceUrl` は変更登録画面のURL補完候補として残す。これらの必要性は別途見直す。

6ファイルのJavaScript構文検査は成功。これは静的確認であり、iPhone実機確認は未実施。本番DBへの既存値の削除・書き換えは行っていない。
