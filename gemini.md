# 要件定義書: Web Crawler for LLM Input

| 項目 | 内容 |
|------|------|
| 文書番号 | REQ-WEBCRAWLER-001 |
| 作成日 | 2025年6月14日 |
| バージョン | 1.0 |
| ステータス | ドラフト |

---

## 1. 概要

### 1.1 目的

本ツールは、GeminiCLIやClaudeCLIなどのLLMツールに対して、信頼性の高い技術ドキュメントや公式ドキュメントを入力情報として提供することを目的とする。

ベンダーの公式ドキュメントをローカル環境に抽出し、LLMに読み込ませた上で質疑応答等を行うユースケースを想定している。

### 1.2 スコープ

- 指定されたWebサイトからコンテンツを取得するクローリング機能
- 取得したコンテンツをLLMが処理しやすいMarkdown形式に変換する機能
- トークン効率を高めるためのコンテンツ正規化機能
- HTMLからのURL自動抽出機能

---

## 2. 機能要件

### 2.1 クローリング機能

| 要件ID | 要件名 | 説明 |
|--------|--------|------|
| FR-1 | クローリング方式の選択 | 以下の2方式をサポートし、URL一覧単位またはコマンドライン引数で指定可能とする |
| | | - **curl方式**: 静的コンテンツの高速取得に使用 |
| | | - **ヘッドレスChrome方式**: JavaScript動的レンダリングが必要なページに使用 |
| FR-2 | URL一覧のファイル指定 | クローリング対象URLを外部ファイル（テキストまたはYAML）で指定可能とする |
| FR-3 | DOM要素指定 | サイトごとに抽出対象のDOM要素（CSSセレクタ）を複数定義可能とする |
| FR-4 | HTMLからのURL自動抽出 | HTMLファイルを入力として、同一ドメイン内のURL一覧を自動生成する機能を提供する |
| FR-5 | 重複URL処理 | 既にクローリング済みのURLはスキップする |
| FR-6 | DOM待機（ヘッドレスChrome） | ヘッドレスChrome使用時、指定したCSSセレクタの要素が表示されるまで待機する |

### 2.2 コンテンツ保存機能

| 要件ID | 要件名 | 説明 |
|--------|--------|------|
| FR-7 | 出力形式 | Markdown形式で出力する |
| FR-8 | ファイル名規則 | ページタイトルをファイル名として使用する。サイト名等の共通接尾辞・接頭辞は除去する |
| FR-9 | 保存先ディレクトリ構造 | コンフィグで指定したルートフォルダ配下に、URL構造を反映したディレクトリ階層で保存する |
| FR-10 | メタデータ付与 | 各出力ファイルの冒頭に取得日時、元URL、ページタイトル等のメタデータを記載する |

### 2.3 コンテンツ変換・正規化機能

#### 2.3.1 HTML→Markdown変換

`turndown`を使用してクローリングしたHTMLをMarkdownに変換する。

| 要件ID | 要件名 | 説明 |
|--------|--------|------|
| FR-11 | Markdown変換 | turndownを使用し、HTMLをMarkdown形式に変換する |
| FR-12 | 変換オプション | 見出し、リスト、コードブロック、リンク、画像等の構造を保持する |
| FR-13 | 不要タグ除去 | 変換前に`<script>`、`<style>`、`<nav>`、`<footer>`等を除去する |
| FR-14 | turndownプラグイン | GFM（GitHub Flavored Markdown）対応のためturndown-plugin-gfmを使用する |

#### 2.3.2 トークン削減処理

LLMのトークン効率を向上させるため、Markdown変換後に以下の正規化処理を実施する。

| 正規化カテゴリ | 処理内容 |
|----------------|----------|
| 空白・改行の正規化 | 連続する空白を単一スペースに、3行以上の連続改行を2行に正規化 |
| 冗長な装飾の除去 | 連続する区切り線（`---`）、装飾目的のみの記号列を除去 |
| 空のリンク・画像除去 | テキストのない`[](url)`や代替テキストのない`![](url)`を除去 |
| 不可視文字の除去 | ゼロ幅スペース（U+200B）、制御文字、BOMマーカー等を除去 |
| HTMLエンティティ変換 | 残存する`&nbsp;`、`&amp;`等を対応する文字に変換 |
| コメント除去 | HTMLコメント`<!-- -->`およびMarkdownコメントを除去 |
| 重複コンテンツ除去 | 同一内容の連続する段落・リスト項目を1つに集約 |

