import { readFile } from 'node:fs/promises';
import type { APIRoute, GetStaticPaths } from 'astro';
import { iconSizes } from '@/config/seo';
import { rasterizeSvg } from '@/lib/og-image';

export const getStaticPaths = (() =>
	iconSizes.map((size) => ({ params: { size: String(size) } }))) satisfies GetStaticPaths;

/** PNG versions of public/icon.svg (single source of truth for the brand mark). */
export const GET: APIRoute = async ({ params }) => {
	const svg = await readFile('public/icon.svg', 'utf8');
	const png = await rasterizeSvg(svg, Number(params.size));
	return new Response(png, { headers: { 'Content-Type': 'image/png' } });
};
