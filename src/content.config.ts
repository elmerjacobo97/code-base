import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { noteSchema } from './content/schemas/note';

export const collections = {
	notes: defineCollection({
		loader: glob({
			pattern: '**/*.md',
			base: './src/content/notes',
			// "javascript/index.md" → "javascript", so a section index lives at its folder URL.
			generateId: ({ entry }) => entry.replace(/\.md$/, '').replace(/(^|\/)index$/, ''),
		}),
		schema: noteSchema,
	}),
};
