import type { AstroComponent } from '@lucide/astro';
import { type SidebarSection, sectionIndexLabel, sidebarSections } from '../config/sidebar';
import { type Note, noteHref } from './notes';

export interface NavLink {
	label: string;
	href: string;
}

export interface NavGroup {
	label: string;
	category?: string;
	icon?: AstroComponent;
	links: NavLink[];
	groups: NavGroup[];
}

export interface HomeSection {
	label: string;
	icon: AstroComponent;
	href: string;
	description: string;
	highlights: NavLink[];
	/** Hrefs of topic notes inside this section, used for client-side reading progress. */
	noteHrefs: string[];
}

function parentDirectory(id: string): string {
	return id.includes('/') ? id.slice(0, id.lastIndexOf('/')) : '';
}

function toLink(note: Note, directory: string): NavLink {
	const label = note.id === directory ? sectionIndexLabel : note.data.title;
	return { label, href: noteHref(note.id) };
}

/** Notes directly inside a folder, including its index (whose id equals the folder). */
function linksIn(notes: Note[], directory: string): NavLink[] {
	return notes
		.filter((note) => note.id === directory || parentDirectory(note.id) === directory)
		.sort((first, second) => Number(second.id === directory) - Number(first.id === directory))
		.map((note) => toLink(note, directory));
}

function buildSection(notes: Note[], section: SidebarSection): NavGroup {
	return {
		label: section.label,
		category: section.category,
		icon: section.icon,
		links: linksIn(notes, section.directory),
		groups: (section.groups ?? []).map(([label, folder]) => ({
			label,
			links: linksIn(notes, `${section.directory}/${folder}`),
			groups: [],
		})),
	};
}

/** Expects notes already sorted with compareNotes. */
export function buildSidebar(notes: Note[]): NavGroup[] {
	return sidebarSections.map((section) => buildSection(notes, section));
}

/** Sidebar links in reading order, used for previous/next navigation. */
export function flattenSidebar(groups: NavGroup[]): NavLink[] {
	return groups.flatMap((group) => [...group.links, ...flattenSidebar(group.groups)]);
}

export function findAdjacentLinks(links: NavLink[], href: string) {
	const index = links.findIndex((link) => link.href === href);
	return {
		previous: index > 0 ? links[index - 1] : undefined,
		next: index >= 0 ? links[index + 1] : undefined,
	};
}

export function findSection(noteId: string): SidebarSection | undefined {
	return sidebarSections.find(
		({ directory }) => noteId === directory || noteId.startsWith(`${directory}/`),
	);
}

/** Breadcrumb label for a note, e.g. "JavaScript / Asincronía". */
export function findSectionLabel(noteId: string): string | undefined {
	const section = findSection(noteId);
	if (!section) return undefined;
	const group = section.groups?.find(([, folder]) =>
		noteId.startsWith(`${section.directory}/${folder}/`),
	);
	return group ? `${section.label} / ${group[0]}` : section.label;
}

/** Topic sections for the home page, with live note counts and direct jump links. */
export function buildHomeSections(notes: Note[]): HomeSection[] {
	return sidebarSections
		.filter((section) => section.directory !== 'guia')
		.map((section) => {
			const group = buildSection(notes, section);
			const sectionHref = noteHref(section.directory);
			const topicNotes = flattenSidebar([group]).filter((link) => link.href !== sectionHref);

			const highlights: NavLink[] =
				group.groups.length > 0
					? group.groups
							.filter((subgroup) => subgroup.links.length > 0)
							.map((subgroup) => ({
								label: subgroup.label,
								href: subgroup.links[0].href,
							}))
					: topicNotes.length > 0
						? topicNotes.slice(0, 4)
						: [{ label: 'Ver introducción', href: sectionHref }];

			return {
				label: section.label,
				icon: section.icon,
				href: sectionHref,
				description: section.description,
				highlights,
				noteHrefs: topicNotes.map((link) => link.href),
			};
		});
}
