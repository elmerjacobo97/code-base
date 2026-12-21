import type { AstroComponent } from '@lucide/astro';
import Atom from '@lucide/astro/icons/atom';
import BookOpen from '@lucide/astro/icons/book-open';
import Braces from '@lucide/astro/icons/braces';
import Database from '@lucide/astro/icons/database';
import FileType from '@lucide/astro/icons/file-type';
import GitBranch from '@lucide/astro/icons/git-branch';
import Layers from '@lucide/astro/icons/layers';
import Palette from '@lucide/astro/icons/palette';
import PersonArmsSpread from '@lucide/astro/icons/person-arms-spread';
import Route from '@lucide/astro/icons/route';
import Server from '@lucide/astro/icons/server';
import Wind from '@lucide/astro/icons/wind';

export interface SidebarSection {
	label: string;
	directory: string;
	/** Heading shown above consecutive sections that share it in the sidebar. */
	category: string;
	icon: AstroComponent;
	/** Shown on the home page section cards. */
	description: string;
	/** Subfolders shown as nested groups, in order: [label, folder]. */
	groups?: [label: string, folder: string][];
}

// Adding a new topic = one entry here + a folder in src/content/notes/.
export const sidebarSections: SidebarSection[] = [
	{
		label: 'Guía',
		directory: 'guia',
		category: 'Empezar',
		icon: BookOpen,
		description: 'Cómo está organizado el manual y cómo escribir notas.',
	},
	{
		label: 'JavaScript',
		directory: 'javascript',
		category: 'Lenguajes',
		icon: Braces,
		description: 'Tipos, closures, this, event loop, promesas y módulos.',
		groups: [
			['Fundamentos', 'fundamentos'],
			['Asincronía', 'asincronia'],
			['Módulos', 'modulos'],
		],
	},
	{
		label: 'TypeScript',
		directory: 'typescript',
		category: 'Lenguajes',
		icon: FileType,
		description: 'Tipos, narrowing, genéricos, utility types y tsconfig.',
	},
	{
		label: 'CSS',
		directory: 'css',
		category: 'Frontend',
		icon: Palette,
		description:
			'Box model, cascada, @layer, Flexbox, Grid, container queries, tokens, animaciones y accesibilidad.',
		groups: [
			['Fundamentos', 'fundamentos'],
			['Layout y responsive', 'layout'],
			['CSS moderno y calidad', 'moderno'],
		],
	},
	{
		label: 'Tailwind CSS',
		directory: 'tailwindcss',
		category: 'Frontend',
		icon: Wind,
		description:
			'Tailwind v4 CSS-first, @theme, scanner estático, container queries, cn(), variantes, @utility y accesibilidad.',
		groups: [
			['Fundamentos', 'fundamentos'],
			['Patrones y mantenimiento', 'patrones'],
		],
	},
	{
		label: 'React',
		directory: 'react',
		category: 'Frontend',
		icon: Atom,
		description:
			'Componentes, estado, Efectos, React Compiler, Suspense, Actions, Server Components, datos, bundle, testing y accesibilidad.',
		groups: [
			['Fundamentos', 'fundamentos'],
			['Hooks y rendimiento', 'rendimiento'],
			['React 19 y servidor', 'react-19'],
			['Datos, carga y calidad', 'calidad'],
		],
	},
	{
		label: 'Next.js',
		directory: 'nextjs',
		category: 'Frontend',
		icon: Route,
		description:
			'App Router, Server y Client Components, Cache Components, revalidación, Server Actions, seguridad, metadata, imágenes y despliegue.',
		groups: [
			['Fundamentos del App Router', 'fundamentos'],
			['Caché y renderizado', 'cache'],
			['Mutaciones, API y seguridad', 'servidor'],
			['Producción', 'produccion'],
		],
	},
	{
		label: 'Accesibilidad',
		directory: 'accesibilidad',
		category: 'Frontend',
		icon: PersonArmsSpread,
		description:
			'WCAG 2.2, HTML semántico, ARIA, teclado y foco, formularios, diálogos, color y movimiento, UX claro y auditoría.',
		groups: [
			['Fundamentos', 'fundamentos'],
			['Interacción', 'interaccion'],
			['Diseño y UX', 'diseno'],
			['Calidad', 'calidad'],
		],
	},
	{
		label: 'Laravel',
		directory: 'laravel',
		category: 'Backend y datos',
		icon: Server,
		description: 'Ciclo de vida, service container, Eloquent, seguridad, colas y testing en PHP.',
		groups: [
			['Fundamentos', 'fundamentos'],
			['Base de datos', 'base-de-datos'],
			['Seguridad', 'seguridad'],
			['Colas', 'colas'],
			['Testing', 'testing'],
		],
	},
	{
		label: 'PostgreSQL',
		directory: 'postgresql',
		category: 'Backend y datos',
		icon: Database,
		description:
			'Modelado, tipos, índices, EXPLAIN ANALYZE, transacciones, JSONB, migraciones seguras, RLS y pooling.',
		groups: [
			['Modelado y consultas', 'fundamentos'],
			['Rendimiento e índices', 'rendimiento'],
			['Operación y seguridad', 'operacion'],
		],
	},
	{
		label: 'Git',
		directory: 'git',
		category: 'Herramientas y conceptos',
		icon: GitBranch,
		description:
			'Modelo interno, commits atómicos, ramas, rebase, rescate del historial, worktrees y seguridad.',
		groups: [
			['Fundamentos', 'fundamentos'],
			['Integración', 'integracion'],
			['Rescate y depuración', 'rescate'],
			['Productividad y seguridad', 'avanzado'],
		],
	},
	{
		label: 'Conceptos',
		directory: 'conceptos',
		category: 'Herramientas y conceptos',
		icon: Layers,
		description: 'Seguridad, rendimiento, SEO, arquitectura y HTTP.',
	},
];

/** Sidebar label for a section's index.md. */
export const sectionIndexLabel = 'Introducción';
