// Finds GitHub repos named in the site files whose real name or owner has changed (renamed or transferred).
//   node scripts/repo-names.mjs          report
//   node scripts/repo-names.mjs --fix    rewrite the files to the current names
//   --warn                               report only, never fail (used by the build)
// Private or missing repos (404) are skipped.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const arg = new Set(process.argv.slice(2));
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const OWNERS = 'RetroSym|manojanasuri16';
const re = new RegExp(`(?<![\\w.-])(${OWNERS})/([A-Za-z0-9._-]+)`, 'g');

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (/\.(ya?ml|md)$/.test(e.name)) files.push(p);
  }
})(path.join(root, 'src/content'));
for (const f of ['opensource.json', 'linked-repos.json']) files.push(path.join(root, 'src/data', f));

const clean = (n) => n.replace(/\.git$/, '').replace(/[.-]+$/, '');
const used = new Set();
for (const f of files) for (const m of fs.readFileSync(f, 'utf8').matchAll(re)) used.add(`${m[1]}/${clean(m[2])}`);

const renames = new Map();
for (const full of used) {
  try {
    const res = await fetch(`https://api.github.com/repos/${full}`, {
      headers: { 'User-Agent': 'retroarchive-repo-names', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) continue;
    const now = (await res.json()).full_name;
    if (now && now.toLowerCase() !== full.toLowerCase()) renames.set(full, now);
  } catch { /* network trouble: skip, never block the build */ }
}

if (!renames.size) { console.log(`repo-names: ${used.size} repos checked, all current`); process.exit(0); }
for (const [a, b] of renames) console.warn(`repo-names: ${a} is now ${b}`);
if (arg.has('--fix')) {
  for (const f of files) {
    let s = fs.readFileSync(f, 'utf8'), t = s;
    for (const [a, b] of renames) t = t.replace(new RegExp(`(?<![\\w.-])${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![A-Za-z0-9_-])`, 'g'), b);
    if (t !== s) { fs.writeFileSync(f, t); console.log(`repo-names: fixed ${path.relative(root, f)}`); }
  }
  console.log('repo-names: now run "npm run profile" if the org repo list changed');
  process.exit(0);
}
console.warn('repo-names: run "npm run repos:fix" to update the files');
process.exit(arg.has('--warn') ? 0 : 1);
