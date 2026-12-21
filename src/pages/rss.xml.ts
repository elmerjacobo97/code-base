import type { APIRoute } from 'astro';
import { getNotes } from '@/lib/notes';
import { buildRssFeed } from '@/lib/rss';

export const GET: APIRoute = async () =>
	new Response(buildRssFeed(await getNotes()), {
		headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
	});