---

## 3. 非機能要件

### 3.1 負荷対策

| 要件ID | 要件名 | 説明 |
|--------|--------|------|
| NFR-1 | リクエスト間隔 | 各リクエスト間に1秒の固定ウェイトを設ける |
| NFR-2 | User-Agent設定 | 可能な限りBOTであることを隠蔽する |

### 3.2 エラーハンドリング

| 要件ID | 要件名 | 説明 |
|--------|--------|------|
| NFR-3 | エラー時動作 | ネットワークエラー、HTTPエラー（4xx、5xx）発生時は該当URLをスキップして処理を継続する |
| NFR-4 | スキップURLの記録 | スキップしたURLはログに記録し、後から把握可能とする |

### 3.3 ログ設計

New Relicのログ管理ベストプラクティスに準拠し、以下の設計方針を適用する。

| 要件ID | 要件名 | 説明 |
|--------|--------|------|
| NFR-5 | 出力形式 | JSON形式の構造化ログを単一ファイルに出力 |
| NFR-6 | ログレベル | INFO、WARNING、ERRORの3段階で出力し、grepによるフィルタリングを可能とする |
| NFR-7 | タイムスタンプ | ISO 8601形式（例: `2025-06-14T10:30:00+09:00`）で記録 |
| NFR-8 | 必須フィールド | timestamp、level、message、url（該当する場合）、error_type（エラー時） |
| NFR-9 | 簡潔性 | 意思決定に必要な情報のみを記録し、冗長なデータは除外する |

---

## 4. 技術仕様

### 4.1 開発環境

| 項目 | 仕様 |
|------|------|
| ランタイム | Node.js 20 LTS以上 |
| パッケージ管理 | npm  |
| 言語 | TypeScript（型安全性確保） |
| HTTPクライアント | node-fetch / undici（curl方式） |
| ヘッドレスブラウザ | Playwright |
| HTMLパーサ | cheerio |
| Markdown変換 | turndown |
| CLI構築 | commander / yargs |

### 4.2 コンフィグファイル構造

YAML形式で以下の構造を採用する。URL一覧は外部ファイルとして指定し、コンフィグの肥大化を防ぐ。

```yaml
# config.yaml

output:
  root_dir: ./output          # 出力ルートディレクトリ
  log_file: ./logs/crawl.log  # ログファイルパス

crawl:
  wait_seconds: 1             # リクエスト間隔（秒）
  timeout_seconds: 30         # ページ読み込みタイムアウト

sites:
  - name: example-docs
    base_url: https://docs.example.com
    method: curl              # curl | headless
    selectors:                # 抽出対象DOM（複数指定可）
      - article.main-content
      - div.documentation
    urls_file: ./urls/example-docs.txt  # URL一覧ファイル

  - name: spa-site
    base_url: https://spa.example.com
    method: headless          # JS動的レンダリングが必要
    selectors:
      - main.content
    wait_for_selector: div.loaded-content  # この要素が表示されるまで待機
    urls_file: ./urls/spa-site.txt
```

#### URL一覧ファイル形式

**テキスト形式（1行1URL）:**
```text
# urls/example-docs.txt
# コメント行は#で開始
/getting-started
/api/reference
/guides/installation
```

**YAML形式（メタデータ付与可能）:**
```yaml
# urls/example-docs.yaml
urls:
  - path: /getting-started
  - path: /api/reference
  - path: /guides/installation
    method: headless  # 個別にメソッド上書き可能
```

#### URL抽出元HTMLファイルの指定

```yaml
# URL抽出用の設定
sites:
  - name: example-docs
    base_url: https://docs.example.com
    method: curl
    selectors:
      - article.main-content
    urls_from_html: ./html/sitemap.html  # HTMLから同一ドメインのURLを自動抽出
```

### 4.3 CLIインターフェース

