export interface RuleNoteInput {
	title: string;
	url: string;
	body: string;
}

/** A note distilled into its own rules file inside an agent skill. */
export interface RuleTopicInput extends RuleNoteInput {
	slug: string;
	description: string;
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

function renderRuleSections(sections: RuleSection[], headingPrefix: string): string {
	return sections
		.map((section) => `${headingPrefix} ${section.heading}\n\n${section.content}`)
		.join('\n\n');
}

/** Build the standalone rules file of one topic, or null when the note has no actionable rules. */
export function buildRuleTopicDocument(topic: RuleTopicInput): string | null {
	const sections = extractRuleSections(topic.body);
	if (sections.length === 0) return null;

	return `# ${topic.title}\n\nReferencia: ${topic.url}\n\n${renderRuleSections(sections, '##')}\n`;
}

/** Build a ready-to-paste prompt that reviews a diff against one note, or null when it has no rules. */
export function buildReviewPrompt(note: RuleNoteInput): string | null {
	const sections = extractRuleSections(note.body);
	if (sections.length === 0) return null;

	return [
		`Revisa los cambios actuales (\`git diff HEAD\`, incluidos los archivos nuevos sin seguimiento, o los archivos que te indique) según estas reglas de "${note.title}".`,
		'',
		'- Lee el código real antes de opinar y limítate a las líneas modificadas y a lo que afectan.',
		'- Aplica solo las reglas relevantes. En el checklist, algunas preguntas describen un defecto y otras un requisito: interpreta cada una según las buenas prácticas.',
		'- Reporta solo problemas concretos, primero los bloqueantes y después las sugerencias. Para cada uno indica `archivo:línea`, la regla incumplida, por qué importa y el arreglo mínimo.',
		'- Si no hay problemas, dilo en una frase. No edites archivos hasta que te lo pida.',
		'',
		`Referencia: ${note.url}`,
		'',
		renderRuleSections(sections, '##'),
		'',
	].join('\n');
}

/** Build the index that lets an agent open only the topics it needs. */
export function buildRulesIndex(options: RulesDocumentOptions, topics: RuleTopicInput[]): string {
	const links = topics.map(
		(topic) => `- [${topic.title}](rules/${topic.slug}.md): ${topic.description}`,
	);
	return [
		`# ${options.siteTitle} — Índice de reglas de ${options.label}`,
		'',
		`> Generado automáticamente desde \`src/content/notes/${options.section}/\`. Abre solo los temas relacionados con el código que vas a tocar.`,
		'',
		...links,
		'',
	].join('\n');
}

/** Build a single Markdown document with the rules of every note in a section. */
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

		const renderedSections = renderRuleSections(sections, '###');
		blocks.push(
			[`## ${note.title}`, '', `Referencia: ${note.url}`, '', renderedSections].join('\n'),
		);
	}

	return `${header}\n\n---\n\n${blocks.join('\n\n---\n\n')}\n`;
}
