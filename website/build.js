#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { render } = require('./lib/render');

// Configuration
const ROOT_DIR = path.join(__dirname, '..');
const DIST_DIR = path.join(__dirname, 'dist');
const TEMPLATES_DIR = path.join(__dirname, 'templates');
const STYLES_DIR = path.join(__dirname, 'styles');
const BOOK_DIR = path.join(ROOT_DIR, 'book');
const COURSE_DIR = path.join(__dirname, 'course', 'jbct');
const SITE_URL = 'https://pragmatica.dev';

// ---------- The one derived Pragmatica version declaration (issue #60) ----------
// ai-tools/pragmatica-version.json is the single source. The site gets the version from
// it via {{PRAGMATICA_VERSION}} rather than hand-stating it, and refuses to render a
// landing page that hand-writes a DIFFERENT one.
//
// SCOPE, deliberately narrow, and the reason matters. This guards the site's own voice —
// website/content/*.md — by the COORDINATE form alone (`org.pragmatica-lite…:artifact:x`),
// which is unambiguous and needs no window logic. It does NOT re-implement the repository
// -wide attribution in ai-tools/pragmatica-pins.py, for two reasons: a second copy of a
// parser drifts from the first, and the natural place to run it here — the emitted HTML —
// is syntax-highlighted markup where `org.pragmatica-lite` can be split across spans, so
// a scan of it would be a parser written against a format nobody validated it on. The
// books and every other surface are checked by pragmatica-pins.py, which CI runs through
// ai-tools/check-drift.sh. Substitution is a WEBSITE mechanism and stays out of the book
// sources, which also build to PDF through a toolchain that would not expand the token.
const PIN_DECL = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'ai-tools', 'pragmatica-version.json'), 'utf-8'));
const PINNED_VERSION = PIN_DECL.pinned;
const PIN_TOKEN = /\{\{PRAGMATICA_VERSION\}\}/g;
const PIN_COORD = /org\.pragmatica-lite(?:\.[A-Za-z0-9_-]+)*:[A-Za-z0-9_*.-]+:(\d+\.\d+\.\d+(?:-[A-Za-z0-9]+(?:\.[A-Za-z0-9]+)*)?)/g;

function renderExceptionsFor(src) {
  return (PIN_DECL.render_exceptions || []).filter(e => e.path === src);
}

// Refuse to render a version the declaration does not sanction. An exception must name
// the file, the version and how many occurrences it covers, so a line that gains or loses
// one fails instead of passing quietly.
function verifySourcePins(src, raw) {
  const found = [...raw.matchAll(PIN_COORD)].map(m => m[1]);
  const off = found.filter(v => v !== PINNED_VERSION);
  if (!off.length) return;
  const allowed = renderExceptionsFor(src);
  for (const version of new Set(off)) {
    const seen = off.filter(v => v === version).length;
    const entry = allowed.find(e => e.version === version);
    if (!entry) {
      throw new Error(
        `${src} states Pragmatica ${version} but the declaration pins ${PINNED_VERSION}. ` +
        `Use {{PRAGMATICA_VERSION}}, or add a dated render_exceptions entry to ` +
        `ai-tools/pragmatica-version.json saying why this page differs.`);
    }
    if (entry.count !== seen) {
      throw new Error(
        `${src} render exception for ${version} claims ${entry.count} occurrence(s) but ` +
        `${seen} are present — re-count it in ai-tools/pragmatica-version.json.`);
    }
    console.log(`  NOTE: ${src} renders Pragmatica ${version}, not the declared ` +
                `${PINNED_VERSION} — excepted ${entry.since}: ${entry.why}`);
  }
}

const STYLE_HASH = crypto.createHash('md5')
                         .update(fs.readFileSync(path.join(STYLES_DIR, 'style.css')))
                         .digest('hex')
                         .slice(0, 10);

const SITEMAP_URLS = [];

// Pages that are deliberately reachable only by direct URL or redirect. Anything
// else with no inbound link is a build error, not a style preference.
// These are legacy root pages kept so previously-published URLs do not 404;
// they are not part of the current IA and nothing should link to them.
const ORPHAN_ALLOWED = new Set([
  'CHANGELOG.html',
  'PL_IMPROVEMENTS.html',
]);

// ---------- Course registry (JBCT + PFD + AS) ----------
// Each course renders its book's chapters as sequential web lessons. JBCT's config
// reproduces the previously-hardcoded behaviour exactly (byte-identical output).

const COURSES = [
  {
    id: 'jbct',
    bookDir: path.join(ROOT_DIR, 'book'),
    layerDir: path.join(__dirname, 'course', 'jbct'),
    urlBase: '/java/jbct/course/',
    referenceUrlBase: '/java/jbct/reference/',
    referenceSlug: 'appendix-a-api-reference',
    tocFileSlug: 'appendix-b-exercises',
    glossarySlug: 'appendix-c-glossary',
    storagePrefix: 'jbct:',
    nav: 'java',
    realm: { href: '/java/', label: 'The Java Realization' },
    parent: { href: '/java/jbct/', label: 'JBCT course' },
    courseLabel: 'JBCT course',
    crumbLabel: 'JBCT course',
    h1: 'Java Backend Coding Technology &mdash; Course',
    titleSuffix: 'JBCT course',
    tocTitle: 'JBCT Course — pragmatica.dev',
    tocDescription: 'The full JBCT method, chapter by chapter: six parts, twenty-two lessons, each pairing book prose with a short exercise. Free, no account required.',
    tocIntro: 'Twenty-two lessons across six parts. Each pairs the book’s prose with a short exercise; progress is tracked locally in your browser, no account required.',
    footerLinks: '<a href="/java/jbct/reference/">API reference</a> &middot; <a href="/java/jbct/worksheet/">Worksheet</a> &middot; <a href="https://leanpub.com/jbct-book" target="_blank" rel="noopener">Get the book</a> &middot; ',
    nonLessonSlugs: new Set(['appendix-a-api-reference', 'appendix-b-exercises', 'appendix-c-glossary', 'appendix-d-worksheet'])
  },
  {
    id: 'pfd',
    bookDir: path.join(ROOT_DIR, 'book-pfd'),
    layerDir: path.join(__dirname, 'course', 'pfd'),
    urlBase: '/method/pfd/course/',
    referenceUrlBase: '/method/pfd/reference/',
    referenceSlug: 'appendix-reference-cards',
    tocFileSlug: null,
    glossarySlug: 'glossary',
    storagePrefix: 'pfd:',
    nav: 'method',
    realm: { href: '/method/', label: 'The Method' },
    parent: { href: '/method/pfd/', label: 'Process-First Design' },
    courseLabel: 'PFD course',
    crumbLabel: 'PFD course',
    h1: 'Process-First Design &mdash; Course',
    titleSuffix: 'PFD course',
    tocTitle: 'Process-First Design Course — pragmatica.dev',
    tocDescription: 'Process-First Design, chapter by chapter: the spiral walked at four altitudes, each lesson pairing book prose with an apply-to-your-system exercise. Free, no account required.',
    tocIntro: 'The whole method as a sequence of lessons. Each pairs the book’s prose with a short exercise you run on a system you own; progress is tracked locally in your browser, no account required.',
    footerLinks: '<a href="/method/pfd/reference/">Reference cards</a> &middot; <a href="/method/pfd/worksheet/">Worksheet</a> &middot; <a href="https://leanpub.com/process-first-design" target="_blank" rel="noopener">Get the book</a> &middot; ',
    nonLessonSlugs: new Set(['series-note', 'acknowledgments', 'afterword', 'glossary', 'references',
                             'appendix-worksheet', 'appendix-reference-cards'])
  },
  {
    id: 'as',
    bookDir: path.join(ROOT_DIR, 'book-arch'),
    layerDir: path.join(__dirname, 'course', 'architecture-synthesis'),
    urlBase: '/method/architecture-synthesis/course/',
    referenceUrlBase: '/method/architecture-synthesis/reference/',
    referenceSlug: 'appendix-reference-cards',
    tocFileSlug: null,
    glossarySlug: 'glossary',
    storagePrefix: 'as:',
    nav: 'method',
    realm: { href: '/method/', label: 'The Method' },
    parent: { href: '/method/architecture-synthesis/', label: 'Architecture Synthesis' },
    // Chapters the prose cites by number: two-teams is 1 and judgment is 12. `closing`
    // sits in the reading order but is not a numbered chapter, matching the PDF.
    chapterNumbers: true,
    unnumberedSlugs: new Set(['closing']),
    courseLabel: 'Architecture Synthesis course',
    crumbLabel: 'Architecture Synthesis course',
    h1: 'Architecture Synthesis &mdash; Course',
    titleSuffix: 'Architecture Synthesis course',
    tocTitle: 'Architecture Synthesis Course — pragmatica.dev',
    tocDescription: 'Architecture Synthesis, chapter by chapter: derive an architecture from service-level objectives, verify it against its own budget, and grade it against real systems. Each lesson pairs book prose with an apply-to-your-system exercise. Free, no account required.',
    tocIntro: 'The whole derivation method as a sequence of lessons. Each pairs the book’s prose with a short exercise you run on a system you own; progress is tracked locally in your browser, no account required.',
    footerLinks: '<a href="/method/architecture-synthesis/reference/">Reference cards</a> &middot; <a href="/method/architecture-synthesis/worksheet/">Worksheet</a> &middot; <a href="/method/architecture-synthesis/next-step/">Entry gate</a> &middot; <a href="https://leanpub.com/architecture-synthesis-the-next-correct-step" target="_blank" rel="noopener">Get the book</a> &middot; ',
    nonLessonSlugs: new Set(['series-note', 'acknowledgments', 'appendix-worksheet', 'appendix-reference-cards', 'references'])
  }
];

const courseByBookDir = {};
COURSES.forEach(c => { courseByBookDir[path.basename(c.bookDir)] = c; });

