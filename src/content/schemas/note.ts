import { z } from 'astro/zod';
import { noteLevels } from '../../config/content';

// Index pages may omit level/updatedOn; topic notes should set them.
export const noteSchema = z.object({
	title: z.string().min(1),
	description: z.string().min(1),
	level: z.enum(noteLevels).optional(),
	tags: z.array(z.string()).default([]),
	updatedOn: z.coerce.date().optional(),
	order: z.number().int().default(0),
});
