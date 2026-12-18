import { getCollection, type CollectionEntry } from 'astro:content';

export type Note = CollectionEntry<'notes'>;

export function noteHref(id: string): string {
	return `/${id}/`;
}

export function compareNotes(first: Note, second: Note): number {
	return first.data.order - second.data.order || first.data.title.localeCompare(second.data.title);
}

export async function getNotes(): Promise<Note[]> {
	const notes = await getCollection('notes');
	return notes.sort(compareNotes);
}
