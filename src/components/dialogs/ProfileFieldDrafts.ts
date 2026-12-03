import { validateComputedFieldDrafts, type DraftComputedField } from './ComputedFieldDrafts';
import { validateRecordFieldDrafts, type DraftField } from './RecordFieldDrafts';

export function getProfileFieldDraftValidation(
  recordDrafts: DraftField[],
  computedDrafts: DraftComputedField[]
) {
  const seenIds = new Set<string>();
  const duplicateIds = new Set<string>();
  for (const { id } of [...recordDrafts, ...computedDrafts]) {
    if (seenIds.has(id)) duplicateIds.add(id);
    seenIds.add(id);
  }

  const validFields = {
    record:
      recordDrafts.every(({ id }) => !duplicateIds.has(id)) &&
      validateRecordFieldDrafts(recordDrafts),
    computed:
      computedDrafts.every(({ id }) => !duplicateIds.has(id)) &&
      validateComputedFieldDrafts(computedDrafts, recordDrafts),
  };
  return { duplicateIds, validFields, isValid: validFields.record && validFields.computed };
}
