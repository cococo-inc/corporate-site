import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const SRC_PAGES_DIR = path.join(ROOT, 'src/pages');
const SRC_LAYOUT_FILE = path.join(ROOT, 'src/layouts/Layout.astro');
const SRC_HEADER_FILE = path.join(ROOT, 'src/components/layout/Header.astro');
const SRC_FOOTER_FILE = path.join(ROOT, 'src/components/layout/Footer.astro');
const HERO_FILE = path.join(ROOT, 'src/components/home/HeroContent.astro');
const HOME_CONTACT_SECTION_FILE = path.join(ROOT, 'src/components/home/ContactSection.astro');
const CONTACT_REACT_FILE = path.join(ROOT, 'src/components/contact/ContactSection.tsx');
const DIST_DIR = path.join(ROOT, 'dist');

function readText(filePath) {
  return fs.readFileSync(filePath, 'utf8');
}

function exists(filePath) {
  try {
    fs.accessSync(filePath);
    return true;
  } catch {
    return false;
  }
}

function csvEscape(value) {
  const s = String(value ?? '');
  if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function toCsv(rows, headers) {
  return [
    headers.map(csvEscape).join(','),
    ...rows.map((row) => headers.map((h) => csvEscape(row[h])).join(',')),
  ].join('\n');
}

function stripTags(htmlish) {
  return String(htmlish ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseHrefTextPairs(text) {
  const out = [];
  const re = /<a\b[^>]*\bhref\s*=\s*"([^"]+)"[^>]*>([\s\S]*?)<\/a>/g;
  let m;
  while ((m = re.exec(text))) {
    const href = m[1].trim();
    const label = stripTags(m[2]);
    out.push({ href, label });
  }
  return out;
}

function parseLayoutDefaults(layoutText) {
  const title = layoutText.match(/\btitle\s*=\s*"([^"]+)"/)?.[1] ?? '';
  const description = layoutText.match(/\bdescription\s*=\s*"([^"]+)"/)?.[1] ?? '';
  const image = layoutText.match(/\bimage\s*=\s*"([^"]+)"/)?.[1] ?? '';
  return { title, description, image };
}