```bash
# 基本実行
npx webcrawler --config config.yaml

# クローリング方式をコマンドラインで上書き
npx webcrawler --config config.yaml --method headless

# URL一覧ファイルを直接指定して実行
npx webcrawler --config config.yaml --urls ./urls/custom-urls.txt

# HTMLからURL一覧を自動抽出してファイル出力
npx webcrawler extract-urls --input sitemap.html --output urls.txt --base-url https://docs.example.com

# 特定サイトのみ実行
npx webcrawler --config config.yaml --site example-docs

# ドライラン（実際のクローリングは行わず、対象URLを表示）
npx webcrawler --config config.yaml --dry-run

# 詳細ログ出力
npx webcrawler --config config.yaml --verbose
```

グローバルインストール後は `webcrawler` コマンドとして直接実行可能。

---

## 5. 出力仕様

### 5.1 ディレクトリ構造

```
output/                              # root_dir
└── docs.example.com/               # ドメイン
    ├── getting-started/            # URLパス構造
    │   └── Quick Start Guide.md    # ページタイトル.md
    └── api/
        └── reference/
            └── API Reference.md
```

### 5.2 Markdownファイル構造

```markdown
---
title: Quick Start Guide
url: https://docs.example.com/getting-started
crawled_at: 2025-06-14T10:30:00+09:00
method: curl
---

# Quick Start Guide

（正規化されたコンテンツ）
```

### 5.3 ログ出力形式

```json
{"timestamp":"2025-06-14T10:30:00+09:00","level":"INFO","message":"Crawling started","url":"https://docs.example.com/getting-started"}
{"timestamp":"2025-06-14T10:30:01+09:00","level":"INFO","message":"Successfully crawled","url":"https://docs.example.com/getting-started","title":"Quick Start Guide"}
{"timestamp":"2025-06-14T10:30:05+09:00","level":"ERROR","message":"Failed to fetch","url":"https://docs.example.com/broken","error_type":"HTTPError","status_code":404}
{"timestamp":"2025-06-14T10:30:06+09:00","level":"WARNING","message":"Skipped duplicate URL","url":"https://docs.example.com/getting-started"}
```

**ログのフィルタリング例:**

```bash
# エラーのみ抽出
grep '"level":"ERROR"' crawl.log

# 特定URLに関するログを抽出
grep 'docs.example.com/api' crawl.log

# スキップされたURLを確認
grep 'Skipped' crawl.log
```

---

## 6. 付録

### 6.1 想定する主要ライブラリ

| ライブラリ | 用途 | 備考 |
|------------|------|------|
| playwright | ヘッドレスブラウザ・HTTP取得 | `page.waitForSelector()`による要素待機、`request`コンテキストでHTTP取得も可能 |
| turndown | HTML→Markdown変換 | カスタムルール定義可能 |
| turndown-plugin-gfm | GFM対応 | テーブル、取り消し線、タスクリスト対応 |
| cheerio | HTMLパース・DOM操作 | jQuery互換API、高速 |
| yaml | 設定ファイル読み込み | YAML形式対応 |
| commander | CLIフレームワーク | サブコマンド、オプション定義 |
| winston / pino | ログ出力 | JSON形式構造化ログ対応 |
| zod | バリデーション | コンフィグファイルの型検証 |

### 6.2 ページタイトルのサニタイズルール

ファイル名として使用するページタイトルは以下のルールでサニタイズする。

1. サイト名の除去: `" | Example Docs"`, `" - Example Docs"` 等の共通接尾辞を除去
2. 禁止文字の置換: `/ \ : * ? " < > |` をアンダースコアまたはハイフンに置換
3. 長さ制限: 最大100文字に切り詰め
4. 空白の正規化: 連続する空白を単一スペースに、前後の空白を除去

### 6.3 参考資料

- [New Relic ログ管理ベストプラクティス](https://newrelic.com/jp/blog/best-practices/log-management-practices)
- [Playwright Documentation](https://playwright.dev/)
- [Turndown - HTML to Markdown](https://github.com/mixmark-io/turndown)
- [Cheerio Documentation](https://cheerio.js.org/)
- [Commander.js](https://github.com/tj/commander.js)

---

## 7. 改訂履歴

| バージョン | 日付 | 変更内容 | 作成者 |
|------------|------|----------|--------|
| 1.0 | 2025-06-14 | 初版作成 | - |
| 1.1 | 2025-06-14 | Node.js + turndown構成に変更 | - |
