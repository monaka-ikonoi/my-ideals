import {
  buildRecordFields,
  getPrimaryField,
  getRootField,
  isNumberField,
  type ComputedField,
  type Profile,
  type RecordField,
} from '@/domain/profile';
import { createDefaultRecord, readField, writeField } from '../utils/recordUtils';
import { normalizeStatusBoolean, normalizeStatusNumber } from '../utils/utils';
import { transformTypeCompatible } from './recordTransform';

export type RecordModeChange =
  | {
      mode: 'standard' | 'count';
      sourceFieldId?: string;
    }
  | {
      mode: 'custom';
      fields: RecordField[];
      computedFields?: ComputedField[];
      splitCount?: { wantedFieldId: string };
    };

export function applyRecordMode(profile: Profile, change: RecordModeChange) {
  const { mode } = change;
  const fromFields = buildRecordFields(profile);
  const toFields = mode === 'custom' ? change.fields : buildRecordFields(change);
  const fromById = new Map(fromFields.map(field => [field.id, field]));

  let fieldsToCopy: RecordField[];
  let inheritedField: RecordField | undefined;
  let wantedField: RecordField | undefined;

  if (mode !== 'custom') {
    fieldsToCopy = toFields;
    if (profile.mode === 'custom') {
      // Custom to preset writes the selected field into the preset root.
      inheritedField = fromFields.find(field => field.id === change.sourceFieldId);
      if (!inheritedField) throw new Error(`Unknown source record field: ${change.sourceFieldId}`);
    } else {
      // Preset to preset converts the old root value to the new root's type.
      inheritedField = getRootField(fromFields);
    }
  } else if (profile.mode === 'custom') {
    // Custom to custom matches each target by ID. New fields keep their defaults.
    fieldsToCopy = toFields;
  } else {
    // Preset to custom fills the primary from the root. A count split also fills Wanted.
    inheritedField = getRootField(fromFields);
    fieldsToCopy = [getPrimaryField(toFields)];
    if (change.splitCount) {
      const { wantedFieldId } = change.splitCount;
      wantedField = toFields.find(field => field.id === wantedFieldId);
      if (!wantedField) throw new Error(`Unknown splitCount.wantedFieldId: ${wantedFieldId}`);
      fieldsToCopy.push(wantedField);
    }
  }

  for (const collection of Object.values(profile.collections)) {
    for (const itemId of Object.keys(collection)) {
      const record = collection[itemId];

      // Rebuilt rather than patched, so keys of removed fields actually disappear.
      let migrated = createDefaultRecord(toFields);
      for (const field of fieldsToCopy) {
        const sourceField = inheritedField ?? fromById.get(field.id);
        if (!sourceField) continue;
        let value = readField(record, sourceField);
        if (wantedField) {
          // Split the signed count before converting either part to its target type.
          const count = normalizeStatusNumber(value);
          value = Math.max(field === wantedField ? -count : count, 0);
        }
        value = isNumberField(field) ? normalizeStatusNumber(value) : normalizeStatusBoolean(value);
        migrated = writeField(migrated, field, value);
      }

      collection[itemId] = migrated;
    }
  }

  profile.mode = mode;
  if (mode === 'custom') {
    profile.customFields = change.fields;
    if (change.computedFields !== undefined) {
      profile.computedFields = change.computedFields;
    } else if (profile.computedFields?.length) {
      // Computed fields stay bound to their source IDs across record migrations.
      const fieldTypes = new Map(toFields.map(field => [field.id, field.type]));
      profile.computedFields = profile.computedFields.filter(field => {
        const sourceType = fieldTypes.get(field.source);
        return (
          sourceType &&
          transformTypeCompatible(field.transform.operation, sourceType) &&
          !fieldTypes.has(field.id)
        );
      });
    }
    if (profile.computedFields?.length === 0) {
      delete profile.computedFields;
    }
  } else {
    delete profile.customFields;
    delete profile.computedFields;
  }
}
