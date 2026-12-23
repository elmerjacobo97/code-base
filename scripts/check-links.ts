import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

if (!existsSync(distDir)) {
	console.error('Missing dist/ (run `pnpm build` first)');
	process.exit(1);
}

const internalLinkPattern = /<a\s[^>]*?href="(\/(?!\/)[^"#?]*)/g;

/** Pages must be linked with a trailing slash (`trailingSlash: 'always'`), so directories do not count. */
function isPublished(href: string): boolean {
	const relativePath = decodeURIComponent(href);
	const target = path.join(distDir, relativePath, href.endsWith('/') ? 'index.html' : '');
	return existsSync(target) && statSync(target).isFile();
}

const pages = readdirSync(distDir, { recursive: true, encoding: 'utf8' }).filter((file) =>
	file.endsWith('.html'),
);
/** Broken href → pages that link to it (shared navigation repeats links on every page). */
const brokenLinks = new Map<string, Set<string>>();

for (const page of pages) {
	const html = readFileSync(path.join(distDir, page), 'utf8');
	for (const [, href] of html.matchAll(internalLinkPattern)) {
		if (isPublished(href)) continue;
		brokenLinks.set(href, (brokenLinks.get(href) ?? new Set()).add(page));
	}
}

for (const [href, sources] of brokenLinks) {
	const [firstSource] = sources;
	console.error(`Broken link: ${href} (${sources.size} pages, e.g. ${firstSource})`);
}

if (brokenLinks.size > 0) process.exit(1);
console.log(`Internal links OK (${pages.length} pages)`);
