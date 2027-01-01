// @ts-check

import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import mermaid from 'astro-mermaid';
import { site } from './src/config/site.ts';
import { markBadAndGoodLines } from './src/lib/shiki-transformers.ts';

const diagramFont = "'Geist', ui-sans-serif, system-ui, sans-serif";

// https://astro.build/config
export default defineConfig({
	site: site.url,
	// Matches the generated /path/index.html files and the canonical URLs.
	trailingSlash: 'always',
	vite: {
		plugins: [tailwindcss()],
	},
	integrations: [
		// Colors come from design tokens in src/styles/global.css; only the font is set here.
		mermaid({
			autoTheme: true,
			enableLog: false,
			mermaidConfig: { fontFamily: diagramFont, themeVariables: { fontFamily: diagramFont } },
		}),
		sitemap({ filter: (page) => !page.includes('/404') }),
	],
	markdown: {
		shikiConfig: {
			themes: { light: 'github-light', dark: 'vesper' },
			defaultColor: false,
			transformers: [markBadAndGoodLines],
		},
	},
});
