# レスポンシブCSS実装ガイド (Astro / SCSS版)

本プロジェクトでは **Astro** と **SCSS** を使用し、**PCファースト（デスクトップ基準）** でスタイルを記述した上で、スマホ（SP）用にスタイルを上書きする手法を採用しています。

## 1. 基本方針

*   **言語**: SCSS (`<style lang="scss">`)
*   **アプローチ**: **PCファースト**
    *   PCのデザイン（デスクトップ幅）を基準にCSSを記述します。
    *   SP（スマホ）用のスタイルは、メディアクエリで上書きします。
*   **ブレークポイント**: **768px**
    *   `767px` 以下 → SP (Smart Phone)
    *   `768px` 以上 → PC / Tablet
*   **単位**:
    *   **PC**: `px` 固定（Figmaデザインカンプ通り）
    *   **SP**: `vw`（`px-to-vw`関数を使用し、画面幅375px基準で可変させる）

## 2. 必須ファイルのインポート

Astroコンポーネント内でレスポンシブ対応を行う場合、必ず`mixins`をインポートしてください。

```scss
<style lang="scss">
  // パスは階層に合わせて調整してください（例: src/components/home/ からの場合）
  @use '../../styles/mixins' as *; 
  
  /* ...スタイル記述... */
</style>
```

## 3. 実装パターン（PCファースト）

基本スタイルとしてPC用のCSSを記述し、そのセレクタの中にネストする形で `@include sp` を使用してSP用のスタイルを記述します。

### ✅ 推奨パターン

```scss
.example-card {
  // 1. まずPCスタイル（ベース）を書く
  width: 300px;
  padding: 40px;
  font-size: 16px;

  // 2. 直下にSP用スタイルをネストして上書きする
  @include sp {
    width: 100%; // 横幅いっぱい
    padding: px-to-vw(20); // 単位変換関数を使用
    font-size: px-to-vw(14);
  }
}
```

## 4. 利用可能なツール

### メディアクエリ Mixin (`src/styles/_mixins.scss`)

主に `sp` を使用します。これ以外の複雑なメディアクエリ（`respond-to` 等）は廃止されました。

| Mixin名 | 範囲 | 用途 |
| :--- | :--- | :--- |
| **`@include sp`** | **max-width: 767px** | **【メイン】** SP用スタイル（スマホ）の上書きに使用 |
| `@include pc` | min-width: 768px | PCのみに適用したい場合（基本的にはPCファーストなので使用頻度は低い） |

### 単位変換関数 (`src/styles/_functions.scss`)

SPデザインカンプ（横幅375px想定）のpx数値を、vw単位に自動変換します。

*   **`px-to-vw(数値)`**: `px`を`vw`に変換
    *   例: `px-to-vw(20)` → 画面幅375pxの時、20px相当のvw値が出力されます。
    *   SP時の `font-size`, `margin`, `padding`, `width`, `height` などに積極的に使用してください。

## 5. ブレークポイント定義 (`src/styles/_variables.scss`)

シンプルな構成に変更されました。

| 変数名 | 値 | 説明 |
| :--- | :--- | :--- |
| **`$breakpoint-sp`** | **767px** | **SPの最大幅**（これより大きいサイズはPC扱い） |
| `$design-width-sp`| 375px | SPデザインの基準幅 |

## 6. 実装時の注意点

1.  **ネストを活用する**
    *   メディアクエリを別ブロックで書くと管理が煩雑になるため、必ず該当セレクタの中に `@include sp { ... }` をネストさせてください。
2.  **グローバルスタイルの扱い**
    *   Astroはデフォルトでスタイルがスコープ化されます（そのコンポーネント内だけで有効）。
    *   子コンポーネントや共通部分にスタイルを当てたい場合のみ `:global(.classname) { ... }` を使用してください。
3.  **既存ガイドとの違いについて**
    *   プロジェクト内にある古いガイド（`MEDIA_QUERIES_GUIDE.md`など）には「モバイルファースト推奨」や「複数のブレークポイント（sm, lg, xl）」についての記述がある場合がありますが、現在は**PCファースト・SP/PCの2分割**で統一されています。本ガイド（現状の実装）を優先してください。

---

### 実装サンプルコード (コピペ用)

```astro
---
// コンポーネントロジック
---
<div class="container">
  <h2 class="title">タイトル</h2>
  <p class="text">テキスト</p>
</div>

<style lang="scss">
  // Mixinの読み込み（パスはファイル位置に合わせて変更）
  @use '../../styles/mixins' as *;

  .container {
    // PCスタイル
    max-width: 1000px;
    margin: 0 auto;
    padding: 60px 0;

    // SPスタイル（上書き）
    @include sp {
      padding: px-to-vw(40) 0;
    }
  }

  .title {
    // PCスタイル
    font-size: 32px;
    margin-bottom: 24px;

    // SPスタイル
    @include sp {
      font-size: px-to-vw(24);
      margin-bottom: px-to-vw(16);
    }
  }
</style>
```
