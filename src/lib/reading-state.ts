export interface NoteSnapshot {
	href: string;
	title: string;
	section: string;
}

export interface ReadingState {
	read: string[];
	saved: NoteSnapshot[];
	lastVisited?: NoteSnapshot;
}

const STORAGE_KEY = 'eskala-book-reading-state-v1';
const MAX_SAVED = 30;
export const READING_STATE_EVENT = 'eskala-book:reading-state';

function isSnapshot(value: unknown): value is NoteSnapshot {
	return (
		Boolean(value) &&
		typeof value === 'object' &&
		typeof (value as NoteSnapshot).href === 'string' &&
		typeof (value as NoteSnapshot).title === 'string' &&
		typeof (value as NoteSnapshot).section === 'string'
	);
}

export function readReadingState(): ReadingState {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return { read: [], saved: [] };
		const parsed: unknown = JSON.parse(raw);
		if (!parsed || typeof parsed !== 'object') return { read: [], saved: [] };
		const record = parsed as Partial<ReadingState>;
		return {
			read: Array.isArray(record.read)
				? record.read.filter((item): item is string => typeof item === 'string')
				: [],
			saved: Array.isArray(record.saved) ? record.saved.filter(isSnapshot) : [],
			lastVisited: isSnapshot(record.lastVisited) ? record.lastVisited : undefined,
		};
	} catch {
		return { read: [], saved: [] };
	}
}

function writeReadingState(state: ReadingState): void {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
	} catch {
		// Ignore quota or private-browsing storage errors.
	}
	window.dispatchEvent(new CustomEvent(READING_STATE_EVENT));
}

export function isNoteRead(href: string): boolean {
	return readReadingState().read.includes(href);
}

export function isNoteSaved(href: string): boolean {
	return readReadingState().saved.some((item) => item.href === href);
}

export function toggleNoteRead(href: string): boolean {
	const state = readReadingState();
	const exists = state.read.includes(href);
	const read = exists ? state.read.filter((item) => item !== href) : [...state.read, href];
	writeReadingState({ ...state, read });
	return !exists;
}

export function toggleNoteSaved(snapshot: NoteSnapshot): boolean {
	const state = readReadingState();
	const exists = state.saved.some((item) => item.href === snapshot.href);
	const saved = exists
		? state.saved.filter((item) => item.href !== snapshot.href)
		: [snapshot, ...state.saved].slice(0, MAX_SAVED);
	writeReadingState({ ...state, saved });
	return !exists;
}

export function removeSavedNote(href: string): void {
	const state = readReadingState();
	const saved = state.saved.filter((item) => item.href !== href);
	writeReadingState({ ...state, saved });
}

export function recordNoteVisit(snapshot: NoteSnapshot): void {
	const state = readReadingState();
	if (
		state.lastVisited?.href === snapshot.href &&
		state.lastVisited.title === snapshot.title &&
		state.lastVisited.section === snapshot.section
	) {
		return;
	}
	writeReadingState({ ...state, lastVisited: snapshot });
}

export function clearLastVisited(): void {
	const state = readReadingState();
	if (!state.lastVisited) return;
	const { lastVisited: _, ...rest } = state;
	writeReadingState(rest);
}
