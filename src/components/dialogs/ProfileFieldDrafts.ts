import { validateComputedFieldDrafts, type DraftComputedField } from './ComputedFieldDrafts';
import { validateRecordFieldDrafts, type DraftField } from './RecordFieldDrafts';

function findDuplicateIds(drafts: readonly { id: string }[]) {
  const seenIds = new Set<string>();
  const duplicateIds = new Set<string>();
  for (const { id } of drafts) {
    if (seenIds.has(id)) duplicateIds.add(id);
    seenIds.add(id);
  }
  return duplicateIds;
}

export function getProfileFieldDraftValidation(
  recordDrafts: DraftField[],
  computedDrafts: DraftComputedField[]
) {
  const duplicateRecordIds = findDuplicateIds(recordDrafts);
  const duplicateComputedIds = findDuplicateIds(computedDrafts);
  const validFields = {
    record: validateRecordFieldDrafts(recordDrafts),
    computed: validateComputedFieldDrafts(computedDrafts, recordDrafts),
  };
  return {
    duplicateRecordIds,
    duplicateComputedIds,
    validFields,
    isValid: validFields.record && validFields.computed,
  };
}
