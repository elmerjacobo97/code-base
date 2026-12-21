import { site } from '@/config/site';
import { findSectionLabel } from './navigation';
import { getRecentNotes, type Note, noteHref } from './notes';
import { absoluteUrl } from './seo';

function escapeXml(value: string): string {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;');
}

/** Build an RSS 2.0 feed of recently updated notes. */
export function buildRssFeed(notes: Note[], limit = 30): string {
	const recent = getRecentNotes(notes, limit);
	const feedUrl = absoluteUrl('/rss.xml');
	const lastBuildDate = (recent[0]?.data.updatedOn ?? new Date()).toUTCString();

	const items = recent.map((note) => {
		const link = absoluteUrl(noteHref(note.id));
		const pubDate = (note.data.updatedOn ?? new Date()).toUTCString();
		const section = findSectionLabel(note.id);
		const categories = [section, ...note.data.tags].filter((value): value is string =>
			Boolean(value),
		);

		return [
			'\t\t<item>',
			`\t\t\t<title>${escapeXml(note.data.title)}</title>`,
			`\t\t\t<link>${escapeXml(link)}</link>`,
			`\t\t\t<guid isPermaLink="true">${escapeXml(link)}</guid>`,
			`\t\t\t<description>${escapeXml(note.data.description)}</description>`,
			`\t\t\t<pubDate>${pubDate}</pubDate>`,
			...categories.map((cat) => `\t\t\t<category>${escapeXml(cat)}</category>`),
			'\t\t</item>',
		].join('\n');
	});

	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		'\t<channel>',
		`\t\t<title>${escapeXml(site.title)}</title>`,
		`\t\t<link>${escapeXml(site.url)}</link>`,
		`\t\t<description>${escapeXml(site.description)}</description>`,
		`\t\t<language>${escapeXml(site.lang)}</language>`,
		`\t\t<lastBuildDate>${lastBuildDate}</lastBuildDate>`,
		`\t\t<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
		...items,
		'\t</channel>',
		'</rss>',
		'',
	].join('\n');
}
