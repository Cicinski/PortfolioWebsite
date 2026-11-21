// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // TODO: set to your real domain before deploying (used for canonical URLs and the sitemap)
  site: 'https://example.com',
  output: 'static',
  trailingSlash: 'ignore',
  markdown: {
    // Code blocks stay plain so ```mermaid blocks can be rendered as diagrams in the browser
    syntaxHighlight: false,
  },
});
