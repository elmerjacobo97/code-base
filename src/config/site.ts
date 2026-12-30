import pkg from '../../package.json' with { type: 'json' };

export const site = {
	url: 'https://book.eskala.dev',
	title: 'Eskala Book',
	version: pkg.version,
	description:
		'Manual técnico personal de JavaScript, TypeScript, React, Next.js, CSS, Laravel, PostgreSQL y Git, con ejemplos, errores comunes y checklists para revisar código generado por IA.',
	tagline: 'La IA escribe código. Tú debes entenderlo.',
	/** Short version for tight spaces such as the home Open Graph image. */
	shortDescription: 'JavaScript, TypeScript, React, Next.js, Laravel, PostgreSQL, Git y más.',
	lang: 'es',
	locale: 'es-ES',
	ogLocale: 'es_ES',
	themeColor: '#141212',
	author: {
		name: 'Elmer Jacobo',
		url: 'https://eskala.dev',
	},
	/** Umbrella brand this manual belongs to. */
	brand: {
		name: 'Eskala',
		url: 'https://eskala.dev',
	},
} as const;
