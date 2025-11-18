# AstroでのCSS管理 - ベストプラクティス

このドキュメントでは、AstroプロジェクトでCSSを管理する際のベストプラクティスを説明します。

## 📁 ディレクトリ構造

```
src/
├── styles/
│   ├── variables.css           # CSS変数（カスタムプロパティ）
│   ├── global.css              # グローバルスタイル（リセット、ベーススタイル）
│   ├── utilities.css           # ユーティリティクラス
│   ├── breakpoints.css         # メディアクエリの定義
│   ├── responsive-utilities.css # レスポンシブユーティリティクラス
│   └── _mixins.scss           # Sass/SCSS mixin（オプション）
├── components/
│   └── Component.astro         # コンポーネント内のスコープ付きCSS
└── layouts/
    └── Layout.astro             # グローバルCSSのインポート
```

## 🎯 1. スコープ付きCSS（Scoped Styles）

各`.astro`コンポーネント内の`<style>`タグは、**自動的にスコープ**されます。これにより、スタイルの衝突を防げます。

```astro
---
// Component.astro
---

<div class="card">
  <h2>タイトル</h2>
</div>

<style>
  /* このスタイルはこのコンポーネントにのみ適用される */
  .card {
    padding: 1rem;
    background: white;
    border-radius: 8px;
  }
</style>
```

### グローバルスタイルを適用する場合

コンポーネント内でグローバルスタイルを適用したい場合は、`:global()`を使用します。

```astro
<style>
  :global(.some-global-class) {
    color: red;
  }
  
  /* または */
  div :global(.nested-global) {
    margin: 1rem;
  }
</style>
```

## 🌍 2. グローバルCSS

サイト全体で使用するスタイルは、`src/styles/`ディレクトリに配置します。

### インポート方法

`Layout.astro`でインポートします：

```astro
---
import '../styles/variables.css';
import '../styles/global.css';
import '../styles/utilities.css';
---
```

**重要**: インポート順序は重要です。通常は以下の順序でインポートします：
1. `variables.css` - CSS変数の定義
2. `global.css` - グローバルスタイル
3. `utilities.css` - ユーティリティクラス

## 🎨 3. CSS変数（カスタムプロパティ）

デザインシステムを構築するために、CSS変数を活用します。

```css
/* variables.css */
:root {
  --color-primary: #3245ff;
  --spacing-md: 1rem;
  --font-family-base: Inter, sans-serif;
}
```

使用例：

```css
.button {
  background-color: var(--color-primary);
  padding: var(--spacing-md);
  font-family: var(--font-family-base);
}
```

## 📦 4. CSS Modules

コンポーネント単位でCSSを管理したい場合は、`.module.css`ファイルを使用できます。

```css
/* Button.module.css */
.button {
  padding: 1rem;
  background: blue;
}
```

```astro
---
import styles from './Button.module.css';
---

<button class={styles.button}>クリック</button>
```

## 🎨 5. CSS Preprocessors（Sass/SCSS）

SassやSCSSを使用する場合は、Astroが自動的にサポートします。

```bash
npm install -D sass
```

```astro
---
// Component.astro
---

<style lang="scss">
  $primary-color: #3245ff;
  
  .card {
    padding: 1rem;
    
    &__title {
      color: $primary-color;
    }
  }
</style>
```

または、外部ファイルとして：

```scss
// styles/components/_card.scss
$card-padding: 1rem;

.card {
  padding: $card-padding;
}
```

```astro
---
import '../styles/components/card.scss';
---
```

## 📱 6. レスポンシブデザイン - メディアクエリの管理

レスポンシブサイトでは、メディアクエリを一貫性を持って管理することが重要です。

### ブレークポイントの定義

`variables.css`でブレークポイントをCSS変数として定義：

```css
:root {
  --breakpoint-sm: 640px;
  --breakpoint-md: 768px;
  --breakpoint-lg: 1024px;
  --breakpoint-xl: 1280px;
  --breakpoint-2xl: 1536px;
}
```

### 方法1: コンポーネント内で直接メディアクエリを使用

各コンポーネント内でメディアクエリを記述します：

```astro
<style>
  .card {
    padding: var(--spacing-md);
    width: 100%;
  }

  /* タブレット以上（768px以上） */
  @media (min-width: 768px) {
    .card {
      max-width: 400px;
    }
  }

  /* デスクトップ以上（1024px以上） */
  @media (min-width: 1024px) {
    .card {
      padding: var(--spacing-lg);
      max-width: 500px;
    }
  }
</style>
```

**メリット**: 
- コンポーネントごとにスタイルが完結
- スコープ付きCSSの利点を活かせる

**デメリット**:
- ブレークポイントの値を毎回記述する必要がある

