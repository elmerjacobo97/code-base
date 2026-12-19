import type { ShikiTransformer } from 'shiki';

const lineMarkers = [
	{ prefix: '// Bad', className: 'is-bad' },
	{ prefix: '// Good', className: 'is-good' },
	{ prefix: '# Bad', className: 'is-bad' },
	{ prefix: '# Good', className: 'is-good' },
	{ prefix: '/* Bad', className: 'is-bad' },
	{ prefix: '/* Good', className: 'is-good' },
	{ prefix: '<!-- Bad', className: 'is-bad' },
	{ prefix: '<!-- Good', className: 'is-good' },
	{ prefix: '-- Bad', className: 'is-bad' },
	{ prefix: '-- Good', className: 'is-good' },
];

/** Highlights Bad/Good comment markers in JS/TS, shell, CSS, HTML, and SQL code examples. */
export const markBadAndGoodLines: ShikiTransformer = {
	name: 'mark-bad-and-good-lines',
	line(node, lineNumber) {
		const lineText = this.source.split('\n')[lineNumber - 1]?.trim() ?? '';
		const marker = lineMarkers.find(({ prefix }) => lineText.startsWith(prefix));
		if (marker) this.addClassToHast(node, marker.className);
	},
};
