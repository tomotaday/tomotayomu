# なろうお気に入り収集（iOSショートカット）記録

- 記録日：2026-12-11
- 対象：小説家になろう「お気に入り」一覧
- 目的：お気に入り作品一覧をページ単位のJSONファイルとして収集し、後日「ともたよむ」へ取り込むための受け渡しデータを作成する。
- 状態：Safari共有シートからの収集と、iCloud DriveへのJSON保存を実機で確認済み。取り込み機能は未実装。

## 1. 収集対象

収集対象は小説家になろうのお気に入り一覧。カテゴリー番号による制限は設けない。カテゴリー2「移行中」とカテゴリー4「連載中未読」は、今回の作業で最初に例として収集・検証したカテゴリーであり、対象を限定するものではない。ページ単位で収集する。1ページあたり50作品のページを複数確認したが、最終ページの件数や全ページの収集完了はまだ確認していない。

## 2. iPhoneでの収集経路

1. Safariで、なろうのお気に入り一覧ページを開く。
2. 対象カテゴリー・ページを表示する。
3. Safariの共有シートからショートカット「なろう収集」を実行する。
4. ショートカット内の「WebページでJavaScriptを実行」でページ内の作品リンクを抽出する。
5. JavaScriptの戻り値からJSON文字列とファイル名を取り出す。
6. 「名前を設定」でJSON文字列にファイル名を付ける。
7. 「ファイルを保存」でiCloud Driveの「ともたよむ収集」フォルダーへ保存する。

### ブラウザーについて

- Braveからの実行では、JavaScriptアクションにSafariのWebページ入力が正しく渡らず、URLだけが渡る問題があった。
- Safariの共有シートからSafari Web Pageを渡す方法では動作した。
- そのため、現時点の運用はSafariからショートカットを起動する。

## 3. ショートカットの構成

ショートカット名：**なろう収集**

JavaScriptアクションの結果は、次のキーを持つ辞書。

- `json`：JSON文字列
- `filename`：保存ファイル名
- `count`：抽出件数
- `category`：カテゴリー番号
- `page`：ページ番号

後続アクション：

1. 辞書から `json` を取得
2. 変数 `jsonText` に設定
3. 辞書から `filename` を取得
4. 変数 `filename` に設定
5. 「名前を設定」で `jsonText` の名前を変数 `filename` に設定
6. 「ファイルを保存」でiCloud Driveの「ともたよむ収集」へ保存

「名前を設定」アクションでは、ファイル名に `.json` を含める。実機確認では「ファイル拡張子を含めない」をオンにした状態で、JSONファイルとして保存できた。

「ファイルを保存」の「ファイルが存在する場合は上書き」はオフ。既存ファイルと同名になった場合に上書きしない設定になっている。

## 4. JavaScript全文

以下を「WebページでJavaScriptを実行」に設定する。

```javascript
// ========================================
// ともたよむ：なろうお気に入り収集
// ========================================

// ページ情報
var pageUrl = new URL(location.href);
var category = pageUrl.searchParams.get("nowcategory");
var page = Number(pageUrl.searchParams.get("p") || "1");

// 作品情報を収集
var result = [];

var links = document.querySelectorAll("a[href]");

links.forEach(function (item) {
  try {
    var url = new URL(item.href);

    // なろう通常版・R18版のみ対象
    if (
      url.hostname !== "ncode.syosetu.com" &&
      url.hostname !== "novel18.syosetu.com"
    ) {
      return;
    }

    // Nコードを取得
    var match = url.pathname.match(/^\/(n[0-9a-z]+)\/?$/i);

    if (!match) {
      return;
    }

    var ncode = match[1].toUpperCase();
    var title = item.textContent.trim();

    if (!title) {
      return;
    }

    result.push({
      ncode: ncode,
      url: "https://" + url.hostname + "/" + ncode.toLowerCase() + "/",
      title: title
    });

  } catch (e) {
    // 不正なURLはスキップ
  }
});

// Nコードで重複除去
var unique = [
  ...new Map(
    result.map(function (item) {
      return [item.ncode, item];
    })
  ).values()
];

// 収集日時
var now = new Date();

// ファイル名を生成（カテゴリー＋ページ番号）
var filename =
  "narou_c" + category +
  "_p" + String(page).padStart(3, "0") +
  ".json";

// JSONデータを作成
var output = {
  version: 1,
  site: "narou",
  category: category,
  page: page,
  pageUrl: location.href,
  collectedAt: now.toISOString(),
  count: unique.length,
  works: unique
};

// ショートカットへ結果を返す
completion({
  json: JSON.stringify(output, null, 2),
  filename: filename,
  count: unique.length,
  category: category,
  page: page
});
```

## 5. ファイル命名規則

ファイル名はカテゴリー番号とページ番号で構成する。日時はファイル名に含めず、JSON本文の `collectedAt` に記録する。

形式：

```text
narou_c{category}_p{page padded to 3 digits}.json
```

例：

- `narou_c2_p001.json`
- `narou_c2_p002.json`
- `narou_c4_p001.json`
- `narou_c4_p002.json`

短いファイル名にした理由は、iPhone上で長いファイル名が見切れやすいため。

## 6. JSONデータ構造

各ファイルは次の構造を持つ。

