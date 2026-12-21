const FETCH_TIMEOUT_MS = 8000;

const textCache = new Map<string, string>();
const inFlight = new Map<string, Promise<string>>();
const feedbackTimers = new WeakMap<HTMLElement, number>();

/** Fetch and cache plain-text or Markdown from a same-origin endpoint. */
export function fetchCachedText(url: string): Promise<string> {
	const cached = textCache.get(url);
	if (cached !== undefined) return Promise.resolve(cached);

	const pending = inFlight.get(url);
	if (pending) return pending;

	const request = fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) })
		.then(async (response) => {
			if (!response.ok) {
				throw new Error(`HTTP ${response.status} fetching ${url}`);
			}
			const text = await response.text();
			textCache.set(url, text);
			return text;
		})
		.finally(() => {
			inFlight.delete(url);
		});

	inFlight.set(url, request);
	return request;
}

/** Warm the cache on hover/focus so clipboard writes happen synchronously on click. */
export function prefetchText(url: string): void {
	if (textCache.has(url) || inFlight.has(url)) return;
	fetchCachedText(url).catch(() => {
		// Ignore background prefetch errors; click handler will surface feedback if needed.
	});
}

export async function copyText(text: string): Promise<boolean> {
	if (!navigator.clipboard) return false;
	try {
		await navigator.clipboard.writeText(text);
		return true;
	} catch {
		return false;
	}
}

/**
 * Copy text fetched from a URL. Uses a cached synchronous write when warm, and
 * falls back to ClipboardItem with a Promise<Blob> to preserve Safari user activation.
 */
export async function copyFromUrl(url: string): Promise<boolean> {
	if (!navigator.clipboard) return false;

	const cached = textCache.get(url);
	if (cached !== undefined) {
		return copyText(cached);
	}

	if (typeof ClipboardItem !== 'undefined' && typeof navigator.clipboard.write === 'function') {
		try {
			const blobPromise = fetchCachedText(url).then(
				(text) => new Blob([text], { type: 'text/plain' }),
			);
			await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blobPromise })]);
			return true;
		} catch {
			// Fall through to fetch + writeText for browsers without async ClipboardItem.
		}
	}

	try {
		const text = await fetchCachedText(url);
		return await copyText(text);
	} catch {
		return false;
	}
}

/** Temporarily toggle data-copied on a button, safely resetting overlapping timers. */
export function flashCopied(button: HTMLElement, durationMs: number): void {
	const previousTimer = feedbackTimers.get(button);
	if (previousTimer !== undefined) {
		window.clearTimeout(previousTimer);
	}
	button.dataset.copied = '';
	const timer = window.setTimeout(() => {
		delete button.dataset.copied;
		feedbackTimers.delete(button);
	}, durationMs);
	feedbackTimers.set(button, timer);
}

let copyDelegationBound = false;

/**
 * Bind delegated clipboard handlers for [data-copy-text] and [data-copy-url] buttons.
 * Safe to call once across ClientRouter navigations.
 */
export function bindCopyDelegation(feedbackMs: number): void {
	if (copyDelegationBound) return;
	copyDelegationBound = true;

	const warmFromEvent = (event: Event) => {
		if (!(event.target instanceof Element)) return;
		const button = event.target.closest<HTMLButtonElement>('[data-copy-url]');
		const url = button?.dataset.copyUrl;
		if (url) prefetchText(url);
	};

	document.addEventListener('pointerover', warmFromEvent, { passive: true });
	document.addEventListener('focusin', warmFromEvent);

	document.addEventListener('click', (event) => {
		if (!(event.target instanceof Element)) return;
		const button = event.target.closest<HTMLButtonElement>('[data-copy-text], [data-copy-url]');
		if (!button) return;

		const text = button.dataset.copyText;
		const url = button.dataset.copyUrl;

		if (text !== undefined) {
			void copyText(text).then((ok) => {
				if (ok) flashCopied(button, feedbackMs);
			});
			return;
		}

		if (url) {
			void copyFromUrl(url).then((ok) => {
				if (ok) flashCopied(button, feedbackMs);
			});
		}
	});
}
