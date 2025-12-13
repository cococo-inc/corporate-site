// @ts-check
import { defineConfig } from 'astro/config';

import netlify from '@astrojs/netlify';

import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  // OGP/Canonical の絶対URL生成に使用（例: https://cococo.co.jp ）
  // 環境変数 SITE_URL があればそれを採用。未設定でもビルドは可能（相対URLで出力）。
  site: process.env.SITE_URL ?? 'https://www.cococo.onl',
  adapter: netlify(),
  integrations: [react(), sitemap()],
  build: {
    inlineStylesheets: 'always',
  }
});