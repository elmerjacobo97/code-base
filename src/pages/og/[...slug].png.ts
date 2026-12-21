import type { APIRoute, GetStaticPaths } from 'astro';
import { site } from '@/config/site';
import { findSectionLabel } from '@/lib/navigation';
import { getNotes, type Note } from '@/lib/notes';
import { type OgImageContent, renderOgImage } from '@/lib/og-image';

interface OgProps {
	note?: Note;
	card?: OgImageContent;
}

export const getStaticPaths = (async () => {
	const notes = await getNotes();
	return [
		{
			params: { slug: 'index' },
			props: {
				card: {
					title: site.tagline,
					description: site.shortDescription,
					eyebrow: 'Manual técnico personal',
				},
			},
		},
		{
			params: { slug: 'skills' },
			props: {
				card: {
					title: 'Skills para agentes',
					description:
						'Estándares, riesgos y checklists destilados automáticamente desde las notas para Claude Code, Codex, Cursor y OpenCode.',
					eyebrow: 'Agent Skills · llms.txt',
				},
			},
		},
		...notes.map((note) => ({ params: { slug: note.id }, props: { note } })),
	];
}) satisfies GetStaticPaths;

export const GET: APIRoute<OgProps> = async ({ props: { note, card } }) => {
	const image = note
		? await renderOgImage({
				title: note.data.title,
				description: note.data.description,
				eyebrow: findSectionLabel(note.id),
				level: note.data.level,
			})
		: await renderOgImage(
				card ?? {
					title: site.tagline,
					description: site.shortDescription,
					eyebrow: 'Manual técnico personal',
				},
			);
	return new Response(image, { headers: { 'Content-Type': 'image/png' } });
};
