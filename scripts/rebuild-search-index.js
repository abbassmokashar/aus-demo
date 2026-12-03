const fs = require('fs');
const path = require('path');
const { pages } = require('./seo-config');
const { destinations } = require('./rewrite-webflow-urls');
const { listHtml, repositoryUrl } = require('./rewrite-github-urls');

const root = path.resolve(__dirname, '..');
const sourceByRoute = new Map(Object.entries(destinations).map(([source, route]) => [route, source]));
const retiredSearchContent = /abb?ass\s+mokashar|\bcito\b|(?:chief\s+)?information\s*(?:&|and)?\s*technology\s+officer/i;

function decodeText(value) {
  const named = {
    amp: '&', apos: "'", quot: '"', nbsp: ' ', ndash: '–', mdash: '—',
    rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', bull: '•'
  };
  return String(value)
    .replace(/<br\s*\/?\s*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_match, number) => String.fromCodePoint(Number(number)))
    .replace(/&#x([\da-f]+);/gi, (_match, number) => String.fromCodePoint(parseInt(number, 16)))
    .replace(/&([a-z]+);/gi, (match, name) => named[name.toLowerCase()] ?? match)
    .replace(/\s+/g, ' ')
    .trim();
}

function sourceForRoute(route) {
  if (route === '/') return 'index.html';
  return sourceByRoute.get(route) || null;
}

const landingPageCategories = {
  '/study-in-switzerland': 'Admissions',
  '/study-in-switzerland-v2': 'Admissions',
  '/aviation-management': 'Programs',
  '/aviation-management-specialization': 'Programs',
  '/veterans-study-in-switzerland': 'Admissions'
};

function categoryForRoute(route) {
  if (landingPageCategories[route]) return landingPageCategories[route];
  if (route === '/') return 'Home';
  if (['/programs', '/find-your-program', '/compare-specializations'].includes(route) || /^\/(?:bachelors-degree|masters-degree)\//.test(route) || route === '/doctorate-in-business-administration' || route === '/swiss-federal-diploma-business-administration') return 'Programs';
  if (route === '/cost-calculator') return 'Tuition & Scholarships';
  if (/^\/(?:admissions|english-language|international|transfer|study-in-switzerland|veterans-study-in-switzerland)/.test(route)) return 'Admissions';
  if (/^\/tuition/.test(route)) return 'Tuition & Scholarships';
  if (/^\/(?:careers|alumni)/.test(route)) return 'Careers & Outcomes';
  if (/^\/(?:student|campus|housing|living)/.test(route)) return 'Student Life';
  return 'About';
}

function searchableText(html) {
  let body = html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || html;
  body = body
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/gi, ' ');
  const fragments = [];
  for (const match of body.matchAll(/<(?:h[1-6]|p|li|dt|dd|th|td|figcaption|blockquote)\b[^>]*>([\s\S]*?)<\/(?:h[1-6]|p|li|dt|dd|th|td|figcaption|blockquote)>/gi)) {
    const text = decodeText(match[1]);
    if (text && !retiredSearchContent.test(text) && !fragments.includes(text)) fragments.push(text);
  }
  return fragments.join(' ').replace(/\s+/g, ' ').trim();
}

function pageTitle(html, fallback) {
  const heading = decodeText(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || '');
  return heading || fallback.replace(/\s*\|[\s\S]*$/, '');
}

function pageEntries() {
  const entries = [];
  for (const [route, meta] of Object.entries(pages)) {
    if (meta.noindex) continue;
    const source = sourceForRoute(route);
    if (!source) throw new Error(`No source page is mapped to ${route}.`);
    const html = fs.readFileSync(path.join(root, source), 'utf8');
    entries.push({
      route,
      title: pageTitle(html, meta.title),
      cat: categoryForRoute(route),
      keys: searchableText(html)
    });
  }

  const faqSource = sourceForRoute('/faq');
  const faqHtml = fs.readFileSync(path.join(root, faqSource), 'utf8');
  for (const match of faqHtml.matchAll(/<button\b[^>]*class="[^"]*faq-q[^"]*"[^>]*>([\s\S]*?)<span\b[^>]*class="faq-icon"[\s\S]*?<\/button>\s*<div\b[^>]*class="[^"]*faq-a[^"]*"[^>]*>([\s\S]*?)<\/div>/gi)) {
    const question = decodeText(match[1]);
    const answer = decodeText(match[2]);
    if (!question) continue;
    entries.push({
      route: `/faq?q=${encodeURIComponent(question)}`,
      title: question,
      cat: 'FAQ',
      keys: `${question} ${answer}`.trim()
    });
  }
  return entries;
}

function findArrayEnd(source, start) {
  let depth = 0;
  let quote = '';
  let escaped = false;
  for (let index = start; index < source.length; index += 1) {
    const character = source[index];
    if (quote) {
      if (escaped) escaped = false;
      else if (character === '\\') escaped = true;
      else if (character === quote) quote = '';
      continue;
    }
    if (character === '"' || character === "'") quote = character;
    else if (character === '[') depth += 1;
    else if (character === ']' && --depth === 0) return index;
  }
  throw new Error('Could not locate the end of the search index.');
}

function serialize(entries, currentFile) {
  return `[${entries.map((entry) => `{title:${JSON.stringify(entry.title)},url:${JSON.stringify(repositoryUrl(entry.route, currentFile))},cat:${JSON.stringify(entry.cat)},keys:${JSON.stringify(entry.keys)}}`).join(',')}]`;
}

function writeFileWithRetry(file, contents) {
  let lastError;
  for (let attempt = 0; attempt < 12; attempt += 1) {
    try {
      fs.writeFileSync(file, contents, 'utf8');
      return;
    } catch (error) {
      lastError = error;
      if (!['UNKNOWN', 'EBUSY', 'EPERM'].includes(error.code)) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  }
  throw lastError;
}

function rebuild(only = []) {
  const wanted = new Set(only.map((value) => value.replace(/\\/g, '/')));
  const entries = pageEntries();
  let updated = 0;
  for (const file of listHtml(root)) {
    if (wanted.size && !wanted.has(path.relative(root, file).replace(/\\/g, '/'))) continue;
    let html = fs.readFileSync(file, 'utf8');
    let declaration = html.indexOf('var idx=');
    if (declaration < 0) continue;
    let cursor = 0;
    while (declaration >= 0) {
      const start = html.indexOf('[', declaration);
      const end = findArrayEnd(html, start);
      const serialized = serialize(entries, file);
      html = html.slice(0, start) + serialized + html.slice(end + 1);
      cursor = start + serialized.length;
      declaration = html.indexOf('var idx=', cursor);
    }
    writeFileWithRetry(file, html);
    updated += 1;
  }
  const pageCount = entries.filter((entry) => entry.cat !== 'FAQ').length;
  const faqCount = entries.length - pageCount;
  console.log(`Rebuilt ${updated} search indexes with ${pageCount} public pages and ${faqCount} FAQ answers.`);
}

module.exports = { rebuild };

if (require.main === module) rebuild(process.argv.slice(2));
