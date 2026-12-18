// Schemas for the data files in src/data/.
// If a data file has a mistake (a missing field, a wrong date format, an unknown type),
// `npm run build` stops and names the file, the entry and the field.
import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/** Text in two languages. A plain string means "the same text in both languages". */
const text = z.union([
  z.string(),
  z
    .object({ uk: z.string().optional(), en: z.string().optional() })
    .refine((v) => v.uk || v.en, { message: 'Give at least one of uk / en' }),
]);

/** 2026, 2026-03 or 2026-03-26 */
const looseDate = z
  .union([z.string(), z.number(), z.date()])
  .transform((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v)))
  .refine((v) => /^\d{4}(-\d{2}(-\d{2})?)?$/.test(v), {
    message: 'Use the format YYYY, YYYY-MM or YYYY-MM-DD (for example 2026-03-26)',
  });

const publications = defineCollection({
  loader: file('src/data/publications.yaml'),
  schema: z.object({
    type: z.enum(['journal', 'conference', 'proceedings']),
    relation: z.enum(['project', 'related']).default('project'),
    project_ack: z.boolean().default(false),
    language: z.enum(['uk', 'en']),
    year: z.number().int(),
    date: looseDate.optional(),
    title: text,
    authors: z.array(z.string()).min(1),
    authors_latin: z.array(z.string()).optional(),
    venue: text,
    venue_short: z.string().optional(),
    event_place: text.optional(),
    event_date: text.optional(),
    volume: z.union([z.string(), z.number()]).optional(),
    issue: z.union([z.string(), z.number()]).optional(),
    pages: z.string().optional(),
    publisher: z.string().optional(),
    issn: z.string().optional(),
    doi: z.string().optional(),
    url: z.string().url().optional(),
    pdf: z.string().optional(),
    license: z.string().optional(),
    license_url: z.string().url().optional(),
    summary: text,
    keywords: z.array(z.string()).optional(),
  }),
});

const talks = defineCollection({
  loader: file('src/data/talks.yaml'),
  schema: ({ image }) =>
    z.object({
      kind: z.enum(['talk', 'conference', 'seminar', 'other']),
      date: looseDate,
      date_end: looseDate.optional(),
      event: text,
      event_url: z.string().url().optional(),
      panel: text.optional(),
      place: text,
      title: text.optional(),
      speakers: z.array(z.string()).default([]),
      summary: text,
      news_url: z.string().url().optional(),
      news_source: text.optional(),
      publications: z.array(z.string()).default([]),
      images: z
        .array(
          z.object({
            src: image(),
            kind: z.enum(['photo', 'slide']).default('photo'),
            teaser: z.boolean().default(false),
            alt: text,
            caption: text.optional(),
            credit: text.optional(),
          }),
        )
        .default([]),
      }),
});

const timeline = defineCollection({
  loader: file('src/data/timeline.yaml'),
  schema: z.object({
    date: looseDate,
    date_end: looseDate.optional(),
    kind: z.enum(['milestone', 'stage', 'report', 'news']),
    title: text,
    text: text.optional(),
    link: z.string().optional(),
  }),
});

const media = defineCollection({
  loader: file('src/data/media.yaml'),
  schema: z.object({
    kind: z.enum(['popular', 'interview', 'news']).default('popular'),
    date: looseDate,
    language: z.enum(['uk', 'en']),
    title: text,
    authors: z.array(z.string()).min(1),
    authors_latin: z.array(z.string()).optional(),
    outlet: text,
    url: z.string().url(),
    summary: text,
  }),
});

const team = defineCollection({
  loader: file('src/data/team.yaml'),
  schema: z.object({
    order: z.number(),
    name: text,
    short: text.optional(),
    role: text,
    unit: text,
    degree: text.optional(),
    position: text.optional(),
    orcid: z.string().optional(),
  }),
});

const project = defineCollection({
  loader: file('src/data/project.yaml'),
  schema: z.looseObject({}),
});

export const collections = { publications, media, talks, timeline, team, project };
