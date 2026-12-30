export const skillsRepo = 'elmerjacobo97/eskala-book';

export const skillsInstallCommand = `npx skills@latest add ${skillsRepo}`;

export const skillsAgents = ['Claude Code', 'Codex', 'Cursor', 'OpenCode'] as const;

export interface SkillPack {
	/** Section folder inside src/content/notes/ and slug for /rules/<section>.md. */
	section: string;
	/** Human-readable section name. */
	label: string;
	/** Directory name inside skills/. */
	skillName: string;
	/** Short summary shown in llms.txt. */
	summary: string;
}

/**
 * Sections distilled into agent rule packs (/rules/<section>.md and skills/<skillName>/references/).
 * Add an entry here as each section reaches enough actionable rules.
 */
export const skillPacks: readonly SkillPack[] = [
	{
		section: 'javascript',
		label: 'JavaScript',
		skillName: 'book-javascript',
		summary:
			'Buenas prácticas, seguridad y checklists de runtime JavaScript/Web (async, fetch, DOM, fechas, colecciones y módulos) para agentes.',
	},
	{
		section: 'typescript',
		label: 'TypeScript',
		skillName: 'book-typescript',
		summary: 'Buenas prácticas, seguridad y checklists de revisión de TypeScript para agentes.',
	},
	{
		section: 'css',
		label: 'CSS',
		skillName: 'book-css',
		summary:
			'Buenas prácticas, rendimiento y checklists de CSS moderno: layout, @layer, stacking contexts, container queries, tokens y accesibilidad.',
	},
	{
		section: 'tailwindcss',
		label: 'Tailwind CSS',
		skillName: 'book-tailwind',
		summary:
			'Estándares de Tailwind CSS v4 (y compatibilidad v3): @theme, scanner estático, cn(), variantes, tokens semánticos y accesibilidad.',
	},
	{
		section: 'react',
		label: 'React',
		skillName: 'book-react',
		summary:
			'Estándares de React 19: componentes puros, estado derivado, Efectos, React Compiler, Suspense, Actions, Server Functions seguras, datos sin waterfalls, bundle, testing y accesibilidad.',
	},
	{
		section: 'nextjs',
		label: 'Next.js',
		skillName: 'book-nextjs',
		summary:
			'Estándares de Next.js 16 App Router: Server/Client Components, Cache Components, revalidación, Server Actions y Route Handlers seguros, Proxy, metadata, imágenes y despliegue.',
	},
	{
		section: 'accesibilidad',
		label: 'Accesibilidad',
		skillName: 'book-accessibility',
		summary:
			'Estándares de accesibilidad web (WCAG 2.2 AA): HTML semántico, ARIA y nombres accesibles, teclado y foco, formularios y errores, diálogos, contraste, movimiento y UX claro.',
	},
	{
		section: 'laravel',
		label: 'Laravel',
		skillName: 'book-laravel',
		summary:
			'Buenas prácticas, seguridad y checklists de Laravel (PHP): Eloquent, transacciones, Policies, Form Requests, Sanctum, colas y testing.',
	},
	{
		section: 'postgresql',
		label: 'PostgreSQL',
		skillName: 'book-postgres',
		summary:
			'Estándares de PostgreSQL: modelado, tipos, índices, EXPLAIN ANALYZE, transacciones/locks, migraciones sin downtime, RLS y pooling.',
	},
	{
		section: 'git',
		label: 'Git',
		skillName: 'book-git',
		summary:
			'Estándares de Git moderno: commits atómicos, ramas, rebase y conflictos, force push seguro, rescate con reflog y bisect, worktrees, hooks y secretos.',
	},
	{
		section: 'conceptos',
		label: 'Ingeniería web',
		skillName: 'book-engineering',
		summary:
			'Arquitectura, código limpio, diseño de APIs HTTP, seguridad web (OWASP), rendimiento/caché y SEO técnico para cualquier stack.',
	},
];
