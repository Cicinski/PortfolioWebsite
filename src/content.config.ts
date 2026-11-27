import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    status: z.enum(['built', 'planned']),
    kind: z.enum(['case-study', 'tool']).default('case-study'),
    label: z.string().optional(), // short roadmap label, e.g. "T2" for tools
    domain: z.string(), // e.g. "Banking · Open Banking"
    summary: z.string(),
    repo: z.string().optional(), // repository name, joined with site.repoBase
    url: z.string().url().optional(), // where a released tool runs, e.g. https://flowscope.cicinski.dev
    stack: z.array(z.string()).default([]),
    standards: z.array(z.string()).default([]),
    highlights: z.array(z.string()).default([]),
    metrics: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
  }),
});

export const collections = { projects };
