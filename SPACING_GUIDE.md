# スペーシング（Margin/Padding）管理ガイド

このドキュメントでは、ページ内の要素ごとのmarginやpaddingをどのように定義・管理するかを説明します。

## 📁 ファイル構成

```
src/styles/
├── variables.css      # CSS変数（スペーシングの値の定義）
├── typography.css     # タイポグラフィ要素（h1-h6, p, ul, liなど）のmargin
├── elements.css       # セマンティック要素（section, article, headerなど）のmargin
└── utilities.css     # ユーティリティクラス（.mt-md, .mb-lgなど）
```

## 🎯 3つのアプローチ

### 1. グローバル要素スタイル（推奨）

サイト全体で一貫性を保つために、基本的な要素のmarginをグローバルに定義します。

#### `typography.css` - タイポグラフィ要素

```css
/* 見出し */
h1 {
  margin-bottom: var(--spacing-lg);
}

h2 {
  margin-top: var(--spacing-xl);
  margin-bottom: var(--spacing-md);
}

/* 段落 */
p {
  margin: 0 0 var(--spacing-md) 0;
}

p:last-child {
  margin-bottom: 0;
}
```

**使用例:**
```astro
<h1>タイトル</h1>
<p>段落1</p>
<p>段落2</p>
<!-- 自動的に適切なmarginが適用される -->
```

#### `elements.css` - セマンティック要素

```css
/* セクション */
section {
  margin: var(--spacing-xl) 0;
  padding: var(--spacing-lg) 0;
}

/* 大きなセクション */
section.hero {
  margin: var(--spacing-2xl) 0;
  padding: var(--spacing-xl) 0;
}
```

**使用例:**
```astro
<section>
  <h2>セクションタイトル</h2>
  <p>コンテンツ...</p>
</section>

<section class="hero">
  <h1>ヒーローセクション</h1>
  <p>大きなセクション</p>
</section>
```

### 2. コンポーネント内でスコープ付きCSS

コンポーネント固有のmarginが必要な場合は、各コンポーネント内で定義します。

```astro
---
// Component.astro
---

<section class="custom-section">
  <h2>カスタムセクション</h2>
  <p>コンテンツ...</p>
</section>

<style>
  .custom-section {
    /* グローバルスタイルを上書き */
    margin: var(--spacing-3xl) 0;
    padding: var(--spacing-2xl);
    background-color: var(--color-bg-secondary);
  }

  /* レスポンシブ対応 */
  @media (min-width: 768px) {
    .custom-section {
      margin: var(--spacing-3xl) 0;
      padding: var(--spacing-3xl);
    }
  }
</style>
```

**メリット:**
- コンポーネントごとにスタイルが完結
- スコープ付きCSSの利点を活かせる
- グローバルスタイルを上書きしやすい

### 3. ユーティリティクラス

特定の要素に個別にmarginを適用したい場合に使用します。

```html
<!-- Margin Top -->
<div class="mt-sm">小さい上マージン</div>
<div class="mt-md">中程度の上マージン</div>
<div class="mt-lg">大きい上マージン</div>
<div class="mt-xl">さらに大きい上マージン</div>

<!-- Margin Bottom -->
<p class="mb-lg">大きい下マージン</p>

<!-- Padding -->
<div class="p-md">中程度のパディング</div>

<!-- 組み合わせ -->
<section class="mt-xl mb-2xl">
  カスタムマージン
</section>
```

**利用可能なクラス:**

| クラス | 説明 |
|--------|------|
| `.mt-xs`, `.mt-sm`, `.mt-md`, `.mt-lg`, `.mt-xl`, `.mt-2xl`, `.mt-3xl` | Margin Top |
| `.mb-xs`, `.mb-sm`, `.mb-md`, `.mb-lg`, `.mb-xl`, `.mb-2xl`, `.mb-3xl` | Margin Bottom |
| `.ml-xs`, `.ml-sm`, `.ml-md`, `.ml-lg`, `.ml-xl` | Margin Left |
| `.mr-xs`, `.mr-sm`, `.mr-md`, `.mr-lg`, `.mr-xl` | Margin Right |
| `.p-xs`, `.p-sm`, `.p-md`, `.p-lg`, `.p-xl`, `.p-2xl`, `.p-3xl` | Padding |
| `.m-0` | Margin: 0 |
| `.p-0` | Padding: 0 |

## 📏 CSS変数による一貫性

すべてのスペーシングは`variables.css`で定義されたCSS変数を使用します：

```css
:root {
  --spacing-xs: 0.25rem;   /* 4px */
  --spacing-sm: 0.5rem;    /* 8px */
  --spacing-md: 1rem;      /* 16px */
  --spacing-lg: 1.5rem;    /* 24px */
  --spacing-xl: 2rem;       /* 32px */
  --spacing-2xl: 3rem;      /* 48px */
  --spacing-3xl: 4rem;      /* 64px */
}
```

これにより、プロジェクト全体で一貫したスペーシングを維持できます。

## 🎨 使用パターン

### パターン1: グローバルスタイル + コンポーネント固有の調整

```astro
<!-- グローバルスタイルが適用される -->
<section>
  <h2>タイトル</h2>
  <p>コンテンツ</p>
</section>

<!-- コンポーネント内でカスタマイズ -->
<section class="feature-section">
  <h2>特徴</h2>
  <p>説明</p>
</section>

<style>
  .feature-section {
    margin: var(--spacing-2xl) 0;
    padding: var(--spacing-xl);
    background: var(--color-bg-secondary);
  }
</style>
```

### パターン2: ユーティリティクラスの組み合わせ

```html
<section class="mt-2xl mb-3xl p-lg">
  <h2 class="mb-md">タイトル</h2>
  <p class="mb-lg">説明文</p>
  <p>追加のコンテンツ</p>
</section>
```

### パターン3: レスポンシブ対応

```astro
<style>
  .responsive-section {
    margin: var(--spacing-md) 0;
    padding: var(--spacing-md);
  }

  @media (min-width: 768px) {
    .responsive-section {
      margin: var(--spacing-xl) 0;
      padding: var(--spacing-lg);
    }
  }

  @media (min-width: 1024px) {
    .responsive-section {
      margin: var(--spacing-2xl) 0;
      padding: var(--spacing-xl);
    }
  }
</style>
```

## ✅ ベストプラクティス

1. **グローバルスタイルを優先**: 基本的な要素（h1-h6, p, sectionなど）はグローバルスタイルで定義
2. **CSS変数を使用**: すべてのスペーシングは`var(--spacing-*)`を使用
3. **コンポーネント単位**: コンポーネント固有のmarginは各コンポーネント内で定義
4. **ユーティリティクラスは補助的に**: グローバルスタイルで対応できない場合のみ使用
5. **一貫性を保つ**: 同じような要素には同じスペーシングを使用
6. **レスポンシブ対応**: 必要に応じてメディアクエリで調整

## ❌ 避けるべき方法

1. **インラインスタイルの多用**: `style="margin: 20px"`のような直接指定は避ける
2. **固定値の使用**: `margin: 20px`ではなく`margin: var(--spacing-md)`を使用
3. **グローバルスタイルの過度な上書き**: ユーティリティクラスで頻繁に上書きするのは避ける
4. **一貫性のない値**: 似たような要素に異なるmarginを設定しない

## 📚 参考

- `src/styles/typography.css` - タイポグラフィ要素のスタイル定義
- `src/styles/elements.css` - セマンティック要素のスタイル定義
- `src/styles/utilities.css` - ユーティリティクラスの定義
- `src/pages/example.astro` - 使用例

