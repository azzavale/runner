import { z } from 'zod';

export const ProjectStatusSchema = z.enum(['active', 'paused', 'completed', 'archived']);

export const ProjectSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  description: z.string().default(''),
  status: ProjectStatusSchema,
  created: z.string().datetime(),
  modified: z.string().datetime(),
  tags: z.array(z.string()).default([]),
});

export type ProjectSchemaType = z.infer<typeof ProjectSchema>;
