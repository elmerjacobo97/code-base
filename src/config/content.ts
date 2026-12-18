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
