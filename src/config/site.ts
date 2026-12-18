import pkg from '../../package.json' with { type: 'json' };

export const site = {
	url: 'https://codebase.elmerjacobo.dev',
	title: 'Code Base',
	version: pkg.version,
	description:
		'Base de conocimiento técnico personal: cómo funcionan JavaScript, TypeScript, Laravel y la ingeniería de software, con ejemplos, errores comunes y checklists para revisar código generado por IA.',
	tagline: 'La IA escribe código. Tú debes entenderlo.',
	/** Short version for tight spaces such as the home Open Graph image. */
	shortDescription: 'JavaScript, TypeScript, Laravel y fundamentos de ingeniería de software.',
	lang: 'es',
	locale: 'es-ES',
	ogLocale: 'es_ES',
	themeColor: '#0a0a09',
	author: {
		name: 'Elmer Jacobo',
		url: 'https://elmerjacobo.dev',
	},
} as const;
