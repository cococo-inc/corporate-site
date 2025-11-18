# FeaturesSection開発ガイド

> **このガイドの使い方**
> - **MTG時**: このガイドを見ながら説明を進めます
> - **開発時**: このガイドを参照しながらコーディングを進めます

---

## 🎯 MTG用の要点（説明時のポイント）

### プロジェクト概要
- **プロジェクト名**: cococo コーポレートサイト
- **技術スタック**: Astro 5.15.4 + SCSS + Netlify
- **開発対象**: TOPページのFeaturesSectionコンポーネント

### Astroの基本概念（説明ポイント）
1. **コンポーネントベース**: `.astro`ファイルでコンポーネントを作成
2. **スコープ付きCSS**: 各コンポーネントのスタイルが自動的にスコープされる
3. **フロントマター（`---`で囲まれた部分）**: サーバーサイドで実行されるJavaScript/TypeScriptコード
4. **パフォーマンス重視**: デフォルトでJavaScriptがゼロ

### 開発タスクの要点
1. **画像の追加**: Feature 01と03に画像を追加（WebP最適化）
2. **アイコンの実装**: Feature 02のカードアイコンを実装
3. **レスポンシブ対応**: モバイル・タブレット・デスクトップ対応
4. **アノテーション調整**: Feature 01のアノテーション位置を調整

### コーディング規約の要点
- **BEM命名規則**: `.block__element--modifier`
- **CSS変数を使用**: `var(--cococo-black, #0c0c0c)`
- **モバイルファースト**: `@media (min-width: 768px)`
- **画像の扱い**: `public/`（静的）と`src/assets/`（最適化）を使い分け

### 参考資料
- プロジェクト内のガイドドキュメント（`CSS_BEST_PRACTICES.md`など）を参照
- 既存のコンポーネント（`HeroContent.astro`、`ServicesSection.astro`）を参考に

---

## 📋 目次

