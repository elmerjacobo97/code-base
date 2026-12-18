import type { APIRoute, GetStaticPaths } from 'astro';
import { site } from '@/config/site';
import { findSectionLabel } from '@/lib/navigation';
import { getNotes, type Note } from '@/lib/notes';
import { renderOgImage } from '@/lib/og-image';

export const getStaticPaths = (async () => {
	const notes = await getNotes();
	return [
		{ params: { slug: 'index' }, props: { note: undefined } },
		...notes.map((note) => ({ params: { slug: note.id }, props: { note } })),
	];
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ note?: Note }> = async ({ props: { note } }) => {
	const image = note
		? await renderOgImage({
				title: note.data.title,
				description: note.data.description,
				eyebrow: findSectionLabel(note.id),
				level: note.data.level,
			})
		: await renderOgImage({
				title: site.tagline,
				description: site.shortDescription,
				eyebrow: 'Manual técnico personal',
			});
	return new Response(image, { headers: { 'Content-Type': 'image/png' } });
};
