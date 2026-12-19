export interface RuleNoteInput {
	title: string;
	url: string;
	body: string;
}

export interface RuleSection {
	heading: string;
	content: string;
}

export interface RulesDocumentOptions {
	label: string;
	section: string;
	siteTitle: string;
	siteUrl: string;
}

/**
 * Note headings that contain actionable rules for coding agents.
 * Pedagogical sections ("Qué es", "Cómo funciona", "Uso correcto", "Ejemplo real", "Referencias")
 * are intentionally omitted to keep agent context compact.
 */
export const RULE_SECTION_HEADINGS = [
	'Buenas prácticas',
	'Seguridad y rendimiento',
	'Al revisar código de IA',
] as const;

const HEADING_LABELS: Record<(typeof RULE_SECTION_HEADINGS)[number], string> = {
	'Buenas prácticas': 'Buenas prácticas',
	'Seguridad y rendimiento': 'Seguridad y rendimiento',
	'Al revisar código de IA': 'Checklist de revisión',
};

const allowedHeadings = new Set<string>(RULE_SECTION_HEADINGS);

/** Extract only actionable `## ` sections from a note's Markdown body. */
export function extractRuleSections(markdown: string): RuleSection[] {
	const normalized = markdown.replace(/\r\n/g, '\n');
	const parts = normalized.split(/^## /m).slice(1);
	const sections: RuleSection[] = [];

	for (const part of parts) {
		const newlineIndex = part.indexOf('\n');
		if (newlineIndex === -1) continue;

		const rawHeading = part.slice(0, newlineIndex).trim();
		if (!allowedHeadings.has(rawHeading)) continue;

		const content = part.slice(newlineIndex + 1).trim();
		if (!content) continue;

		const heading = HEADING_LABELS[rawHeading as (typeof RULE_SECTION_HEADINGS)[number]];
		sections.push({ heading, content });
	}

	return sections;
}

/** Build a compact, agent-focused Markdown rules document from a section's notes. */
export function buildRulesDocument(options: RulesDocumentOptions, notes: RuleNoteInput[]): string {
	const normalizedSiteUrl = options.siteUrl.replace(/\/+$/, '');
	const header = [
		`# ${options.siteTitle} — Reglas de ${options.label}`,
		'',
		`> Estándares, riesgos y checklists destilados automáticamente desde \`src/content/notes/${options.section}/\`.`,
		`> Manual completo para humanos: ${normalizedSiteUrl}/${options.section}/`,
	].join('\n');

	const blocks: string[] = [];

	for (const note of notes) {
		const sections = extractRuleSections(note.body);
		if (sections.length === 0) continue;

		const renderedSections = sections.map((s) => `### ${s.heading}\n\n${s.content}`).join('\n\n');
		blocks.push(
			[`## ${note.title}`, '', `Referencia: ${note.url}`, '', renderedSections].join('\n'),
		);
	}

	return `${header}\n\n---\n\n${blocks.join('\n\n---\n\n')}\n`;
}
