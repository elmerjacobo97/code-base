import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/config/site.ts';
import { type SkillPack, skillPacks } from '../src/config/skills.ts';
import { buildRulesIndex, buildRuleTopicDocument, type RuleTopicInput } from '../src/lib/rules.ts';

interface ParsedNote extends RuleTopicInput {
	order: number;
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
	const descriptionMatch = /^description:\s*(.+)$/m.exec(frontmatter);
	const orderMatch = /^order:\s*(\d+)/m.exec(frontmatter);
	const relId = path.relative(notesRoot, filePath).replace(/\\/g, '/').replace(/\.md$/, '');
	const siteBase = site.url.replace(/\/+$/, '');

	const slug = path.basename(filePath, '.md');

	return {
		slug,
		title: titleMatch ? unquote(titleMatch[1]) : slug,
		description: descriptionMatch ? unquote(descriptionMatch[1]) : '',
		order: orderMatch ? Number(orderMatch[1]) : 999,
		url: `${siteBase}/${relId}/`,
		body,
	};
}

function readPackNotes(section: string): ParsedNote[] {
	return walkMarkdownFiles(path.join(notesRoot, section))
		.map(parseNoteFile)
		.filter((note): note is ParsedNote => note !== null)
		.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
}

/** Expected content of every generated file, keyed by its path relative to `references/`. */
function buildReferenceFiles(pack: SkillPack): Map<string, string> {
	const files = new Map<string, string>();
	const topics: ParsedNote[] = [];

	for (const note of readPackNotes(pack.section)) {
		const content = buildRuleTopicDocument(note);
		if (content === null) continue;

		const relativePath = path.join('rules', `${note.slug}.md`);
		if (files.has(relativePath)) {
			throw new Error(`Duplicate note file name in ${pack.section}: ${note.slug}.md`);
		}
		files.set(relativePath, content);
		topics.push(note);
	}

	const index = buildRulesIndex(
		{ label: pack.label, section: pack.section, siteTitle: site.title, siteUrl: site.url },
		topics,
	);
	return files.set('index.md', index);
}

/** Generated topic files whose note was renamed or removed. */
function findStaleFiles(referencesDir: string, expected: Map<string, string>): string[] {
	const rulesDir = path.join(referencesDir, 'rules');
	if (!existsSync(rulesDir)) return [];
	return readdirSync(rulesDir)
		.filter((name) => name.endsWith('.md'))
		.map((name) => path.join('rules', name))
		.filter((relativePath) => !expected.has(relativePath));
}

function findChangedFiles(referencesDir: string, expected: Map<string, string>): string[] {
	return [...expected.keys()].filter((relativePath) => {
		const filePath = path.join(referencesDir, relativePath);
		return !existsSync(filePath) || readFileSync(filePath, 'utf8') !== expected.get(relativePath);
	});
}

let outOfSync = false;

for (const pack of skillPacks) {
	const referencesDir = path.join(skillsRoot, pack.skillName, 'references');
	const relativeDir = path.relative(rootDir, referencesDir);
	const expected = buildReferenceFiles(pack);
	const staleFiles = findStaleFiles(referencesDir, expected);

	if (checkOnly) {
		const mismatches = [...findChangedFiles(referencesDir, expected), ...staleFiles];
		for (const relativePath of mismatches) {
			console.error(
				`Out of sync: ${path.join(relativeDir, relativePath)} (run \`pnpm skills:sync\`)`,
			);
		}
		if (mismatches.length > 0) outOfSync = true;
		else console.log(`In sync: ${relativeDir}`);
		continue;
	}

	mkdirSync(path.join(referencesDir, 'rules'), { recursive: true });
	for (const [relativePath, content] of expected) {
		writeFileSync(path.join(referencesDir, relativePath), content, 'utf8');
	}
	for (const relativePath of staleFiles) rmSync(path.join(referencesDir, relativePath));
	console.log(`Synced ${relativeDir} (${expected.size - 1} topics)`);
}

if (outOfSync) {
	process.exit(1);
}
