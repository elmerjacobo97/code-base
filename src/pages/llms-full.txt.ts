import type { APIRoute } from 'astro';
import { buildLlmsFull } from '@/lib/llms';
import { getNotes } from '@/lib/notes';

export const GET: APIRoute = async () =>
	new Response(buildLlmsFull(await getNotes()), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
