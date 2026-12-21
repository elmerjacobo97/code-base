import { site } from '@/config/site';
import { type Note, noteHref } from './notes';

export function absoluteUrl(path: string): string {
	return new URL(path, site.url).href;
}

/** Path of the generated Open Graph image for a note id ('' for the home page). */
export function ogImagePath(noteId = ''): string {
	return `/og/${noteId || 'index'}.png`;
}

const author = { '@type': 'Person', name: site.author.name, url: site.author.url };

export function websiteJsonLd() {
	return {
		'@context': 'https://schema.org',
		'@type': 'WebSite',
		name: site.title,
		description: site.description,
		url: site.url,
		inLanguage: site.lang,
		author,
	};
}

export function skillsPageJsonLd(title: string, description: string) {
	const url = absoluteUrl('/skills/');
	return {
		'@context': 'https://schema.org',
		'@type': 'CollectionPage',
		name: title,
		description,
		url,
		inLanguage: site.lang,
		author,
		isPartOf: { '@type': 'WebSite', name: site.title, url: site.url },
	};
}

interface Crumb {
	name: string;
	path: string;
}

export function noteJsonLd(note: Note, crumbs: Crumb[]) {
	const url = absoluteUrl(noteHref(note.id));
	return [
		{
			'@context': 'https://schema.org',
			'@type': 'TechArticle',
			headline: note.data.title,
			description: note.data.description,
			url,
			mainEntityOfPage: url,
			image: absoluteUrl(ogImagePath(note.id)),
			inLanguage: site.lang,
			keywords: note.data.tags.join(', ') || undefined,
			proficiencyLevel: note.data.level,
			dateModified: note.data.updatedOn?.toISOString(),
			author,
			publisher: author,
			isPartOf: { '@type': 'WebSite', name: site.title, url: site.url },
		},
		{
			'@context': 'https://schema.org',
			'@type': 'BreadcrumbList',
			itemListElement: crumbs.map((crumb, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				name: crumb.name,
				item: absoluteUrl(crumb.path),
			})),
		},
	];
}
