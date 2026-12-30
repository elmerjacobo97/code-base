import type { AstroComponent } from '@lucide/astro';
import type { SimpleIcon } from 'simple-icons';

/** Lucide icon defaults (see DESIGN.md). */
export const iconDefaults = {
	size: 18,
	strokeWidth: 1.75,
} as const;

/** A Lucide component, or a Simple Icons brand logo (painted in its official color). */
export type IconSource = AstroComponent | SimpleIcon;

export function isBrandIcon(icon: IconSource): icon is SimpleIcon {
	return 'path' in icon;
}

/** Letters that are holes in the logo shape, so their official color goes behind it. */
const brandLetterColors: Record<string, string> = {
	javascript: '#000000',
	typescript: '#ffffff',
	css: '#ffffff',
};

/** Official logo colors. Black logos have a white version, so they follow the text color. */
export function brandColors(icon: SimpleIcon): { fill: string; letters?: string } {
	const fill = icon.hex === '000000' ? 'var(--color-foreground)' : `#${icon.hex}`;
	return { fill, letters: brandLetterColors[icon.slug] };
}