1. [プロジェクト概要](#プロジェクト概要)
2. [Astroとは](#astroとは)
3. [プロジェクト構造](#プロジェクト構造)
4. [開発環境のセットアップ](#開発環境のセットアップ)
5. [FeaturesSection開発タスク](#featuressection開発タスク)
6. [コーディング規約](#コーディング規約)
7. [参考資料](#参考資料)

---

## プロジェクト概要

### プロジェクト名
cococo コーポレートサイト

### 技術スタック
- **フレームワーク**: Astro 5.15.4
- **スタイリング**: SCSS (Sass)
- **デプロイ**: Netlify
- **パッケージマネージャー**: npm

### プロジェクトの目的
cococoのコーポレートサイトを構築する。TOPページのFeaturesSectionコンポーネントを開発する。

---

## Astroとは

### 基本概念

**Astro**は、コンテンツ重視のWebサイト構築のためのモダンなフレームワークです。

#### 主な特徴

1. **コンポーネントベース**: `.astro`ファイルでコンポーネントを作成
2. **スコープ付きCSS**: 各コンポーネントのスタイルが自動的にスコープされる
3. **サーバーサイドレンダリング（SSR）**: デフォルトで静的サイト生成（SSG）
4. **フレームワーク非依存**: React、Vue、Svelteなどのコンポーネントも使用可能
5. **パフォーマンス重視**: デフォルトでJavaScriptがゼロ（必要に応じて追加）

### Astroファイルの構造

```astro
---
// フロントマター（Frontmatter）
// JavaScript/TypeScriptコードをここに記述
// ここで変数を定義したり、データを取得したりする
---

<!-- HTMLテンプレート -->
<div class="component">
  <h1>{title}</h1>
</div>

<style>
  /* スコープ付きCSS */
  /* このスタイルはこのコンポーネントにのみ適用される */
  .component {
    padding: 1rem;
  }
</style>

<script>
  // クライアントサイドのJavaScript（必要に応じて）
  // デフォルトでは、このスクリプトは実行されない（islands architecture）
</script>
```

### 重要なポイント

- **フロントマター（`---`で囲まれた部分）**: サーバーサイドで実行される
- **HTMLテンプレート**: コンポーネントのマークアップ
- **`<style>`タグ**: 自動的にスコープされるCSS
- **`<script>`タグ**: クライアントサイドのJavaScript（必要に応じて）

---

## プロジェクト構造

```
corporate-site/
├── public/                    # 静的ファイル（ビルド時にそのままコピー）
│   ├── favicon.svg
│   ├── logo.svg
│   ├── icon_line.svg
│   ├── icon_minus.svg
│   └── icon_plus.svg
│
├── src/
│   ├── assets/               # 画像などのアセット（最適化される）
│   │   ├── common/          # 共通アセット
│   │   └── top/              # トップページ用アセット
│   │       └── bg_top_mv.jpg
│   │
│   ├── components/          # コンポーネント
│   │   ├── home/            # トップページ用コンポーネント
│   │   │   ├── HeroContent.astro
│   │   │   ├── ServicesSection.astro
│   │   │   └── FeaturesSection.astro  ← 開発対象
│   │   └── layout/          # レイアウトコンポーネント
│   │       ├── Header.astro
│   │       └── Footer.astro
│   │
│   ├── layouts/             # ページレイアウト
│   │   └── Layout.astro     # 共通レイアウト
│   │
│   ├── pages/               # ページ（ルーティング）
│   │   └── index.astro      # トップページ
│   │
│   └── styles/              # グローバルスタイル
│       ├── _variables.scss # CSS変数
│       ├── _mixins.scss    # Sass mixin
│       ├── _global.scss    # グローバルスタイル
│       └── main.scss       # エントリーポイント
│
├── astro.config.mjs         # Astro設定ファイル
├── package.json             # 依存関係
└── tsconfig.json            # TypeScript設定
```

### ディレクトリの役割

#### `public/`
- 静的ファイル（SVG、ファビコンなど）
- ビルド時にそのまま`/`にコピーされる
- 参照方法: `<img src="/logo.svg" />`

#### `src/assets/`
- 画像などのアセット（最適化される）
- 参照方法: `import image from '../assets/top/bg_top_mv.jpg'`
- Astroが自動的に最適化（WebP変換など）

#### `src/components/`
- 再利用可能なコンポーネント
- 各コンポーネントは`.astro`ファイル

#### `src/pages/`
- ページファイル（ルーティング）
- `index.astro` → `/`
- `about.astro` → `/about`

---

## 開発環境のセットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:4321` を開く

### 3. ビルド（本番用）

```bash
npm run build
```

### 4. プレビュー（ビルド後の確認）

```bash
npm run preview
```

---

## FeaturesSection開発タスク

### 現在の状態

`src/components/home/FeaturesSection.astro`は、基本的な構造とスタイルが実装されています。

**ファイルパス**: `src/components/home/FeaturesSection.astro`

**現在の実装状況**:
- ✅ HTML構造: 完了
- ✅ 基本スタイル: 完了（デスクトップのみ）
- ⚠️ 画像: Feature 01と03に画像が未追加（37-39行目、107-109行目）
- ⚠️ アイコン: Feature 02のカードアイコンが未実装（62, 67, 72, 77, 82行目）
- ⚠️ レスポンシブ: 未対応

---

## 実装手順（ステップバイステップ）

### ステップ1: 開発環境の確認

#### 1-1. 依存関係のインストール

```bash
cd /Users/yuta.matsui/Documents/project/pvt/cococo/cococo-site/corporate-site
npm install
```

#### 1-2. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:4321` を開き、現在の状態を確認してください。

#### 1-3. ファイルの確認

エディタで以下のファイルを開いて確認：
- `src/components/home/FeaturesSection.astro` - 開発対象ファイル
- `src/pages/index.astro` - 使用例（画像の最適化方法を参考）

---

### ステップ2: Feature 01（コンセプト）の画像追加

#### 2-1. 画像ファイルの準備

1. 画像ファイルを `src/assets/top/` に配置
   - 推奨ファイル名: `img_feature_01.jpg` または `img_feature_concept.jpg`
   - 形式: JPG, PNG, WebP のいずれか

#### 2-2. フロントマターに画像インポートを追加

`FeaturesSection.astro`の**1-2行目**（現在は空のフロントマター）に以下を追加：

```astro
---
import { getImage } from 'astro:assets';
import feature01Image from '../../assets/top/img_feature_01.jpg';

// Feature 01の画像を最適化
const optimizedFeature01Image = await getImage({
  src: feature01Image,
  format: 'webp',
  quality: 80,
});
---
```

**注意**: ファイル名は実際のファイル名に合わせて変更してください。

#### 2-3. HTMLに画像を追加

**37-39行目**の以下の部分：

```astro
<div class="features-section__feature-image">
  <!-- 画像は後で追加 -->
</div>
```

を以下に変更：

```astro
<div 
  class="features-section__feature-image"
  style={`background-image: url(${optimizedFeature01Image.src}); background-size: cover; background-position: center;`}
></div>
```

#### 2-4. 動作確認

ブラウザで画像が表示されることを確認してください。

**トラブルシューティング**:
- 画像が表示されない場合:
  - ファイルパスが正しいか確認（`../../assets/top/`から見た相対パス）
  - ファイル名の大文字小文字を確認
  - 開発サーバーを再起動（`Ctrl+C`で停止後、`npm run dev`で再起動）

---

### ステップ3: Feature 03（進め方）の画像追加

#### 3-1. 画像ファイルの準備

1. 画像ファイルを `src/assets/top/` に配置
   - 推奨ファイル名: `img_feature_03.jpg` または `img_feature_process.jpg`

#### 3-2. フロントマターに画像インポートを追加

既存のフロントマター（ステップ2で追加した部分）に以下を追加：

```astro
---
import { getImage } from 'astro:assets';
import feature01Image from '../../assets/top/img_feature_01.jpg';
import feature03Image from '../../assets/top/img_feature_03.jpg';

// Feature 01の画像を最適化
const optimizedFeature01Image = await getImage({
  src: feature01Image,
  format: 'webp',
  quality: 80,
});

// Feature 03の画像を最適化
const optimizedFeature03Image = await getImage({
  src: feature03Image,
  format: 'webp',
  quality: 80,
});
---
```

#### 3-3. HTMLに画像を追加

**107-109行目**の以下の部分：

```astro
<div class="features-section__feature-image">
  <!-- 画像は後で追加 -->
</div>
```

を以下に変更：

```astro
<div 
  class="features-section__feature-image"
  style={`background-image: url(${optimizedFeature03Image.src}); background-size: cover; background-position: center;`}
></div>
```

---

### ステップ4: Feature 02（特徴）のカードアイコン実装

#### 4-1. アイコンの準備

以下の2つの方法から選択：

**方法A: SVGファイルを`public/`に配置（推奨）**

1. SVGアイコンファイルを `public/` に配置
   - 例: `public/icon_feature_01.svg`, `public/icon_feature_02.svg` など
   - または共通のアイコン: `public/icon_feature.svg`

2. **62行目**の以下の部分：

```astro
<div class="features-section__card-icon"></div>
```

を以下に変更（共通アイコンの場合）：

```astro
<div class="features-section__card-icon">
  <img src="/icon_feature.svg" alt="" class="features-section__card-icon-img" />
</div>
```

**方法B: インラインSVGで実装**

```astro
<div class="features-section__card-icon">
  <svg width="100" height="100" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
    <!-- SVGの内容 -->
  </svg>
</div>
```

#### 4-2. アイコンのスタイル調整

既存のスタイル（**382-389行目**）を確認し、必要に応じて調整：

```css
.features-section__card-icon {
  width: 100px;
  height: 100px;
  background-color: #e0e0e0; /* 一時的な背景色、アイコン実装後は削除 */
  border-radius: 50%;
  margin-bottom: 17px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.features-section__card-icon-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
```

#### 4-3. 全カードにアイコンを追加

**67, 72, 77, 82行目**も同様にアイコンを追加してください。

---

### ステップ5: レスポンシブ対応

#### 5-1. ブレークポイントの確認

このプロジェクトで使用するブレークポイント：
- **モバイル**: 640px以下（デフォルト）
- **タブレット**: 768px以上（`@media (min-width: 768px)`）
- **デスクトップ**: 1024px以上（`@media (min-width: 1024px)`）

#### 5-2. コンテナのレスポンシブ対応

**137-143行目**の`.features-section__container`に以下を追加：

```css
.features-section__container {
  position: relative;
  max-width: 1440px;
  margin: 0 auto;
  padding: 0 214px; /* デスクトップ */
  z-index: 1;
}

/* タブレット（768px以上） */
@media (min-width: 768px) {
  .features-section__container {
    padding: 0 40px;
  }
}

/* デスクトップ（1024px以上） */
@media (min-width: 1024px) {
  .features-section__container {
    padding: 0 214px;
  }
}

/* モバイル（768px未満） */
@media (max-width: 767px) {
  .features-section__container {
    padding: 0 20px;
  }
}
```

#### 5-3. タイトルのレスポンシブ対応

**157-164行目**の`.features-section__title-main`に以下を追加：

```css
.features-section__title-main {
  font-family: 'Libre Baskerville', Georgia, 'Times New Roman', serif;
  font-weight: 400;
  font-size: 80px; /* デスクトップ */
  line-height: 1;
  color: var(--cococo-black, #0c0c0c);
  margin: 0;
}

/* タブレット */
@media (min-width: 768px) and (max-width: 1023px) {
  .features-section__title-main {
    font-size: 60px;
  }
}

/* モバイル */
@media (max-width: 767px) {
  .features-section__title-main {
    font-size: 40px;
  }
}
```

#### 5-4. イントロテキストのレスポンシブ対応

**188-193行目**の`.features-section__intro`に以下を追加：

```css
.features-section__intro {
  position: absolute;
  left: 732px; /* デスクトップ */
  top: 153px;
  width: 494px; /* デスクトップ */
}

/* タブレット */
@media (min-width: 768px) and (max-width: 1023px) {
  .features-section__intro {
    position: static;
    margin-top: var(--spacing-lg);
    width: 100%;
  }
}

/* モバイル */
@media (max-width: 767px) {
  .features-section__intro {
    position: static;
    margin-top: var(--spacing-md);
    width: 100%;
  }
}
```

#### 5-5. カードグリッドのレスポンシブ対応

**344-351行目**の`.features-section__feature-cards`に以下を追加：

```css
.features-section__feature-cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr); /* デスクトップ */
  grid-template-rows: auto auto;
  gap: 25px;
  max-width: 1012px;
  margin: 0 auto;
}

/* タブレット */
@media (min-width: 768px) and (max-width: 1023px) {
  .features-section__feature-cards {
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }
}

/* モバイル */
@media (max-width: 767px) {
  .features-section__feature-cards {
    grid-template-columns: 1fr;
    gap: var(--spacing-lg);
  }
}
```

#### 5-6. セクション全体のパディング調整

**118-125行目**の`.features-section`に以下を追加：

```css
.features-section {
  position: relative;
  min-height: 2838px; /* デスクトップ */
  padding-top: 407px; /* デスクトップ */
  padding-bottom: 100px;
  background-color: #f7f5f3;
  z-index: 10;
}

/* タブレット */
@media (min-width: 768px) and (max-width: 1023px) {
  .features-section {
    min-height: auto;
    padding-top: var(--spacing-3xl);
    padding-bottom: var(--spacing-2xl);
  }
}

/* モバイル */
@media (max-width: 767px) {
  .features-section {
    min-height: auto;
    padding-top: var(--spacing-2xl);
    padding-bottom: var(--spacing-xl);
  }
}
```

#### 5-7. アノテーションのレスポンシブ対応

**285-342行目**のアノテーションスタイルに以下を追加：

```css
/* モバイルではアノテーションを非表示または位置調整 */
@media (max-width: 767px) {
  .features-section__annotation {
    font-size: 12px;
    /* 位置を調整するか、非表示にする */
  }
  
  .features-section__annotation--01 {
    left: 20px;
    top: 20px;
  }
  
  /* 他のアノテーションも同様に調整 */
}
```

---

### ステップ6: アノテーションの位置調整（Feature 01）

#### 6-1. 画像を確認

ブラウザでFeature 01の画像を表示し、アノテーションの位置を確認してください。

#### 6-2. 位置の調整

**296-342行目**の各アノテーションの`left`と`top`の値を調整：

```css
.features-section__annotation--01 {
  left: 664px; /* 調整 */
  top: 444px;  /* 調整 */
}

.features-section__annotation--02 {
  font-weight: 700;
  font-size: 20px;
  left: 646px; /* 調整 */
  top: 467px;  /* 調整 */
}

/* 他のアノテーションも同様に調整 */
```

**調整方法**:
1. ブラウザの開発者ツール（F12）を開く
2. 要素を選択して、`left`と`top`の値を変更しながら位置を確認
3. 適切な位置が決まったら、コードに反映

---

### ステップ7: 動作確認とテスト

#### 7-1. ブラウザでの確認

以下のブラウザで確認：
- Chrome（最新版）
- Firefox（最新版）
- Safari（最新版）

#### 7-2. レスポンシブの確認

ブラウザの開発者ツールで以下のサイズを確認：
- **モバイル**: 375px, 414px
- **タブレット**: 768px, 1024px
- **デスクトップ**: 1280px, 1440px

#### 7-3. パフォーマンスの確認

- 画像がWebP形式で最適化されているか確認
- ページの読み込み速度を確認

---

## 使用可能なCSS変数一覧

`src/styles/_variables.scss`で定義されている変数：

### カラー
```css
--cococo-black: #0c0c0c;
--white: #ffffff;
--color-text: #111827;
--color-bg: #ffffff;
--color-bg-secondary: #f9fafb;
```

### フォント
```css
--font-family-base: 'Noto Sans JP', ...;
--font-family-serif: 'Libre Baskerville', ...;
```

### スペーシング
```css
--spacing-xs: 0.25rem;   /* 4px */
--spacing-sm: 0.5rem;    /* 8px */
--spacing-md: 1rem;      /* 16px */
--spacing-lg: 1.5rem;    /* 24px */
--spacing-xl: 2rem;      /* 32px */
--spacing-2xl: 3rem;     /* 48px */
--spacing-3xl: 4rem;     /* 64px */
```

### トランジション
```css
--transition-fast: 150ms ease-in-out;
--transition-base: 200ms ease-in-out;
--transition-slow: 300ms ease-in-out;
```

---

## トラブルシューティング（詳細版）

### エラー1: 画像が表示されない

**症状**: 画像が表示されず、背景が空白

**原因と解決方法**:

1. **ファイルパスが間違っている**
   ```astro
   // ❌ 間違い
   import image from '../assets/top/img.jpg';
   
   // ✅ 正しい（FeaturesSection.astroから見た場合）
   import image from '../../assets/top/img.jpg';
   ```

2. **ファイル名の大文字小文字が違う**
   - macOSは大文字小文字を区別しないが、本番環境では区別される
   - ファイル名はすべて小文字で統一することを推奨

3. **開発サーバーを再起動していない**
   ```bash
   # 開発サーバーを停止（Ctrl+C）
   # 再起動
   npm run dev
   ```

### エラー2: CSS変数が効かない

**症状**: CSS変数の値が適用されない

**原因と解決方法**:

1. **変数名が間違っている**
   ```css
   /* ❌ 間違い */
   color: var(--cococo-black);
   
   /* ✅ 正しい（フォールバック値付き） */
   color: var(--cococo-black, #0c0c0c);
   ```

2. **グローバルスタイルが読み込まれていない**
   - `src/layouts/Layout.astro`で`main.scss`がインポートされているか確認

### エラー3: レスポンシブが効かない

**症状**: メディアクエリが適用されない

**原因と解決方法**:

1. **メディアクエリの記述が間違っている**
   ```css
   /* ❌ 間違い */
   @media (min-width: 768) { }
   
   /* ✅ 正しい */
   @media (min-width: 768px) { }
   ```

2. **ビューポートメタタグが設定されていない**
   - `src/layouts/Layout.astro`の`<meta name="viewport">`を確認

3. **ブラウザのキャッシュ**
   - ハードリロード（Ctrl+Shift+R または Cmd+Shift+R）

### エラー4: スタイルが適用されない

**症状**: 追加したスタイルが反映されない

**原因と解決方法**:

1. **スコープ付きCSSの確認**
   - ブラウザの開発者ツールで実際のクラス名を確認
   - 例: `.features-section__title` → `.features-section__title.astro-xxxxx`

2. **CSSの優先度**
   - より具体的なセレクタを使用
   - 必要に応じて`:global()`を使用（ただし推奨されない）

### エラー5: ビルドエラー

**症状**: `npm run build`でエラーが発生

**原因と解決方法**:

1. **型エラー**
   ```bash
   # TypeScriptの型チェックを確認
   npm run build
   ```

2. **画像のインポートエラー**
   - ファイルパスを確認
   - ファイルが存在するか確認

---

## 実装のチェックポイント

各ステップ完了時に確認：

### ステップ2完了時
- [ ] Feature 01の画像が表示される
- [ ] 画像がWebP形式で最適化されている（開発者ツールのNetworkタブで確認）

### ステップ3完了時
- [ ] Feature 03の画像が表示される
- [ ] 両方の画像が正しく表示される

### ステップ4完了時
- [ ] 全5つのカードにアイコンが表示される
- [ ] アイコンのサイズが適切

### ステップ5完了時
- [ ] モバイル（375px）でレイアウトが崩れない
- [ ] タブレット（768px）でレイアウトが適切
- [ ] デスクトップ（1440px）でレイアウトが適切
- [ ] テキストが読みやすい
- [ ] 画像が適切に表示される

### ステップ6完了時
- [ ] アノテーションが画像上の適切な位置に表示される
- [ ] レスポンシブでも位置が適切（または非表示）

### 最終確認
- [ ] 複数のブラウザで動作確認済み
- [ ] パフォーマンスに問題がない
- [ ] アクセシビリティを考慮（alt属性など）
- [ ] コードが読みやすい（コメント付き）
- [ ] CSS変数を使用している
- [ ] BEM命名規則に従っている

---

## コーディング規約

### 1. ファイル命名規則

- **コンポーネント**: PascalCase（例: `FeaturesSection.astro`）
- **画像ファイル**: スネークケース（例: `bg_top_mv.jpg`）
- **スタイルファイル**: スネークケース（例: `_variables.scss`）

### 2. CSSクラス命名規則

**BEM（Block Element Modifier）方式**を使用：

```css
/* Block */
.features-section { }

/* Element */
.features-section__title { }
.features-section__feature { }

/* Modifier */
.features-section__feature--01 { }
.features-section__card--secondary { }
```

### 3. スタイリングの原則

#### スコープ付きCSSを使用

各コンポーネント内の`<style>`タグは自動的にスコープされます：

```astro
<style>
  /* このスタイルはこのコンポーネントにのみ適用される */
  .features-section {
    padding: 2rem;
  }
</style>
```

#### CSS変数の使用

`src/styles/_variables.scss`で定義されたCSS変数を使用：

```css
.features-section {
  color: var(--cococo-black, #0c0c0c);
  font-family: var(--font-family-base);
  padding: var(--spacing-xl);
}
```

#### スペーシングの管理

固定値ではなく、CSS変数を使用：

```css
/* ✅ 良い例 */
.features-section {
  margin-bottom: var(--spacing-xl);
  padding: var(--spacing-lg);
}

/* ❌ 悪い例 */
.features-section {
  margin-bottom: 32px;
  padding: 24px;
}
```

### 4. 画像の扱い

#### `public/`に配置する場合（SVG、アイコンなど）

```astro
<img src="/icon_line.svg" alt="" class="icon" />
```

#### `src/assets/`に配置する場合（最適化が必要な画像）

```astro
---
import { getImage } from 'astro:assets';
import bgImage from '../../assets/top/bg_top_mv.jpg';

const optimizedImage = await getImage({
  src: bgImage,
  format: 'webp',
  quality: 80,
});
---

<div style={`background-image: url(${optimizedImage.src});`}></div>
```

**参考**: `IMAGE_GUIDE.md`を参照

### 5. メディアクエリ

モバイルファーストアプローチを使用：

```css
/* ベーススタイル（モバイル） */
.features-section {
  padding: var(--spacing-md);
}

/* タブレット以上（768px以上） */
@media (min-width: 768px) {
  .features-section {
    padding: var(--spacing-lg);
  }
}

/* デスクトップ以上（1024px以上） */
@media (min-width: 1024px) {
  .features-section {
    padding: var(--spacing-xl);
  }
}
```

**参考**: `MEDIA_QUERIES_GUIDE.md`を参照

### 6. JavaScriptの使用

クライアントサイドのJavaScriptが必要な場合：

```astro
<script>
  // クライアントサイドで実行される
  document.addEventListener('DOMContentLoaded', () => {
    // 処理
  });
</script>
```

### 7. コメント

コードの可読性を高めるため、適切にコメントを記述：

```astro
<!-- Feature 01: コンセプト -->
<div class="features-section__feature features-section__feature--01">
  <!-- ... -->
</div>
```

```css
/* Feature 01: コンセプトセクション */
.features-section__feature--01 {
  /* ... */
}
```

---

## 参考実装ファイル

実装時に参考にできる既存ファイル：

### 画像の最適化例
**ファイル**: `src/pages/index.astro` (6-14行目)
```astro
import { getImage } from 'astro:assets';
import bgTopMv from '../assets/top/bg_top_mv.jpg';

const optimizedImage = await getImage({
  src: bgTopMv,
  format: 'webp',
  quality: 80,
});
```

### シンプルなコンポーネント例
**ファイル**: `src/components/home/HeroContent.astro`
- 基本的なコンポーネント構造
- スコープ付きCSSの使用例

### インタラクティブなコンポーネント例
**ファイル**: `src/components/home/ServicesSection.astro`
- アコーディオン機能の実装
- JavaScriptの使用例

---

## 補足情報（必要に応じて参照）

### プロジェクト内のガイドドキュメント

詳細が必要な場合のみ参照：

- **`CSS_BEST_PRACTICES.md`** - CSS管理の詳細
- **`SPACING_GUIDE.md`** - スペーシング管理の詳細
- **`MEDIA_QUERIES_GUIDE.md`** - メディアクエリの詳細
- **`IMAGE_GUIDE.md`** - 画像の扱いの詳細
- **`SVG_USAGE_GUIDE.md`** - SVGの扱いの詳細

### 外部リソース

- [Astro公式ドキュメント](https://docs.astro.build/)
- [Astro Styling Guide](https://docs.astro.build/en/guides/styling/)
- [Astro Images Guide](https://docs.astro.build/en/guides/images/)

---

## このガイドの使い方

### ✅ このガイドだけで作業できます

このガイドには以下が含まれています：
- ✅ 開発環境のセットアップ手順
- ✅ ステップバイステップの実装手順
- ✅ 具体的なコード例（行番号付き）
- ✅ 使用可能なCSS変数一覧
- ✅ 詳細なトラブルシューティング
- ✅ 各ステップのチェックポイント

### 📝 作業の進め方

1. **ステップ1から順番に進める**
   - 各ステップには具体的な手順とコード例が記載されています
   - 行番号を参考に、該当箇所を編集してください

2. **チェックポイントで確認**
   - 各ステップ完了時にチェックリストを確認
   - 問題があればトラブルシューティングを参照

3. **困ったときは**
   - まず「トラブルシューティング（詳細版）」を確認
   - それでも解決しない場合は、参考実装ファイルを確認
   - それでも解決しない場合は、チームメンバーに質問

### 🎯 重要なポイント

- **行番号を参考に**: コード例には行番号が記載されていますが、実際のファイルの行番号と異なる場合があります。クラス名やコメントで該当箇所を探してください。
- **段階的に実装**: 一度にすべてを実装せず、ステップごとに動作確認をしてください。
- **ブラウザで確認**: コードを変更したら、必ずブラウザで確認してください。

---

**このガイドを見ながら、安心して開発を進めてください！🚀**

