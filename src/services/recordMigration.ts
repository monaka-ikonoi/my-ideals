import {
  buildRecordFields,
  getPrimaryField,
  getRecordAccessor,
  getRootField,
  type Profile,
  type RecordField,
  type CustomField,
} from '@/domain/profile';
import { normalizeStatusBoolean, normalizeStatusNumber } from '../utils/utils';

export type RecordModeChange =
  | {
      mode: 'standard' | 'count';
      sourceFieldId?: string;
    }
  | {
      mode: 'custom';
      fields: CustomField[];
      splitCount?: { wantedFieldId: string };
    };

export function applyRecordMode(
  profile: Profile,
  change: RecordModeChange,
  fromFields = buildRecordFields(profile.mode, profile.customFields)
): RecordField[] {
  const { mode } = change;
  const { createDefaultRecord } = getRecordAccessor(mode);

  const newCustomFields = mode === 'custom' ? change.fields : undefined;
  const toFields = buildRecordFields(mode, newCustomFields);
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
        let value = sourceField.get(record);
        if (wantedField) {
          // Split the signed count before converting either part to its target type.
          const count = normalizeStatusNumber(value);
          value = Math.max(field === wantedField ? -count : count, 0);
        }
        value =
          field.type === 'number' ? normalizeStatusNumber(value) : normalizeStatusBoolean(value);
        migrated = field.set(migrated, value);
      }

      collection[itemId] = migrated;
    }
  }

  profile.mode = mode;
  if (newCustomFields) {
    profile.customFields = newCustomFields;
  } else {
    delete profile.customFields;
  }
  return toFields;
}
