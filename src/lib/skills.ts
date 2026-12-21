import type { AstroComponent } from '@lucide/astro';
import Layers from '@lucide/astro/icons/layers';
import { sidebarSections } from '@/config/sidebar';
import { type SkillPack, skillPacks } from '@/config/skills';
import { noteHref } from './notes';

export interface SkillPackView extends SkillPack {
	icon: AstroComponent;
	sectionHref: string;
	rulesHref: string;
}

/** Resolve icon and navigation links for every configured agent skill pack. */
export function getSkillPackViews(): SkillPackView[] {
	const sectionsByDir = new Map(sidebarSections.map((section) => [section.directory, section]));

	return skillPacks.map((pack) => ({
		...pack,
		icon: sectionsByDir.get(pack.section)?.icon ?? Layers,
		sectionHref: noteHref(pack.section),
		rulesHref: `/rules/${pack.section}.md`,
	}));
}
