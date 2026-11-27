/**
 * check-site.mjs
 * Post-build verification of dist/: checks every generated HTML page for
 * headings, meta/SEO tags, leaked JS artifacts, and broken internal links/assets.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const DIST_DIR = resolve('dist');
const EXPECTED_PAGES = 24;
const errors = [];

function walkHtml(dir, list = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walkHtml(full, list);
    else if (entry.endsWith('.html')) list.push(full);
  }
  return list;
}

function resolveDistTarget(rawRef) {
  const clean = rawRef.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return join(DIST_DIR, 'index.html');
  const rel = clean.replace(/^\/+/, '');
  const exact = join(DIST_DIR, rel);
  if (existsSync(exact) && statSync(exact).isFile()) return exact;
  const asDir = join(DIST_DIR, rel, 'index.html');
  if (existsSync(asDir) && statSync(asDir).isFile()) return asDir;
  const asHtml = join(DIST_DIR, `${rel}.html`);
  if (existsSync(asHtml) && statSync(asHtml).isFile()) return asHtml;
  return null;
}

if (!existsSync(DIST_DIR)) {
  console.error('dist/ directory not found. Run `npm run build` first.');
  process.exit(1);
}

const htmlFiles = walkHtml(DIST_DIR).sort();
if (htmlFiles.length !== EXPECTED_PAGES) {
  errors.push(`Expected ${EXPECTED_PAGES} HTML pages in dist/, found ${htmlFiles.length}.`);
}

let checkedRefs = 0;

for (const file of htmlFiles) {
  const label = relative(DIST_DIR, file).replace(/\\/g, '/');
  const html = readFileSync(file, 'utf8');

  const h1Matches = html.match(/<h1\b[^>]*>/gi) || [];
  if (h1Matches.length !== 1) {
    errors.push(`${label}: expected exactly 1 <h1>, found ${h1Matches.length}.`);
  }

  const titleMatch = html.match(/<title>([^<]+)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    errors.push(`${label}: missing or empty <title>.`);
  }

  const descMatch = html.match(/<meta\s+[^>]*name=["']description["'][^>]*content=["']([^"']+)["'][^>]*>/i)
    || html.match(/<meta\s+[^>]*content=["']([^"']+)["'][^>]*name=["']description["'][^>]*>/i);
  if (!descMatch || !descMatch[1].trim()) {
    errors.push(`${label}: missing or empty meta description.`);
  }

  if (!/<link\s+[^>]*rel=["']canonical["'][^>]*href=["'][^"']+["'][^>]*>/i.test(html)) {
    errors.push(`${label}: missing <link rel="canonical">.`);
  }

  for (const lang of ['en', 'id', 'x-default']) {
    const re = new RegExp(`<link\\s+[^>]*rel=["']alternate["'][^>]*hreflang=["']${lang}["'][^>]*href=["'][^"']+["'][^>]*>`, 'i');
    if (!re.test(html)) {
      errors.push(`${label}: missing hreflang="${lang}".`);
    }
  }

  for (const bad of ['undefined', '[object', 'NaN']) {
    if (html.includes(bad)) {
      errors.push(`${label}: contains forbidden output "${bad}".`);
    }
  }

  const refRegex = /\b(?:src|href)=["']([^"']+)["']/gi;
  for (const match of html.matchAll(refRegex)) {
    const ref = match[1].trim();
    if (!ref || ref.startsWith('#') || /^(?:https?:|mailto:|tel:|data:)/i.test(ref)) continue;
    checkedRefs += 1;
    if (!resolveDistTarget(ref)) {
      errors.push(`${label}: broken internal ref "${ref}".`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Site check failed with ${errors.length} error(s):`);
  errors.forEach((msg) => console.error(` - ${msg}`));
  process.exit(1);
}

console.log(`Site check passed: ${htmlFiles.length} HTML pages, ${checkedRefs} internal refs verified.`);
