# メディアクエリ管理ガイド（CSS統一版）

CSSに統一する場合のメディアクエリ管理方法を説明します。

## 📋 ブレークポイントの定義

`variables.css`でブレークポイントをCSS変数として定義していますが、**CSS変数はメディアクエリ内で直接使用できません**。そのため、以下の値を直接記述します：

```css
/* ブレークポイント（variables.cssと同期） */
/* sm: 640px */
/* md: 768px */
/* lg: 1024px */
/* xl: 1280px */
/* 2xl: 1536px */
```

## 🎯 管理方法

### 方法1: 各コンポーネント内で直接記述（推奨）

各`.astro`コンポーネント内でメディアクエリを記述します。スコープ付きCSSの利点を活かせます。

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

**メリット:**
- コンポーネントごとにスタイルが完結
- スコープ付きCSSの利点を活かせる
- メンテナンスが容易

**デメリット:**
- ブレークポイントの値を毎回記述する必要がある
- タイプミスの可能性

### 方法2: コメントでブレークポイントを明示

メディアクエリにコメントを追加して、どのブレークポイントかを明示します。

```css
@media (min-width: 768px) {  /* md */
  .card {
    max-width: 400px;
  }
}

@media (min-width: 1024px) {  /* lg */
  .card {
    padding: var(--spacing-lg);
  }
}
```

### 方法3: グローバルスタイルで定義

よく使うパターンは、`base.css`や`utilities.css`でグローバルに定義します。

```css
/* base.css または utilities.css */
@media (min-width: 768px) {
  section {
    margin: var(--spacing-2xl) 0;
    padding: var(--spacing-xl) 0;
  }
}
```

## 📝 ベストプラクティス

### 1. 一貫性を保つ

プロジェクト全体で同じブレークポイントの値を使用します。変更が必要な場合は、`variables.css`のコメントと実際の使用箇所を同時に更新します。

### 2. モバイルファーストアプローチ

`min-width`を使用したモバイルファーストアプローチを推奨します。

```css
/* ✅ 推奨: モバイルファースト */
.card {
  width: 100%;
}

@media (min-width: 768px) {
  .card {
    max-width: 400px;
  }
}

/* ❌ 非推奨: デスクトップファースト */
.card {
  max-width: 400px;
}

@media (max-width: 767px) {
  .card {
    width: 100%;
  }
}
```

### 3. コメントでブレークポイントを明示

メディアクエリにコメントを追加して、可読性を向上させます。

```css
/* タブレット以上（768px以上） */
@media (min-width: 768px) {
  /* ... */
}

/* デスクトップ以上（1024px以上） */
@media (min-width: 1024px) {
  /* ... */
}
```

### 4. よく使うパターンはユーティリティクラス化

頻繁に使用するレスポンシブパターンは、`utilities.css`でユーティリティクラスとして定義します。

```css
/* utilities.css */
.flex-responsive {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

@media (min-width: 768px) {
  .flex-responsive {
    flex-direction: row;
  }
}
```

## 🔍 ブレークポイントの変更方法

ブレークポイントの値を変更する必要がある場合：

1. `variables.css`のコメントを更新
2. プロジェクト全体で該当する値を検索・置換
3. `media-queries.css`のコメントも更新

```bash
# 例: 768pxを800pxに変更する場合
# プロジェクト全体で検索
grep -r "768px" src/
```

## 📚 参考

- `src/styles/variables.css` - ブレークポイントの定義（コメント）
- `src/styles/media-queries.css` - メディアクエリのリファレンス
- `src/styles/base.css` - グローバルなレスポンシブスタイル
- `src/styles/utilities.css` - レスポンシブユーティリティクラス

## ⚠️ 注意事項

- CSS変数はメディアクエリ内で直接使用できないため、数値を直接記述する必要があります
- ブレークポイントの値を変更する場合は、プロジェクト全体を確認してください
- 一貫性を保つために、コメントでブレークポイントを明示することを推奨します

