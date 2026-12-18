import type { AstroComponent } from '@lucide/astro';
import BookOpen from '@lucide/astro/icons/book-open';
import Braces from '@lucide/astro/icons/braces';
import FileType from '@lucide/astro/icons/file-type';
import Layers from '@lucide/astro/icons/layers';

export interface SidebarSection {
	label: string;
	directory: string;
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
		icon: BookOpen,
		description: 'Cómo está organizado el manual y cómo escribir notas.',
	},
	{
		label: 'JavaScript',
		directory: 'javascript',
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
		icon: FileType,
		description: 'Tipos, narrowing, genéricos, utility types y tsconfig.',
	},
	{
		label: 'Conceptos',
		directory: 'conceptos',
		icon: Layers,
		description: 'Seguridad, rendimiento, SEO y arquitectura.',
	},
];

/** Sidebar label for a section's index.md. */
export const sectionIndexLabel = 'Introducción';
