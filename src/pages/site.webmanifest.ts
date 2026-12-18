import type { APIRoute } from 'astro';
import { iconSizes } from '@/config/seo';
import { site } from '@/config/site';

export const GET: APIRoute = () =>
	Response.json({
		name: site.title,
		short_name: site.title,
		description: site.description,
		lang: site.lang,
		start_url: '/',
		display: 'standalone',
		background_color: site.themeColor,
		theme_color: site.themeColor,
		icons: [
			{ src: '/icon.svg', type: 'image/svg+xml', sizes: 'any' },
			...iconSizes.map((size) => ({
				src: `/icons/${size}.png`,
				type: 'image/png',
				sizes: `${size}x${size}`,
			})),
		],
	});
