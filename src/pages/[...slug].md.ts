import type { APIRoute, GetStaticPaths } from 'astro';
import { formatNoteMarkdown } from '@/lib/llms';
import { getNotes, type Note } from '@/lib/notes';

export const getStaticPaths = (async () => {
	const notes = await getNotes();
	return notes.map((note) => ({ params: { slug: note.id }, props: { note } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ note: Note }> = ({ props: { note } }) =>
	new Response(formatNoteMarkdown(note), {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
	});
