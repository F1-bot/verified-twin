// House typography check, run after every build (npm run build).
// Fails the build when visible text contains:
//   * the em dash «—» (use the en dash «–» with spaces),
//   * the middle dot «·» used as a separator,
//   * a typewriter or right-quote apostrophe inside a Ukrainian word (use «ʼ», U+02BC).
// Checks the built pages in dist/ and the data files in src/data/.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const targets = [
  { dir: join(root, 'dist'), ext: '.html' },
  { dir: join(root, 'src', 'data'), ext: '.yaml' },
];

const rules = [
  { name: 'em dash «—» (use «–»)', re: /—/g },
  { name: 'middle dot «·»', re: /·/g },
  { name: 'apostrophe in a Ukrainian word (use «ʼ» U+02BC)', re: /[А-ЯҐЄІЇа-яґєії]['’][А-ЯҐЄІЇа-яґєії]/g },
];

function walk(dir, ext, out = []) {
  let entries;
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, ext, out);
    else if (p.endsWith(ext)) out.push(p);
  }
  return out;
}

function visible(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script(?![^>]*application\/ld\+json)[\s\S]*?<\/script>/gi, ' ');
}

let problems = 0;
for (const { dir, ext } of targets) {
  for (const file of walk(dir, ext)) {
    let text = readFileSync(file, 'utf8');
    if (ext === '.html') text = visible(text);
    if (ext === '.yaml') text = text.replace(/^\s*#.*$/gm, '');
    for (const rule of rules) {
      for (const m of text.matchAll(rule.re)) {
        const at = m.index ?? 0;
        const ctx = text.slice(Math.max(0, at - 40), at + 40).replace(/\s+/g, ' ');
        console.error(`✗ ${relative(root, file)}: ${rule.name}\n    …${ctx}…`);
        problems++;
      }
    }
  }
}

if (problems) {
  console.error(`\nTypography check: ${problems} problem(s). Fix the text and build again.`);
  process.exit(1);
} else {
  console.log('Typography check: OK');
}
