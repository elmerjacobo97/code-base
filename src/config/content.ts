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

/** Command palette (⌘K, queries starting with ">"). */
export const commandPalette = {
	prefix: '>',
	/** Delay before closing the dialog so the "copied" feedback is readable. */
	closeDelayMs: 700,
} as const;
