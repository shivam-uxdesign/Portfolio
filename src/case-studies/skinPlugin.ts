import fs from 'fs';
import path from 'path';
import type { Plugin } from 'vite';
import { SKINNED } from '../lib/caseStudies';

// Builds public/case-studies/<slug>/index.html into embed.html with the portfolio's skin:
//  1. the font tokens (--display, --body, --label) take the skin's values in every scope
//     they're declared in, so a section that redeclares them can't slip past the skin;
//  2. the skin goes in as the page's last stylesheet;
//  3. the Google Fonts request asks only for families the skinned page still uses,
//     plus the skin's own, so nothing is downloaded only to be replaced;
//  4. the build fails if case-study text still names a font the skin replaced.
// The source page is untouched and still works on its own.

const FONT_TOKENS = ['--display', '--body', '--label'];
// The skin's font, in the same request as the page's others (no @import chain).
const SKIN_FAMILIES = ['Plus+Jakarta+Sans:wght@400;500;600;700'];

const root = path.resolve(__dirname, '../..');
const SKIN = path.join(root, 'src/case-studies/skin.css');
const src = (slug: string) => path.join(root, 'public/case-studies', slug, 'index.html');

const famName = (f: string) => decodeURIComponent(f.split(':')[0]).replace(/\+/g, ' ');
const firstFamily = (v: string) => v.split(',')[0].trim().replace(/^["']|["']$/g, '');
// A family "in use": named in a font context or a quoted string, not just a word in the copy ("Inter"action).
const usesFamily = (html: string, name: string) => {
  const n = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`["']${n}["']|font(?:-family)?\\s*[:=]\\s*["']?[^;{}<>"']*\\b${n}\\b`).test(html);
};

export function skinCaseStudy(html: string, skin: string, slug: string): string {
  const tokens = Object.fromEntries(
    [...(/:root\s*\{([^}]*)\}/.exec(skin)?.[1] ?? '').matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map(m => [m[1], m[2].trim()]),
  );
  const replaced = new Set<string>();
  // 1. Font tokens, every scope.
  html = html.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g, (_, a, css: string, z) => a + css.replace(
    new RegExp(`(${FONT_TOKENS.join('|')})\\s*:\\s*([^;}]+)`, 'g'),
    (_m, name: string, value: string) => {
      const was = firstFamily(value);
      if (!was.startsWith('var(')) replaced.add(was);
      return `${name}: ${tokens[name] ?? value}`;
    },
  ) + z);
  for (const f of SKIN_FAMILIES) replaced.delete(famName(f));

  // 2. The skin, last.
  const style = `<style id="pf-skin">\n${skin.replace(/\/\*[\s\S]*?\*\//g, '').trim()}\n</style>\n`;
  if (!html.includes('</head>')) throw new Error(`case study ${slug}: no </head>`);
  html = html.replace('</head>', style + '</head>');

  // 4. Nothing left naming a replaced font (checked before the link is rewritten, which drops them).
  const link = /<link[^>]+href="(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)"[^>]*>/.exec(html);
  const rest = link ? html.replace(link[0], '') : html;
  const leaks = [...replaced].filter(f => usesFamily(rest, f));
  if (leaks.length) {
    const where = leaks.map(f => {
      const i = rest.search(new RegExp(f.replace(/ /g, '\\s')));
      return `  ${f}: …${rest.slice(Math.max(0, i - 80), i + 40).replace(/\s+/g, ' ')}…`;
    }).join('\n');
    throw new Error(`case study ${slug}: text still names a font the skin replaces. Use var(--display), var(--body) or var(--label) instead:\n${where}`);
  }

  // 3. Fonts: keep what's still used, add the skin's.
  if (link) {
    const url = new URL(link[1].replace(/&amp;/g, '&'));
    const fams = url.searchParams.getAll('family').filter(f => usesFamily(rest, famName(f)));
    const q = [...fams, ...SKIN_FAMILIES].map(f => 'family=' + f.replace(/ /g, '+')).join('&');
    const href = `https://fonts.googleapis.com/css2?${q}&display=swap`;
    html = html.replace(link[0], link[0].replace(link[1], href));
  }
  return html;
}

export function caseStudySkin(): Plugin {
  const build = (slug: string) => skinCaseStudy(fs.readFileSync(src(slug), 'utf8'), fs.readFileSync(SKIN, 'utf8'), slug);
  return {
    name: 'case-study-skin',
    // Dev: serve embed.html fresh from the source page.
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const m = /^\/case-studies\/([\w-]+)\/embed\.html/.exec(req.url ?? '');
        if (!m || !(SKINNED as readonly string[]).includes(m[1])) return next();
        try { res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end(build(m[1])); }
        catch (e) { next(e); }
      });
    },
    // Build: check every page up front, so a leak fails the build early, then write them.
    buildStart() { for (const slug of SKINNED) build(slug); },
    closeBundle() {
      for (const slug of SKINNED) fs.writeFileSync(path.resolve(root, 'dist/case-studies', slug, 'embed.html'), build(slug));
    },
  };
}
