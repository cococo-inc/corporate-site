# 画像の格納場所と命名ルール

このドキュメントでは、Astroプロジェクトでの画像ファイルの格納場所と命名ルールを説明します。

## 📁 格納場所

画像は用途に応じて以下の2つのディレクトリに分けて格納します。

### 1. `public/` ディレクトリ

**用途**: 静的ファイル（最適化不要、直接参照）

以下のような画像を格納します：
- ファビコン（`favicon.svg`, `favicon.ico`）
- ロゴ（`logo.svg`）
- その他、ビルド時の最適化が不要な静的画像

**参照方法**:
```astro
<img src="/logo.svg" alt="ロゴ" />
```

**特徴**:
- ビルド時の最適化は行われない
- ファイル名がそのままURLになる（例: `/logo.svg`）
- 変更時にキャッシュバスティングが自動で行われない

### 2. `src/assets/` ディレクトリ

**用途**: Astroの最適化機能を使用する画像

以下のような画像を格納します：
- 背景画像（`.jpg`, `.png`, `.webp`）
- コンテンツ画像（`.jpg`, `.png`, `.webp`）
- アイコン画像（`.svg`以外）
- その他、最適化が必要な画像

**参照方法**:
```astro
---
import bgImage from '../assets/top/bg_top_mv.jpg';
import { getImage } from 'astro:assets';

// WebPに最適化
const optimizedImage = await getImage({
  src: bgImage,
  format: 'webp',
  quality: 80,
});
---

<div style={`background-image: url(${optimizedImage.src});`}></div>
```

または、`Image`コンポーネントを使用：
```astro
---
import { Image } from 'astro:assets';
import bgImage from '../assets/top/bg_top_mv.jpg';
---

<Image src={bgImage} alt="背景画像" />
```

**特徴**:
- ビルド時に自動的に最適化される
- WebP形式への変換が可能
- キャッシュバスティング用のハッシュが自動で付与される
- 型安全性（TypeScriptで型チェック可能）

## 📁 ディレクトリ構造

このプロジェクトでは、**ページ別ディレクトリ構造**を採用しています。

```
src/assets/
├── top/                 # トップページ用
│   └── bg_top_mv.jpg
├── about/               # Aboutページ用（将来的に追加）
├── services/            # サービスページ用（将来的に追加）
└── common/              # 共通で使用する画像
    ├── astro.svg
    └── background.svg
```

**参照例**:
```astro
import bgTopMv from '../assets/top/bg_top_mv.jpg';
import aboutHero from '../assets/about/bg_about_hero.jpg';
```

**メリット**:
- ページ単位で管理できる
- ページごとの画像が明確で、メンテナンスが容易
- 将来的なページ追加に対応しやすい

## 📝 命名ルール

### 基本ルール

1. **スネークケース（アンダースコア区切り）を使用**
   - ✅ 良い例: `bg_top_mv.jpg`, `icon_menu.svg`, `hero_image_desktop.jpg`
   - ❌ 悪い例: `bg-top-mv.jpg`, `iconMenu.svg`, `HeroImage.jpg`

2. **用途 → 場所 → 詳細の順で命名**
   - 形式: `{用途}_{場所}_{詳細}.{拡張子}`
   - 例: `bg_top_mv.jpg`（背景_トップページ_メインビジュアル）

3. **省略形は控えめに使用**
   - 明確で理解しやすい名前を優先
   - 一般的な省略形のみ使用（例: `mv` = メインビジュアル, `bg` = 背景）

### 命名パターン

#### 背景画像
```
bg_{ページ名}_{詳細}.{拡張子}
```
例:
- `bg_top_mv.jpg` - トップページのメインビジュアル背景
- `bg_about_hero.jpg` - Aboutページのヒーロー背景

#### コンテンツ画像
```
img_{ページ名}_{用途}_{詳細}.{拡張子}
```
例:
- `img_top_service_01.jpg` - トップページのサービス画像1
- `img_about_team_photo.jpg` - Aboutページのチーム写真

#### アイコン画像
```
icon_{用途}_{詳細}.{拡張子}
```
例:
- `icon_menu.svg` - メニューアイコン
- `icon_arrow_right.svg` - 右矢印アイコン

#### ロゴ・ブランディング
```
logo_{種類}_{詳細}.{拡張子}
```
例:
- `logo_main.svg` - メインロゴ
- `logo_footer.svg` - フッターロゴ

