/** Open Graph image size (px), shared by the generator and the meta tags. */
export const ogImageSize = { width: 1200, height: 630 } as const;

/** PNG icon sizes rasterized from public/icon.svg (apple-touch-icon + web manifest). */
export const iconSizes = [180, 192, 512] as const;

/**
 * AI crawlers explicitly allowed in robots.txt. The site is meant to be read and cited
 * by AI assistants, so they get the same access as search engines.
 */
export const allowedAiCrawlers = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-SearchBot',
	'Claude-User',
	'PerplexityBot',
	'Google-Extended',
	'Applebot-Extended',
] as const;
