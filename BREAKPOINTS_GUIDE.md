# ブレイクポイント管理ガイド

このプロジェクトでは、SCSS変数とmixinを使用してブレイクポイントを一元管理しています。

## 📋 ブレイクポイントの定義

`src/styles/_variables.scss`でブレイクポイントを定義しています：

```scss
$breakpoint-sm: 640px;
$breakpoint-md: 768px;
$breakpoint-lg: 1024px;
$breakpoint-xl: 1280px;
$breakpoint-2xl: 1536px;
```

### ブレイクポイントの境界値について

一般的な慣習として：
- **767px以下 = SP（スマートフォン）**
- **768px以上 = PC（タブレット・デスクトップ）**

この設定は、iPadの縦向き画面幅が768pxであることから、768px以上をPC向けとするケースが多いためです。

mixinの動作：
- `@include respond-to('md')` → 768px以上で適用（PCスタイル）
- `@include respond-below('md')` → 767px以下で適用（SPスタイル）

## 🎯 使用方法

### 基本的な使い方（推奨：短縮版）

各Astroコンポーネントの`<style lang="scss">`ブロックで、mixinをインポートして使用します：

```astro
<style lang="scss">
  @import '../styles/mixins';

  .card {
    padding: 1rem;
    width: 100%;

    // PC用（768px以上）
    @include pc {
      max-width: 400px;
    }

    // より大きな画面（1024px以上）
    @include lg {
      padding: 1.5rem;
      max-width: 500px;
    }
  }
</style>
```

### 短縮版mixin一覧

最もシンプルな書き方：

```scss
// SP用（767px以下）
@include sp {
  font-size: 14px;
}

// PC用（768px以上）
@include pc {
  font-size: 18px;
}

// より大きな画面サイズ用（必要に応じて）
@include lg { }   // 1024px以上
@include xl { }   // 1280px以上
@include xxl { }  // 1536px以上
```

### 従来の書き方（詳細版）

より詳細な制御が必要な場合は、従来のmixinも使用できます：

```astro
<style lang="scss">
  @import '../styles/mixins';

  .card {
    padding: 1rem;
    width: 100%;

    // タブレット以上（768px以上）
    @include respond-to('md') {
      max-width: 400px;
    }

    // デスクトップ以上（1024px以上）
    @include respond-to('lg') {
      padding: 1.5rem;
      max-width: 500px;
    }
  }
</style>
```

### 利用可能なMixin

#### 短縮版（推奨）

最もシンプルで直感的な書き方：

```scss
// SP用（767px以下）
@include sp {
  font-size: 14px;
}

// PC用（768px以上）
@include pc {
  font-size: 18px;
}

// より大きな画面サイズ用（必要に応じて）
@include lg { }   // 1024px以上
@include xl { }   // 1280px以上
@include xxl { }  // 1536px以上
```

#### 詳細版（より柔軟な制御が必要な場合）

```scss
// モバイルファースト: 指定したブレイクポイント以上で適用
@include respond-to('md') {
  // 768px以上で適用
  font-size: 18px;
}

// デスクトップファースト: 指定したブレイクポイント未満で適用
@include respond-below('md') {
  // 767px以下で適用
  font-size: 14px;
}

// 範囲指定: 2つのブレイクポイントの間で適用
@include respond-between('sm', 'lg') {
  // 640px以上、1023px以下で適用
  font-size: 16px;
}
```

#### その他の便利なMixin

```scss
// 横向き
@include respond-landscape {
  // 横向きの時のみ適用
}

// 縦向き
@include respond-portrait {
  // 縦向きの時のみ適用
}

// 高解像度ディスプレイ
@include respond-retina {
  // Retinaディスプレイで適用
}
```

## 📝 ベストプラクティス

### 1. 短縮版mixinを使用（推奨）

最もシンプルで読みやすい書き方：

```scss
// ✅ 推奨: 短縮版
.card {
  width: 100%;
  
  @include pc {
    max-width: 400px;
  }
}
```

### 2. モバイルファーストアプローチを推奨

モバイルファーストアプローチを推奨します：

```scss
// ✅ 推奨: モバイルファースト
.card {
  width: 100%;
  
  @include pc {
    max-width: 400px;
  }
}

// ❌ 非推奨: デスクトップファースト
.card {
  max-width: 400px;
  
  @include sp {
    width: 100%;
  }
}
```

### 3. ブレイクポイント名を使用

数値を直接記述せず、mixinを使用します：

```scss
// ✅ 推奨
@include pc {
  // ...
}

// ❌ 非推奨
@media (min-width: 768px) {
  // ...
}
```

### 3. コメントで意図を明示

必要に応じてコメントを追加して、可読性を向上させます：

```scss
// PC以上でグリッドレイアウトに変更
@include pc {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
}
```

## 🔍 ブレイクポイントの変更方法

ブレイクポイントの値を変更する場合：

1. `src/styles/_variables.scss`の値を更新
2. プロジェクト全体で自動的に反映されます（mixinを使用している場合）

```scss
// _variables.scss
$breakpoint-md: 800px; // 768pxから800pxに変更
```

## 📚 ファイル構成

```
src/styles/
  ├── _variables.scss  # ブレイクポイント変数の定義
  ├── _mixins.scss     # メディアクエリ用のmixin
  └── _global.scss     # グローバルスタイル
```

## ⚠️ 注意事項

- 各コンポーネントで`@import '../styles/mixins'`を記述する必要があります
- `_variables.scss`は`_mixins.scss`内で自動的にインポートされるため、通常は直接インポートする必要はありません
- ブレイクポイント名は文字列として指定します（`'md'`のようにクォートが必要）

## 💡 実装例

実際の使用例は、以下のコンポーネントを参照してください：

- `src/components/home/SectionHeader.astro`
- `src/components/layout/Header.astro`

