import type { AstroComponent } from '@lucide/astro';
import type { SimpleIcon } from 'simple-icons';

/** Lucide icon defaults (see DESIGN.md). */
export const iconDefaults = {
	size: 18,
	strokeWidth: 1.75,
} as const;

/** A Lucide component, or a Simple Icons brand logo (monochrome, filled with currentColor). */
export type IconSource = AstroComponent | SimpleIcon;

export function isBrandIcon(icon: IconSource): icon is SimpleIcon {
	return 'path' in icon;
}