### ファイル名の構成要素

#### 用途（用途を表す接頭辞）
- `bg_` - 背景画像
- `img_` - コンテンツ画像
- `icon_` - アイコン
- `logo_` - ロゴ
- `photo_` - 写真
- `illust_` - イラスト

#### 場所（ページ名やセクション名）
- `top_` - トップページ
- `about_` - Aboutページ
- `service_` - サービスページ
- `contact_` - お問い合わせページ
- `common_` - 共通で使用
- `header_` - ヘッダー
- `footer_` - フッター

#### 詳細（具体的な説明）
- `mv` - メインビジュアル
- `hero` - ヒーローセクション
- `thumbnail` - サムネイル
- `pattern` - パターン
- `overlay` - オーバーレイ

#### デバイス（PC/SPで出し分ける場合）
- `_pc` - PC（デスクトップ）用
- `_sp` - SP（スマートフォン）用

**注意**: PC/SPで出し分ける場合のみ使用します。同じ画像をサイズ違いで使用する場合は不要です。

## 🎯 使い分けの判断基準

### `public/` に格納する場合

✅ 以下の条件を満たす場合：
- ビルド時の最適化が不要
- ファイルサイズが小さい（SVG、小さいアイコンなど）
- 頻繁に変更されない
- 直接URLで参照したい
- ファビコンやロゴなど、ブラウザキャッシュで十分なもの

### `src/assets/` に格納する場合

✅ 以下の条件を満たす場合：
- ビルド時の最適化が必要（WebP変換、リサイズなど）
- ファイルサイズが大きい（写真、背景画像など）
- レスポンシブ対応が必要（複数サイズの生成）
- 型安全性が必要
- キャッシュバスティングが必要

## 📋 実装例

### 例1: 背景画像（最適化あり）

```astro
---
// src/pages/index.astro
import { getImage } from 'astro:assets';
import bgTopMv from '../assets/top/bg_top_mv.jpg';

const optimizedImage = await getImage({
  src: bgTopMv,
  format: 'webp',
  quality: 80,
});
---

<div class="hero-section__bg" style={`background-image: url(${optimizedImage.src});`}></div>
```

**ファイル名**: `src/assets/top/bg_top_mv.jpg`

### 例2: ロゴ（静的ファイル）

```astro
<!-- src/components/Header.astro -->
<img src="/logo.svg" alt="cococo" class="logo-image" />
```

**ファイル名**: `public/logo.svg`

### 例3: アイコン（静的ファイル）

```astro
<!-- src/components/Button.astro -->
<img src="/icon_arrow_right.svg" alt="" class="icon" />
```

**ファイル名**: `public/icon_arrow_right.svg`

### 例4: コンテンツ画像（最適化あり）

```astro
---
import { Image } from 'astro:assets';
import serviceImage from '../assets/top/img_top_service_01.jpg';
---

<Image 
  src={serviceImage} 
  alt="サービス紹介" 
  width={800}
  height={600}
/>
```

**ファイル名**: `src/assets/top/img_top_service_01.jpg`

### 例5: レスポンシブ画像（srcset使用）

```astro
---
import heroImage from '../assets/top/hero_image.jpg';
import { getImage } from 'astro:assets';

const mobile = await getImage({ src: heroImage, width: 640 });
const tablet = await getImage({ src: heroImage, width: 1024 });
const desktop = await getImage({ src: heroImage, width: 1920 });
---

<img 
  src={desktop.src}
  srcset={`${mobile.src} 640w, ${tablet.src} 1024w, ${desktop.src} 1920w`}
  alt="ヒーロー画像"
/>
```

## 📱 PCとSPで画像を出し分ける方法

PC（デスクトップ）とSP（スマートフォン）で**異なる画像ファイル**を使用する場合の方法を説明します。

### 命名規則

PC/SPで画像を出し分ける場合は、ファイル名に`_pc`または`_sp`のサフィックスを付けます。

**形式**: `{用途}_{場所}_{詳細}_{デバイス}.{拡張子}`

例:
- `bg_top_mv_pc.jpg` - トップページのメインビジュアル背景（PC用）
- `bg_top_mv_sp.jpg` - トップページのメインビジュアル背景（SP用）
- `img_top_service_01_pc.jpg` - トップページのサービス画像1（PC用）
- `img_top_service_01_sp.jpg` - トップページのサービス画像1（SP用）

