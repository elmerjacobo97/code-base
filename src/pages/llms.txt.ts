import type { APIRoute } from 'astro';
import { buildLlmsIndex } from '@/lib/llms';
import { getNotes } from '@/lib/notes';

export const GET: APIRoute = async () =>
	new Response(buildLlmsIndex(await getNotes()), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
