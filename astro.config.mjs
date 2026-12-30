import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// The site address and sub-folder are filled in automatically when GitHub
// publishes the site (see .github/workflows/deploy.yml). Nothing to edit here.
export default defineConfig({
  integrations: [sitemap()], // the list of pages that Google reads
});
