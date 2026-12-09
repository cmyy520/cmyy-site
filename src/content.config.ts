import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string().trim().min(1),
    date: z.iso.date({ error: '日期需要加引号，并使用 YYYY-MM-DD 格式' })
      .transform((date) => new Date(`${date}T00:00:00Z`)),
    summary: z.string().trim().min(1),
    cover: z.string().trim().min(1).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