- `version`：形式バージョン（現在は1）
- `site`：サイト識別子（`narou`）
- `category`：お気に入りカテゴリー番号（文字列）
- `page`：ページ番号
- `pageUrl`：収集元ページURL
- `collectedAt`：収集日時（ISO 8601 UTC）
- `count`：収集作品数
- `works`：作品配列
  - `ncode`：Nコード（大文字）
  - `url`：作品URL
  - `title`：ページ上で取得した作品タイトル

## 7. 実機検証結果（2026-12-11）

Safari共有シートから実行し、JSONファイルの保存と内容を確認した。

| カテゴリー | ページ | 収集件数 | 結果 |
|---:|---:|---:|---|
| 2 | 1 | 50 | JSONとして保存・内容確認済み |
| 2 | 2 | 50 | JSONとして保存・内容確認済み |
| 4 | 1 | 50 | JSONとして保存・内容確認済み |
| 4 | 2 | 50 | JSONとして保存・内容確認済み |

上記4ファイルで計200作品分を確認した。その後、短縮後の命名規則による再テストとして `narou_c2_p001.json` も確認した。

短縮後ファイルの確認値：

- ファイル名：`narou_c2_p001.json`
- `category`：`"2"`
- `page`：`1`
- `count`：`50`
- `collectedAt`：`2026-12-11T13:23:54.298Z`
- `works`：50件

この再テストファイルも有効なJSONとして保存されていることを確認した。

**注意：** これは各カテゴリーの先頭2ページを確認した記録であり、対象カテゴリーの全ページを収集し終えたという意味ではない。

## 8. 次の作業

1. カテゴリー2「移行中」の残りページを収集する。
2. カテゴリー4「連載中未読」の残りページを収集する。
3. 収集ファイルのページ抜け・重複・件数を確認する。
4. JSONファイルを読み込む「ともたよむ」側の取り込みページを `new/` の独立開発領域に作成する。
5. 取り込みは既存作品を変更しない追加専用とする。既存Nコードおよび検索除外Nコードは取り込み対象から除外する。
6. 本番DBへの書き込みは、取り込み画面の実機確認とユーザーの明示的な承認があるまで行わない。

## 9. 収集ファイルの扱い

iCloud Driveの「ともたよむ収集」フォルダーに保存するJSONは、取り込みのための一時受け渡しファイルとして扱う。取り込みと結果確認が完了した後は、不要になったファイルを削除してよい。

## 10. ショートカット復元用・画面設定記録

この節は、ショートカット「なろう収集」を誤って削除した場合に、同じ構成を手作業で再作成できるようにするための設定控え。2026-12-11に共有されたiPhone画面のスクリーンショットをもとに記録した。

### ショートカットの基本設定

- 名前：`なろう収集`
- 受け取り設定：**共有シートから「アプリ、その他18個」を受け取る**
- 入力がない場合：**続ける**
- 起動方法：Safariで対象ページを開き、共有シートから実行する。

### アクションの順番

1. **WebページでJavaScriptを実行**
   - 入力：「ショートカットの入力」
   - 対象：Safariの共有シートから渡されたWebページ
   - コード：本資料「4. JavaScript全文」を設定する。
2. **辞書の値を取得**
   - 対象：「JavaScriptの結果」
   - キー：`json`
3. **変数を設定**
   - 変数名：`jsonText`
   - 値：直前の「辞書の値」
4. **辞書の値を取得**
   - 対象：「JavaScriptの結果」
   - キー：`filename`
5. **変数を設定**
   - 変数名：`filename`
   - 値：直前の「辞書の値」
6. **名前を設定**
   - 対象：変数 `jsonText`
   - 名前：変数 `filename`
   - オプション「ファイル拡張子を含めない」：**オン**
7. **ファイルを保存**
   - 保存する項目：「名称変更された項目」
   - 保存先：iCloud Drive内の **「ともたよむ収集」**
   - 「保存先を尋ねる」：**オフ**
   - 「サブパス」：画面上では薄いプレースホルダー表示。追加のサブパス指定は確認できない。
   - 「ファイルが存在する場合は上書き」：**オフ**

### 設定上の注意

- JavaScriptが返すファイル名には、すでに `.json` が含まれている。
- 「ファイル拡張子を含めない」はオンの状態で実機保存を確認している。この画面設定を再現する。
- 保存先は「ともたよむ収集」。保存先を尋ねる設定はオフ。
- 上書きはオフ。同じ名前のファイルがすでにある場合は、上書きしない設定。
- 画面に写っていないアクションや設定値は推測で補わない。復元時は本資料の画面記録とJavaScript全文を基準にする。

### スクリーンショット記録

- 1枚目：共有シート入力設定と「WebページでJavaScriptを実行」アクション
- 2枚目：JavaScript結果から `json` と `filename` を取得し、それぞれ変数へ設定する部分
- 3枚目：「名前を設定」の拡張子オプションと「ファイルを保存」の保存先・上書き設定
\n\n## 11. 取り込み対象の制限\n\n- 対象サイトは小説家になろうのみ。JSONの `site` は `narou` を確認する。\n- お気に入りカテゴリー番号による制限は設けない。カテゴリー2・4は今回の収集例であり、限定条件ではない。\n- 既存作品・検索除外作品の除外など、カテゴリー以外の照合条件は維持する。\n