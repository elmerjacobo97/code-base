import type { APIRoute, GetStaticPaths } from 'astro';
import { site } from '@/config/site';
import { type SkillPack, skillPacks } from '@/config/skills';
import { getNotes, noteHref } from '@/lib/notes';
import { buildRulesDocument } from '@/lib/rules';
import { absoluteUrl } from '@/lib/seo';

export const getStaticPaths: GetStaticPaths = () =>
	skillPacks.map((pack) => ({
		params: { section: pack.section },
		props: { pack },
	}));

export const GET: APIRoute = async ({ props }) => {
	const { pack } = props as { pack: SkillPack };
	const prefix = `${pack.section}/`;
	const notes = (await getNotes())
		.filter((note) => note.id.startsWith(prefix))
		.map((note) => ({
			title: note.data.title,
			url: absoluteUrl(noteHref(note.id)),
			body: note.body ?? '',
		}));

	const markdown = buildRulesDocument(
		{
			label: pack.label,
			section: pack.section,
			siteTitle: site.title,
			siteUrl: site.url,
		},
		notes,
	);

	return new Response(markdown, {
		headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
	});
};
