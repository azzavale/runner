import { z } from 'zod';

export const TaskStatusSchema = z.enum(['inbox', 'todo', 'in-progress', 'done', 'archived']);

export const TaskPrioritySchema = z.enum(['urgent', 'high', 'medium', 'low']);

export const TaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1),
  status: TaskStatusSchema,
  priority: TaskPrioritySchema.optional(),
  project: z.string().optional(),
  tags: z.array(z.string()).default([]),
  dueDate: z.string().datetime().optional(),
  created: z.string().datetime(),
  modified: z.string().datetime(),
  body: z.string().default(''),
});

export type TaskSchemaType = z.infer<typeof TaskSchema>;
