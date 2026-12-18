import type { MarkdownHeading } from 'astro';

/** Headings shown in "En esta página" (desktop aside and mobile dropdown). */
export function getTocHeadings(headings: MarkdownHeading[]): MarkdownHeading[] {
	return headings.filter((heading) => heading.depth === 2 || heading.depth === 3);
}
