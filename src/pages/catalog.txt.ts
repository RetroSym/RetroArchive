import type { APIContext } from 'astro';
import { getApps } from '../lib/catalog';
import { url } from '../lib/url';

// Plain-text catalogue for the RetroStore phone app (PyS60 has no JSON module).
// Line 1: "RETROSTORE 1 <build date>". Then one app per line, 13 TAB-separated
// fields: kind, slug, name, version, size, sha256, ext, source, platform,
// tagline, https download URL, https icon URL (may be empty; 256 px PNG), summary
// (concise plain-text description, max 260 chars). TAB and newline never occur inside a field.
const clean = (s: unknown) => String(s ?? '').replace(/[\t\r\n]+/g, ' ').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014]/g, '-').trim();

export async function GET(ctx: APIContext) {
  const apps = await getApps();
  const lines: string[] = [];
  for (const a of apps) {
    const f = a.files.find((x) => ['sisx', 'sis', 'jar'].includes(x.kind));
    if (!f || !f.url) continue;
    lines.push([
      a.data.kind, a.slug, a.data.name, a.data.catalogVersion ?? a.version ?? '', f.size ?? '', f.sha256 ?? '', f.kind,
      a.data.source, a.data.platform, a.data.tagline ?? '', f.url,
      a.data.icon ? new URL(url(`/media/${a.data.icon}`), ctx.site!).href : '', a.data.summary,
    ].map(clean).join('\t'));
  }
  const head = `RETROSTORE 1 ${new Date().toISOString().slice(0, 10)}`;
  return new Response([head, ...lines].join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
