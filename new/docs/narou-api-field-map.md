# 新ともたよむ：なろうAPI項目対応表

- 文書版：0.1
- 作成日：2026-12-06
- 状態：公式API項目と既存Works項目の対応候補。保存allowlistは未確定。
- 対象：`new/` 配下の新アプリ
- 関連資料：[なろうAPI取得フロー](narou-api-flow.md)、[データフロー設計](data-flow.md)、[アーキテクチャ設計](architecture.md)

## 1. この表の位置づけ

公式APIが返す項目を、既存Worksの正規項目へどう対応させるかを整理するための資料。

この表の「対応候補」は、そのまま保存してよいという意味ではない。採用項目・サイト別allowlist・必須/任意・型変換・欠損時の扱いを確定してから、実装仕様にする。

- 通常APIとR18 APIは項目構成が異なるため、別々にマッピングする。
- APIの項目名とWorksの保存項目名は分ける。
- APIレスポンス全体を保存せず、許可項目だけを新しい正規レコードへ移す。
- 不要項目・未知項目・未定義値は正規レコードへ通さない。

## 2. 共通項目の対応候補

| API項目 | 通常API | R18 API | Works項目候補 | 扱い |
|---|---|---|---|---|
| `ncode` | あり | あり | `workId` | 大文字のNコードへ正規化 |
| `title` | あり | あり | `title` | 文字列として検証 |
| `writer` | あり | あり | `authorName` | 文字列として検証 |
| `story` | あり | あり | `synopsis` | 文字列。空文字・欠損の扱いを確定 |
| `general_firstup` | あり | あり | `publishedAt` | 初回掲載日時 |
| `general_lastup` | あり | あり | `lastPublishedAt` | 最終掲載日時 |
| `general_all_no` | あり | あり | `episodeCount` | 全掲載エピソード数。数値化・範囲検証 |
| `userid` | あり | 公開項目一覧に記載なし | `authorId` | 通常APIのみ。文字列へ統一。R18は取得元未確定 |

## 3. 作品URL・作者URL

| 項目 | 候補ルール | 状態 |
|---|---|---|
| `url` | Nコードと取得元区分から作品ページURLを決定。通常は `https://ncode.syosetu.com/{ncode}/`、R18は `https://novel18.syosetu.com/{ncode}/` | 現行登録コードに同じ組み立て処理あり。新版で再検証する |
| `authorUrl` | 作者IDから作者ページURLを作るか、作者ページの参照先を別経路で取得 | APIの作品出力項目一覧にURL項目は見当たらず、形式を確認する |

`sourceUrl` / `source_url` は新版の項目にしない。作品ページは `url`、作者ページは `authorUrl` とする。

## 4. 作品状態の対応候補

| API項目 | 意味 | Works項目候補 | 確認事項 |
|---|---|---|---|
| `novel_type` / `noveltype` | 連載・短編の区分 | `status` の判定材料 | 公式マニュアルの説明表と `of=nt` の出力キー表記に差がある。実際のJSONキーと値型を確認する |
| `end` | 短編・完結済は0、連載中は1 | `status` の判定材料 | `novel_type` と組み合わせて「短編」「完結済」「連載中」を決める |
| API取得元 | 通常API / R18 API | 作品区分 | 作者区分とは別。API取得元で作品区分を判断する |

`status` の確定ルールは、実際のAPI応答サンプルと現行Worksの状態表記を照合してから決める。API値をそのまま `status` へ入れない。

## 5. サイト別項目の候補

### 通常APIのみ、または通常API固有の項目

| API項目 | 意味 | 保存候補 | 現時点の判断 |
|---|---|---|---|
| `biggenre` | 大ジャンル | `siteData.biggenre` | 採用可否未確定 |
| `genre` | ジャンル | `siteData.genre` | 採用可否未確定 |
| `isr15` | R15要素 | `siteData.isr15` | 採用可否未確定 |
| `userid` | 作者ユーザーID | `authorId` | 共通項目候補。文字列化 |

### R18 API固有の項目

| API項目 | 意味 | 保存候補 | 現時点の判断 |
|---|---|---|---|
| `nocgenre` | 掲載サイト（ノクターン等） | `siteData.nocgenre` | 採用可否未確定 |

### 両APIに存在する候補

