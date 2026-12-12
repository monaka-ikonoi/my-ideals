import { z } from 'zod';
import { TemplateResourceBaseUrlSchema } from './imageBaseUrl';

function checkUniqueIds(entries: { id: string }[], ctx: z.RefinementCtx) {
  const seen = new Set<string>();
  entries.forEach(({ id }, index) => {
    if (seen.has(id)) {
      ctx.addIssue({
        code: 'custom',
        message: `Duplicate id: ${id}`,
        path: [index, 'id'],
      });
    }
    seen.add(id);
  });
}

const TemplateLayoutSchema = z.object({
  aspectRatio: z
    .union([
      z.string().regex(/^[1-9]\d*\/[1-9]\d*$/, "Must be in 'x/y' format"),
      z.tuple([z.int(), z.int().min(1)]).transform(arr => `${arr[0]}/${arr[1]}`), // Handle old [x, y] format
    ])
    .optional(),
  columns: z
    .tuple([z.int().min(1), z.int().min(1).optional(), z.int().min(1).optional()])
    .transform<[number, number, number]>(([base, md = base * 2, xxl = base * 3]) => [base, md, xxl])
    .optional(),
});

const TemplateMember = z.object({
  id: z.string(),
  name: z.string(),
});

const TemplateCollectionItem = z.object({
  id: z.string(),
  member: z.union([z.string().transform(id => [id]), z.array(z.string()).min(1)]),
  name: z.string(),
  image: z.string().optional(),
  imageHash: z
    .string()
    .regex(/^[a-f0-9]{16,64}$/, 'Must be 16-64 lowercase hexadecimal characters')
    .optional(),
  rotated: z.boolean().optional(),
});

const TemplateCollection = z.object({
  id: z.string(),
  name: z.string(),
  searchTerms: z.array(z.string().min(1)).min(1).optional(),
  layout: TemplateLayoutSchema.optional(),
  items: z.array(TemplateCollectionItem).superRefine(checkUniqueIds),
});

const TemplateMigrationEntry = z.object({
  type: z.literal('replace-in-id'),
  from: z.string(),
  to: z.string(),
});

const TemplateMigrationRule = z.object({
  revision: z.int(),
  operations: z.array(TemplateMigrationEntry),
});

export const TemplateSchema = z.object({
  magic: z.literal('my-ideals-template'),
  version: z.literal(1),
  revision: z.int(),
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  author: z.string().optional(),
  link: z.url().optional(),
  migrations: z.array(TemplateMigrationRule).optional(),
  imageResourceType: z.enum(['inline', 'baseUrl']),
  imageBaseUrl: TemplateResourceBaseUrlSchema.optional(),
  layout: TemplateLayoutSchema.optional(),
  members: z.array(TemplateMember),
  collections: z.array(TemplateCollection).superRefine(checkUniqueIds),
});

const TemplateManifestEntrySchema = z.object({
  name: z.string().min(1),
  link: z.url().nullable(),
});

export const TemplateManifestSchema = z.object({
  magic: z.literal('my-ideals-template-manifest'),
  version: z.literal(1),
  templates: z.array(TemplateManifestEntrySchema),
});
