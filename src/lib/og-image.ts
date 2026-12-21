import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Resvg } from '@resvg/resvg-js';
import satori from 'satori';
import { ogImageSize } from '@/config/seo';
import { site } from '@/config/site';

const CACHE_DIR = 'node_modules/.cache/code-base-og';
const CACHE_VERSION = 'v1';

// Same palette and fonts as the site (src/styles/global.css), resolved for the generator.
const colors = {
	canvas: '#0a0a09',
	surface: '#141413',
	rule: '#282825',
	text: '#f3f0e8',
	textSecondary: '#c8c5bc',
	textMuted: '#8c897f',
	accent: '#e8dcc0',
};

const fontsPromise = Promise.all([
	readFile('src/fonts/geist-pixel/GeistPixelVF.woff2'),
	readFile('src/fonts/geist-mono/GeistMonoVF.woff2'),
]).then(([pixel, mono]) => [
	{ name: 'Geist Pixel', data: pixel, weight: 400 as const, style: 'normal' as const },
	{ name: 'Geist Mono', data: mono, weight: 400 as const, style: 'normal' as const },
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

function terminalMark(): Node {
	const pixel = (x: number, y: number, width = 2) =>
		element('div', {
			position: 'absolute',
			left: x * 2,
			top: y * 2,
			width: width * 2,
			height: 4,
			background: colors.accent,
		});
	return element(
		'div',
		{
			position: 'relative',
			width: 64,
			height: 64,
			borderRadius: 14,
			background: colors.canvas,
			border: `2px solid ${colors.rule}`,
		},
		[pixel(8, 10), pixel(10, 12), pixel(12, 14), pixel(10, 16), pixel(8, 18), pixel(16, 18, 8)],
	);
}

function layout({ title, description, eyebrow, level }: OgImageContent): Node {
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
			element('div', { display: 'flex', alignItems: 'center', gap: 20 }, [
				terminalMark(),
				element('div', { fontSize: 30, letterSpacing: 2, textTransform: 'uppercase' }, site.title),
			]),
			element('div', { display: 'flex', flexDirection: 'column', gap: 24 }, [
				...(eyebrow
					? [
							element(
								'div',
								{
									fontSize: 22,
									letterSpacing: 5,
									textTransform: 'uppercase',
									color: colors.accent,
								},
								eyebrow,
							),
						]
					: []),
				element(
					'div',
					{ fontSize: title.length > 28 ? 68 : 84, lineHeight: 1.05, letterSpacing: -1 },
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
					fontFamily: 'Geist Mono',
					fontSize: 22,
					color: colors.textMuted,
				},
				[
					element('div', { display: 'flex' }, level ? `nivel: ${level}` : site.author.name),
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
			backgroundImage: `radial-gradient(ellipse 80% 60% at 50% -10%, ${colors.surface}, ${colors.canvas})`,
			color: colors.text,
			fontFamily: 'Geist Pixel',
		},
		[content],
	);
}

// Copied into a plain ArrayBuffer-backed array so it is a valid Response body.
// Satori converts all text to SVG <path> nodes (and icon.svg has no <text>), so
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
			const svg = await satori(layout(content) as never, {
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
