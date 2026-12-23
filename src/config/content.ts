export const noteLevels = ['fundamento', 'intermedio', 'avanzado'] as const;

export type NoteLevel = (typeof noteLevels)[number];

/** Semantic color token used by each level badge (see src/styles/global.css). */
export const noteLevelTones: Record<NoteLevel, 'success' | 'info' | 'warning'> = {
	fundamento: 'success',
	intermedio: 'info',
	avanzado: 'warning',
};

/** How long the code copy button shows its "copied" state. */
export const codeCopyFeedbackMs = 2000;

/** Search dialog result limits. */
export const searchResults = {
	maxMatches: 10,
	/** Applies when filters are used without a query, to list a whole section. */
	maxBrowse: 30,
} as const;

/** "Notas relacionadas" at the end of each note, ranked by text similarity (0 to 1). */
export const relatedNotes = {
	maxNotes: 4,
	/** Slots reserved for other sections: same-section notes are already in the sidebar. */
	maxFromOtherSections: 2,
	minScoreSameSection: 0.05,
	minScoreOtherSection: 0.08,
	/** How much a word counts depending on where it appears (body = 1). */
	weights: { title: 6, tags: 6, description: 3, body: 1 },
} as const;

/** Command palette (⌘K, queries starting with ">"). */
export const commandPalette = {
	prefix: '>',
	/** Delay before closing the dialog so the "copied" feedback is readable. */
	closeDelayMs: 700,
} as const;
