import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    year: z.number().int().min(2020).max(2030),
    category: z.enum(['web', 'systems', 'gaming', 'ai', 'hardware']),
    role: z.string(),
    featured: z.boolean().default(false),
    order: z.number().default(100),
    stack: z.array(z.string()).min(1),
    status: z.enum(['shipped', 'active', 'research', 'archived']).default('shipped'),
    links: z
      .object({
        live: z.url().optional(),
        repo: z.url().optional(),
      })
      .optional(),
    theme: z.object({
      accent: z.string(),
      accentFg: z.string().default('#FFFFFF'),
      surfaceTint: z.string(),
      mood: z.enum(['tactical', 'editorial', 'clinical', 'studio', 'mono']).default('studio'),
    }),
    coverStyle: z
      .enum(['waveform', 'grid', 'terminal', 'split-frame', 'signal', 'midi'])
      .default('grid'),
    highlights: z.array(z.string()).max(4).default([]),
    gallery: z
      .array(
        z.object({
          src: z.string(),
          caption: z.string(),
        })
      )
      .default([]),
  }),
});

const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    topic: z.string(),
    summary: z.string(),
  }),
});

const lab = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/lab' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    componentId: z.enum(['aim-trainer', 'synth-pad', 'tactile-toys']),
    accent: z.string(),
    controlsHint: z.string(),
    order: z.number().default(10),
  }),
});

export const collections = { projects, notes, lab };