// Course-nav link list, reproducing the TOC template's original markup exactly
// (no class on inactive links, class="current" on the active realm).
function courseNavLinks(navKey) {
  const a = (key, href, label) =>
    `<a ${navKey === key ? 'class="current" ' : ''}href="${href}">${label}</a>`;
  return [
    a('start', '/', 'Start'),
    a('method', '/method/', 'The Method'),
    a('java', '/java/', 'The Java Realization'),
    a('glossary', '/method/glossary/', 'Glossary'),
    a('articles', '/articles/', 'Articles'),
    '<a href="https://github.com/pragmaticalabs/pragmatica" target="_blank" rel="noopener">GitHub</a>'
  ].join('\n      ');
}

function courseOutSegs(course) {
  return course.urlBase.replace(/^\/|\/$/g, '').split('/');
}

// ---------- Generic helpers ----------

function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

function readTemplate(name) {
  return fs.readFileSync(path.join(TEMPLATES_DIR, `${name}.html`), 'utf-8');
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(s) {
  return escapeHtml(s).replace(/"/g, '&quot;');
}

function stripFrontMatter(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { body: raw, attributes: {} };
  const attributes = {};
  m[1].split(/\r?\n/).forEach(line => {
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (kv) attributes[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  });
  return { body: raw.slice(m[0].length), attributes };
}

function getTitle(content) {
  const m = content.match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : null;
}

function stripLeadingH1(markdown) {
  const m = markdown.match(/^#\s+(.+?)\s*\r?\n\r?\n?/);
  if (m) return { title: m[1].trim(), body: markdown.slice(m[0].length) };
  return { title: null, body: markdown };
}

function extractFirstParagraph(body) {
  const withoutH1 = body.replace(/^#\s+.+$/m, '').trim();
  const paras = withoutH1.split(/\r?\n\s*\r?\n/);
  const first = (paras.find(p => p.trim() && !p.trim().startsWith('#')) || '').trim();
  let text = first
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length > 165) text = text.slice(0, 162).replace(/\s+\S*$/, '') + '…';
  return text;
}

// Kramdown-style `**Term** {#anchor}` -> anchored bold term. The rest of the
// paragraph (definition + attribution) follows as normal prose; `<a id>`
// does not trigger CommonMark's HTML-block parsing, so inline markdown on
// the same paragraph still renders.
function preprocessGlossaryAnchors(markdown) {
  return markdown.replace(
    /^\*\*(.+?)\*\* \{#([a-z0-9-]+)\}$/gm,
    '<a id="$2"></a>**$1.**'
  );
}

// Ledger of what the build published: repo-relative source path -> output files. Every page
// names the sources it consumed, so verifyClosure() can compare this against what the
// filesystem offers rather than against what the build happened to look at.
const LEDGER = new Map();

function repoRel(absPath) {
  return path.relative(ROOT_DIR, absPath).split(path.sep).join('/');
}

function writePage(outPath, html, canonicalUrl, sources = []) {
  ensureDir(path.dirname(outPath));
  fs.writeFileSync(outPath, html);
  if (canonicalUrl) SITEMAP_URLS.push(canonicalUrl);
  sources.forEach(src => {
    if (!LEDGER.has(src)) LEDGER.set(src, new Set());
    LEDGER.get(src).add(outPath);
  });
}

function walk(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walk(full));
    else results.push(full);
  }
  return results;
}

// ---------- Spine (book/root.md) ----------

function parseSpine(course) {
  const raw = fs.readFileSync(path.join(course.bookDir, 'root.md'), 'utf-8');
  const lines = raw.split(/\r?\n/);
  const parts = [];
  let current = null;
  // Spine lines the parser accounted for, by line number. verifyClosure() counts the
  // bullet lines that carry a link itself, so a line the regex below fails to match is reported, not dropped.
  course.spineAccounted = new Map();

  for (const [idx, line] of lines.entries()) {
    const lineNo = idx + 1;
    const headMatch = line.match(/^## (.+?)\s*$/);
    if (headMatch) {
      current = { label: headMatch[1].trim(), lessons: [] };
      parts.push(current);
      continue;
    }
    const itemMatch = line.match(/^- \[(.+?)\]\(([a-z0-9-]+)\.md\)/);
    if (itemMatch && current) {
      const slug = itemMatch[2].trim();
      if (course.nonLessonSlugs.has(slug)) {
        course.spineAccounted.set(lineNo, `non-lesson ${slug}`);
      } else {
        current.lessons.push({ title: itemMatch[1].trim(), slug });
        course.spineAccounted.set(lineNo, `lesson ${slug}`);
      }
    }
  }
  // Sections with no lessons (front/back matter, notes) drop out entirely.
  return parts.filter(p => p.lessons.length > 0);
}

function flattenSpine(parts) {
  const flat = [];
  parts.forEach(part => {
    part.lessons.forEach((lesson, posInPart) => {
      flat.push({
        slug: lesson.slug,
        specTitle: lesson.title,
        partName: part.label,
        partSlugs: part.lessons.map(l => l.slug),
        posInPart,
        partTotal: part.lessons.length
      });
    });
  });
  flat.forEach((l, i) => { l.globalIndex = i; });
  return flat;
}

// ---------- Book-chapter link rewriting ----------

function rewriteBookLinks(markdown, course, byBook, lessonSlug) {
  return markdown.replace(/\]\(([^)#\s]+\.md)((?:#[^)]*)?)\)/g, (match, target, anchor) => {
    let clean = target.replace(/^\.\//, '');
    let cc = course;
    // A ../book-*/ prefix targets another book → resolve against that course.
    const cross = clean.match(/^\.\.\/([^/]+)\/(.+)$/);
    if (cross) {
      const other = byBook[cross[1]];
      if (!other) return match;
      cc = other;
      clean = cross[2];
    }
    const slug = clean.replace(/\.md$/, '');
    if (slug === cc.glossarySlug) return `](/method/glossary/${anchor || ''})`;
    if (cc.referenceSlug && slug === cc.referenceSlug) return `](${cc.referenceUrlBase}${anchor || ''})`;
    if (cc.tocFileSlug && slug === cc.tocFileSlug) return `](${cc.urlBase})`;
    if (cc.lessonSlugSet && cc.lessonSlugSet.has(slug)) return `](${cc.urlBase}${slug}/${anchor || ''})`;
    throw new Error(`${course.id} book/${lessonSlug}.md: unrecognized book-internal link target "${target}"`);
  });
}

// ---------- Course layer (course/jbct/<slug>.md) ----------

function parseCourseLayer(raw, label) {
  const sections = {};
  // Capture each section's full body: everything up to the next "## " header or the
  // true end of input. (A bare `$` under /m matches every line-end and truncates
  // multi-line sections after their first line — hence `$(?![\s\S])` for real EOF.)
  const re = /^## (blurb|learn|note|exercise)\s*\r?\n([\s\S]*?)(?=\r?\n## |$(?![\s\S]))/gm;
  let m;
  while ((m = re.exec(raw))) sections[m[1]] = m[2].trim();
  // The blurb feeds the TOC entry and the page description, so a layer without one
  // publishes a page with no summary under a green build.
  if (!sections.blurb) throw new Error(`course layer ${label}: no non-empty "## blurb" section`);
  return sections;
}

function parseExercise(raw) {
  const m = raw.match(/^###\s*(.+?)\s*\|\s*~?(\d+)\s*min\s*\r?\n([\s\S]*)$/);
  if (!m) return { title: 'Exercise', minutes: '', body: raw };
  return { title: m[1].trim(), minutes: m[2].trim(), body: m[3].trim() };
}

// ---------- Lattice SVG ----------

function buildLatticeSVG(slugs, currentIndex) {
  const r = 6.5, step = 26, startX = 9, cy = 9;
  const width = startX + Math.max(slugs.length - 1, 0) * step + 9;
  const circles = slugs.map((slug, i) => {
    const cx = startX + i * step;
    const cls = i === currentIndex ? 'node current' : 'node';
    return `<circle class="${cls}" data-lesson-slug="${escapeAttr(slug)}" cx="${cx}" cy="${cy}" r="${r}"/>`;
  }).join('\n    ');
  return `<svg width="${width}" height="18" viewBox="0 0 ${width} 18">\n    ${circles}\n  </svg>`;
}

// ---------- Crumbs / related-links ----------

function crumbTop(label) {
  return `<div class="crumb"><a href="/">Start</a> / <b>${escapeHtml(label)}</b></div>`;
}
function crumbSub(parentHref, parentLabel, label) {
  return `<div class="crumb"><a href="/">Start</a> / <a href="${parentHref}">${escapeHtml(parentLabel)}</a> / <b>${escapeHtml(label)}</b></div>`;
}
function crumbDeep(segments, label) {
  const links = segments.map(s => `<a href="${s.href}">${escapeHtml(s.label)}</a>`).join(' / ');
  return `<div class="crumb"><a href="/">Start</a> / ${links} / <b>${escapeHtml(label)}</b></div>`;
}

function buildRelated(items) {
  if (!items || !items.length) return '';
  const lis = items.map(it =>
    `<li><a href="${it.href}">${escapeHtml(it.label)} <span>${escapeHtml(it.note || '')}</span></a></li>`
  ).join('\n      ');
  return `<div class="related">\n    <h2>Related</h2>\n    <ul>\n      ${lis}\n    </ul>\n  </div>`;
}

function navAttr(cfgNav, key) {
  return cfgNav === key ? 'class="current"' : '';
}

// ---------- Front door ----------

function buildFrontDoor() {
  const template = readTemplate('front-door');
  const title = 'pragmatica.dev — Less Art, More Engineering.';
  const description = 'Process-First Design, Architecture Synthesis, and Java Backend Coding Technology: three methods that derive software systems from business intent, each free to learn here and each also a book.';
  const html = template
    .replace(/{{TITLE}}/g, escapeAttr(title))
    .replace(/{{DESCRIPTION}}/g, escapeAttr(description))
    .replace(/{{CANONICAL_URL}}/g, SITE_URL + '/')
    .replace(/{{STYLE_HASH}}/g, STYLE_HASH);
  writePage(path.join(DIST_DIR, 'index.html'), html, SITE_URL + '/');
}

// ---------- JBCT rules page ----------
// website/data/jbct-rules.json is generated by ai-tools/jbct-rules.py from Pragmatica source at
// a release tag; jbct-rule-book-links.json is the hand-kept map from rule to course section.
// Every disagreement between the two, or between the data's tag and the declared Pragmatica
// version, is a build error: a rules page describing a release the site does not declare, or
// silently missing a rule, is the stale-documentation defect this page replaced.

const RULE_CATEGORY_LABELS = {
  RETURN_TYPES: 'Return types',
  NULL_SAFETY: 'Null safety',
  EXCEPTION_HYGIENE: 'Exception hygiene',
  CAUSE: 'Typed errors',
  PATTERN_PURITY: 'Pattern purity',
  FACTORY_METHODS: 'Factory methods',
  LAMBDA_COMPLIANCE: 'Lambda compliance',
  STYLE: 'Style (advisory)'
};

function jbctRulesMarkdown() {
  const readData = name => JSON.parse(fs.readFileSync(path.join(__dirname, 'data', name), 'utf-8'));
  const data = readData('jbct-rules.json');
  const links = readData('jbct-rule-book-links.json').links;

  const tag = (data.source || '').split('@')[1];
  if (tag !== `v${PINNED_VERSION}`) {
    throw new Error(`website/data/jbct-rules.json was generated at ${tag}, but the site declares ` +
                    `Pragmatica ${PINNED_VERSION}. Regenerate: python3 ai-tools/jbct-rules.py ` +
                    `--pragmatica <clone> --tag v${PINNED_VERSION}`);
  }
  if (data.count !== data.rules.length) {
    throw new Error(`jbct-rules.json says count ${data.count} but lists ${data.rules.length} rules`);
  }
  const ids = new Set(data.rules.map(r => r.id));
  const unlinked = [...ids].filter(id => !(id in links));
  const stray = Object.keys(links).filter(id => !ids.has(id));
  if (unlinked.length || stray.length) {
    throw new Error('jbct-rule-book-links.json disagrees with jbct-rules.json — ' +
                    `no entry for: [${unlinked.join(', ')}]; entry for no such rule: [${stray.join(', ')}]`);
  }
  const unknown = [...new Set(data.rules.map(r => r.category))].filter(c => !RULE_CATEGORY_LABELS[c]);
  if (unknown.length) {
    throw new Error(`jbct-rules.json has categories with no label on the rules page: ${unknown.join(', ')}`);
  }

  const summaryHtml = s => escapeHtml(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const lessonTitle = slug => {
    const src = path.join(BOOK_DIR, `${slug}.md`);
    const title = fs.existsSync(src) && getTitle(fs.readFileSync(src, 'utf-8'));
    if (!title) throw new Error(`jbct-rule-book-links.json names lesson "${slug}", but book/${slug}.md has no H1`);
    return title;
  };
  const disabled = data.rules.filter(r => !r.enabledByDefault).map(r => `\`${r.id}\``);
  const gaps = data.rules.filter(r => links[r.id] === null).map(r => `\`${r.id}\``);
  const bySeverity = sev => data.rules.filter(r => r.defaultSeverity === sev).length;

  const out = [
    '# JBCT Rules',
    '',
    `These are the ${data.count} rules the JBCT linter checks in Pragmatica ` +
    `**${tag.replace(/^v/, '')}**. Each rule's one-line description is the tool's own, ` +
    `taken from the rule's source at that tag ([${data.commit.slice(0, 9)}]` +
    `(https://github.com/pragmaticalabs/pragmatica/tree/${data.commit}/jbct/jbct-lint)). ` +
    'The [tools page](/java/jbct/tools/) covers how to run them.',
    '',
    `- **Default severity:** ${bySeverity('ERROR')} ERROR, ${bySeverity('WARNING')} WARNING, ` +
    `${bySeverity('INFO')} INFO. Change any of them, or switch a rule off, in \`[lint.rules]\`.`,
    `- **Disabled by default:** ${disabled.join(', ')}. They are census rules and run only when ` +
    '`jbct.toml` enables them.',
    '- **Category** is where `jbct score` counts the rule. Style rules are advisory: they are ' +
    'reported, but left out of the total density.',
    '- **Course section** links to where the book states the rule.' + (gaps.length
      ? ` ${gaps.length} rules have no such section: ${gaps.join(', ')}. The linter checks them, ` +
        "but the book doesn't teach them yet."
      : ' Every rule has one.'),
    ''
  ];

  Object.entries(RULE_CATEGORY_LABELS).forEach(([category, label]) => {
    const rules = data.rules.filter(r => r.category === category);
    if (!rules.length) return;
    out.push(`## ${label}`, '', '<table class="rules">',
             '<thead><tr><th>Rule</th><th>Default</th><th>What it flags</th><th>Course section</th></tr></thead>',
             '<tbody>');
    rules.forEach(r => {
      const link = links[r.id];
      const section = link === null
        ? '<em>not covered</em>'
        : `<a href="/java/jbct/course/${link[0]}/#${link[1]}">${escapeHtml(lessonTitle(link[0]))}</a>`;
      const severity = r.enabledByDefault ? r.defaultSeverity : `${r.defaultSeverity} (off)`;
      out.push(`<tr id="${r.id.toLowerCase()}"><td><code>${r.id}</code></td><td>${severity}</td>` +
               `<td>${summaryHtml(r.summary)}</td><td>${section}</td></tr>`);
    });
    out.push('</tbody>', '</table>', '');
  });
  return out.join('\n');
}

// ---------- Landing pages ----------

function buildLandingPage(cfg) {
  const srcPath = path.join(ROOT_DIR, cfg.src);
  let raw;
  if (cfg.generate) {
    raw = cfg.generate();
  } else if (fs.existsSync(srcPath)) {
    raw = fs.readFileSync(srcPath, 'utf-8');
  } else {
    throw new Error(`landing page /${cfg.out}: source ${cfg.src} not found`);
  }
  verifySourcePins(cfg.src, raw);
  raw = raw.replace(PIN_TOKEN, PINNED_VERSION);
  const { body } = stripFrontMatter(raw);
  const title = getTitle(body);
  if (!title) throw new Error(`landing page /${cfg.out}: source ${cfg.src} has no H1 title`);
  const description = cfg.description || extractFirstParagraph(body);
  const renderSource = cfg.glossary ? preprocessGlossaryAnchors(body) : body;
  const contentHtml = render(renderSource);

  const template = readTemplate('landing');
  const outPath = path.join(DIST_DIR, cfg.out);
  const relUrl = cfg.out.replace(/index\.html$/, '');
  const canonicalUrl = SITE_URL + '/' + relUrl;

  const html = template
    .replace(/{{TITLE}}/g, escapeAttr(`${title} — pragmatica.dev`))
    .replace(/{{DESCRIPTION}}/g, escapeAttr(description))
    .replace(/{{CANONICAL_URL}}/g, canonicalUrl)
    .replace(/{{STYLE_HASH}}/g, STYLE_HASH)
    .replace('{{CRUMB}}', cfg.crumb)
    .replace('{{CONTENT}}', () => contentHtml)
    .replace('{{RELATED}}', buildRelated(cfg.related))
    .replace(/{{NAV_START}}/g, navAttr(cfg.nav, 'start'))
    .replace(/{{NAV_METHOD}}/g, navAttr(cfg.nav, 'method'))
    .replace(/{{NAV_JAVA}}/g, navAttr(cfg.nav, 'java'))
    .replace(/{{NAV_GLOSSARY}}/g, navAttr(cfg.nav, 'glossary'))
    .replace(/{{NAV_ARTICLES}}/g, navAttr(cfg.nav, 'articles'));

  writePage(outPath, html, canonicalUrl, [cfg.src]);
}

const LANDING_PAGES = [
  {
    src: 'website/content/method.md', out: 'method/index.html',
    crumb: crumbTop('The Method'), nav: 'method', related: []
  },
  {
    src: 'website/content/java.md', out: 'java/index.html',
    crumb: crumbTop('The Java Realization'), nav: 'java', related: []
  },
  {
    src: 'website/content/pfd.md', out: 'method/pfd/index.html',
    crumb: crumbSub('/method/', 'The Method', 'Process-First Design'), nav: 'method',
    related: [
      { href: '/method/pfd/course/', label: 'PFD course', note: 'start learning' },
      { href: '/method/', label: 'The Method', note: 'parent' },
      { href: '/method/architecture-synthesis/', label: 'Architecture Synthesis', note: 'next step' },
      { href: '/method/process-specification/', label: 'Process Specification', note: 'write the process down' },
      { href: '/method/glossary/', label: 'Series glossary', note: 'reference' }
    ]
  },
  {
    src: 'website/content/process-specification.md', out: 'method/process-specification/index.html',
    crumb: crumbSub('/method/', 'The Method', 'Process Specification'), nav: 'method',
    description: 'Process Specification: a business process written in Markdown, completely enough that nobody has to guess. The pspec tool checks it, draws it, and works out what is undone when a step fails.',
    related: [
      { href: '/method/', label: 'The Method', note: 'parent' },
      { href: '/method/pfd/', label: 'Process-First Design', note: 'how to find the process' },
      { href: '/method/glossary/', label: 'Series glossary', note: 'reference' }
    ]
  },
  {
    src: 'website/content/architecture-synthesis.md', out: 'method/architecture-synthesis/index.html',
    crumb: crumbSub('/method/', 'The Method', 'Architecture Synthesis'), nav: 'method',
    related: [
      { href: '/method/architecture-synthesis/course/', label: 'Architecture Synthesis course', note: 'start learning' },
      { href: '/method/architecture-synthesis/next-step/', label: 'Run the entry gate', note: 'check an answer sheet' },
      { href: '/method/', label: 'The Method', note: 'parent' },
      { href: '/method/pfd/', label: 'Process-First Design', note: 'upstream' },
      { href: '/method/glossary/', label: 'Series glossary', note: 'reference' }
    ]
  },
  {
    src: 'website/content/counterexamples.md', out: 'method/counterexamples/index.html',
    crumb: crumbSub('/method/', 'The Method', 'Counterexamples wanted'), nav: 'method',
    related: [
      { href: '/method/', label: 'The Method', note: 'parent' },
      { href: '/method/glossary/', label: 'Series glossary', note: 'reference' }
    ]
  },
  {
    src: 'website/content/jbct.md', out: 'java/jbct/index.html',
    crumb: crumbSub('/java/', 'The Java Realization', 'Java Backend Coding Technology'), nav: 'java',
    related: [
      { href: '/java/', label: 'The Java Realization', note: 'parent' },
      { href: '/java/jbct/course/', label: 'JBCT course', note: 'start learning' },
      { href: '/java/jbct/tools/', label: 'JBCT tools', note: 'check it by machine' },
      { href: '/java/pragmatica/', label: 'Pragmatica core library', note: 'the library' }
    ]
  },
  {
    src: 'website/content/jbct-tools.md', out: 'java/jbct/tools/index.html',
    crumb: crumbDeep([{ href: '/java/', label: 'The Java Realization' }, { href: '/java/jbct/', label: 'JBCT' }], 'Tools'),
    nav: 'java',
    description: 'The jbct CLI and Maven plugin: format and lint Java backend code against the JBCT rules, with install, commands, exit codes, configuration and suppression.',
    related: [
      { href: '/java/jbct/rules/', label: 'JBCT rules', note: 'what the linter checks' },
      { href: '/java/jbct/', label: 'Java Backend Coding Technology', note: 'overview' }
    ]
  },
  {
    src: 'website/data/jbct-rules.json', out: 'java/jbct/rules/index.html',
    crumb: crumbDeep([{ href: '/java/', label: 'The Java Realization' }, { href: '/java/jbct/', label: 'JBCT' }], 'Rules'),
    nav: 'java', generate: () => jbctRulesMarkdown(),
    description: 'Every rule the JBCT linter checks, with its default severity, scoring category, and the course section that explains it.',
    related: [
      { href: '/java/jbct/tools/', label: 'JBCT tools', note: 'install and run the linter' },
      { href: '/java/jbct/course/', label: 'JBCT course', note: 'the method behind the rules' }
    ]
  },
  {
    src: 'website/content/pragmatica.md', out: 'java/pragmatica/index.html',
    crumb: crumbSub('/java/', 'The Java Realization', 'Pragmatica core library'), nav: 'java',
    related: [
      { href: '/java/', label: 'The Java Realization', note: 'parent' },
      { href: '/java/jbct/', label: 'Java Backend Coding Technology', note: 'written against' }
    ]
  },
  {
    src: 'website/content/aether.md', out: 'java/aether/index.html',
    crumb: crumbSub('/java/', 'The Java Realization', 'Aether runtime'), nav: 'java',
    related: [
      { href: '/java/', label: 'The Java Realization', note: 'parent' },
      { href: '/java/jbct/', label: 'Java Backend Coding Technology', note: 'the same composition' }
    ]
  },
  {
    src: 'website/content/glossary.md', out: 'method/glossary/index.html',
    crumb: crumbSub('/method/', 'The Method', 'Glossary'), nav: 'glossary', glossary: true,
    description: 'One glossary for the whole series: Process-First Design, Architecture Synthesis, and Java Backend Coding Technology terms, cross-referenced and defined once.',
    related: []
  },
  {
    src: 'book/appendix-a-api-reference.md', out: 'java/jbct/reference/index.html',
    crumb: crumbDeep([{ href: '/java/', label: 'The Java Realization' }, { href: '/java/jbct/course/', label: 'JBCT course' }], 'Reference'),
    nav: 'java',
    description: 'Complete API reference for Pragmatica Core: Result, Option, Promise, and the full method surface used throughout the JBCT course.',
    related: [
      { href: '/java/jbct/course/', label: 'JBCT course', note: 'back to contents' },
      { href: '/java/jbct/', label: 'Java Backend Coding Technology', note: 'overview' }
    ]
  },
  {
    src: 'book-arch/appendix-reference-cards.md', out: 'method/architecture-synthesis/reference/index.html',
    crumb: crumbDeep([{ href: '/method/', label: 'The Method' }, { href: '/method/architecture-synthesis/course/', label: 'Architecture Synthesis course' }], 'Reference cards'),
    nav: 'method',
    description: 'The Architecture Synthesis reference cards: the nine questions, the ledger of axis values and costs, and the derivation rules — the whole method as a deck.',
    related: [
      { href: '/method/architecture-synthesis/course/', label: 'Architecture Synthesis course', note: 'back to contents' },
      { href: '/method/architecture-synthesis/', label: 'Architecture Synthesis', note: 'overview' }
    ]
  },
  {
    src: 'book-pfd/appendix-reference-cards.md', out: 'method/pfd/reference/index.html',
    crumb: crumbDeep([{ href: '/method/', label: 'The Method' }, { href: '/method/pfd/course/', label: 'PFD course' }], 'Reference cards'),
    nav: 'method',
    description: 'The Process-First Design reference cards: the shapes, the patterns, the telescope, the change driver and its register, where data comes from, and the recovery triple — the whole vocabulary as a deck.',
    related: [
      { href: '/method/pfd/course/', label: 'PFD course', note: 'back to contents' },
      { href: '/method/pfd/worksheet/', label: 'The worksheet', note: 'the sheet you fill' }
    ]
  },
  {
    src: 'book-pfd/appendix-worksheet.md', out: 'method/pfd/worksheet/index.html',
    crumb: crumbDeep([{ href: '/method/', label: 'The Method' }, { href: '/method/pfd/course/', label: 'PFD course' }], 'Worksheet'),
    nav: 'method',
    description: 'The Process-First Design worksheet: take one operation, specify its six properties, attribute it to a change driver, and let the data and the altitudes precipitate from the register.',
    related: [
      { href: '/method/pfd/course/', label: 'PFD course', note: 'back to contents' },
      { href: '/method/pfd/reference/', label: 'Reference cards', note: 'the vocabulary as a deck' }
    ]
  },
  {
    src: 'book-arch/appendix-worksheet.md', out: 'method/architecture-synthesis/worksheet/index.html',
    crumb: crumbDeep([{ href: '/method/', label: 'The Method' }, { href: '/method/architecture-synthesis/course/', label: 'Architecture Synthesis course' }], 'Worksheet'),
    nav: 'method',
    description: 'The Architecture Synthesis derivation worksheet: the blank two-part table you fill to derive an architecture from answers and verify it against its own budget.',
    related: [
      { href: '/method/architecture-synthesis/course/', label: 'Architecture Synthesis course', note: 'back to contents' },
      { href: '/method/architecture-synthesis/reference/', label: 'Reference cards', note: 'the method as a deck' }
    ]
  },
  {
    src: 'book/appendix-d-worksheet.md', out: 'java/jbct/worksheet/index.html',
    crumb: crumbDeep([{ href: '/java/', label: 'The Java Realization' }, { href: '/java/jbct/course/', label: 'JBCT course' }], 'Worksheet'),
    nav: 'java',
    description: 'The JBCT use case worksheet: specify a process by its six properties, parse the input, choose a return kind per step, place each step in a zone and a pattern, name the recovery response, and check the four composition test obligations.',
    related: [
      { href: '/java/jbct/course/', label: 'JBCT course', note: 'back to contents' },
      { href: '/java/jbct/reference/', label: 'API reference', note: 'the types and combinators' }
    ]
  },
  {
    src: 'website/content/articles.md', out: 'articles/index.html',
    crumb: crumbTop('Articles'), nav: 'articles',
    description: 'Shorter pieces from Pragmatica Labs: each takes a single argument from the books and works it out at article length. The canonical copies live here.',
    related: [
      { href: '/method/', label: 'The Method', note: 'the books behind the arguments' },
      { href: '/java/', label: 'The Java Realization', note: 'how it is written in code' }
    ]
  },
  {
    src: 'articles/softwares-industrialization-moment.md', out: 'articles/softwares-industrialization-moment/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Software\'s Industrialization Moment'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/when-types-become-the-business-language.md', out: 'articles/when-types-become-the-business-language/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'When Types Become the Business Language'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/the-quiet-consensus.md', out: 'articles/the-quiet-consensus/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'The Quiet Consensus'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/less-language-more-business.md', out: 'articles/less-language-more-business/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Less Language, More Business'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/the-di-confusion.md', out: 'articles/the-di-confusion/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'The DI Confusion'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/lets-get-practical.md', out: 'articles/lets-get-practical/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Let\'s Get Practical'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'website/content/articles-earlier.md', out: 'articles/earlier/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Earlier writing'), nav: 'articles',
    description: 'Articles by Sergiy Yevtushenko from 2019 on that are published on dev.to and Medium and not hosted here, listed by year.',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/engineering-is-the-checkable-fraction.md', out: 'articles/engineering-is-the-checkable-fraction/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'The Checkable Fraction'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/keep-the-context-map.md', out: 'articles/keep-the-context-map/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Keep the Context Map'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/every-test-can-name-why-it-exists.md', out: 'articles/every-test-can-name-why-it-exists/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Every Test Can Name Why It Exists'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/pattern-based-code-review-article-v2.md', out: 'articles/pattern-based-code-review/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Pattern-Based Code Review'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/jbdt-process-first-methodology.md', out: 'articles/jbdt-process-first-methodology/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Java Backend Design Technology'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/no-framework-no-pain.md', out: 'articles/no-framework-no-pain/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'No Framework, No Pain'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/aether-let-java-be-java.md', out: 'articles/aether-let-java-be-java/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Let Java Be Java'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/interface-factory-pattern.md', out: 'articles/interface-factory-pattern/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Interface + Factory'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/fail-safe-legacy.md', out: 'articles/fail-safe-legacy/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Fail-Safe Your Legacy Java'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/slices.md', out: 'articles/slices/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Slices'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/six-patterns-that-cover-everything.md', out: 'articles/six-patterns-that-cover-everything/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'The Six Patterns'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/underlying-process.md', out: 'articles/underlying-process/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'The Underlying Process'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/softwares-second-free-lunch.md', out: 'articles/softwares-second-free-lunch/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'The Second Free Lunch'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/your-backlog-is-a-cache-of-beliefs.md', out: 'articles/your-backlog-is-a-cache-of-beliefs/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Read-Point Planning'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/design-metaprinciples.md', out: 'articles/design-metaprinciples/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Design Metaprinciples'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/valuable-refusal.md', out: 'articles/valuable-refusal/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Valuable Refusal'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/architecture-derived-not-chosen.md', out: 'articles/architecture-derived-not-chosen/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'How Architecture Emerges'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/less-art-more-engineering-revisited.md', out: 'articles/less-art-more-engineering-revisited/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'It Wasn\'t Measurement'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  },
  {
    src: 'articles/revisiting-fluent-builder-pattern.md', out: 'articles/revisiting-fluent-builder-pattern/index.html',
    crumb: crumbSub('/articles/', 'Articles', 'Revisiting Fluent Builder'), nav: 'articles',
    related: [{ href: '/articles/', label: 'All articles', note: 'back to the list' }]
  }
];

function buildLandingPages() {
  LANDING_PAGES.forEach(buildLandingPage);
}

// ---------- Course TOC ----------

function buildCourseToc(course, parts, flat) {
  const template = readTemplate('course-toc');
  const partsHtml = parts.map(part => {
    const slugs = part.lessons.map(l => l.slug);
    const svg = buildLatticeSVG(slugs, -1);
    const items = part.lessons.map((lesson, i) => {
      const layerPath = path.join(course.layerDir, `${lesson.slug}.md`);
      if (!fs.existsSync(layerPath)) {
        throw new Error(`${course.id} TOC: course layer for lesson ${lesson.slug} not found at ${layerPath}`);
      }
      const blurb = parseCourseLayer(fs.readFileSync(layerPath, 'utf-8'), repoRel(layerPath)).blurb;
      return `<li><a href="${course.urlBase}${lesson.slug}/"><span class="num">${i + 1}</span><span class="title">${escapeHtml(lesson.title)}</span>${blurb ? `<div class="blurb">${escapeHtml(blurb)}</div>` : ''}</a></li>`;
    }).join('\n      ');
    return `<div class="part-block">
      <h2>${escapeHtml(part.label)}</h2>
      <div class="part-cap">${part.lessons.length} lesson${part.lessons.length === 1 ? '' : 's'}</div>
      ${svg}
      <ul class="lesson-list">
      ${items}
      </ul>
    </div>`;
  }).join('\n\n');

  const html = template
    .replace(/{{TITLE}}/g, escapeAttr(course.tocTitle))
    .replace(/{{DESCRIPTION}}/g, escapeAttr(course.tocDescription))
    .replace(/{{CANONICAL_URL}}/g, SITE_URL + course.urlBase)
    .replace(/{{STYLE_HASH}}/g, STYLE_HASH)
    .replace('{{NAV_LINKS}}', courseNavLinks(course.nav))
    .replace(/{{REALM_HREF}}/g, course.realm.href)
    .replace(/{{REALM_LABEL}}/g, escapeHtml(course.realm.label))
    .replace(/{{CRUMB_LABEL}}/g, escapeHtml(course.crumbLabel))
    .replace('{{COURSE_H1}}', course.h1)
    .replace('{{FOOTER_LINKS}}', course.footerLinks)
    .replace('{{INTRO}}', escapeHtml(course.tocIntro))
    .replace('{{PARTS}}', partsHtml);

  writePage(path.join(DIST_DIR, ...courseOutSegs(course), 'index.html'), html, SITE_URL + course.urlBase,
    [repoRel(path.join(course.bookDir, 'root.md'))]);
}

// ---------- Lesson pages ----------

function buildLessonPages(course, flat) {
  const template = readTemplate('lesson');

  flat.forEach((lesson, i) => {
    const chapterPath = path.join(course.bookDir, `${lesson.slug}.md`);
    if (!fs.existsSync(chapterPath)) {
      throw new Error(`${course.id} lesson ${lesson.slug}: chapter source not found at ${chapterPath}`);
    }
    const rawChapter = fs.readFileSync(chapterPath, 'utf-8');
    const { body: chapterBody } = stripFrontMatter(rawChapter);
    const { title: h1Title, body: strippedBody } = stripLeadingH1(chapterBody);
    const title = h1Title || lesson.specTitle;
    const rewritten = rewriteBookLinks(strippedBody, course, courseByBookDir, lesson.slug);
    const bodyHtml = render(rewritten);

    // No existence guard here: buildCourseToc has already read this same layer for the
    // same course and thrown if it is missing, so a guard here could never fire.
    const layerPath = path.join(course.layerDir, `${lesson.slug}.md`);
    const sections = parseCourseLayer(fs.readFileSync(layerPath, 'utf-8'), repoRel(layerPath));

    const learnBox = sections.learn
      ? `<div class="learn">\n    <h2>In this lesson</h2>\n    ${render(sections.learn)}\n  </div>`
      : '';
    const noteBlock = sections.note
      ? `<div class="lesson-note">${render(sections.note)}</div>`
      : '';
    let exerciseBlock = '';
    if (sections.exercise) {
      const ex = parseExercise(sections.exercise);
      exerciseBlock = `<div class="exercise">
    <div class="bar">Exercise — ${escapeHtml(ex.title)} ${ex.minutes ? `<span>~${escapeHtml(ex.minutes)} min</span>` : '<span></span>'}</div>
    <div class="body">${render(ex.body)}</div>
  </div>`;
    }
    const description = sections.blurb;

    const latticeSvg = buildLatticeSVG(lesson.partSlugs, lesson.posInPart);

    const prev = i > 0 ? flat[i - 1] : null;
    const next = i < flat.length - 1 ? flat[i + 1] : null;
    const prevLink = prev
      ? `<a class="prev" href="${course.urlBase}${prev.slug}/">&larr; ${escapeHtml(prev.specTitle)}</a>`
      : `<a class="prev" href="${course.urlBase}">&larr; Course contents</a>`;
    const nextLink = next
      ? `<a class="next" href="${course.urlBase}${next.slug}/">Next: ${escapeHtml(next.specTitle)} &rarr;</a>`
      : `<a class="next" href="${course.urlBase}">Next: Course contents &rarr;</a>`;

    const canonicalUrl = `${SITE_URL}${course.urlBase}${lesson.slug}/`;

    let chapterLabel = '';
    if (course.chapterNumbers) {
      const unnumbered = course.unnumberedSlugs || new Set();
      if (!unnumbered.has(lesson.slug)) {
        const number = flat.slice(0, i + 1).filter(l => !unnumbered.has(l.slug)).length;
        chapterLabel = `Chapter ${number} &middot; `;
      }
    }

    const html = template
      .replace(/{{TITLE}}/g, escapeAttr(`${title} — ${course.titleSuffix}`))
      .replace(/{{DESCRIPTION}}/g, escapeAttr(description))
      .replace(/{{CANONICAL_URL}}/g, canonicalUrl)
      .replace(/{{STYLE_HASH}}/g, STYLE_HASH)
      .replace(/{{COURSE_HOME}}/g, course.urlBase)
      .replace(/{{COURSE_LABEL}}/g, course.courseLabel)
      .replace(/{{REALM_HREF}}/g, course.realm.href)
      .replace(/{{REALM_LABEL}}/g, escapeHtml(course.realm.label))
      .replace(/{{PARENT_HREF}}/g, course.parent.href)
      .replace(/{{PARENT_LABEL}}/g, escapeHtml(course.parent.label))
      .replace(/{{STORAGE_PREFIX}}/g, course.storagePrefix)
      .replace(/{{PART_NAME}}/g, escapeHtml(lesson.partName))
      .replace('{{TITLE_TEXT}}', escapeHtml(title))
      .replace('{{LATTICE_SVG}}', latticeSvg)
      .replace('{{CHAPTER_LABEL}}', chapterLabel)
      .replace('{{LESSON_POS}}', String(lesson.posInPart + 1))
      .replace('{{LESSON_TOTAL}}', String(lesson.partTotal))
      .replace('{{LEARN_BOX}}', learnBox)
      .replace('{{NOTE}}', noteBlock)
      .replace('{{BODY}}', () => bodyHtml)
      .replace('{{EXERCISE}}', exerciseBlock)
      .replace('{{PREV_LINK}}', prevLink)
      .replace('{{NEXT_LINK}}', nextLink)
      .replace('{{SLUG_JSON}}', JSON.stringify(lesson.slug))
      .replace('{{PART_SLUGS_JSON}}', JSON.stringify(lesson.partSlugs));

    writePage(path.join(DIST_DIR, ...courseOutSegs(course), lesson.slug, 'index.html'), html, canonicalUrl,
      [repoRel(chapterPath), repoRel(layerPath)]);
  });
}

// ---------- Legacy pages (tooling docs kept at their existing root URLs) ----------

const LEGACY_PAGES = [
  { src: 'CHANGELOG.md', out: 'CHANGELOG.html', description: 'Changelog for the JBCT repository and shared assets: tooling, AI skills, and build scripts.' },
  { src: 'PL_IMPROVEMENTS.md', out: 'PL_IMPROVEMENTS.html', description: 'Language-level improvements that would make functional Java backends simpler — observations from applying JBCT in practice.' }
];

function rewriteLegacyLinks(content, srcDir, outDir) {
  return content.replace(/\]\(([^)#:\s]+\.md)((?:#[^)]*)?)\)/g, (match, target, anchor) => {
    if (target.startsWith('/')) return match;
    const resolved = path.posix.normalize(path.posix.join(srcDir, target));
    if (resolved === 'book/index.md') return `](/java/jbct/course/${anchor || ''})`;
    const relinked = path.posix.relative(outDir, resolved) || resolved;
    return `](${relinked}${anchor || ''})`;
  });
}

function buildLegacyPages() {
  LEGACY_PAGES.forEach(page => {
    const sourcePath = path.join(ROOT_DIR, page.src);
    if (!fs.existsSync(sourcePath)) {
      throw new Error(`legacy page ${page.out || page.src}: source ${page.src} not found at ${sourcePath}`);
    }
    const raw = fs.readFileSync(sourcePath, 'utf-8');
    const { body } = stripFrontMatter(raw);

    const realDir = path.dirname(fs.realpathSync(sourcePath));
    const srcDir = path.relative(ROOT_DIR, realDir).split(path.sep).join('/');
    const outDir = '';

    let content = rewriteLegacyLinks(body, srcDir, outDir);
    content = content.replace(/\.md(#[^)]*)?(\))/g, '.html$1$2');

    let htmlContent = render(content);
    const title = getTitle(content) || page.out.replace('.html', '');
    if (!/^\s*<h1[\s>]/.test(htmlContent)) {
      htmlContent = `<h1>${escapeHtml(title)}</h1>\n` + htmlContent;
    }

    const template = readTemplate('page');
    const canonicalUrl = `${SITE_URL}/${page.out}`;
    const html = template
      .replace(/{{TITLE}}/g, escapeAttr(`${title} — pragmatica.dev`))
      .replace(/{{DESCRIPTION}}/g, escapeAttr(page.description))
      .replace(/{{CANONICAL_URL}}/g, canonicalUrl)
      .replace(/{{OG_TYPE}}/g, 'website')
      .replace(/{{STYLE_HASH}}/g, STYLE_HASH)
      .replace(/{{NAV_CONTEXT}}/g, '')
      .replace('{{CONTENT}}', () => htmlContent);

    writePage(path.join(DIST_DIR, page.out), html, canonicalUrl, [page.src]);
  });
}

// ---------- Redirects ----------

const CHAPTER_REDIRECTS = [
  ['ch01-introduction.html', 'introduction'],
  ['ch02-design-methodology.html', 'from-process-to-patterns'],
  ['ch02-four-return-types.html', 'four-return-types'],
  ['ch03-pragmatica-lite-essentials.html', 'pragmatica-core-essentials'],
  ['ch04-parse-dont-validate.html', 'parse-dont-validate'],
  ['ch05-error-handling.html', 'error-handling'],
  ['ch06-null-policy-recovery.html', 'null-policy-recovery'],
  ['ch07-basic-patterns.html', 'basic-patterns'],
  ['ch08-advanced-patterns.html', 'advanced-patterns'],
  ['ch08b-knowledge-gathering-pipelines.html', 'knowledge-gathering-pipelines'],
  ['ch09-thread-safety.html', 'thread-safety'],
  ['ch10-testing-philosophy.html', 'testing-philosophy'],
  ['ch11-testing-practice.html', 'testing-practice'],
  ['ch12-registeruser-example.html', 'registeruser-example'],
  ['ch13-placeorder-example.html', 'placeorder-example'],
  ['ch14a-publisharticle-example.html', 'publisharticle-example'],
  ['ch14b-transferfunds-example.html', 'transferfunds-example'],
  ['ch15-project-structure.html', 'project-structure'],
  ['ch16-systematic-application.html', 'systematic-application'],
  ['ch17-migration-strategies.html', 'migration-strategies'],
  ['ch18-comparison.html', 'comparison'],
  ['ch19-troubleshooting-faq.html', 'troubleshooting-faq']
];

function buildRedirects() {
  const lines = [];
  CHAPTER_REDIRECTS.forEach(([oldFile, slug]) => {
    lines.push(`/book/${oldFile} /java/jbct/course/${slug}/ 301`);
  });
  lines.push('/book/appendix-a-api-reference.html /java/jbct/reference/ 301');
  lines.push('/book/appendix-b-exercises.html /java/jbct/course/ 301');
  lines.push('/book/appendix-c-glossary.html /method/glossary/ 301');
  // Article #1 was published with a canonical_url lacking the /articles/ prefix; honour it.
  lines.push('/pattern-based-code-review /articles/pattern-based-code-review/ 301');
  lines.push('/book/index.html /java/jbct/course/ 301');
  lines.push('/book/CHANGELOG.html /java/jbct/course/ 301');
  lines.push('/book/chapter-summaries.html /java/jbct/course/ 301');
  lines.push('/book/diagrams.html /java/jbct/course/ 301');
  lines.push('/books.html / 301');
  lines.push('/CONTACT.html https://pragmaticalabs.io/ 301');
  lines.push('/MANAGEMENT_PERSPECTIVE.html https://pragmaticalabs.io/ 301');
  // Declared in netlify.toml since the Netlify-builds era, where they never applied:
  // only this generated file reaches production. Measured 2026-09-12 — /README 404'd
  // while /books.html, two lines up, redirected.
  lines.push('/README / 301');
  lines.push('/README.html / 301');
  // The tool docs were root pages (CLI-TOOLING.md, MAVEN-PLUGIN.md) until 2026-09-27, when their
  // stale content was replaced by the tools and rules pages. Netlify served them at both the
  // .html path and its extensionless form, so both keep resolving.
  // Listed in both cases because whether Netlify matches redirect paths case-insensitively is
  // unverified here; the extra lines cost nothing.
  ['/CLI-TOOLING.html', '/CLI-TOOLING', '/cli-tooling.html', '/cli-tooling',
   '/MAVEN-PLUGIN.html', '/MAVEN-PLUGIN', '/maven-plugin.html', '/maven-plugin'].forEach(old => {
    lines.push(`${old} /java/jbct/tools/ 301`);
  });
  // AI-TOOLING.html (the ai-tools/README.md symlink) retired 2026-09-27 on owner ruling: unlinked
  // from the site and unaudited. The README stays in the repository, which is where it now points.
  ['/AI-TOOLING.html', '/AI-TOOLING', '/ai-tooling.html', '/ai-tooling'].forEach(old => {
    lines.push(`${old} https://github.com/siy/coding-technology/tree/main/ai-tools 301`);
  });
  // jbct-coder.html and jbct-reviewer.html (the root jbct-*.md symlinks) retired 2026-11-13/14 on owner
  // ruling: pages from the old site, and since the coder's rule body moved to skill reference files
  // its page no longer carried the rules. The agent definitions stay in the repository, which is
  // where the old URLs now point.
  ['jbct-coder', 'jbct-reviewer'].forEach(agent => {
    [`/${agent}.html`, `/${agent}`].forEach(old => {
      lines.push(`${old} https://github.com/siy/coding-technology/blob/main/ai-tools/agents/${agent}.md 301`);
    });
  });
  lines.push('/book/* /java/jbct/course/ 301');

  ensureDir(DIST_DIR);
  fs.writeFileSync(path.join(DIST_DIR, '_redirects'), lines.join('\n') + '\n');
}

// Headers reach production the same way redirects do — as a file inside the publish
// directory. The deploy uploads website/dist only, so the repo-root netlify.toml was
// never part of the upload and none of its [[headers]] ever applied: measured
// 2026-09-12, pragmatica.dev served no X-Frame-Options, X-Content-Type-Options,
// X-XSS-Protection or Referrer-Policy.
//
// Header NAMES are kept disjoint across rules on purpose. Netlify documents that a
// wildcard may sit anywhere in a path segment, but does not document which rule wins
// when two matching rules set the SAME header — so this file never puts it in that
// position rather than relying on behaviour no doc promises.
function buildHeaders() {
  const lines = [];

  lines.push('/*');
  lines.push('  X-Frame-Options: DENY');
  lines.push('  X-XSS-Protection: 1; mode=block');
  lines.push('  X-Content-Type-Options: nosniff');
  lines.push('  Referrer-Policy: strict-origin-when-cross-origin');

  // No Cache-Control rules here, deliberately. netlify.toml carried three and none
  // survives scrutiny: /*.js would pin an immutable year on the next-step engine's
  // modules, which are imported unversioned (import … from './engine.js') and so have
  // no invalidation path; /*.css is the rule that caused #34 in July 2026
  // (PR #34, merged 2026-07-03) — stale CSS on the bare URL; and /*.html would have
  // matched NOTHING this site serves, because _headers matches the request path and
  // Netlify 301s /X.html to the extensionless /x (measured on production 2026-09-12:
  // /CHANGELOG.html -> /changelog, /AI-TOOLING.html -> /ai-tooling).
  //
  // Netlify's own defaults are right for all three, and they DIFFER BY CONTENT TYPE —
  // measured on production 2026-09-12, so quote the pair, not one number: HTML returns
  // max-age=0 + must-revalidate; CSS and JS return max-age=14400 + must-revalidate.

  ensureDir(DIST_DIR);
  fs.writeFileSync(path.join(DIST_DIR, '_headers'), lines.join('\n') + '\n');
}

// ---------- Assets ----------

function copyStyles() {
  const dest = path.join(DIST_DIR, 'style.css');
  ensureDir(DIST_DIR);
  fs.copyFileSync(path.join(STYLES_DIR, 'style.css'), dest);
}

function copyImages() {
  const imageSource = path.join(__dirname, 'image');
  const imageDest = path.join(DIST_DIR, 'image');
  if (!fs.existsSync(imageSource)) {
    throw new Error(`image directory not found at ${imageSource}`);
  }
  ensureDir(imageDest);
  fs.readdirSync(imageSource).forEach(file => {
    fs.copyFileSync(path.join(imageSource, file), path.join(imageDest, file));
  });
}

// ---------- next_step playground ----------

// What website/next-step holds back from dist, each with its reason. The copy loop and
// verifyClosure() both read this list, so an entry can be neither skipped silently nor stale.
const NEXT_STEP_EXCLUDED = [
  { match: name => name.endsWith('.test.js'), what: '*.test.js', reason: 'test files; the page ships the engine, not its tests' },
  { match: name => name === 'package.json', what: 'package.json', reason: 'ES-module type marker for node --test, not a page asset' },
  { match: name => name === 'corpus', what: 'corpus/', reason: 'golden-derivation answer sheets; generateProfiles() inlines the three it needs into profiles.js' }
];

function nextStepExclusion(name) {
  return NEXT_STEP_EXCLUDED.find(rule => rule.match(name));
}

// The entry gate runs client-side: the page and its modules are copied verbatim,
// with no bundling step and no dependencies. Tests and the type marker stay behind.
function copyNextStep() {
  const source = path.join(__dirname, 'next-step');
  const dest = path.join(DIST_DIR, 'method', 'architecture-synthesis', 'next-step');
  if (!fs.existsSync(source)) {
    throw new Error(`next-step directory not found at ${source}`);
  }
  ensureDir(dest);
  fs.readdirSync(source, { withFileTypes: true })
    // The page ships the engine, not its test fixtures: NEXT_STEP_EXCLUDED names what
    // stays behind, and verifyClosure() fails on anything that is neither shipped nor named.
    .filter(entry => entry.isFile() && !nextStepExclusion(entry.name))
    .forEach(entry => {
      const file = entry.name;
      const from = path.join(source, file);
      // The page is hand-written rather than template-rendered, so it carries the
      // stylesheet placeholder and gets the same cache-busting stamp as every
      // generated page. Without it a returning visitor can be served a stale
      // stylesheet, since CSS ships with long cache headers.
      if (file.endsWith('.html')) {
        const html = fs.readFileSync(from, 'utf-8').replace(/{{STYLE_HASH}}/g, STYLE_HASH);
        fs.writeFileSync(path.join(dest, file), html);
      } else {
        fs.copyFileSync(from, path.join(dest, file));
      }
    });
  generateProfiles(source, dest);
  SITEMAP_URLS.push(SITE_URL + '/method/architecture-synthesis/next-step/');
}

// The Three Profiles demo loads the same answer sheets the golden tests assert against.
// Generating the page's copy from those files keeps the demo honest: a sheet that
// changed and broke a test cannot quietly keep working in the browser.
const PROFILES = [
  { id: 'venue', file: 'ticketing-venue.toml', label: 'Independent venue' },
  { id: 'regional', file: 'ticketing-regional.toml', label: 'Regional platform' },
  { id: 'enterprise', file: 'ticketing-enterprise.toml', label: 'Enterprise platform' },
];

function generateProfiles(source, dest) {
  const corpus = path.join(source, 'corpus');
  const entries = PROFILES.map(profile => {
    const from = path.join(corpus, profile.file);
    if (!fs.existsSync(from)) throw new Error(`next-step corpus missing: ${profile.file}`);
    const toml = fs.readFileSync(from, 'utf-8');
    return `  {\n    id: ${JSON.stringify(profile.id)},\n`
      + `    label: ${JSON.stringify(profile.label)},\n`
      + `    sheet: ${JSON.stringify(toml)},\n  }`;
  });
  const module = '// GENERATED by build.js from website/next-step/corpus/*.toml — do not edit.\n'
    + '// These are the sheets the golden tests assert against.\n'
    + `export const PROFILES = [\n${entries.join(',\n')},\n];\n`;
  fs.writeFileSync(path.join(dest, 'profiles.js'), module);
}

// ---------- Sitemap ----------
function generateSitemap() {
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${SITEMAP_URLS.map(url => `  <url>
    <loc>${url}</loc>
    <changefreq>weekly</changefreq>
  </url>`).join('\n')}
</urlset>`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap);
}

// ---------- Link verification ----------

function verifyLinks() {
  console.log('\nVerifying internal links...');
  const allFiles = walk(DIST_DIR);
  const existing = new Set(allFiles.map(f => path.relative(DIST_DIR, f).split(path.sep).join('/')));
  const files = allFiles.filter(f => f.endsWith('.html'));

  // Collect id/name anchors per dist-relative file for same-page and cross-page checks.
  const idsByFile = new Map();
  files.forEach(f => {
    const rel = path.relative(DIST_DIR, f).split(path.sep).join('/');
    const html = fs.readFileSync(f, 'utf-8');
    const ids = new Set();
    const idRe = /\bid="([^"]+)"/g;
    let im;
    while ((im = idRe.exec(html))) ids.add(im[1]);
    idsByFile.set(rel, ids);
  });

  let broken = 0;
  const linked = new Set();
  const edges = new Map(); // dist-relative page -> pages it links to
  const hrefRe = /(?:href|src)="([^"]+)"/g;

  files.forEach(file => {
    const rel = path.relative(DIST_DIR, file).split(path.sep).join('/');
    const html = fs.readFileSync(file, 'utf-8');
    const fileRelDir = path.posix.dirname(rel);
    let m;
    while ((m = hrefRe.exec(html))) {
      const href = m[1];
      if (!href || href.startsWith('http://') || href.startsWith('https://') ||
          href.startsWith('mailto:') || href.startsWith('data:') || href.startsWith('//')) continue;

      // /p/* is the Pirsch proxy, served at the Cloudflare edge — never present in dist.
      if (href.startsWith('/p/')) continue;

      const [rawPath, hash] = href.split('#');
      const pathPart = rawPath.split('?')[0];

      let candidate;
      if (pathPart === '') {
        // Pure same-page anchor
        candidate = rel;
      } else if (pathPart.startsWith('/')) {
        candidate = pathPart.slice(1);
      } else {
        candidate = path.posix.normalize(path.posix.join(fileRelDir === '.' ? '' : fileRelDir, pathPart));
      }

      if (candidate === '' || candidate === '.') candidate = 'index.html';
      else if (candidate.endsWith('/')) candidate = candidate + 'index.html';

      let ok = existing.has(candidate);
      if (!ok && !path.extname(candidate)) {
        const asDir = candidate + '/index.html';
        if (existing.has(asDir)) { candidate = asDir; ok = true; }
      }

      if (!ok) {
        console.error(`  BROKEN: ${rel} -> ${href}`);
        broken++;
        continue;
      }

      if (hash) {
        const ids = idsByFile.get(candidate);
        if (ids && !ids.has(hash)) {
          console.error(`  BROKEN ANCHOR: ${rel} -> ${href} (no id="${hash}" in ${candidate})`);
          broken++;
        }
      }

      if (candidate !== rel) {
        linked.add(candidate);
        if (!edges.has(rel)) edges.set(rel, new Set());
        edges.get(rel).add(candidate);
      }
    }
  });

  // A page a reader cannot reach from the front door is unreachable in practice, however
  // well it renders. Having an inbound link is not enough: a cluster of pages linking only
  // to each other (the articles section, until it got a nav link) has no orphan in it and
  // is still unreachable. So walk the link graph from index.html.
  const reachable = new Set(['index.html']);
  const queue = ['index.html'];
  while (queue.length) {
    (edges.get(queue.shift()) || []).forEach(next => {
      if (!reachable.has(next)) { reachable.add(next); queue.push(next); }
    });
  }
  const unreachable = files
    .map(f => path.relative(DIST_DIR, f).split(path.sep).join('/'))
    .filter(rel => !reachable.has(rel) && !ORPHAN_ALLOWED.has(rel));

  if (unreachable.length) {
    unreachable.forEach(rel => console.error(linked.has(rel)
      ? `  UNREACHABLE: ${rel} (linked only from pages not reachable from index.html)`
      : `  ORPHAN: ${rel} (no page links to it)`));
    console.error(`\n✗ ${unreachable.length} unreachable page(s).`);
    process.exitCode = 1;
  } else {
    console.log(`✓ All ${reachable.size} pages reachable from index.html.`);
  }

  if (broken > 0) {
    console.error(`\n✗ ${broken} broken internal link(s)/anchor(s).`);
    process.exitCode = 1;
  } else {
    console.log(`✓ All internal links resolve (${files.length} pages checked).`);
  }
}

// An unsubstituted {{PRAGMATICA_VERSION}} in the output is the substitution mechanism
// failing silently: the page renders, and it shows a template token to the reader instead
// of a version. Cheap to check, and it fails LOUD rather than shipping the literal.
function verifyNoLeakedPinToken() {
  const files = walk(DIST_DIR).filter(f => f.endsWith('.html'));
  const leaked = files.filter(f => PIN_TOKEN.test(fs.readFileSync(f, 'utf-8')));
  PIN_TOKEN.lastIndex = 0;
  if (leaked.length) {
    leaked.forEach(f => console.error(
      `  UNSUBSTITUTED: ${path.relative(DIST_DIR, f)} still contains {{PRAGMATICA_VERSION}}`));
    console.error(`\n✗ ${leaked.length} page(s) leaked the version token.`);
    process.exitCode = 1;
    return;
  }
  console.log(`✓ Pragmatica version ${PINNED_VERSION} from ai-tools/pragmatica-version.json ` +
              `(${files.length} pages checked, no leaked tokens).`);
}

// ---------- Closure: every source the site can see is published or explicitly excluded ----------

// Articles under articles/*.md that are tracked but deliberately not on the site, each with
// its reason. The closure check fails on an article that is neither registered in
// LANDING_PAGES nor listed here, and on a listed entry that is absent or already published,
// so this list cannot rot in either direction. Registering an article means adding it to
// LANDING_PAGES and deleting its entry here.
const ARTICLE_EXCLUDED = {
  'PUBLISHING_SCHEDULE.md': 'the publishing schedule, not an article',
  'interface-factory-pattern-linkedin.md': 'LinkedIn variant of interface-factory-pattern.md',
  'architecture-derived-blind-test.md': 'front matter says published: false',
  'beyond-functions-anatomy.md': 'front matter says published: false',
  'errors-as-values.md': 'scheduled, unpublished (PUBLISHING_SCHEDULE.md #2)',
  'four-return-types.md': 'scheduled, unpublished (PUBLISHING_SCHEDULE.md #3)',
  'parse-dont-validate.md': 'scheduled, unpublished (PUBLISHING_SCHEDULE.md #4)',
  'value-objects-cookbook.md': 'scheduled, unpublished (PUBLISHING_SCHEDULE.md #5)',
  'single-level-of-abstraction.md': 'scheduled, unpublished (PUBLISHING_SCHEDULE.md #6)',
  'patterns-as-business-vocabulary.md': 'scheduled, unpublished (PUBLISHING_SCHEDULE.md #7)',
  'result-option-pattern.md': 'scheduled, unpublished (PUBLISHING_SCHEDULE.md #9)',
  'legacy-adoption-strategy.md': 'scheduled, unpublished (PUBLISHING_SCHEDULE.md #10)',
};

// website/content/*.md that is deliberately not a page. Empty today: every file there is a
// LANDING_PAGES source. Same contract as ARTICLE_EXCLUDED, entries need a reason and go stale
// the moment the file is published or deleted.
const CONTENT_EXCLUDED = {};

// Top-level *.md files in a book source directory that are neither a spine entry nor published
// under another path, each with its reason, keyed by directory. A chapter missing from root.md
// fails the build unless it is named here. root.md and the appendix pages in LANDING_PAGES are
// published, so they are not listed. Non-.md files (scripts, covers, metadata) are not enumerated.
const BOOK_SOURCE_EXCLUDED = {
  'book': {
    'CHANGELOG.md': 'the book\'s version history, stamped into the PDF/EPUB title page; the site redirects /book/CHANGELOG.html to the course',
    'chapter-summaries.md': 'pre-spine chapter recap, not in root.md; the site redirects /book/chapter-summaries.html to the course',
    'diagrams.md': 'pre-spine diagram appendix, not in root.md; the site redirects /book/diagrams.html to the course',
    'index.md': 'the old free-edition contents page, replaced by the course TOC built from root.md; /book/index.html redirects to the course',
    'jbct-book-feedback-java25.md': 'a reader\'s review notes on the book, an internal working record',
    'LEANPUB_SETUP.md': 'Leanpub upload-mode setup notes for the maintainers',
    'PLANNED-CHANGES.md': 'the queued-changes backlog for the book, an internal working record',
    'restructuring-map.md': 'maps the retired series content to chapters, an internal working record',
  },
  'book-pfd': {
    'CHANGELOG.md': 'the book\'s version history, stamped into the PDF/EPUB title page; not published on the site',
  },
  'book-arch': {
    'CHANGELOG.md': 'the book\'s version history, stamped into the PDF/EPUB title page; not published on the site',
  },
};

// Enumerates sources from the filesystem and compares them with the ledger of what was
// emitted. It reads each spine's bullet lines itself instead of trusting parseSpine's regex.
//
// Source kinds this closes: articles/*.md; website/content/*.md; the top-level *.md files of
// book/, book-pfd/ and book-arch/; every markdown bullet that links in each root.md; the
// website/course/<course>/ layer files; the website/next-step entries; and the recorded outputs.
// Source kinds it does not close: *.md at the repository root outside LEGACY_PAGES, book-aether/
// (the build does not read it), non-.md files in the book directories, and subdirectories or
// non-lowercase .md names inside the closed directories (the build reads none of them).
const CLOSED_KINDS = 'articles/*.md, website/content/*.md, book chapter *.md, root.md spine bullets, ' +
                     'course layers, next-step entries';
const OPEN_KINDS = 'repository-root *.md outside LEGACY_PAGES, book-aether/, non-.md book files, ' +
                   'subdirectories and non-lowercase .md names in the closed directories (the build reads none)';

// Any markdown list item that carries a link: `-`, `*` or `+`, or a numbered `1.`/`1)`, at any indent.
const SPINE_BULLET = /^\s*(?:[-*+]|\d+[.)])\s+.*\]\([^)]*\)/;

function verifyClosure() {
  const problems = [];
  const publishedFiles = src => [...(LEDGER.get(src) || [])];
  const isPublished = src => {
    const outs = publishedFiles(src);
    return outs.length > 0 && outs.every(out => fs.existsSync(out));
  };

  // Every emitted page must exist on disk (a ledger entry is a claim, the file is the fact).
  LEDGER.forEach((outs, src) => outs.forEach(out => {
    if (!fs.existsSync(out)) problems.push(`${src}: recorded output ${repoRel(out)} is not on disk`);
  }));

  // Articles: published or named in ARTICLE_EXCLUDED.
  const articlesDir = path.join(ROOT_DIR, 'articles');
  const articleFiles = fs.readdirSync(articlesDir, { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.md')).map(e => e.name);
  articleFiles.forEach(name => {
    const src = `articles/${name}`;
    const excluded = Object.prototype.hasOwnProperty.call(ARTICLE_EXCLUDED, name);
    if (!isPublished(src) && !excluded) {
      problems.push(`${src}: neither published (not in LANDING_PAGES) nor listed in ARTICLE_EXCLUDED`);
    }
    if (isPublished(src) && excluded) problems.push(`${src}: published but still listed in ARTICLE_EXCLUDED`);
  });
  Object.keys(ARTICLE_EXCLUDED).forEach(name => {
    if (!articleFiles.includes(name)) problems.push(`ARTICLE_EXCLUDED names articles/${name}, which does not exist`);
  });

  // website/content: each file is a published page or named in CONTENT_EXCLUDED.
  const contentFiles = fs.readdirSync(path.join(__dirname, 'content'), { withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.md')).map(e => e.name);
  contentFiles.forEach(name => {
    const src = `website/content/${name}`;
    const excluded = Object.prototype.hasOwnProperty.call(CONTENT_EXCLUDED, name);
    if (!isPublished(src) && !excluded) {
      problems.push(`${src}: neither published (not in LANDING_PAGES) nor listed in CONTENT_EXCLUDED`);
    }
    if (isPublished(src) && excluded) problems.push(`${src}: published but still listed in CONTENT_EXCLUDED`);
  });
  Object.keys(CONTENT_EXCLUDED).forEach(name => {
    if (!contentFiles.includes(name)) problems.push(`CONTENT_EXCLUDED names website/content/${name}, which does not exist`);
  });

  COURSES.forEach(course => {
    const spineRel = repoRel(path.join(course.bookDir, 'root.md'));

    // Spine: every bullet that links is either a lesson that was emitted or a named non-lesson
    // entry. Counted here, not by the parser, so a `* [` or `+ [` line the parser's regex does
    // not match is reported instead of dropped. Link targets feed the chapter check below.
    const spineTargets = new Set();
    const spineLines = fs.readFileSync(path.join(course.bookDir, 'root.md'), 'utf-8').split(/\r?\n/);
    spineLines.forEach((line, idx) => {
      if (!SPINE_BULLET.test(line)) return;
      for (const m of line.matchAll(/\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) spineTargets.add(m[1]);
      const lineNo = idx + 1;
      const kind = course.spineAccounted.get(lineNo);
      if (!kind) {
        problems.push(`${spineRel}:${lineNo}: spine entry not accounted for by the parser: ${line.trim()}`);
      } else if (kind.startsWith('lesson ')) {
        const slug = kind.slice(7);
        const page = path.join(DIST_DIR, ...courseOutSegs(course), slug, 'index.html');
        if (!fs.existsSync(page)) problems.push(`${spineRel}:${lineNo}: lesson ${slug} has no page at ${repoRel(page)}`);
      }
    });

    // Book chapters: each top-level .md in the book directory is a spine entry, a published
    // page, or named in BOOK_SOURCE_EXCLUDED for this book.
    const bookName = path.basename(course.bookDir);
    const excludedHere = BOOK_SOURCE_EXCLUDED[bookName] || {};
    const bookFiles = fs.readdirSync(course.bookDir, { withFileTypes: true })
      .filter(e => e.isFile() && e.name.endsWith('.md')).map(e => e.name);
    bookFiles.forEach(name => {
      const src = `${bookName}/${name}`;
      const inSpine = spineTargets.has(name);
      const excluded = Object.prototype.hasOwnProperty.call(excludedHere, name);
      if (!inSpine && !isPublished(src) && !excluded) {
        problems.push(`${src}: not in ${spineRel}, not published, and not listed in BOOK_SOURCE_EXCLUDED`);
      }
      if ((inSpine || isPublished(src)) && excluded) {
        problems.push(`${src}: ${inSpine ? 'in the spine' : 'published'} but still listed in BOOK_SOURCE_EXCLUDED`);
      }
    });
    Object.keys(excludedHere).forEach(name => {
      if (!bookFiles.includes(name)) problems.push(`BOOK_SOURCE_EXCLUDED names ${bookName}/${name}, which does not exist`);
    });

    // Course layers: each file under the layer directory belongs to a published lesson.
    fs.readdirSync(course.layerDir, { withFileTypes: true }).forEach(entry => {
      const src = repoRel(path.join(course.layerDir, entry.name));
      if (!entry.isFile() || !entry.name.endsWith('.md')) {
        problems.push(`${src}: unexpected entry in the course layer directory`);
      } else if (!isPublished(src)) {
        problems.push(`${src}: course layer belongs to no published lesson of ${course.id}`);
      }
    });
  });

  // next-step: every top-level entry is shipped or named in NEXT_STEP_EXCLUDED.
  const nextStepDir = path.join(__dirname, 'next-step');
  const shipped = path.join(DIST_DIR, 'method', 'architecture-synthesis', 'next-step');
  fs.readdirSync(nextStepDir).forEach(name => {
    if (!nextStepExclusion(name) && !fs.existsSync(path.join(shipped, name))) {
      problems.push(`website/next-step/${name}: neither shipped to dist nor listed in NEXT_STEP_EXCLUDED`);
    }
  });

  if (problems.length > 0) {
    throw new Error(`source closure failed — ${problems.length} unaccounted:\n  ` + problems.join('\n  '));
  }
  const spineCount = COURSES.reduce((n, c) => n + c.spineAccounted.size, 0);
  const bookCount = COURSES.reduce((n, c) => n + fs.readdirSync(c.bookDir).filter(f => f.endsWith('.md')).length, 0);
  const bookExcluded = Object.values(BOOK_SOURCE_EXCLUDED).reduce((n, m) => n + Object.keys(m).length, 0);
  console.log(`✓ Source closure: ${articleFiles.length} articles (${Object.keys(ARTICLE_EXCLUDED).length} excluded), ` +
              `${contentFiles.length} content files (${Object.keys(CONTENT_EXCLUDED).length} excluded), ` +
              `${spineCount} spine entries, ${bookCount} book chapter files (${bookExcluded} excluded), ` +
              `course layers and next-step all accounted for.\n` +
              `  Closed: ${CLOSED_KINDS}. Not checked: ${OPEN_KINDS}.`);
}

// ---------- Main build ----------

function build() {
  console.log('Starting build...\n');
  fs.rmSync(DIST_DIR, { recursive: true, force: true });
  ensureDir(DIST_DIR);

  // Parse every course's spine first so cross-course links resolve at render time.
  COURSES.forEach(course => {
    course.parts = parseSpine(course);
    course.flat = flattenSpine(course.parts);
    course.lessonSlugSet = new Set(course.flat.map(l => l.slug));
    console.log(`Spine (${course.id}): ${course.parts.length} parts, ${course.flat.length} lessons.`);
  });

  buildFrontDoor();
  buildLandingPages();

  COURSES.forEach(course => {
    buildCourseToc(course, course.parts, course.flat);
    buildLessonPages(course, course.flat);
  });

  buildLegacyPages();
  buildRedirects();
  buildHeaders();

  copyStyles();
  copyImages();
  copyNextStep();

  verifyClosure();

  generateSitemap();

  verifyLinks();
  verifyNoLeakedPinToken();

  console.log('\n✓ Build complete!');
  console.log(`Output directory: ${DIST_DIR}`);
}

build();
