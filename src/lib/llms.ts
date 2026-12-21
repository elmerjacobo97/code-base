import { site } from '@/config/site';
import { skillPacks } from '@/config/skills';
import { buildSidebar, flattenSidebar } from './navigation';
import { type Note, noteHref } from './notes';
import { absoluteUrl } from './seo';

// llms.txt format: https://llmstxt.org

function header(): string[] {
	return [`# ${site.title}`, '', `> ${site.description}`, '', site.tagline, ''];
}

/** Index of every note grouped by section, in sidebar reading order. */
export function buildLlmsIndex(notes: Note[]): string {
	const notesByHref = new Map(notes.map((note) => [noteHref(note.id), note]));
	const sections = buildSidebar(notes).map((group) => {
		const links = flattenSidebar([group])
			.map((link) => notesByHref.get(link.href))
			.filter((note): note is Note => note !== undefined)
			.map(
				(note) =>
					`- [${note.data.title}](${absoluteUrl(noteHref(note.id))}): ${note.data.description}`,
			);
		return [`## ${group.label}`, '', ...links, ''].join('\n');
	});
	const ruleLinks = skillPacks.map(
		(pack) =>
			`- [Reglas de ${pack.label}](${absoluteUrl(`/rules/${pack.section}.md`)}): ${pack.summary}`,
	);
	return [
		...header(),
		...sections,
		'## Optional',
		'',
		`- [Skills para agentes](${absoluteUrl('/skills/')}): catálogo e instalación de skills destiladas para agentes.`,
		...ruleLinks,
		`- [Contenido completo](${absoluteUrl('/llms-full.txt')}): todas las notas en Markdown en un solo archivo.`,
		'',
	].join('\n');
}

/** Clean Markdown representation of a single note, ready for LLM ingestion or copying. */
export function formatNoteMarkdown(note: Note): string {
	const meta: string[] = [`URL: ${absoluteUrl(noteHref(note.id))}`];
	if (note.data.level) meta.push(`Nivel: ${note.data.level}`);
	if (note.data.tags.length > 0) meta.push(`Tags: ${note.data.tags.join(', ')}`);
	if (note.data.updatedOn) {
		meta.push(`Actualizado: ${note.data.updatedOn.toISOString().slice(0, 10)}`);
	}

	return [
		`# ${note.data.title}`,
		'',
		`> ${note.data.description}`,
		'',
		meta.join(' · '),
		'',
		note.body?.trim() ?? '',
		'',
	].join('\n');
}

/** Every note's Markdown, concatenated for single-request ingestion. */
export function buildLlmsFull(notes: Note[]): string {
	const documents = notes.map((note) => formatNoteMarkdown(note).trimEnd());
	return `${[...header(), ...documents].join('\n\n---\n\n')}\n`;
}