### 方法1: `<picture>`要素を使用（推奨）

`<picture>`要素と`<source>`要素を使用して、メディアクエリに応じて異なる画像を表示します。

```astro
---
import { getImage } from 'astro:assets';
import bgTopMvPc from '../assets/top/bg_top_mv_pc.jpg';
import bgTopMvSp from '../assets/top/bg_top_mv_sp.jpg';

// PC用とSP用の画像をそれぞれ最適化
const optimizedPc = await getImage({
  src: bgTopMvPc,
  format: 'webp',
  quality: 80,
});

const optimizedSp = await getImage({
  src: bgTopMvSp,
  format: 'webp',
  quality: 80,
});
---

<picture>
  <!-- SP用（768px未満） -->
  <source 
    media="(max-width: 767px)" 
    srcset={optimizedSp.src}
  />
  <!-- PC用（768px以上） -->
  <source 
    media="(min-width: 768px)" 
    srcset={optimizedPc.src}
  />
  <!-- フォールバック -->
  <img 
    src={optimizedPc.src} 
    alt="メインビジュアル" 
  />
</picture>
```

**メリット**:
- ブラウザが適切な画像を自動的に選択
- 不要な画像のダウンロードを防げる
- SEOに優しい
- アクセシビリティが高い

### 方法2: CSSのメディアクエリを使用（背景画像の場合）

背景画像として使用する場合は、CSSのメディアクエリで出し分けます。

```astro
---
import { getImage } from 'astro:assets';
import bgTopMvPc from '../assets/top/bg_top_mv_pc.jpg';
import bgTopMvSp from '../assets/top/bg_top_mv_sp.jpg';

// PC用とSP用の画像をそれぞれ最適化
const optimizedPc = await getImage({
  src: bgTopMvPc,
  format: 'webp',
  quality: 80,
});

const optimizedSp = await getImage({
  src: bgTopMvSp,
  format: 'webp',
  quality: 80,
});
---

<div class="hero-section__bg"></div>

<style>
  .hero-section__bg {
    width: 100%;
    height: 100vh;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    
    /* SP用（デフォルト） */
    background-image: url(${optimizedSp.src});
  }

  /* PC用（768px以上） */
  @media (min-width: 768px) {
    .hero-section__bg {
      background-image: url(${optimizedPc.src});
    }
  }
</style>
```

**メリット**:
- 背景画像に適している
- シンプルな実装
- 既存のCSS構造と統合しやすい

**注意点**:
- 両方の画像がダウンロードされる可能性がある（一部のブラウザ）
- パフォーマンスを最優先する場合は`<picture>`要素を推奨

### 方法3: インラインスタイルで出し分け

インラインスタイルとCSS変数を組み合わせて出し分ける方法です。

```astro
---
import { getImage } from 'astro:assets';
import bgTopMvPc from '../assets/top/bg_top_mv_pc.jpg';
import bgTopMvSp from '../assets/top/bg_top_mv_sp.jpg';

const optimizedPc = await getImage({
  src: bgTopMvPc,
  format: 'webp',
  quality: 80,
});

const optimizedSp = await getImage({
  src: bgTopMvSp,
  format: 'webp',
  quality: 80,
});
---

<div 
  class="hero-section__bg"
  style={`--bg-image-sp: url(${optimizedSp.src}); --bg-image-pc: url(${optimizedPc.src});`}
></div>

<style>
  .hero-section__bg {
    width: 100%;
    height: 100vh;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    background-image: var(--bg-image-sp);
  }

  @media (min-width: 768px) {
    .hero-section__bg {
      background-image: var(--bg-image-pc);
    }
  }
</style>
```

### 実装例: ヒーローセクションの背景画像

```astro
---
// src/pages/index.astro
import { getImage } from 'astro:assets';
import bgTopMvPc from '../assets/top/bg_top_mv_pc.jpg';
import bgTopMvSp from '../assets/top/bg_top_mv_sp.jpg';

const optimizedPc = await getImage({
  src: bgTopMvPc,
  format: 'webp',
  quality: 80,
});

const optimizedSp = await getImage({
  src: bgTopMvSp,
  format: 'webp',
  quality: 80,
});
---

<div class="hero-section">
  <div class="hero-section__bg"></div>
  <div class="hero-section__content">
    <!-- コンテンツ -->
  </div>
</div>

<style>
  .hero-section {
    position: relative;
    min-height: 100vh;
  }

  .hero-section__bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    z-index: -1;
    
    /* SP用（デフォルト） */
    background-image: url(${optimizedSp.src});
  }

  /* PC用（768px以上） */
  @media (min-width: 768px) {
    .hero-section__bg {
      background-image: url(${optimizedPc.src});
    }
  }
</style>
```