function collectConstStrings(fileText) {
  const vars = {};
  const re = /\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*(["'])([\s\S]*?)\2\s*;/g;
  let m;
  while ((m = re.exec(fileText))) {
    vars[m[1]] = m[3];
  }
  return vars;
}

function readAttr(attrs, name, constStrings = {}) {
  // name="..."
  {
    const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'm'));
    if (m) return m[1];
  }
  // name={'...'} or name={"..."}
  {
    const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*\\{\\s*["']([^"']*)["']\\s*\\}`, 'm'));
    if (m) return m[1];
  }
  // name={var}
  {
    const m = attrs.match(new RegExp(`\\b${name}\\s*=\\s*\\{\\s*([A-Za-z_$][\\w$]*)\\s*\\}`, 'm'));
    if (m && constStrings[m[1]] != null) return constStrings[m[1]];
  }
  return undefined;
}

function parsePageLayoutProps(pageText, layoutDefaults) {
  const constStrings = collectConstStrings(pageText);
  const layoutTag = pageText.match(/<Layout\b([\s\S]*?)>/m)?.[1] ?? '';
  const title = readAttr(layoutTag, 'title', constStrings) ?? layoutDefaults.title;
  const description = readAttr(layoutTag, 'description', constStrings) ?? layoutDefaults.description;
  const image = readAttr(layoutTag, 'image', constStrings) ?? layoutDefaults.image;
  return { title, description, image };
}

function resolveImportPath(fromFile, importPath) {
  if (!importPath.startsWith('.') && !importPath.startsWith('/')) return null;
  const base = path.dirname(fromFile);
  const abs = path.resolve(base, importPath);
  if (exists(abs)) return abs;
  if (exists(`${abs}.astro`)) return `${abs}.astro`;
  if (exists(`${abs}.tsx`)) return `${abs}.tsx`;
  if (exists(`${abs}.ts`)) return `${abs}.ts`;
  if (exists(`${abs}.js`)) return `${abs}.js`;
  return null;
}

function getFirstH1FromFile(filePath, visited = new Set()) {
  if (!filePath || visited.has(filePath)) return '';
  visited.add(filePath);
  if (!exists(filePath)) return '';
  const text = readText(filePath);

  const h1 = text.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/m);
  if (h1) return stripTags(h1[1]);

  // SectionHeader level="h1" + titleMain
  const sectionHeaderTag = text.match(/<SectionHeader\b([\s\S]*?)\/>/m)?.[1];
  if (sectionHeaderTag) {
    const level = readAttr(sectionHeaderTag, 'level', {});
    if (level === 'h1') {
      const titleMain = readAttr(sectionHeaderTag, 'titleMain', collectConstStrings(text));
      if (titleMain) return stripTags(titleMain);
    }
  }

  // Try first-level imported astro components
  const importRe = /^\s*import\s+[\s\S]*?\s+from\s+["']([^"']+)["'];/gm;
  let m;
  while ((m = importRe.exec(text))) {
    const resolved = resolveImportPath(filePath, m[1]);
    if (resolved && resolved.endsWith('.astro')) {
      const nested = getFirstH1FromFile(resolved, visited);
      if (nested) return nested;
    }
  }
  return '';
}

function routeFromPageFile(filename) {
  if (filename === 'index.astro') return '/';
  return `/${filename.replace(/\.astro$/, '')}`;
}

function listPageFiles() {
  return fs
    .readdirSync(SRC_PAGES_DIR)
    .filter((f) => f.endsWith('.astro'))
    .sort();
}

function listDistRoutes() {
  if (!exists(DIST_DIR)) return [];
  const routes = new Set();
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.isFile() && ent.name === 'index.html') {
        const relDir = path.relative(DIST_DIR, path.dirname(p));
        if (!relDir || relDir === '.') routes.add('/');
        else routes.add(`/${relDir.replace(/\\/g, '/')}`);
      }
    }
  };
  walk(DIST_DIR);
  return [...routes].sort();
}

function parseHeroCtas(heroText) {
  const pairs = parseHrefTextPairs(heroText);
  // heuristic: first two anchors inside hero are CTAs
  const [a, b] = pairs;
  return {
    primary_text: a?.label ?? '',
    primary_url: a?.href ?? '',
    secondary_text: b?.label ?? '',
    secondary_url: b?.href ?? '',
  };
}

function summarizeLinks(pairs) {
  // text:href | text:href
  return pairs.map((p) => `${p.label}:${p.href}`).join(' | ');
}

function parseContactFormSpec(tsxText) {
  const schemaBlock = tsxText.match(/const\s+schema\s*=\s*z\.object\(\{([\s\S]*?)\}\);/m)?.[1] ?? '';
  const keyRe = /^\s*([A-Za-z_$][\w$]*)\s*:\s*z\./gm;
  const keys = [];
  let m;
  while ((m = keyRe.exec(schemaBlock))) keys.push(m[1]);
  const optional = new Set();
  for (const k of keys) {
    const line = schemaBlock.match(new RegExp(`^\\s*${k}\\s*:\\s*([\\s\\S]*?)\\n`, 'm'))?.[1] ?? '';
    if (line.includes('.optional(') || line.includes('.optional()')) optional.add(k);
  }
  return {
    form_name: 'contact',
    required: keys.filter((k) => !optional.has(k)).join(' | '),
    optional: keys.filter((k) => optional.has(k)).join(' | '),
    submission: 'Netlify Forms (data-netlify=true) + fetch POST "/" (x-www-form-urlencoded)',
    notes:
      'URLクエリ purpose=material/consultation で目的をプリセット。完了後にPDF(/pdf/cococo_会社紹介資料_202510.pdf)のDL導線あり。',
  };
}

function main() {
  const layoutDefaults = parseLayoutDefaults(readText(SRC_LAYOUT_FILE));

  const headerLinks = summarizeLinks(parseHrefTextPairs(readText(SRC_HEADER_FILE)));
  const footerLinks = summarizeLinks(parseHrefTextPairs(readText(SRC_FOOTER_FILE)));

  const heroCtas = parseHeroCtas(readText(HERO_FILE));
  const homeContactCtas = parseHrefTextPairs(readText(HOME_CONTACT_SECTION_FILE));
  const homeContactPrimary = homeContactCtas.find((x) => x.label.includes('無料相談')) ?? homeContactCtas[0];
  const homeContactSecondary = homeContactCtas.find((x) => x.label.includes('資料')) ?? homeContactCtas[1];

  const contactFormSpec = parseContactFormSpec(readText(CONTACT_REACT_FILE));

  const pageFiles = listPageFiles();
  const srcRoutes = pageFiles.map(routeFromPageFile);
  const distRoutes = listDistRoutes();
  const distOnlyRoutes = distRoutes.filter((r) => !srcRoutes.includes(r));

  const rows = [];

  for (const file of pageFiles) {
    const abs = path.join(SRC_PAGES_DIR, file);
    const route = routeFromPageFile(file);
    const pageText = readText(abs);
    const meta = parsePageLayoutProps(pageText, layoutDefaults);
    const h1 = getFirstH1FromFile(abs);

    const isHome = route === '/';
    const isContact = route === '/contact';
    const isPrivacy = route === '/privacy-policy';

    const baseRow = {
      type: 'page',
      path_or_url: route,
      source_file: path.relative(ROOT, abs),
      title_meta: meta.title,
      description_meta: meta.description,
      og_title: meta.title,
      og_description: meta.description,
      og_image: meta.image,
      twitter_card: 'summary_large_image',
      twitter_title: meta.title,
      twitter_description: meta.description,
      twitter_image: meta.image,
      h1,
      primary_cta_text: '',
      primary_cta_url: '',
      secondary_cta_text: '',
      secondary_cta_url: '',
      header_links: headerLinks,
      footer_links: footerLinks,
      form_name: '',
      form_fields_required: '',
      form_fields_optional: '',
      form_submission: '',
      notes: '',
    };

    if (isHome) {
      baseRow.primary_cta_text = heroCtas.primary_text;
      baseRow.primary_cta_url = heroCtas.primary_url;
      baseRow.secondary_cta_text = heroCtas.secondary_text;
      baseRow.secondary_cta_url = heroCtas.secondary_url;
      baseRow.notes =
        'TOP内に #company セクションあり。TOPのContactセクションにもCTA(無料相談/資料請求)あり。';
    } else if (isContact) {
      baseRow.primary_cta_text = '送信（お問い合わせフォーム）';
      baseRow.primary_cta_url = route;
      baseRow.form_name = contactFormSpec.form_name;
      baseRow.form_fields_required = contactFormSpec.required;
      baseRow.form_fields_optional = contactFormSpec.optional;
      baseRow.form_submission = contactFormSpec.submission;
      baseRow.notes = contactFormSpec.notes;
    } else if (isPrivacy) {
      baseRow.notes = '本文内に問い合わせ窓口メール info@cococo.co.jp を掲載。';
    }

    rows.push(baseRow);
  }

  // セクション（アンカー）も資料用に追加
  rows.push({
    type: 'section',
    path_or_url: '/#company',
    source_file: 'src/components/home/CompanySection.astro',
    title_meta: '',
    description_meta: '',
    og_title: '',
    og_description: '',
    og_image: '',
    twitter_card: '',
    twitter_title: '',
    twitter_description: '',
    twitter_image: '',
    h1: '',
    primary_cta_text: '',
    primary_cta_url: '',
    secondary_cta_text: '',
    secondary_cta_url: '',
    header_links: headerLinks,
    footer_links: footerLinks,
    form_name: '',
    form_fields_required: '',
    form_fields_optional: '',
    form_submission: '',
    notes: 'ヘッダーナビ「会社概要」が遷移するアンカー。会社情報(住所/役員/電話等)の一次ソース。',
  });

  // Layout.astro 側の Footer props にあるが実装されていない/参照されていないリンクのメモ
  rows.push({
    type: 'planned',
    path_or_url: '/terms',
    source_file: 'src/layouts/Layout.astro',
    title_meta: '',
    description_meta: '',
    og_title: '',
    og_description: '',
    og_image: '',
    twitter_card: '',
    twitter_title: '',
    twitter_description: '',
    twitter_image: '',
    h1: '',
    primary_cta_text: '',
    primary_cta_url: '',
    secondary_cta_text: '',
    secondary_cta_url: '',
    header_links: headerLinks,
    footer_links: footerLinks,
    form_name: '',
    form_fields_required: '',
    form_fields_optional: '',
    form_submission: '',
    notes:
      'Layout.astro で Footer に links props（/terms 含む）を渡しているが、Footer.astro は現状 props を参照していない。ページ実体も未作成。',
  });

  for (const r of distOnlyRoutes) {
    rows.push({
      type: 'dist_only',
      path_or_url: r,
      source_file: '',
      title_meta: '',
      description_meta: '',
      og_title: '',
      og_description: '',
      og_image: '',
      twitter_card: '',
      twitter_title: '',
      twitter_description: '',
      twitter_image: '',
      h1: '',
      primary_cta_text: '',
      primary_cta_url: '',
      secondary_cta_text: '',
      secondary_cta_url: '',
      header_links: '',
      footer_links: '',
      form_name: '',
      form_fields_required: '',
      form_fields_optional: '',
      form_submission: '',
      notes: 'dist/ にのみ存在（ビルド成果物が古い可能性あり）。公開ルートとして残すか要確認。',
    });
  }

  const headers = [
    'type',
    'path_or_url',
    'source_file',
    'title_meta',
    'description_meta',
    'og_title',
    'og_description',
    'og_image',
    'twitter_card',
    'twitter_title',
    'twitter_description',
    'twitter_image',
    'h1',
    'primary_cta_text',
    'primary_cta_url',
    'secondary_cta_text',
    'secondary_cta_url',
    'header_links',
    'footer_links',
    'form_name',
    'form_fields_required',
    'form_fields_optional',
    'form_submission',
    'notes',
  ];

  const csv = toCsv(rows, headers);
  fs.writeFileSync(path.join(ROOT, 'site_inventory.csv'), csv, 'utf8');

  // Link inventory (docs拡充用)
  const linkSources = [
    SRC_LAYOUT_FILE,
    SRC_HEADER_FILE,
    SRC_FOOTER_FILE,
    HERO_FILE,
    HOME_CONTACT_SECTION_FILE,
    CONTACT_REACT_FILE,
    ...pageFiles.map((f) => path.join(SRC_PAGES_DIR, f)),
  ];

  const srcPageSet = new Set(srcRoutes);
  const publicDir = path.join(ROOT, 'public');

  const linkRows = [];
  for (const src of linkSources) {
    if (!exists(src)) continue;
    const txt = readText(src);
    for (const { href, label } of parseHrefTextPairs(txt)) {
      const isExternal = /^https?:\/\//i.test(href);
      const isHash = href.startsWith('#') || href.includes('#');
      const isInternal = href.startsWith('/') && !isExternal;

      const internalPathOnly = isInternal ? href.split('?')[0].split('#')[0] : '';
      const internalExistsAsPage = isInternal ? srcPageSet.has(internalPathOnly) : '';

      let existsInPublic = '';
      if (isInternal && internalPathOnly.startsWith('/')) {
        const p = path.join(publicDir, internalPathOnly.replace(/^\//, ''));
        existsInPublic = exists(p) ? 'yes' : 'no';
      }

      linkRows.push({
        from_file: path.relative(ROOT, src),
        link_text: label,
        href,
        kind: isExternal ? 'external' : isInternal ? 'internal' : isHash ? 'hash' : 'other',
        internal_page_exists: internalExistsAsPage === '' ? '' : internalExistsAsPage ? 'yes' : 'no',
        public_asset_exists: existsInPublic,
        notes:
          isInternal && internalExistsAsPage === false
            ? 'src/pages に実体なし（ルーティング/リダイレクト/今後追加予定の可能性）'
            : '',
      });
    }
  }

  const linkHeaders = [
    'from_file',
    'link_text',
    'href',
    'kind',
    'internal_page_exists',
    'public_asset_exists',
    'notes',
  ];
  fs.writeFileSync(path.join(ROOT, 'link_inventory.csv'), toCsv(linkRows, linkHeaders), 'utf8');
}

main();


