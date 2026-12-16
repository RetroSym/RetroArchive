// Builds the RetroSym org profile README (RetroSym/.github, profile/README.md) from the catalogue.
//   node scripts/org-profile.mjs           print it
//   node scripts/org-profile.mjs --check   compare with the live one (exit 1 if different; --warn never fails)
//   node scripts/org-profile.mjs --push    update the live one (needs gh logged in, or GH_TOKEN with write access)
// Lists only public repos under the org, so private and personal repos never appear.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ORG = 'RetroSym';
const arg = new Set(process.argv.slice(2));
const dir = path.join(root, 'src/content/apps');
const PHONE = [['n79', 'N79'], ['n82', 'N82'], ['808', '808']];

const all = fs.readdirSync(dir).filter((f) => /\.ya?ml$/.test(f))
  .map((f) => YAML.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
  .filter((a) => a.source === 'mine' && !a.hidden && a.repo?.startsWith(ORG + '/'));
const byRepo = new Map();
for (const a of all) {
  const old = byRepo.get(a.repo);
  if (!old || (a.runtime === 'native' && old.runtime !== 'native')) byRepo.set(a.repo, a);
}
// SymbioLink has its own highlight block above the table.
const apps = [...byRepo.values()].filter((a) => a.repo !== `${ORG}/SymbioLink`).sort((a, b) => a.repo.localeCompare(b.repo, 'en', { sensitivity: 'base' }));

const phones = (a) => {
  const ids = new Set([...(a.devices || []), ...(a.tested || []).filter((t) => t.status !== 'broken').map((t) => t.device)]
    .map((d) => String(d).replace(/^nokia-/, '')));
  return PHONE.filter(([k]) => ids.has(k)).map(([, l]) => l).join(', ') || '-';
};
const rows = apps.map((a) => `| [${a.repo.split('/')[1]}](https://github.com/${a.repo}) | ${a.tagline.replace(/\.$/, '')} | ${phones(a)} |`);

const os = JSON.parse(fs.readFileSync(path.join(root, 'src/data/opensource.json'), 'utf8')).repos;
const libs = os.filter((r) => r.repo.startsWith(ORG + '/') && !byRepo.has(r.repo))
  .map((r) => `- [${r.name}](https://github.com/${r.repo}): ${r.tagline.replace(/\.$/, '')}`);

const site = 'https://retrosym.github.io/RetroArchive/';
const text = `![RetroSym: native apps and tools for Symbian phones](https://raw.githubusercontent.com/${ORG}/.github/main/profile/banner.svg)

Native apps and tools for old Nokia Symbian phones: the **N79** and **N82** (S60 3rd Edition) and the **Nokia 808 PureView** (Symbian Belle).

Everything here is built on Linux with an open toolchain and tested on real phones where the repo says so. Downloads, screenshots and install guides are on **[RetroArchive](${site})**.

## ⭐ SymbioLink: adb and scrcpy for Symbian

Control your old Nokia from your computer: copy files, take screenshots, mirror the screen and use the keypad, over USB or Wi-Fi.

<a href="https://retrosym.github.io/SymbioLink/demo.html"><img src="https://github.com/RetroSym/SymbioLink/raw/main/docs/media/demo-play.jpg" width="720" alt="Watch the SymbioLink demo video"></a>

\`pip install symbiolink\`

[Watch the demo](https://retrosym.github.io/SymbioLink/demo.html) · [GitHub](https://github.com/RetroSym/SymbioLink) · [PyPI](https://pypi.org/p/symbiolink)

Works on S60 3rd Edition and Symbian^3 phones. Needs a hacked phone (Open4All).

## Apps

| App | What it does | Phones |
|---|---|---|
${rows.join('\n')}

Not every app has run on every phone listed. Each repo says what was tested and what was only run on a PC.

## Libraries and tools

${libs.join('\n')}

## Find things

- **[RetroArchive](${site})**: apps, games and SDKs for the N79, N82 and 808, with a filter by phone.

## Licence

Most repos are MIT. Each repo has its own LICENSE file. Apps are unofficial hobby projects, not made or endorsed by the services they connect to.
`;

const FILE = 'profile/README.md';
if (arg.has('--check')) {
  const res = await fetch(`https://raw.githubusercontent.com/${ORG}/.github/main/${FILE}`);
  const live = res.ok ? await res.text() : '';
  if (live === text) { console.log('org-profile: up to date'); process.exit(0); }
  console.warn('org-profile: live README differs from the catalogue. Run: npm run profile');
  process.exit(arg.has('--warn') ? 0 : 1);
} else if (arg.has('--push')) {
  const gh = (...a) => execFileSync('gh', a, { encoding: 'utf8' }).trim();
  const url = `repos/${ORG}/.github/contents/${FILE}`;
  const cur = JSON.parse(gh('api', url));
  if (Buffer.from(cur.content, 'base64').toString('utf8') === text) { console.log('org-profile: already up to date'); process.exit(0); }
  gh('api', '-X', 'PUT', url, '-f', 'message=Profile: update from the RetroArchive catalogue', '-f', `content=${Buffer.from(text).toString('base64')}`, '-f', `sha=${cur.sha}`);
  console.log('org-profile: pushed');
} else process.stdout.write(text);
