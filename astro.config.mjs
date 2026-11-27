// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Public URL, used for canonical links
  site: 'https://portfolio.cicinski.dev',
  output: 'static',
  trailingSlash: 'ignore',
  markdown: {
    // Code blocks stay plain so ```mermaid blocks can be rendered as diagrams in the browser
    syntaxHighlight: false,
  },
});
