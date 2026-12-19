import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/config/site.ts';
import { skillPacks } from '../src/config/skills.ts';
import { buildRulesDocument } from '../src/lib/rules.ts';

interface ParsedNote {
	title: string;
	order: number;
	url: string;
	body: string;
}

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const notesRoot = path.join(rootDir, 'src', 'content', 'notes');
const skillsRoot = path.join(rootDir, 'skills');
const checkOnly = process.argv.includes('--check');

function walkMarkdownFiles(dir: string): string[] {
	const results: string[] = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const fullPath = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			results.push(...walkMarkdownFiles(fullPath));
		} else if (entry.isFile() && entry.name.endsWith('.md') && entry.name !== 'index.md') {
			results.push(fullPath);
		}
	}
	return results;
}

function unquote(value: string): string {
	const trimmed = value.trim();
	if (
		(trimmed.startsWith('"') && trimmed.endsWith('"')) ||
		(trimmed.startsWith("'") && trimmed.endsWith("'"))
	) {
		return trimmed.slice(1, -1);
	}
	return trimmed;
}

function parseNoteFile(filePath: string): ParsedNote | null {
	const raw = readFileSync(filePath, 'utf8').replace(/\r\n/g, '\n');
	const match = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
	if (!match) return null;

	const [, frontmatter, body] = match;
	if (/^draft:\s*true\b/m.test(frontmatter)) return null;

	const titleMatch = /^title:\s*(.+)$/m.exec(frontmatter);
	const orderMatch = /^order:\s*(\d+)/m.exec(frontmatter);
	const relId = path.relative(notesRoot, filePath).replace(/\\/g, '/').replace(/\.md$/, '');
	const siteBase = site.url.replace(/\/+$/, '');

	return {
		title: titleMatch ? unquote(titleMatch[1]) : path.basename(filePath, '.md'),
		order: orderMatch ? Number(orderMatch[1]) : 999,
		url: `${siteBase}/${relId}/`,
		body,
	};
}

let outOfSync = false;

for (const pack of skillPacks) {
	const sectionDir = path.join(notesRoot, pack.section);
	const files = walkMarkdownFiles(sectionDir);
	const notes = files
		.map(parseNoteFile)
		.filter((note): note is ParsedNote => note !== null)
		.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));

	const expected = buildRulesDocument(
		{
			label: pack.label,
			section: pack.section,
			siteTitle: site.title,
			siteUrl: site.url,
		},
		notes,
	);

	const outputPath = path.join(skillsRoot, pack.skillName, 'references', 'rules.md');
	const relOutput = path.relative(rootDir, outputPath);

	if (checkOnly) {
		let current = '';
		try {
			current = readFileSync(outputPath, 'utf8');
		} catch {
			current = '';
		}
		if (current !== expected) {
			console.error(`Out of sync: ${relOutput} (run \`pnpm skills:sync\`)`);
			outOfSync = true;
		} else {
			console.log(`In sync: ${relOutput}`);
		}
		continue;
	}

	mkdirSync(path.dirname(outputPath), { recursive: true });
	writeFileSync(outputPath, expected, 'utf8');
	console.log(`Synced ${relOutput} (${notes.length} notes, ${expected.length} bytes)`);
}

if (outOfSync) {
	process.exit(1);
}
