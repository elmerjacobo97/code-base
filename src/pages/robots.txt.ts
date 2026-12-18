import type { APIRoute } from 'astro';
import { allowedAiCrawlers } from '@/config/seo';
import { absoluteUrl } from '@/lib/seo';

export const GET: APIRoute = () => {
	const aiCrawlerRules = allowedAiCrawlers
		.map((crawler) => `User-agent: ${crawler}\nAllow: /`)
		.join('\n\n');
	const body = [
		'User-agent: *',
		'Allow: /',
		'',
		'# AI assistants and AI search are welcome to read and cite this manual.',
		aiCrawlerRules,
		'',
		`Sitemap: ${absoluteUrl('/sitemap-index.xml')}`,
		'',
	].join('\n');
	return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