### 方法2: Sass/SCSS Mixinを使用

Sassを使用する場合、mixinを活用できます：

```bash
npm install -D sass
```

```astro
<style lang="scss">
  @import '../styles/mixins';

  .card {
    padding: var(--spacing-md);
    width: 100%;

    // タブレット以上
    @include respond-to('md') {
      max-width: 400px;
    }

    // デスクトップ以上
    @include respond-to('lg') {
      padding: var(--spacing-lg);
      max-width: 500px;
    }
  }
</style>
```

**利用可能なmixin**:
- `@include respond-to('md')` - min-width（モバイルファースト）
- `@include respond-below('md')` - max-width（デスクトップファースト）
- `@include respond-between('sm', 'lg')` - 範囲指定
- `@include respond-landscape` - 横向き
- `@include respond-portrait` - 縦向き
- `@include respond-retina` - 高解像度ディスプレイ

**メリット**:
- ブレークポイントの値を一箇所で管理
- コードが読みやすい
- タイプミスを防げる

### 方法3: レスポンシブユーティリティクラスを使用

よく使うレスポンシブパターンは、ユーティリティクラスとして定義：

```html
<!-- モバイル: 縦並び、デスクトップ: 横並び -->
<div class="flex-responsive">
  <div>アイテム1</div>
  <div>アイテム2</div>
</div>

<!-- レスポンシブグリッド -->
<div class="grid-responsive">
  <div>カード1</div>
  <div>カード2</div>
  <div>カード3</div>
</div>

<!-- モバイルのみ表示 -->
<div class="show-mobile">モバイル用コンテンツ</div>

<!-- デスクトップ以上で表示 -->
<div class="hide-mobile">デスクトップ用コンテンツ</div>
```

**利用可能なユーティリティクラス**:
- `.show-mobile` / `.hide-mobile` - 表示/非表示の制御
- `.flex-responsive` - レスポンシブフレックスボックス
- `.grid-responsive` - レスポンシブグリッド
- `.container-responsive` - レスポンシブコンテナ
- `.text-responsive` / `.heading-responsive` - レスポンシブタイポグラフィ
- `.p-responsive` / `.m-responsive` - レスポンシブスペーシング

### モバイルファースト vs デスクトップファースト

**推奨: モバイルファーストアプローチ**

```css
/* ベーススタイル（モバイル） */
.card {
  padding: 1rem;
  width: 100%;
}

/* タブレット以上 */
@media (min-width: 768px) {
  .card {
    max-width: 400px;
  }
}
```

**メリット**:
- モバイルデバイスでのパフォーマンスが良い
- プログレッシブエンハンスメントの原則に沿う
- コードがシンプル

### ベストプラクティス

1. **一貫性**: プロジェクト全体で同じブレークポイントを使用
2. **コンポーネント単位**: 各コンポーネント内でメディアクエリを記述（スコープ付き）
3. **CSS変数の活用**: ブレークポイントの値を変数として定義
4. **モバイルファースト**: `min-width`を使用したモバイルファーストアプローチを推奨
5. **コンテナクエリ**: モダンブラウザではコンテナクエリも検討（要素のサイズに基づく）

## 🚀 7. Tailwind CSS（オプション）

Tailwind CSSを使用する場合：

```bash
npx astro add tailwind
```

これにより、自動的に設定が追加されます。

## 📝 8. ベストプラクティスのまとめ

### ✅ 推奨される方法

1. **コンポーネント固有のスタイル**: 各`.astro`コンポーネント内の`<style>`タグを使用
2. **グローバルスタイル**: `src/styles/`ディレクトリに配置し、`Layout.astro`でインポート
3. **CSS変数**: デザインシステムの一貫性を保つために使用
4. **ユーティリティクラス**: よく使うスタイルを再利用可能なクラスとして定義

### ❌ 避けるべき方法

1. **インラインスタイルの多用**: メンテナンスが困難になる
2. **グローバルCSSの乱用**: スコープ付きCSSで十分な場合は、グローバルCSSを使わない
3. **!importantの多用**: 特異性の問題を引き起こす可能性がある

## 🔍 9. パフォーマンス最適化

Astroは自動的に以下の最適化を行います：

- **CSSの最小化**: 本番ビルド時に自動的にCSSが圧縮される
- **未使用CSSの削除**: 使用されていないスタイルが自動的に削除される
- **Critical CSS**: 重要なCSSが自動的にインライン化される

## 📚 参考リンク

- [Astro公式ドキュメント - Styling](https://docs.astro.build/en/guides/styling/)
- [Astro公式ドキュメント - CSS & CSS Preprocessors](https://docs.astro.build/en/guides/styling/#css--css-preprocessors)

