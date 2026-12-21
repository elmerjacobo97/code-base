import { type CollectionEntry, getCollection } from 'astro:content';

export type Note = CollectionEntry<'notes'>;

export function noteHref(id: string): string {
	return `/${id}/`;
}

export function noteMarkdownPath(id: string): string {
	return `/${id}.md`;
}

const WORDS_PER_MINUTE = 200;

/** Estimate reading time in whole minutes for a Markdown note body. */
export function estimateReadingMinutes(body: string | undefined): number {
	if (!body) return 1;
	const cleaned = body
		.replace(/```mermaid[\s\S]*?```/g, ' ')
		.replace(/[#*_`>|[\]()]/g, ' ')
		.trim();
	const words = cleaned ? cleaned.split(/\s+/).length : 0;
	return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Topic notes with updatedOn, sorted newest first. */
export function getRecentNotes(notes: Note[], limit?: number): Note[] {
	const dated = notes
		.filter((note) => note.data.updatedOn !== undefined && !note.id.startsWith('guia/'))
		.toSorted((first, second) => {
			const firstTime = first.data.updatedOn?.getTime() ?? 0;
			const secondTime = second.data.updatedOn?.getTime() ?? 0;
			return secondTime - firstTime || first.data.title.localeCompare(second.data.title);
		});
	return limit !== undefined ? dated.slice(0, limit) : dated;
}

export function compareNotes(first: Note, second: Note): number {
	return first.data.order - second.data.order || first.data.title.localeCompare(second.data.title);
}

export async function getNotes(): Promise<Note[]> {
	const notes = await getCollection('notes');
	return notes.sort(compareNotes);
}