**ファイル名**:
- `src/assets/top/bg_top_mv_pc.jpg`
- `src/assets/top/bg_top_mv_sp.jpg`

### ブレークポイントの基準

このプロジェクトでは、以下のブレークポイントを使用します：

- **SP**: 768px未満（`max-width: 767px`）
- **PC**: 768px以上（`min-width: 768px`）

メディアクエリは**モバイルファースト**アプローチを採用しています。

```css
/* ✅ 推奨: モバイルファースト */
.element {
  /* SP用のスタイル（デフォルト） */
}

@media (min-width: 768px) {
  .element {
    /* PC用のスタイル */
  }
}
```

### 使い分けの判断基準

#### `<picture>`要素を使用する場合

✅ 以下の条件を満たす場合：
- `<img>`要素で表示する画像
- パフォーマンスを最優先したい
- ブラウザによる自動選択を活用したい
- アクセシビリティを重視したい

#### CSSのメディアクエリを使用する場合

✅ 以下の条件を満たす場合：
- 背景画像として使用する
- 既存のCSS構造と統合したい
- シンプルな実装を優先したい

## 📝 ベストプラクティス

### ✅ 推奨される方法

1. **一貫性**: プロジェクト全体で同じ命名規則とディレクトリ構造を使用
2. **明確性**: ファイル名を見ただけで用途が分かるようにする
3. **適切な格納場所**: 用途に応じて`public/`と`src/assets/`を使い分ける
4. **最適化の活用**: 大きな画像は`src/assets/`で最適化を活用
5. **型安全性**: TypeScriptを使用する場合は`src/assets/`を推奨
6. **PC/SPの出し分け**: 異なる画像を使用する場合は`<picture>`要素を優先、背景画像の場合はCSSメディアクエリを使用
7. **命名規則の遵守**: PC/SPで出し分ける場合は`_pc`、`_sp`のサフィックスを必ず付ける

### ❌ 避けるべき方法

1. **命名の不統一**: スネークケースとケバブケースの混在
2. **意味不明な略語**: `img1.jpg`, `photo.png`など、意味が分からない名前
3. **日本語ファイル名**: 文字化けやパスの問題を避けるため、英語を使用
4. **スペースや特殊文字**: ファイル名にスペースや特殊文字を含めない
5. **大文字小文字の混在**: 一貫性のため、すべて小文字を推奨
6. **構造の混在**: フラット構造とディレクトリ構造の混在は避ける
7. **用途不明なディレクトリ名**: `misc/`, `temp/`, `old/`など、意味が不明確なディレクトリ名は避ける
8. **PC/SPの命名規則違反**: `_desktop`、`_mobile`など、プロジェクトで定めた命名規則以外を使用しない
9. **不要な出し分け**: 同じ画像をサイズ違いで使用する場合は、`srcset`を使用し、別ファイルを作成しない

## 🚀 パフォーマンス最適化

### Astroの自動最適化機能

`src/assets/`に格納した画像は、以下の最適化が自動的に行われます：

- **フォーマット変換**: WebP、AVIFへの変換
- **リサイズ**: 指定したサイズに最適化
- **圧縮**: 品質設定に応じた圧縮
- **キャッシュバスティング**: ビルド時にハッシュが付与される

### 最適化の設定例

```astro
---
import { getImage } from 'astro:assets';
import bgImage from '../assets/top/bg_top_mv.jpg';

// WebP形式、品質80%で最適化
const optimizedImage = await getImage({
  src: bgImage,
  format: 'webp',
  quality: 80,
});

// 特定のサイズにリサイズ
const thumbnail = await getImage({
  src: bgImage,
  width: 400,
  height: 300,
  format: 'webp',
  quality: 75,
});
---
```

## 📚 参考リンク

- [Astro公式ドキュメント - Images](https://docs.astro.build/en/guides/images/)
- [Astro公式ドキュメント - Assets](https://docs.astro.build/en/guides/assets/)
