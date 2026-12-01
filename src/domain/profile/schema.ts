import { z } from 'zod';
import { uniqBy } from 'lodash-es';
import { debugLog } from '@/utils/debug';
import { ProfileFlags } from './flags';
import {
  RECORD_FIELD_ID_MAX_LENGTH,
  RECORD_FIELD_ID_PATTERN,
  RECORD_FIELD_NAME_MAX_LENGTH,
  RECORD_FIELDS_MAX,
  buildRecordFields,
  getRootField,
} from './record';
import { transformTypeCompatible } from '@/services/recordTransform';

export const CURRENT_PROFILE_VERSION = 2;

const ProfileTemplateInfoSchema = z.object({
  link: z.string(),
  id: z.string(),
  revision: z.int(),
});

const RecordValueSchema = z.union([z.boolean(), z.int()]);

const ItemRecordSchema = z.union([RecordValueSchema, z.record(z.string(), RecordValueSchema)]);

export const RecordFieldIdSchema = z
  .string()
  .regex(RECORD_FIELD_ID_PATTERN)
  .max(RECORD_FIELD_ID_MAX_LENGTH);

export const RecordFieldNameSchema = z
  .string()
  .min(1)
  .max(RECORD_FIELD_NAME_MAX_LENGTH)
  .refine(name => name.trim().length > 0, 'Field name must not be blank');

const RecordFieldCommon = {
  id: RecordFieldIdSchema,
  name: RecordFieldNameSchema,
  primary: z.boolean().optional(),
};

// `root` describes a preset layout and is never user-authored.
export const RecordFieldSchema = z.discriminatedUnion('type', [
  z.object({ ...RecordFieldCommon, type: z.literal('boolean'), default: z.boolean() }),
  z.object({ ...RecordFieldCommon, type: z.literal('number'), default: z.int() }),
]);

export const RecordFieldsSchema = z
  .array(RecordFieldSchema)
  .min(1, 'At least one field must be defined')
  .max(RECORD_FIELDS_MAX)
  .refine(fields => fields.filter(field => field.primary).length === 1, {
    message: 'Exactly one field must be marked primary',
  })
  .refine(fields => uniqBy(fields, 'id').length === fields.length, 'Duplicate field IDs');

export const ComputedFieldSchema = z.object({
  id: RecordFieldIdSchema,
  name: RecordFieldNameSchema,
  source: RecordFieldIdSchema,
  transform: z.discriminatedUnion('operation', [
    z.object({
      operation: z.literal('compRemainder'),
      keepComps: z.int().nonnegative().optional(),
    }),
  ]),
});

export const ComputedFieldsSchema = z
  .array(ComputedFieldSchema)
  .max(RECORD_FIELDS_MAX)
  .refine(fields => uniqBy(fields, 'id').length === fields.length, 'Duplicate field IDs');

const ProfileBaseSchema = {
  magic: z.literal('my-ideals-profile'),
  id: z.nanoid(),
  name: z.string(),
  template: ProfileTemplateInfoSchema,
  flags: z.array(z.enum(Object.values(ProfileFlags))).optional(),
  selectedMembers: z.array(z.string()).default([]),
  collections: z.record(z.string(), z.record(z.string(), ItemRecordSchema)),
  lastModified: z.number().default(0),
};

const ProfileV1Schema = z.object({
  ...ProfileBaseSchema,
  version: z.literal(1),
});

const ProfileV2Schema = z.discriminatedUnion('mode', [
  z.object({
    ...ProfileBaseSchema,
    version: z.literal(2),
    mode: z.enum(['standard', 'count']),
  }),
  z.object({
    ...ProfileBaseSchema,
    version: z.literal(2),
    mode: z.literal('custom'),
    customFields: RecordFieldsSchema,
    computedFields: ComputedFieldsSchema.optional(),
  }),
]);

export const ProfileSchema = z
  .discriminatedUnion('version', [ProfileV1Schema, ProfileV2Schema])
  .transform(data => {
    if (data.version === 1) {
      data = {
        ...data,
        version: 2,
        flags: data.flags?.filter(flag => flag !== ProfileFlags.ENABLE_COUNT),
        mode: data.flags?.includes(ProfileFlags.ENABLE_COUNT) ? 'count' : 'standard',
      };
      debugLog.schema.log(`Upgraded profile ${data.name} (${data.id}) from version 1 to version 2`);
    }
    return data;
  })
  .superRefine((data, ctx) => {
    const fields = buildRecordFields(data);
    const rootField = getRootField(fields);
    const fieldTypes = new Map(fields.map(field => [field.id, field.type]));

    if (data.mode === 'custom') {
      data.computedFields?.forEach((field, index) => {
        if (fieldTypes.has(field.id)) {
          ctx.addIssue({
            code: 'custom',
            message: `Duplicate field id: ${field.id}`,
            path: ['computedFields', index, 'id'],
          });
        }
        const sourceType = fieldTypes.get(field.source);
        if (!sourceType) {
          ctx.addIssue({
            code: 'custom',
            message: `Unrecognized source field id: ${field.source}`,
            path: ['computedFields', index, 'source'],
          });
        } else if (!transformTypeCompatible(field.transform.operation, sourceType)) {
          ctx.addIssue({
            code: 'custom',
            message: `Operation ${field.transform.operation} does not support ${sourceType} fields`,
            path: ['computedFields', index, 'source'],
          });
        }
      });
    }

    for (const [collectionId, items] of Object.entries(data.collections)) {
      for (const [itemId, record] of Object.entries(items)) {
        const path = ['collections', collectionId, itemId];

        if (rootField) {
          if (typeof record !== rootField.type) {
            ctx.issues.push({
              code: 'invalid_type',
              expected: rootField.type,
              input: record,
              path,
            });
          }
          continue;
        }

        if (typeof record !== 'object') {
          ctx.issues.push({ code: 'invalid_type', expected: 'object', input: record, path });
          continue;
        }

        for (const [fieldId, value] of Object.entries(record)) {
          const type = fieldTypes.get(fieldId);
          if (!type) {
            ctx.issues.push({
              code: 'unrecognized_keys',
              keys: [fieldId],
              input: record,
              path,
            });
          } else if (typeof value !== type) {
            ctx.issues.push({
              code: 'invalid_type',
              expected: type,
              input: value,
              path: [...path, fieldId],
            });
          }
        }
      }
    }
  });

export const ProfileBundleSchema = z.object({
  magic: z.literal('my-ideals-profile-bundle'),
  version: z.literal(1),
  created: z.number(),
  profiles: z.array(ProfileSchema),
});
