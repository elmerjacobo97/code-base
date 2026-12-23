import { relatedNotes as config } from '../config/content';
import { buildSidebar, findAdjacentLinks, findSection, flattenSidebar } from './navigation';
import { type Note, noteHref } from './notes';

/** Word weights of a note (TF-IDF), scaled to length 1 so notes of any size compare fairly. */
type NoteVector = Map<string, number>;

interface ScoredNote {
	note: Note;
	score: number;
}

function isTopicNote(note: Note): boolean {
	return note.id.includes('/') && !note.id.startsWith('guia/');
}

function extractWords(text: string): string[] {
	const withoutAccents = text
		.toLowerCase()
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '');
	return withoutAccents.match(/[a-z][a-z0-9-]{2,}/g) ?? [];
}

/** Keeps only the prose: code, URLs and the reference list would match unrelated notes. */
function extractProse(body: string): string {
	return body
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/^## Referencias[\s\S]*/m, ' ')
		.replace(/https?:\S+/g, ' ');
}

function countWords(note: Note): Map<string, number> {
	const { title, description, tags } = note.data;
	const sources: [text: string, weight: number][] = [
		[title, config.weights.title],
		[tags.join(' '), config.weights.tags],
		[description, config.weights.description],
		[extractProse(note.body ?? ''), config.weights.body],
	];
	const counts = new Map<string, number>();
	for (const [text, weight] of sources) {
		for (const word of extractWords(text)) {
			counts.set(word, (counts.get(word) ?? 0) + weight);
		}
	}
	return counts;
}

function buildVectors(notes: Note[]): Map<string, NoteVector> {
	const wordCounts = notes.map(countWords);
	const notesPerWord = new Map<string, number>();
	for (const word of wordCounts.flatMap((counts) => [...counts.keys()])) {
		notesPerWord.set(word, (notesPerWord.get(word) ?? 0) + 1);
	}

	return new Map(
		notes.map((note, index) => {
			const weights = [...wordCounts[index]].map(([word, count]): [string, number] => {
				const rarity = Math.log(notes.length / (notesPerWord.get(word) ?? 1));
				return [word, (1 + Math.log(count)) * rarity];
			});
			const length = Math.hypot(...weights.map(([, weight]) => weight)) || 1;
			return [note.id, new Map(weights.map(([word, weight]) => [word, weight / length]))];
		}),
	);
}

function similarity(first: NoteVector, second: NoteVector): number {
	let score = 0;
	for (const [word, weight] of first) {
		score += weight * (second.get(word) ?? 0);
	}
	return score;
}

function selectRelated(note: Note, candidates: ScoredNote[]): Note[] {
	const section = findSection(note.id);
	const ranked = candidates.toSorted((first, second) => second.score - first.score);
	const fromOtherSections = ranked
		.filter(
			(candidate) =>
				findSection(candidate.note.id) !== section &&
				candidate.score >= config.minScoreOtherSection,
		)
		.slice(0, config.maxFromOtherSections);
	const fromSameSection = ranked
		.filter(
			(candidate) =>
				findSection(candidate.note.id) === section && candidate.score >= config.minScoreSameSection,
		)
		.slice(0, config.maxNotes - fromOtherSections.length);
	return [...fromOtherSections, ...fromSameSection].map((candidate) => candidate.note);
}

/**
 * Related notes by note id. Skips the previous and next notes, which already have their own links
 * at the end of the page. Expects notes already sorted with compareNotes.
 */
export function buildRelatedNotes(notes: Note[]): Map<string, Note[]> {
	const topicNotes = notes.filter(isTopicNote);
	const vectors = buildVectors(topicNotes);
	const readingOrder = flattenSidebar(buildSidebar(notes));

	return new Map(
		topicNotes.map((note) => {
			const { previous, next } = findAdjacentLinks(readingOrder, noteHref(note.id));
			const excludedHrefs = [noteHref(note.id), previous?.href, next?.href];
			const vector = vectors.get(note.id) ?? new Map();
			const candidates = topicNotes
				.filter((candidate) => !excludedHrefs.includes(noteHref(candidate.id)))
				.map((candidate) => ({
					note: candidate,
					score: similarity(vector, vectors.get(candidate.id) ?? new Map()),
				}));
			return [note.id, selectRelated(note, candidates)];
		}),
	);
}
