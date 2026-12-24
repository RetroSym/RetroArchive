import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const base = process.env.SITE_BASE || '/';
export default defineConfig({
  site: process.env.SITE_URL || 'https://retrosym.github.io',
  base,
  output: 'static',
  image: { service: { entrypoint: 'astro/assets/services/noop' } },
  trailingSlash: 'always',
  redirects: { '/apps/retroytm/': base + 'apps/retroytm-native/' },
  integrations: [sitemap()],
  build: { format: 'directory' },
});
