import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { ogImageSize } from '@/config/seo';
import { site } from '@/config/site';

const CACHE_DIR = 'node_modules/.cache/eskala-book-og';
// Bump on every change to the layout, colors or fonts: the cache key only covers the content.
const CACHE_VERSION = 'v5';

// Same palette and fonts as the site (src/styles/global.css), resolved for the generator.
const colors = {
	canvas: '#141212',
	rule: '#38322f',
	text: '#f1ece9',
	textSecondary: '#cbc3be',
	textMuted: '#9d938d',
	accent: '#e8563a',
};

// Satori does not interpolate variable font axes, so share images load static font files.
const fontsPromise = Promise.all([
	readFile('src/fonts/geist-sans/Geist-Regular.woff2'),
	readFile('src/fonts/geist-pixel/GeistPixel-Square.woff2'),
]).then(([sans, pixel]) => [
	{ name: 'Geist', data: sans, weight: 400 as const, style: 'normal' as const },
	{ name: 'Geist Pixel', data: pixel, weight: 500 as const, style: 'normal' as const },
]);

export interface OgImageContent {
	title: string;
	description: string;
	eyebrow?: string;
	level?: string;
}

type Node = { type: string; props: Record<string, unknown> };

function element(type: string, style: Record<string, unknown>, children?: unknown): Node {
	return { type, props: { style, children } };
}

const brandLogoPromise = readFile('public/brand/eskala-book-logo-dark.svg', 'utf8').then(
	(svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`,
);

/** Twice the native 177×28 pixel grid, so the letters stay sharp. */
function brandMark(src: string): Node {
	return { type: 'img', props: { src, width: 354, height: 56 } };
}

function layout({ title, description, eyebrow, level }: OgImageContent, brandLogo: string): Node {
	const domain = new URL(site.url).host;
	// Satori adds padding on top of 100% sizes, so the inset is a margin on an inner flex child.
	const content = element(
		'div',
		{
			flex: 1,
			margin: 72,
			display: 'flex',
			flexDirection: 'column',
			justifyContent: 'space-between',
		},
		[
			brandMark(brandLogo),
			element('div', { display: 'flex', flexDirection: 'column', gap: 24 }, [
				...(eyebrow
					? [
							element(
								'div',
								{
									fontSize: 28,
									color: colors.accent,
								},
								eyebrow,
							),
						]
					: []),
				element(
					'div',
					{
						fontFamily: 'Geist Pixel',
						fontWeight: 500,
						fontSize: title.length > 28 ? 68 : 84,
						lineHeight: 1.05,
						letterSpacing: -1,
					},
					title,
				),
				element(
					'div',
					{ fontSize: 30, lineHeight: 1.4, color: colors.textSecondary, maxWidth: 980 },
					description,
				),
			]),
			element(
				'div',
				{
					display: 'flex',
					justifyContent: 'space-between',
					alignItems: 'center',
					paddingTop: 28,
					borderTop: `1px solid ${colors.rule}`,
					fontSize: 22,
					color: colors.textMuted,
				},
				[
					element('div', { display: 'flex' }, level ? `Nivel: ${level}` : site.author.name),
					element('div', { display: 'flex', color: colors.accent }, domain),
				],
			),
		],
	);
	return element(
		'div',
		{
			width: '100%',
			height: '100%',
			display: 'flex',
			background: colors.canvas,
			color: colors.text,
			fontFamily: 'Geist',
		},
		[content],
	);
}

// Copied into a plain ArrayBuffer-backed array so it is a valid Response body.
// Satori converts all text to SVG <path> nodes (and the logo has no <text>), so
// skipping system font discovery avoids scanning OS fonts on every PNG.
const resvgBaseOptions = { font: { loadSystemFonts: false } } as const;
const cacheDirReady = mkdir(CACHE_DIR, { recursive: true }).catch(() => undefined);

function cachePath(key: unknown): string {
	const hash = createHash('sha256')
		.update(JSON.stringify([CACHE_VERSION, key]))
		.digest('hex')
		.slice(0, 24);
	return join(CACHE_DIR, `${hash}.png`);
}

async function cachedPng(
	key: unknown,
	render: () => Promise<Uint8Array<ArrayBuffer>>,
): Promise<Uint8Array<ArrayBuffer>> {
	const path = cachePath(key);
	try {
		return new Uint8Array(await readFile(path));
	} catch {
		const png = await render();
		await cacheDirReady;
		await writeFile(path, png).catch(() => undefined);
		return png;
	}
}

export async function renderOgImage(content: OgImageContent): Promise<Uint8Array<ArrayBuffer>> {
	return cachedPng(
		['og', ogImageSize, site.title, site.url, site.author.name, content],
		async () => {
			const svg = await satori(layout(content, await brandLogoPromise) as never, {
				...ogImageSize,
				fonts: await fontsPromise,
			});
			return new Uint8Array(new Resvg(svg, resvgBaseOptions).render().asPng());
		},
	);
}

export async function rasterizeSvg(svg: string, size: number): Promise<Uint8Array<ArrayBuffer>> {
	return cachedPng(['icon', size, svg], async () => {
		return new Uint8Array(
			new Resvg(svg, { ...resvgBaseOptions, fitTo: { mode: 'width', value: size } })
				.render()
				.asPng(),
		);
	});
}