| API項目 | 意味 | 保存候補 | 現時点の判断 |
|---|---|---|---|
| `keyword` | キーワード | `siteData.keyword` | 採用可否未確定 |
| `isstop` | 長期連載停止中 | `siteData.isstop` | 採用可否未確定 |
| `isbl` | BL要素 | `siteData.isbl` | 採用可否未確定 |
| `isgl` | GL要素 | `siteData.isgl` | 採用可否未確定 |
| `iszankoku` | 残酷描写要素 | `siteData.iszankoku` | 採用可否未確定 |
| `istensei` | 異世界転生要素 | `siteData.istensei` | 採用可否未確定 |
| `istenni` | 異世界転移要素 | `siteData.istenni` | 採用可否未確定 |
| `global_point` | 総合評価ポイント | `siteData.global_point` | 採用可否未確定 |
| `daily_point` | 日間ポイント | `siteData.daily_point` | 採用可否未確定 |
| `weekly_point` | 週間ポイント | `siteData.weekly_point` | 採用可否未確定 |
| `monthly_point` | 月間ポイント | `siteData.monthly_point` | 採用可否未確定 |
| `quarter_point` | 四半期ポイント | `siteData.quarter_point` | 採用可否未確定 |
| `yearly_point` | 年間ポイント | `siteData.yearly_point` | 採用可否未確定 |
| `fav_novel_cnt` | ブックマーク数 | `siteData.fav_novel_cnt` | 採用可否未確定 |
| `impression_cnt` | 感想数 | `siteData.impression_cnt` | 採用可否未確定 |
| `review_cnt` | レビュー数 | `siteData.review_cnt` | 採用可否未確定 |
| `all_point` | 評価ポイント | `siteData.all_point` | 採用可否未確定 |
| `all_hyoka_cnt` | 評価者数 | `siteData.all_hyoka_cnt` | 採用可否未確定 |
| `sasie_cnt` | 挿絵数 | `siteData.sasie_cnt` | 採用可否未確定 |
| `kaiwaritu` | 会話率 | `siteData.kaiwaritu` | 採用可否未確定 |

## 6. 新版で採用しない項目

| API項目 | 理由 |
|---|---|
| `length` | 文字数関連項目は新版で不要と確定 |
| `time` | 文字数から算出される読了時間。現時点で新版の正規項目にしない |
| `updated_at` | APIデータ管理用の更新時刻であり、作品の掲載・更新日時ではない |
| `novelupdated_at` | API側の作品データ更新時刻。新版では既存合意の `updatedAt` を採用せず、更新判定にも使わない |
| `gensaku` | R18 APIで常に空文字と説明されている |
| 未知の項目 | 正規化allowlistに含めない |

## 7. 作者区分・作品区分の分離

- 作品区分は、通常APIまたはR18 APIのどちらから取得できたかで判定する。
- 作者区分は、なろうに限り `authorId` を文字列化して形式から判定する。数字のみなら `normal`、英字を含むIDなら `r18`。
- `siteData.authorType` が作者区分の正規保存位置。
- APIの取得元を作者区分の代用にしない。
- R18 APIの公開項目一覧には `userid` がない。R18作者IDの取得元が決まるまで、作者区分を推測で補完しない。
- カクヨム・noteへこのなろう固有の判定を適用しない。

## 8. API要求項目（of）の確定方法

`of` に指定する項目は、正規スキーマallowlist確定後に決める。

1. 共通Works項目に必要なAPI項目を選ぶ。
2. 通常API専用・R18 API専用項目を分ける。
3. 表示・更新・検索などの機能が使う `siteData` 項目を確認する。
4. 取得不要と決まったAPI項目を除外する。
5. 通常API・R18 APIそれぞれの `of` 文字列を作り、実際のJSON応答でキー名・型・欠損値を確認する。

全項目取得は既存のAPIフル版試験で確認済みだが、新版の通常取得では必要項目だけを要求する。

## 9. 次に確定すること

- R18作品の `authorId` を新規登録時にどこから取得するか。
- `authorUrl` をどの情報から組み立てるか。
- `novel_type` / `noveltype` の実応答キーと値型。
- `status` を決める `novel_type` と `end` の組み合わせ。
- `siteData` に残す項目と、それを必要とする画面・機能。
- API項目ごとの必須・任意・欠損値・型変換・値域検証。
