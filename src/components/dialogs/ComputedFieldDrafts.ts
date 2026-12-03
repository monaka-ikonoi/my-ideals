import { nanoid } from 'nanoid';
import { ComputedFieldsSchema, type ComputedField } from '@/domain/profile';
import { transformTypeCompatible } from '@/services/recordTransform';
import type { DraftField } from './RecordFieldDrafts';

export type DraftComputedField = Omit<ComputedField, 'source'> & {
  key: string;
  isNew: boolean;
  sourceKey: DraftField['key'] | null;
};

export const defaultComputedFieldOperation = 'compRemainder';

export function buildComputedFieldDrafts(
  fields: readonly ComputedField[],
  recordDrafts: readonly DraftField[]
): DraftComputedField[] {
  const sourceKeysById = new Map(recordDrafts.map(({ id, key }) => [id, key]));
  return fields.map(({ source, ...field }) => ({
    ...field,
    key: nanoid(),
    isNew: false,
    sourceKey: sourceKeysById.get(source)!,
  }));
}

export const newComputedFieldDraftEntry = (
  sourceKey: DraftComputedField['sourceKey']
): DraftComputedField => ({
  key: nanoid(),
  isNew: true,
  id: '',
  name: '',
  sourceKey,
  transform: { operation: defaultComputedFieldOperation },
});

const resolveComputedFieldDrafts = (
  drafts: readonly DraftComputedField[],
  recordDrafts: readonly DraftField[]
) =>
  drafts.map(({ sourceKey, ...draft }) => ({
    ...draft,
    source: recordDrafts.find(
      field =>
        field.key === sourceKey && transformTypeCompatible(draft.transform.operation, field.type)
    )?.id,
  }));

export const validateComputedFieldDrafts = (
  drafts: readonly DraftComputedField[],
  recordDrafts: readonly DraftField[]
): boolean =>
  ComputedFieldsSchema.safeParse(resolveComputedFieldDrafts(drafts, recordDrafts)).success;

export const parseComputedFieldDrafts = (
  drafts: readonly DraftComputedField[],
  recordDrafts: readonly DraftField[]
): ComputedField[] => ComputedFieldsSchema.parse(resolveComputedFieldDrafts(drafts, recordDrafts));
